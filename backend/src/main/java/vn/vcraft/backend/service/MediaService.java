package vn.vcraft.backend.service;

import static org.springframework.http.HttpStatus.*;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.NoSuchFileException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Objects;
import java.util.Optional;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import vn.vcraft.backend.dto.MediaResponse;
import vn.vcraft.backend.exception.ApiException;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.repository.MediaRepository;
import vn.vcraft.backend.repository.QuoteMatchingRepository;

/** Ghép liên kết ảnh M1 với bộ xử lý JPEG/PNG từ nhánh chung. */
@Service
public class MediaService {
    private static final Logger log = LoggerFactory.getLogger(MediaService.class);
    private final MediaStorage storage;
    private final MediaRepository media;
    private final QuoteMatchingRepository matching;
    private final TransactionTemplate cleanupTx;
    @Value("${media.max-file-size-mb:5}") private int maxFileSizeMb;
    @Value("${media.max-files-per-request:10}") private int maxFilesPerRequest;

    public MediaService(MediaStorage storage, MediaRepository media, PlatformTransactionManager manager, QuoteMatchingRepository matching) {
        this.cleanupTx = new TransactionTemplate(manager);
        cleanupTx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.storage = storage;
        this.media = media;
        this.matching=matching;
    }
    /** Chế độ local: image có ba biến thể. Chế độ Cloudinary: original + info, nơi lưu tự tạo các cỡ. */
    private record Prepared(String name, int inputSize, ImageVariants.Result image, byte[] original, ImageVariants.Info info) {}

    @Transactional
    public List<MediaResponse> upload(Actor actor, List<MultipartFile> files) {
        if (actor == null) throw new ApiException(UNAUTHORIZED,"UNAUTHENTICATED","Vui lòng đăng nhập.");
        if (files == null || files.isEmpty())
            throw new ApiException(BAD_REQUEST, "NO_FILES", "Vui lòng chọn ít nhất một ảnh.");
        if (files.size() > maxFilesPerRequest)
            throw new ApiException(BAD_REQUEST, "TOO_MANY_FILES", "Tối đa " + maxFilesPerRequest + " ảnh mỗi lần.");
        // Kiểm tra tất cả ảnh trước khi ghi DB/đĩa.
        boolean remote = storage.transformsOnDelivery();
        List<Prepared> prepared = new ArrayList<>();
        for (MultipartFile file : files) {
            if (file == null || file.isEmpty())
                throw new ApiException(BAD_REQUEST, "EMPTY_FILE", "Tệp ảnh không được rỗng.");
            if (file.getSize() > (long) maxFileSizeMb * 1024 * 1024)
                throw new ApiException(PAYLOAD_TOO_LARGE, "UPLOAD_TOO_LARGE", "Ảnh vượt giới hạn " + maxFileSizeMb + " MB.");
            try {
                byte[] bytes = file.getBytes();
                String name = safeName(file.getOriginalFilename());
                prepared.add(remote
                        ? new Prepared(name, bytes.length, null, bytes, ImageVariants.inspect(bytes))
                        : new Prepared(name, bytes.length, ImageVariants.create(bytes), null, null));
            } catch (IOException ex) {
                throw new ApiException(BAD_REQUEST, "INVALID_IMAGE", "Không đọc được tệp ảnh.");
            }
        }
        List<String> written = new ArrayList<>();
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) cleanup(written);
            }
        });
        List<MediaResponse> result = new ArrayList<>();
        try {
            for (Prepared p : prepared) {
                LocalDate date = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
                String base = "%d/%02d/%s".formatted(date.getYear(), date.getMonthValue(), UUID.randomUUID());
                long id;
                int width, height;
                if (p.image() != null) {
                    var image = p.image();
                    String thumb = base + "-320.jpg", medium = base + "-800.jpg", large = base + "-1600.jpg";
                    save(thumb, image.thumb(), written);
                    save(medium, image.medium(), written);
                    save(large, image.large(), written);
                    width = image.width();
                    height = image.height();
                    id = media.create(actor.id(), p.name(), "image/jpeg", p.inputSize(), width, height, thumb, medium, large);
                } else {
                    // ADR-0016: lưu ảnh gốc một lần; ba khóa trỏ chung một ảnh, Cloudinary tạo cỡ khi đọc.
                    var info = p.info();
                    String prefix = CloudinaryMediaStorage.PREFIX + base;
                    String thumb = prefix + "-320", medium = prefix + "-800", large = prefix + "-1600";
                    save(large, p.original(), written);
                    width = info.width();
                    height = info.height();
                    id = media.create(actor.id(), p.name(), info.contentType(), p.inputSize(), width, height, thumb, medium, large);
                }
                // URL tương đối hoạt động qua cả backend trực tiếp và Nginx.
                result.add(new MediaResponse(id, "/api/media/" + id + "/thumb", "/api/media/" + id + "/medium", "/api/media/" + id + "/large", width, height));
            }
            return result;
        } catch (RuntimeException ex) {
            // Synchronization dọn khi transaction rollback, kể cả commit DB thất bại.
            throw ex;
        }
    }
    private void save(String key, byte[] data, List<String> written) {
        try { storage.save(key, data); }
        catch (MediaStorage.IncompleteWrite ex) {
            written.add(key); // chỉ tệp do lần save này tạo, không phải collision CREATE_NEW.
            throw ex;
        } catch (UncheckedIOException ex) {
            log.warn("Không lưu được ảnh vào nơi lưu trữ.");
            throw new ApiException(SERVICE_UNAVAILABLE,"MEDIA_STORAGE_UNAVAILABLE","Chưa lưu được ảnh, vui lòng thử lại sau.");
        }
        written.add(key);
    }
    private String safeName(String original) {
        if (original == null || original.isBlank()) return "image";
        String name = original.replace('\\', '/');
        name = name.substring(name.lastIndexOf('/') + 1).replaceAll("[\\p{Cntrl}]", "");
        if (name.isBlank()) return "image";
        return name.substring(0, Math.min(255, name.length()));
    }
    private void cleanup(List<String> keys) {
        for (String key : keys) {
            // Hàng đợi tồn tại sau commit/rollback, không giữ FK tới media đã xóa.
            try { cleanupTx.executeWithoutResult(status -> media.enqueueDeletion(key)); }
            catch (RuntimeException ex) { log.warn("Không ghi được hàng đợi dọn ảnh; cần kiểm tra lưu trữ."); }
            try {
                storage.delete(key);
                cleanupTx.executeWithoutResult(status -> media.completeDeletion(key));
            } catch (RuntimeException ex) {
                try { cleanupTx.executeWithoutResult(status -> media.failedDeletion(key)); }
                catch (RuntimeException ignored) { log.warn("Không cập nhật được trạng thái dọn ảnh."); }
                log.warn("Chưa dọn được biến thể ảnh; giữ hàng đợi để thử lại.");
            }
        }
    }

    @Transactional
    public void delete(Actor actor, long id) {
        media.lockMutations();
        var row=media.findById(id).filter(m -> actor!=null && m.ownerAccountId()==actor.id())
                .orElseThrow(this::missing);
        if (media.isLinked(id)) throw new ApiException(CONFLICT,"DATA_CONFLICT","Ảnh đang được sử dụng, không thể xóa.");
        List<String> keys=List.of(row.pathThumb(),row.pathMedium(),row.pathLarge());
        keys.forEach(media::enqueueDeletion); // cùng commit với xóa DB
        media.delete(id);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() { cleanup(keys); }
        });
    }

    public record CleanupResult(int attempted) {}
    public CleanupResult retryCleanup(Actor actor) {
        if (actor==null || !"ADMIN".equals(actor.role())) throw new ApiException(FORBIDDEN,"FORBIDDEN","Bạn không có quyền dọn ảnh.");
        var keys=media.pendingDeletions(100);
        cleanup(keys);
        // attempted không có nghĩa mọi file đã xóa; lỗi còn trong queue.
        return new CleanupResult(keys.size());
    }

    private ApiException missing() { return new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy ảnh."); }

    @Transactional(readOnly=true)
    public MediaStorage.Blob read(Actor actor,long id,String variant,String batchCode,String token,String accept) {
        var row=media.findById(id).orElseThrow(this::missing);
        requireRead(actor,row,batchCode,token);
        String key=switch(variant) {
            case "thumb" -> row.pathThumb();
            case "medium" -> row.pathMedium();
            case "large" -> row.pathLarge();
            default -> throw missing();
        };
        return bytes(key,accept);
    }

    @Transactional(readOnly=true)
    public MediaStorage.Blob readLegacy(Actor actor,String key,String batchCode,String token,String accept) {
        var row=media.findByStorageKey(key).orElseThrow(this::missing);
        requireRead(actor,row,batchCode,token);
        return bytes(key,accept);
    }

    private MediaStorage.Blob bytes(String key,String accept) {
        try { return storage.fetch(key,accept); }
        catch (UncheckedIOException ex) {
            if (ex.getCause() instanceof NoSuchFileException) throw missing();
            throw new ApiException(SERVICE_UNAVAILABLE,"MEDIA_STORAGE_UNAVAILABLE","Chưa đọc được ảnh, vui lòng thử lại sau.");
        } catch (IllegalArgumentException ex) { throw missing(); }
    }

    private void requireRead(Actor actor,MediaRepository.MediaRow row,String code,String token) {
        if (actor!=null && actor.id()==row.ownerAccountId()) return;
        var uses=media.uses(row.id());
        var references=media.referenceRequests(row.id());
        if(!references.isEmpty()) {
            // Không cho Admin/public/share-token của lô vượt quyền RFQ, mixed scope fail closed.
            if(uses.isEmpty() && references.size()==1 && matching.canReadRequest(actor,references.get(0))) return;
            throw missing();
        }
        if (actor!=null && "ADMIN".equals(actor.role()) && !uses.isEmpty()) return;
        var privateUses=uses.stream().filter(u -> "PRIVATE".equals(u.visibility())).toList();
        if(privateUses.isEmpty()) {
            if(uses.stream().anyMatch(MediaRepository.MediaUse::active)) return;
            throw missing(); // unlinked/draft/hidden: chỉ chủ hoặc Admin kiểm duyệt linked
        }
        // Legacy mixed scope hoặc nhiều lô riêng tư: fail closed cho mọi share/public.
        if(privateUses.size()!=uses.size() || privateUses.stream().map(MediaRepository.MediaUse::batchId).distinct().count()!=1)
            throw missing();
        if(code==null || token==null || code.length()>40 || token.length()>128) throw missing();
        for(var use:privateUses) {
            if(use.active() && Objects.equals(code,use.publicCode()) && use.shareToken()!=null
                    && MessageDigest.isEqual(token.getBytes(StandardCharsets.UTF_8),
                        use.shareToken().getBytes(StandardCharsets.UTF_8))) return;
        }
        throw missing();
    }
}
