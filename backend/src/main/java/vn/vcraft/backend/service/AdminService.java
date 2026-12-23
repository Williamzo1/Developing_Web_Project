package vn.vcraft.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.exception.ApiException;
import vn.vcraft.backend.model.*;
import vn.vcraft.backend.repository.*;
import vn.vcraft.backend.validation.SlugUtils;

import java.time.Instant;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class AdminService {

    private final WorkshopRepository workshopRepo;
    private final ProductRepository productRepo;
    private final BatchRepository batchRepo;
    private final NewsRepository newsRepo;
    private final AccountRepository accountRepo;
    private final TagRepository tags;
    private final MediaRepository media;

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    public AdminService(WorkshopRepository workshopRepo, ProductRepository productRepo,
                        BatchRepository batchRepo, NewsRepository newsRepo,
                        AccountRepository accountRepo, TagRepository tags, MediaRepository media) {
        this.media = media;
        this.tags=tags;
        this.workshopRepo = workshopRepo;
        this.productRepo  = productRepo;
        this.batchRepo    = batchRepo;
        this.newsRepo     = newsRepo;
        this.accountRepo  = accountRepo;
    }

    // ----------------------------------------------------------------
    // STATS
    // ----------------------------------------------------------------

    @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public AdminStatsResponse getStats() {
        return new AdminStatsResponse(
                workshopRepo.countAll(),
                workshopRepo.countApproved(),
                productRepo.count(),
                batchRepo.count(),
                tags.countQuoteRequests(),
                accountRepo.countBuyers());
    }

    // ----------------------------------------------------------------
    // FEATURED
    // ----------------------------------------------------------------

    @Transactional
    public void setFeatured(FeaturedInput input) {
        media.lockMutations();
        // Validate trước khi reset: selection lỗi không làm mất cấu hình đang dùng.
        validateSelection(input.workshopIds(),3,id -> workshopPublic(id));
        validateSelection(input.productIds(),6,id -> productRepo.findCatalogProduct(id).isPresent());
        validateSelection(input.batchIds(),FeaturedInput.MAX_BATCHES,id -> batchRepo.findById(id).filter(b ->
                !Boolean.TRUE.equals(b.getHidden()) && "PUBLIC".equals(b.getVisibility()) && workshopPublic(b.getWorkshopId())).isPresent());
        // Reset tất cả
        workshopRepo.clearAllFeatured();
        productRepo.clearAllFeatured();
        batchRepo.clearAllFeatured();

        // Set mới
        if (input.workshopIds() != null) {
            input.workshopIds().forEach(id -> workshopRepo.setFeatured(id, true));
        }
        if (input.productIds() != null) {
            input.productIds().forEach(id -> productRepo.setFeatured(id, true));
        }
        if (input.batchIds() != null) {
            input.batchIds().forEach(id -> batchRepo.setFeatured(id, true));
        }
    }

    @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public FeaturedResponse getFeatured() {
        return new FeaturedResponse(workshopRepo.featuredIds(),productRepo.featuredIds(),batchRepo.featuredIds());
    }
    private boolean workshopPublic(long id) {
        return workshopRepo.findByWorkshopId(id).filter(w -> w.approved() && w.lockedAt()==null).isPresent();
    }
    private void validateSelection(List<Long> ids,int limit,java.util.function.LongPredicate eligible) {
        if(ids==null) return;
        if(ids.size()>limit || new java.util.HashSet<>(ids).size()!=ids.size() || ids.stream().anyMatch(id -> id==null || id<=0))
            throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_FEATURED_SELECTION","Danh sách nổi bật vượt giới hạn hoặc trùng/không hợp lệ.");
        for(Long id:ids) if(!eligible.test(id)) throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_FEATURED_SELECTION","Chỉ chọn nội dung công khai của xưởng đã duyệt/chưa khóa.");
    }

    // ----------------------------------------------------------------
    // HẬU KIỂM
    // ----------------------------------------------------------------

    @Transactional
    public void hideProduct(long productId) {
        media.lockMutations();
        if (!productRepo.existsById(productId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                    "Không tìm thấy sản phẩm.");
        }
        productRepo.hide(productId);
    }

    @Transactional
    public void hideBatch(long batchId) {
        media.lockMutations();
        if (!batchRepo.existsById(batchId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                    "Không tìm thấy lô hàng.");
        }
        batchRepo.hide(batchId);
    }

    // ----------------------------------------------------------------
    // NEWS
    // ----------------------------------------------------------------

    @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public PageResponse<AdminNewsResponse> listNewsAdmin(PageQuery query) {
        Pageable pageable = PageRequest.of(query.getPage(), query.getSize(),
                Sort.by(Sort.Order.desc("createdAt"),Sort.Order.desc("id")));
        return PageResponse.from(newsRepo.findAllForAdmin(pageable).map(this::toAdminNewsResponse));
    }

    @Transactional
    public AdminNewsResponse createNews(Actor actor, NewsCreateInput input) {
        media.lockMutations();
        validateNews(input);
        String slug = SlugUtils.uniqueSlug(input.title(),
                newsRepo::existsBySlug);

        NewsPost post = new NewsPost();
        post.setAuthorAccountId(actor.id());
        post.setSlug(slug);
        post.setTitle(input.title().strip());
        post.setBody(input.body());
        post.setKind(input.kind());
        post.setEventStart(input.eventStart());
        post.setEventEnd(input.eventEnd());
        post.setEventPlace(input.eventPlace());
        post.setHidden(false);
        post.setPublishedAt(input.publish() ? Instant.now() : null);
        post.setCreatedAt(Instant.now());
        post.setUpdatedAt(Instant.now());
        newsRepo.saveAndFlush(post);
        attachCover(post.getId(), actor.id(), input.coverMediaId());
        return toAdminNewsResponse(post);
    }

    @Transactional
    public AdminNewsResponse updateNews(Actor actor,long id, NewsCreateInput input) {
        media.lockMutations();
        validateNews(input);
        NewsPost post = newsRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                        "Không tìm thấy tin."));
        post.setTitle(input.title().strip());
        post.setBody(input.body());
        post.setKind(input.kind());
        post.setEventStart(input.eventStart());
        post.setEventEnd(input.eventEnd());
        post.setEventPlace(input.eventPlace());
        if (!input.publish()) post.setPublishedAt(null);
        else if (post.getPublishedAt() == null) post.setPublishedAt(Instant.now());
        post.setUpdatedAt(Instant.now());
        newsRepo.saveAndFlush(post);
        attachCover(post.getId(), actor.id(), input.coverMediaId());
        return toAdminNewsResponse(post);
    }

    @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public AdminNewsResponse getNewsAdmin(long id) {
        return toAdminNewsResponse(newsRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,"NOT_FOUND","Không tìm thấy tin.")));
    }
    @Transactional
    public void setNewsHidden(long id,boolean hidden) {
        media.lockMutations();
        NewsPost post=newsRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,"NOT_FOUND","Không tìm thấy tin."));
        post.setHidden(hidden);post.setUpdatedAt(Instant.now());newsRepo.saveAndFlush(post);
    }
    private void validateNews(NewsCreateInput input) {
        if("EVENT".equals(input.kind()) && (input.eventStart()==null || input.eventPlace()==null || input.eventPlace().isBlank()))
            throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_INPUT","Tin sự kiện cần thời gian bắt đầu và địa điểm.");
        if(input.eventEnd()!=null && (input.eventStart()==null || input.eventEnd().isBefore(input.eventStart())))
            throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_INPUT","Thời gian kết thúc không được trước thời gian bắt đầu.");
    }
    private AdminNewsResponse toAdminNewsResponse(NewsPost post) {
        var n=toNewsResponse(post);
        return new AdminNewsResponse(n.id(),n.slug(),n.title(),n.body(),n.kind(),n.eventStart(),n.eventEnd(),n.eventPlace(),
            n.coverImage(),n.publishedAt(),n.createdAt(),post.getHidden(),post.getUpdatedAt(),n.coverImage()==null?null:n.coverImage().id());
    }
    @Transactional
    public void deleteNews(long id) {
        media.lockMutations();
        if (!newsRepo.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                    "Không tìm thấy tin.");
        }
        media.replaceLinks("NEWS",id,List.of());
        newsRepo.deleteById(id);
    }


    @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public PageResponse<NewsResponse> listNewsPublic(PageQuery q,String kind) {
        return PageResponse.from(newsRepo.findPublished(kind,PageRequest.of(q.getPage(),q.getSize())).map(this::toNewsResponse));
    }
    @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public NewsResponse newsPublic(String slug) {
        return toNewsResponse(newsRepo.findBySlugPublic(slug).orElseThrow(() ->
                new ApiException(HttpStatus.NOT_FOUND,"NOT_FOUND","Không tìm thấy tin.")));
    }
    public List<TagResponse> listTags() { return tags.list(); }
    @Transactional public TagResponse createTag(TagInput i) { return tags.create(i); }
    @Transactional public TagResponse updateTag(long id,TagInput i) {
        return tags.update(id,i).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,"NOT_FOUND","Không tìm thấy tag."));
    }
    @Transactional public void deleteTag(long id) {
        if (!tags.delete(id)) throw new ApiException(HttpStatus.NOT_FOUND,"NOT_FOUND","Không tìm thấy tag.");
    }
    // ----------------------------------------------------------------
    // Utility
    // ----------------------------------------------------------------

    private NewsResponse toNewsResponse(NewsPost n) {
        return new NewsResponse(
                n.getId(), n.getSlug(), n.getTitle(), n.getBody(),
                n.getKind(), n.getEventStart(), n.getEventEnd(), n.getEventPlace(),
                media.findByEntity("NEWS",n.getId(),baseUrl).stream().findFirst().orElse(null),
                n.getPublishedAt(), n.getCreatedAt());
    }
    private void attachCover(long id,long accountId,Long coverId) {
        boolean retained=coverId!=null && media.findByEntity("NEWS",id,baseUrl).stream().anyMatch(image -> coverId.equals(image.id()));
        if (coverId != null && !retained && media.findById(coverId).filter(m -> m.ownerAccountId()==accountId).isEmpty())
            throw new ApiException(HttpStatus.NOT_FOUND,"NOT_FOUND","Không tìm thấy ảnh.");
        media.replaceLinks("NEWS",id,coverId==null ? List.of():List.of(coverId));
    }
}
