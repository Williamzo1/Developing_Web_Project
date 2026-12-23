package vn.vcraft.backend.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;
import java.util.Set;
import java.util.HashSet;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import vn.vcraft.backend.exception.ApiException;
import vn.vcraft.backend.dto.MediaResponse;

@Repository
public class MediaRepository {
    private final JdbcTemplate db;
    public MediaRepository(JdbcTemplate db) { this.db = db; }

    public record MediaRow(long id, long ownerAccountId,
                           String pathThumb, String pathMedium, String pathLarge) {}

    public long create(long ownerAccountId, String originalName, String contentType,
                       int sizeBytes, int width, int height,
                       String pathThumb, String pathMedium, String pathLarge) {
        return db.queryForObject("""
            INSERT INTO media(owner_account_id, original_name, content_type, size_bytes,
                             width, height, path_thumb, path_medium, path_large)
            VALUES (?,?,?,?,?,?,?,?,?) RETURNING id
            """, Long.class,
                ownerAccountId, originalName, contentType, sizeBytes,
                width, height, pathThumb, pathMedium, pathLarge);
    }

    public Optional<MediaRow> findById(long id) {
        return db.query("""
            SELECT id, owner_account_id, path_thumb, path_medium, path_large
            FROM media WHERE id = ?
            """,
                (rs, r) -> new MediaRow(rs.getLong("id"), rs.getLong("owner_account_id"),
                        rs.getString("path_thumb"), rs.getString("path_medium"), rs.getString("path_large")),
                id).stream().findFirst();
    }

    public boolean isLinked(long mediaId) {
        var count = db.queryForObject(
                "SELECT (SELECT COUNT(*) FROM media_links WHERE media_id = ?) + (SELECT COUNT(*) FROM workshops WHERE cover_media_id = ?) + (SELECT COUNT(*) FROM quote_request_media WHERE media_id = ?)", Integer.class, mediaId, mediaId, mediaId);
        return count != null && count > 0;
    }

    public void delete(long mediaId) {
        db.update("DELETE FROM media WHERE id = ?", mediaId);
    }

    /** Một khóa transaction cho mọi thay đổi liên kết/quyền media, dùng chung qua các instance. */
    public void lockMutations() {
        if (!TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("Thay đổi media phải ở trong transaction.");
        db.queryForList("SELECT pg_advisory_xact_lock(8643200261202)");
    }

    public Optional<MediaRow> findByStorageKey(String key) {
        var rows = db.query("""
            SELECT id,owner_account_id,path_thumb,path_medium,path_large FROM media
            WHERE path_thumb=? OR path_medium=? OR path_large=? LIMIT 2
            """, (rs,row) -> new MediaRow(rs.getLong("id"),rs.getLong("owner_account_id"),
                rs.getString("path_thumb"),rs.getString("path_medium"),rs.getString("path_large")), key,key,key);
        return rows.size()==1 ? Optional.of(rows.get(0)) : Optional.empty();
    }

    public record MediaUse(Long batchId, String visibility, String publicCode, String shareToken, boolean active) {}

    /** Phân loại bảo mật theo liên kết THỰC TẾ; hidden/locked không được coi là public. */
    public List<MediaUse> uses(long id) {
        return db.query("""
            SELECT b.id AS batch_id,b.visibility,b.public_code,b.share_token,
                (NOT b.hidden AND w.approved AND w.locked_at IS NULL) AS active
            FROM media_links ml JOIN batches b ON ml.entity_id=b.id
            JOIN workshops w ON w.id=b.workshop_id
            WHERE ml.media_id=? AND ml.entity_type='BATCH'
            UNION ALL
            SELECT b.id,b.visibility,b.public_code,b.share_token,
                (NOT b.hidden AND w.approved AND w.locked_at IS NULL)
            FROM media_links ml JOIN batch_milestones bm ON ml.entity_id=bm.id
            JOIN batches b ON b.id=bm.batch_id JOIN workshops w ON w.id=b.workshop_id
            WHERE ml.media_id=? AND ml.entity_type='BATCH_MILESTONE'
            UNION ALL
            SELECT NULL,'PUBLIC',NULL,NULL,(w.approved AND w.locked_at IS NULL)
            FROM media_links ml JOIN workshops w ON w.id=ml.entity_id
            WHERE ml.media_id=? AND ml.entity_type='WORKSHOP'
            UNION ALL
            SELECT NULL,'PUBLIC',NULL,NULL,(w.approved AND w.locked_at IS NULL)
            FROM workshops w WHERE w.cover_media_id=?
            UNION ALL
            SELECT NULL,'PUBLIC',NULL,NULL,(NOT p.hidden AND w.approved AND w.locked_at IS NULL)
            FROM media_links ml JOIN products p ON p.id=ml.entity_id JOIN workshops w ON w.id=p.workshop_id
            WHERE ml.media_id=? AND ml.entity_type='PRODUCT'
            UNION ALL
            SELECT NULL,'PUBLIC',NULL,NULL,(NOT p.hidden AND w.approved AND w.locked_at IS NULL)
            FROM media_links ml JOIN process_steps st ON st.id=ml.entity_id
            JOIN products p ON p.id=st.product_id JOIN workshops w ON w.id=p.workshop_id
            WHERE ml.media_id=? AND ml.entity_type='PROCESS_STEP'
            UNION ALL
            SELECT NULL,'PUBLIC',NULL,NULL,(w.approved AND w.locked_at IS NULL)
            FROM media_links ml JOIN certificates c ON c.id=ml.entity_id JOIN workshops w ON w.id=c.workshop_id
            WHERE ml.media_id=? AND ml.entity_type='CERTIFICATE'
            UNION ALL
            SELECT NULL,'PUBLIC',NULL,NULL,(NOT n.hidden AND n.published_at IS NOT NULL AND n.published_at<=now())
            FROM media_links ml JOIN news_posts n ON n.id=ml.entity_id
            WHERE ml.media_id=? AND ml.entity_type='NEWS'
            """, (rs,row) -> new MediaUse(rs.getObject("batch_id",Long.class),rs.getString("visibility"),
                rs.getString("public_code"),rs.getString("share_token"),rs.getBoolean("active")),
                id,id,id,id,id,id,id,id);
    }

    private ApiException conflict(String message) {
        return new ApiException(HttpStatus.CONFLICT,"MEDIA_PRIVACY_CONFLICT",message);
    }
    public void preparePublicCover(long id) {
        lockMutations();
        if (findById(id).isEmpty()) throw conflict("Ảnh không tồn tại.");
        if (!referenceRequests(id).isEmpty() || uses(id).stream().anyMatch(u -> "PRIVATE".equals(u.visibility())))
            throw conflict("Ảnh đang gắn nội dung riêng tư. Hãy upload bản khác cho nội dung công khai.");
        markPublic(id);
    }
    private void markPublic(long id) { db.update("UPDATE media SET ever_public=TRUE WHERE id=?",id); }
    private boolean wasPublic(long id) {
        return Boolean.TRUE.equals(db.queryForObject("SELECT ever_public FROM media WHERE id=?",Boolean.class,id));
    }
    private Long privateBatch(String type,long id) {
        List<Long> ids;
        if ("BATCH".equals(type)) ids=db.queryForList(
            "SELECT id FROM batches WHERE id=? AND visibility='PRIVATE'",Long.class,id);
        else if ("BATCH_MILESTONE".equals(type)) ids=db.queryForList("""
            SELECT b.id FROM batch_milestones bm JOIN batches b ON b.id=bm.batch_id
            WHERE bm.id=? AND b.visibility='PRIVATE'
            """,Long.class,id);
        else return null;
        return ids.isEmpty() ? null : ids.get(0);
    }
    private List<Long> entityMedia(String type,long id) {
        return db.queryForList("SELECT media_id FROM media_links WHERE entity_type=? AND entity_id=? ORDER BY media_id",Long.class,type,id);
    }
    private void compatible(long mediaId,Long targetBatch,boolean retainedPrivate) {
        if (findById(mediaId).isEmpty()) throw conflict("Ảnh không tồn tại hoặc đã bị xóa.");
        var uses=uses(mediaId);
        if(!referenceRequests(mediaId).isEmpty()) throw conflict("Ảnh tham khảo RFQ không dùng chung nội dung khác.");
        if (targetBatch==null) {
            if (uses.stream().anyMatch(u -> "PRIVATE".equals(u.visibility())))
                throw conflict("Không dùng chung ảnh của lô riêng tư với nội dung công khai.");
        } else {
            if (uses.stream().anyMatch(u -> !"PRIVATE".equals(u.visibility()) || !targetBatch.equals(u.batchId())))
                throw conflict("Ảnh đã gắn nội dung công khai hoặc một lô riêng tư khác.");
            if (!retainedPrivate && wasPublic(mediaId))
                throw conflict("Ảnh từng công khai; hãy upload ảnh mới để dùng riêng tư.");
        }
    }
    public void replaceLinks(String type,long id,List<Long> ids) {
        lockMutations();
        if (ids.size()>10 || new HashSet<>(ids).size()!=ids.size() || ids.stream().anyMatch(x -> x==null || x<=0))
            throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_INPUT","Danh sách ảnh tối đa 10 id hợp lệ, không trùng.");
        Long batch=privateBatch(type,id);
        Set<Long> retained=new HashSet<>(entityMedia(type,id));
        // Kiểm trước DELETE để biết ảnh legacy nào thực sự được giữ trong cùng entity private.
        for (Long mediaId:ids) compatible(mediaId,batch,batch!=null && retained.contains(mediaId));
        db.update("DELETE FROM media_links WHERE entity_type=? AND entity_id=?",type,id);
        for(int i=0;i<ids.size();i++) {
            long mediaId=ids.get(i);
            db.update("INSERT INTO media_links(media_id,entity_type,entity_id,position) VALUES (?,?,?,?)",mediaId,type,id,i);
            if(batch==null) markPublic(mediaId);
        }
    }

    /** Kiểm TRƯỚC đổi visibility, bao gồm ảnh mốc được giữ lại. */
    public void assertVisibilityChange(long batchId,String next,List<Long> replacement) {
        lockMutations();
        String before=db.queryForObject("SELECT visibility FROM batches WHERE id=?",String.class,batchId);
        if (java.util.Objects.equals(before,next)) return;
        List<Long> ids=new java.util.ArrayList<>(replacement==null ? entityMedia("BATCH",batchId) : replacement);
        ids.addAll(db.queryForList("""
            SELECT ml.media_id FROM media_links ml JOIN batch_milestones bm ON bm.id=ml.entity_id
            WHERE ml.entity_type='BATCH_MILESTONE' AND bm.batch_id=?
            """,Long.class,batchId));
        for(Long mediaId:ids) {
            if(!referenceRequests(mediaId).isEmpty()) throw conflict("Ảnh đang thuộc yêu cầu báo giá riêng tư.");
            var otherUses=uses(mediaId).stream().filter(u -> !java.util.Objects.equals(u.batchId(),batchId)).toList();
            if("PRIVATE".equals(next)) {
                if(wasPublic(mediaId) || !otherUses.isEmpty()) throw conflict(
                    "Cần ảnh mới chưa công khai cho cả lô và mốc trước khi chuyển PRIVATE.");
            } else if(otherUses.stream().anyMatch(u -> "PRIVATE".equals(u.visibility())))
                throw conflict("Ảnh đang dùng ở lô riêng tư khác.");
        }
    }
    public void recordBatchPublicUse(long batchId) {
        // Gọi sau saveAndFlush visibility; bảo lưu lịch sử cho cả ảnh mốc.
        db.update("""
            UPDATE media SET ever_public=TRUE WHERE id IN (
                SELECT ml.media_id FROM media_links ml WHERE ml.entity_type='BATCH' AND ml.entity_id=?
                UNION SELECT ml.media_id FROM media_links ml JOIN batch_milestones bm ON bm.id=ml.entity_id
                    WHERE ml.entity_type='BATCH_MILESTONE' AND bm.batch_id=?)
              AND EXISTS(SELECT 1 FROM batches WHERE id=? AND visibility='PUBLIC')
            """,batchId,batchId,batchId);
    }

    /** Mỗi ảnh tham khảo thuộc tối đa một RFQ qua UNIQUE(media_id) của V10. */
    public List<Long> referenceRequests(long mediaId) {
        return db.queryForList("SELECT request_id FROM quote_request_media WHERE media_id=?",Long.class,mediaId);
    }
    public void replaceReferenceMedia(long requestId,long ownerId,List<Long> ids) {
        lockMutations();
        if(ids==null || ids.size()>10 || new HashSet<>(ids).size()!=ids.size() || ids.stream().anyMatch(x->x==null||x<=0))
            throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_INPUT","Tối đa 10 ảnh tham khảo không trùng.");
        for(Long mediaId:ids) {
            if(findById(mediaId).filter(m->m.ownerAccountId()==ownerId).isEmpty())
                throw new ApiException(HttpStatus.NOT_FOUND,"NOT_FOUND","Không tìm thấy ảnh.");
            var references=referenceRequests(mediaId);
            if(wasPublic(mediaId) || !uses(mediaId).isEmpty() || references.stream().anyMatch(id->id!=requestId))
                throw conflict("Ảnh tham khảo cần bản riêng chưa công khai và không thuộc nội dung khác.");
        }
        db.update("DELETE FROM quote_request_media WHERE request_id=?",requestId);
        for(int i=0;i<ids.size();i++) db.update("INSERT INTO quote_request_media(request_id,media_id,position) VALUES (?,?,?)",requestId,ids.get(i),i);
    }
    public List<MediaResponse> referenceImages(long requestId,String baseUrl) {
        return db.query("""
            SELECT m.id,m.width,m.height FROM quote_request_media rm JOIN media m ON m.id=rm.media_id
            WHERE rm.request_id=? ORDER BY rm.position
            """,(rs,row)-> {
                long id=rs.getLong("id");String prefix=baseUrl.replaceAll("/+$","")+"/api/media/"+id+"/";
                return new MediaResponse(id,prefix+"thumb",prefix+"medium",prefix+"large",rs.getInt("width"),rs.getInt("height"));
            },requestId);
    }

    public void enqueueDeletion(String key) {
        db.update("INSERT INTO media_file_deletions(storage_key) VALUES (?) ON CONFLICT DO NOTHING",key);
    }
    public List<String> pendingDeletions(int limit) {
        return db.queryForList("SELECT storage_key FROM media_file_deletions ORDER BY created_at,storage_key LIMIT ?",String.class,limit);
    }
    public void completeDeletion(String key) { db.update("DELETE FROM media_file_deletions WHERE storage_key=?",key); }
    public void failedDeletion(String key) {
        db.update("UPDATE media_file_deletions SET attempts=attempts+1,last_attempt_at=now() WHERE storage_key=?",key);
    }

    /** Lấy ảnh của một entity, sắp theo position. */
    public java.util.List<MediaResponse> findByEntity(String entityType, long entityId,
                                                      String baseUrl) {
        return db.query("""
            SELECT m.id, m.path_thumb, m.path_medium, m.path_large, m.width, m.height
            FROM media m JOIN media_links ml ON ml.media_id = m.id
            WHERE ml.entity_type = ? AND ml.entity_id = ?
            ORDER BY ml.position
            """,
                (rs, r) -> new vn.vcraft.backend.dto.MediaResponse(
                        rs.getLong("id"),
                        baseUrl + "/api/media/" + rs.getLong("id") + "/thumb",
                        baseUrl + "/api/media/" + rs.getLong("id") + "/medium",
                        baseUrl + "/api/media/" + rs.getLong("id") + "/large",
                        rs.getInt("width"), rs.getInt("height")),
                entityType, entityId);
    }
}
