package vn.vcraft.backend.service;

import com.google.zxing.*;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.vcraft.backend.exception.ApiException;
import vn.vcraft.backend.model.*;
import vn.vcraft.backend.repository.*;
import vn.vcraft.backend.dto.*;

import java.io.ByteArrayOutputStream;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class BatchService {

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    private final BatchRepository batchRepo;
    private final MediaRepository mediaRepo;
    private final BatchMilestoneRepository milestoneRepo;
    private final ProcessStepRepository stepRepo;
    private final WorkshopRepository workshopRepo;
    private final ProductRepository productRepo;
    private final WorkshopHourRepository hourRepo;

    public BatchService(
            BatchRepository batchRepo,
            MediaRepository mediaRepo,
            BatchMilestoneRepository milestoneRepo,
            ProcessStepRepository stepRepo,
            WorkshopRepository workshopRepo,
            ProductRepository productRepo,
            WorkshopHourRepository hourRepo) {

        this.batchRepo = batchRepo;
        this.mediaRepo = mediaRepo;
        this.milestoneRepo = milestoneRepo;
        this.stepRepo = stepRepo;
        this.workshopRepo = workshopRepo;
        this.productRepo = productRepo;
        this.hourRepo = hourRepo;
    }


    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public PageResponse<BatchSummaryResponse> listPublic(PageQuery query, Long productId, Long workshopId, String kind) {
        return PageResponse.from(batchRepo.findPublicFiltered(workshopId, productId, kind,
                org.springframework.data.domain.PageRequest.of(query.getPage(), query.getSize())).map(this::toSummary));
    }
    public List<BatchSummaryResponse> listMine(Actor actor) {
        return batchRepo.findByWorkshopId(requireWorkshop(actor)).stream().map(b -> toSummary(b, true)).toList();
    }
    @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public BatchDetailResponse getMine(Actor actor, long id) { return toDetail(ownedBatch(actor,id), true); }

    @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public BatchDetailResponse getLandingPage(String code, String token) {
        Batch b = publicBatch(code);
        if ("PRIVATE".equals(b.getVisibility()) && (token == null || b.getShareToken() == null ||
                !java.security.MessageDigest.isEqual(token.getBytes(java.nio.charset.StandardCharsets.UTF_8),
                        b.getShareToken().getBytes(java.nio.charset.StandardCharsets.UTF_8)))) throw notFound();
        return toDetail(b,false,token);
    }
    @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public BatchDetailResponse getForModeration(Actor actor,long id) {
        if(actor==null || !"ADMIN".equals(actor.role())) throw new ApiException(HttpStatus.FORBIDDEN,"FORBIDDEN","Bạn không có quyền kiểm duyệt.");
        return toDetail(batchRepo.findById(id).orElseThrow(this::notFound),false);
    }
    private Batch publicBatch(String code) {
        Batch b = batchRepo.findByPublicCode(code).orElseThrow(this::notFound);
        if (Boolean.TRUE.equals(b.getHidden()) || workshopRepo.findByWorkshopId(b.getWorkshopId())
                .flatMap(w -> workshopRepo.findBySlug(w.slug())).isEmpty()) throw notFound();
        return b;
    }
    private ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND,"NOT_FOUND","Không tìm thấy lô hàng.");
    }
    private long requireWorkshop(Actor actor) {
        if (actor==null || !"ARTISAN".equals(actor.role()) || actor.workshop() == null)
            throw new ApiException(HttpStatus.FORBIDDEN,"FORBIDDEN","Tài khoản không có xưởng.");
        return actor.workshop();
    }
    private Batch ownedBatch(Actor actor,long id) {
        long workshop = requireWorkshop(actor);
        Batch b = batchRepo.findById(id).orElseThrow(this::notFound);
        if (!b.getWorkshopId().equals(workshop)) throw notFound();
        return b;
    }
    private void validateProduct(Actor actor, long productId) {
        Product p = productRepo.findById(productId).orElseThrow(this::notFound);
        if (!p.getWorkshop().getId().equals(requireWorkshop(actor))) throw notFound();
    }
    private void validateMedia(Actor actor,List<Long> ids) {
        if (ids == null) return;
        for (long id : ids) {
            if (mediaRepo.findById(id).filter(m -> m.ownerAccountId() == actor.id()).isEmpty()) throw notFound();
        }
    }
    private String randomCode(int length) {
        String alphabet="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        SecureRandom random = new SecureRandom();
        StringBuilder result = new StringBuilder();
        for (int i=0;i<length;i++) result.append(alphabet.charAt(random.nextInt(alphabet.length())));
        return result.toString();
    }
    @Transactional
    public BatchDetailResponse create(Actor actor, BatchCreateInput input) {
        mediaRepo.lockMutations();
        validateProduct(actor,input.productId());
        validateMedia(actor,input.mediaIds());
        Batch b = new Batch();
        String code;
        do { code=randomCode(10); } while(batchRepo.existsByPublicCode(code));
        b.setPublicCode(code);
        b.setWorkshopId(requireWorkshop(actor));
        b.setHidden(false); b.setFeatured(false); b.setCreatedAt(Instant.now());
        // Giữ hợp đồng POST cũ; PUT không được dùng mặc định này để ghi đè quyền đã lưu.
        b.setVisibility("PUBLIC"); b.setPriceVisible(true);
        apply(b,new BatchUpdateInput(input.productId(),input.code(),input.name(),input.description(),
                input.kind(),input.quantity(),input.unit(),input.referencePrice(),input.priceVisible(),
                input.supplyCapacity(),input.availableFrom(),input.visibility(),input.partnerNote(),input.mediaIds()));
        batchRepo.saveAndFlush(b);
        if (input.mediaIds()!=null) mediaRepo.replaceLinks("BATCH",b.getId(),input.mediaIds());
        return toDetail(b, true);
    }
    @Transactional
    public BatchDetailResponse update(Actor actor,long id,BatchUpdateInput input) {
        mediaRepo.lockMutations();
        Batch b=ownedBatch(actor,id);
        validateProduct(actor,input.productId()); validateMedia(actor,input.mediaIds());
        if (!input.productId().equals(b.getProductId()) && !milestoneRepo.findByBatchId(id).isEmpty())
            throw new ApiException(HttpStatus.CONFLICT,"DATA_CONFLICT","Không thể đổi sản phẩm khi lô đã có mốc sản xuất.");
        String nextVisibility=input.visibility()==null ? b.getVisibility() : input.visibility();
        mediaRepo.assertVisibilityChange(id,nextVisibility,input.mediaIds());
        if(!java.util.Objects.equals(b.getVisibility(),nextVisibility)) b.setShareToken(null);
        apply(b,input); batchRepo.saveAndFlush(b);
        if(input.mediaIds()!=null) mediaRepo.replaceLinks("BATCH",id,input.mediaIds());
        mediaRepo.recordBatchPublicUse(id);
        return toDetail(b, true);
    }
    private void apply(Batch b,BatchUpdateInput i) {
        b.setProductId(i.productId()); b.setCode(i.code().strip()); b.setName(i.name()==null?null:i.name().strip());
        b.setDescription(i.description()); b.setKind(i.kind()); b.setQuantity(i.quantity());
        b.setUnit(i.unit()); b.setReferencePrice(i.referencePrice());
        if (i.priceVisible()!=null) b.setPriceVisible(i.priceVisible());
        b.setSupplyCapacity(i.supplyCapacity()); b.setAvailableFrom(i.availableFrom());
        if (i.visibility()!=null) b.setVisibility(i.visibility());
        b.setPartnerNote(i.partnerNote());
        b.setUpdatedAt(Instant.now());
    }
    @Transactional
    public String generateShareToken(Actor actor,long id) {
        mediaRepo.lockMutations();
        Batch b=ownedBatch(actor,id);
        if(Boolean.TRUE.equals(b.getHidden()) || !"PRIVATE".equals(b.getVisibility()))
            throw new ApiException(HttpStatus.CONFLICT,"PRIVATE_SHARE_REQUIRED","Chỉ tạo liên kết riêng cho lô PRIVATE chưa bị ẩn.");
        b.setShareToken(randomCode(32)); b.setUpdatedAt(Instant.now());
        batchRepo.save(b);
        return landingUrl(b,true);
    }
    @Transactional
    public void revokeShareToken(Actor actor,long id) {
        mediaRepo.lockMutations();
        Batch b=ownedBatch(actor,id); b.setShareToken(null); b.setUpdatedAt(Instant.now()); batchRepo.save(b);
    }
    public byte[] generatePublicQr(String code) throws Exception {
        Batch b=publicBatch(code);
        if (!"PUBLIC".equals(b.getVisibility())) throw notFound();
        return encodeQr(landingUrl(b,false));
    }
    public byte[] generateArtisanQr(Actor actor,long id) throws Exception {
        Batch b=ownedBatch(actor,id);
        if(Boolean.TRUE.equals(b.getHidden())) throw notFound();
        if ("PRIVATE".equals(b.getVisibility()) && b.getShareToken()==null)
            throw new ApiException(HttpStatus.CONFLICT,"SHARE_TOKEN_REQUIRED","Hãy tạo liên kết chia sẻ trước khi tải QR.");
        return encodeQr(landingUrl(b,"PRIVATE".equals(b.getVisibility())));
    }
    private String landingUrl(Batch b,boolean privateLink) {
        return frontendUrl.replaceAll("/+$","")+"/batches/"+b.getPublicCode()
                +(privateLink ? "?token="+b.getShareToken() : "");
    }
    private byte[] encodeQr(String url) throws Exception {
        var matrix=new QRCodeWriter().encode(url,BarcodeFormat.QR_CODE,300,300);
        var out=new ByteArrayOutputStream(); MatrixToImageWriter.writeToStream(matrix,"PNG",out); return out.toByteArray();
    }
    private BatchSummaryResponse toSummary(Batch b) {
        return toSummary(b, false);
    }
    private BatchSummaryResponse toSummary(Batch b, boolean ownerView) {
        var imgs=mediaRepo.findByEntity("BATCH",b.getId(),baseUrl);
        return new BatchSummaryResponse(b.getId(),b.getPublicCode(),b.getCode(),b.getName(),b.getKind(),b.getQuantity(),
                b.getUnit(),ownerView || Boolean.TRUE.equals(b.getPriceVisible()) ? b.getReferencePrice():null,
                imgs.isEmpty()?null:imgs.get(0),b.getAvailableFrom());
    }

    /** PUT /api/artisan/batches/{id}/milestones — thay toàn bộ mốc */
    @Transactional
    public void updateMilestones(Actor actor, long batchId, List<MilestoneInput> inputs) {
        mediaRepo.lockMutations();
        var batch = ownedBatch(actor, batchId);

        if(inputs==null || inputs.size()>100 || inputs.stream().anyMatch(java.util.Objects::isNull))
            throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_INPUT","Tối đa 100 mốc hợp lệ.");
        var current=milestoneRepo.findByBatchId(batchId);
        var byId=new java.util.HashMap<Long,BatchMilestone>();current.forEach(m -> byId.put(m.getId(),m));
        var retained=new java.util.HashSet<Long>();
        // Validate toàn bộ trước khi ghi; ID tùy chọn chỉ được tham chiếu mốc của đúng lô.
        for (MilestoneInput input : inputs) {
            validateMedia(actor, input.mediaIds());
            if(input.id()!=null) {
                if(!byId.containsKey(input.id())) throw notFound();
                if(!retained.add(input.id())) throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_INPUT","Không lặp id mốc sản xuất.");
            }
            if (input.processStepId() != null && stepRepo.findById(input.processStepId())
                    .filter(step -> step.getProductId().equals(batch.getProductId())).isEmpty())
                throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_INPUT","Công đoạn không thuộc sản phẩm của lô.");
        }
        for(BatchMilestone m:current) {
            if(retained.contains(m.getId())) continue;
            mediaRepo.replaceLinks("BATCH_MILESTONE",m.getId(),List.of());
            milestoneRepo.deleteById(m.getId());
        }
        milestoneRepo.flush();
        for (MilestoneInput input : inputs) {
            BatchMilestone m=input.id()==null?new BatchMilestone():byId.get(input.id());
            if(input.id()==null) {m.setBatchId(batchId);m.setCreatedAt(java.time.Instant.now());}
            m.setProcessStepId(input.processStepId());m.setTitle(input.title().strip());
            m.setNote(input.note());m.setHappenedOn(input.happenedOn());milestoneRepo.saveAndFlush(m);
            // null giữ ảnh của ID được giữ lại; [] gỡ ảnh; mốc mới null không có ảnh.
            if(input.mediaIds()!=null) mediaRepo.replaceLinks("BATCH_MILESTONE",m.getId(),input.mediaIds());
        }

        batch.setUpdatedAt(java.time.Instant.now());
        batchRepo.save(batch);
    }

    private BatchDetailResponse toDetail(Batch batch) {
        return toDetail(batch, false);
    }

    /** Chỉ bật cho luồng chủ xưởng đã qua ownedBatch/validateProduct. */
    private BatchDetailResponse toDetail(Batch batch, boolean ownerView) {
        return toDetail(batch,ownerView,null);
    }
    private List<MediaResponse> sharedImages(List<MediaResponse> images,Batch batch,String token) {
        if(!"PRIVATE".equals(batch.getVisibility()) || token==null) return images;
        String query="?batch="+java.net.URLEncoder.encode(batch.getPublicCode(),java.nio.charset.StandardCharsets.UTF_8)
                +"&token="+java.net.URLEncoder.encode(token,java.nio.charset.StandardCharsets.UTF_8);
        return images.stream().map(i -> new MediaResponse(i.id(),i.thumbUrl()+query,i.mediumUrl()+query,
                i.largeUrl()+query,i.width(),i.height())).toList();
    }
    private BatchDetailResponse toDetail(Batch batch, boolean ownerView,String shareToken) {
        // 1. Thông tin sản phẩm
        Product product = productRepo.findById(batch.getProductId())
                .orElse(null);
        ProductSummaryResponse productSummary = null;
        List<StepResponse> productSteps = List.of();
        if (product != null) {
            List<MediaResponse> productImages =
                    mediaRepo.findByEntity("PRODUCT", product.getId(), baseUrl);
            MediaResponse cover = productImages.isEmpty() ? null : productImages.get(0);
            var price = Boolean.TRUE.equals(product.getPriceVisible())
                    ? product.getReferencePrice() : null;
            productSummary = new ProductSummaryResponse(
                    product.getId(), product.getSlug(), product.getName(),
                    product.getWorkshop().name(), product.getCategory().name(),
                    price, cover);

            // Quy trình sản xuất của sản phẩm
            productSteps = stepRepo.findByProductId(product.getId()).stream()
                    .map(s -> new StepResponse(s.getId(), s.getPosition(),
                            s.getName(), s.getDescription(),
                            mediaRepo.findByEntity("PROCESS_STEP", s.getId(), baseUrl)))
                    .toList();
        }

        // 2. Thông tin xưởng
        var workshopRow=workshopRepo.findByWorkshopId(batch.getWorkshopId());
        WorkshopSummaryResponse workshopSummary = workshopRow
                .map(row -> {
                    String prefix=baseUrl.replaceAll("/+$","")+"/api/media/"+row.coverMediaId()+"/";
                    MediaResponse cover = row.coverMediaId() == null ? null :
                            new MediaResponse(row.coverMediaId(),prefix+"thumb",prefix+"medium",prefix+"large",row.width(),row.height());
                    return new WorkshopSummaryResponse(
                            row.id(), row.slug(), row.name(), row.description(),
                            cover, row.acceptsVisitors(), hourRepo.isOpenNow(row.id()));
                })
                .orElse(null);

        var stepNames=new java.util.HashMap<Long,String>();
        productSteps.forEach(step -> stepNames.put(step.id(),step.name()));
        // 3. Mốc sản xuất
        List<MilestoneResponse> milestones = milestoneRepo
                .findByBatchId(batch.getId()).stream()
                .map(m -> {
                    // Tên công đoạn tương ứng (nếu có)
                    String stepName = null;
                    if (m.getProcessStepId() != null) {
                        stepName = stepNames.get(m.getProcessStepId());
                    }
                    List<MediaResponse> mImages =
                            sharedImages(mediaRepo.findByEntity("BATCH_MILESTONE", m.getId(), baseUrl),batch,shareToken);
                    return new MilestoneResponse(
                            m.getId(), m.getTitle(), m.getNote(),
                            m.getHappenedOn(), m.getProcessStepId(), stepName, mImages);
                })
                .toList();

        // 4. Ảnh lô
        List<MediaResponse> images = sharedImages(mediaRepo.findByEntity("BATCH", batch.getId(), baseUrl),batch,shareToken);

        // 5. Giá nội bộ chỉ ở luồng quản lý; các đối tượng public lồng nhau giữ quy tắc cũ.
        var price = ownerView || Boolean.TRUE.equals(batch.getPriceVisible())
                ? batch.getReferencePrice() : null;

        return new BatchDetailResponse(
                batch.getId(), batch.getPublicCode(), batch.getCode(),
                batch.getName(), batch.getDescription(), batch.getKind(),
                batch.getQuantity(), batch.getUnit(),
                price, batch.getSupplyCapacity(), batch.getAvailableFrom(),
                batch.getVisibility(),
                productSummary, workshopSummary,
                productSteps, milestones, images,
                batch.getCreatedAt(), batch.getUpdatedAt(),batch.getPartnerNote(),
                workshopRow.map(WorkshopRepository.WorkshopDetailRow::familyHistory).orElse(null),
                batch.getProductId(),batch.getPriceVisible(),batch.getHidden());
    }
}
