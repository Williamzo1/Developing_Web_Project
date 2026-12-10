package vn.vcraft.backend.repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import vn.vcraft.backend.dto.*;

@Repository
public class ReportRepository {
    private final JdbcTemplate db;
    public ReportRepository(JdbcTemplate db) { this.db = db; }

    public record Target(String title, String path) {}

    /** Public eligibility giống catalog/landing/news; không nhận share token cho lô PRIVATE. */
    public Optional<Target> publicTarget(String type, long id) {
        String sql = switch (type) {
            case "PRODUCT" -> """
                SELECT p.name AS title, '/api/products/' || p.slug AS path
                FROM products p JOIN workshops w ON w.id=p.workshop_id
                WHERE p.id=? AND NOT p.hidden AND w.approved AND w.locked_at IS NULL
                """;
            case "BATCH" -> """
                SELECT COALESCE(NULLIF(b.name,''),b.code) AS title, '/api/batches/' || b.public_code AS path
                FROM batches b JOIN workshops w ON w.id=b.workshop_id
                WHERE b.id=? AND NOT b.hidden AND b.visibility='PUBLIC' AND w.approved AND w.locked_at IS NULL
                """;
            case "NEWS" -> """
                SELECT title, '/api/news/' || slug AS path FROM news_posts
                WHERE id=? AND NOT hidden AND published_at IS NOT NULL AND published_at<=CURRENT_TIMESTAMP
                """;
            default -> throw new IllegalArgumentException("Loại nội dung không hợp lệ.");
        };
        return db.query(sql, (rs,row) -> new Target(rs.getString("title"),rs.getString("path")),id)
                .stream().findFirst();
    }

    public boolean pendingExists(String reporterKey, String type, long id) {
        Long count=db.queryForObject("""
            SELECT count(*) FROM content_reports
            WHERE reporter_key=? AND target_type=? AND target_id=? AND status='PENDING'
            """, Long.class,reporterKey,type,id);
        return count!=null && count>0;
    }

    /** Gọi sau media mutation lock: count + insert được tuần tự hóa qua các instance. */
    public long countRecent(String reporterKey) {
        Long count=db.queryForObject("""
            SELECT count(*) FROM content_reports
            WHERE reporter_key=? AND created_at>clock_timestamp()-interval '1 hour'
            """,Long.class,reporterKey);
        return count==null?0:count;
    }

    public ReportReceipt create(String type, long targetId, Target target,
                                Long accountId, String reporterKey, String reason) {
        return db.queryForObject("""
            INSERT INTO content_reports(target_type,target_id,product_id,batch_id,news_id,
                target_title,target_path,reporter_account_id,reporter_key,reason)
            VALUES (?,?,?,?,?,?,?,?,?,?) RETURNING id,status,created_at
            """, (rs,row) -> new ReportReceipt(rs.getLong("id"),rs.getString("status"),
                rs.getTimestamp("created_at").toInstant()), type,targetId,
                "PRODUCT".equals(type)?targetId:null,"BATCH".equals(type)?targetId:null,
                "NEWS".equals(type)?targetId:null,target.title(),target.path(),accountId,reporterKey,reason);
    }

    public Optional<AdminReportResponse> detail(long id, boolean lock) {
        return db.query("SELECT * FROM content_reports WHERE id=?"+(lock?" FOR UPDATE":""),
                (rs,row) -> map(rs),id).stream().findFirst();
    }

    public PageResponse<AdminReportResponse> list(ReportQuery query) {
        StringBuilder where=new StringBuilder(" WHERE 1=1");
        List<Object> args=new ArrayList<>();
        if(query.getStatus()!=null) { where.append(" AND status=?");args.add(query.getStatus()); }
        if(query.getTargetType()!=null) { where.append(" AND target_type=?");args.add(query.getTargetType()); }
        Long count=db.queryForObject("SELECT count(*) FROM content_reports"+where,Long.class,args.toArray());
        List<Object> pageArgs=new ArrayList<>(args);pageArgs.add(query.getSize());pageArgs.add((long)query.getPage()*query.getSize());
        List<AdminReportResponse> rows=db.query("SELECT * FROM content_reports"+where+
                " ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?",(rs,row) -> map(rs),pageArgs.toArray());
        return PageResponse.of(rows,query.getPage(),query.getSize(),count==null?0:count);
    }

    public void resolve(long id, int version, long adminId, String status, String note) {
        if(db.update("""
            UPDATE content_reports SET status=?,resolution_note=?,resolved_by=?,
                resolved_at=clock_timestamp(),version=version+1
            WHERE id=? AND status='PENDING' AND version=?
            """,status,note,adminId,id,version)!=1)
            throw new IllegalStateException("Báo cáo đã thay đổi trong transaction có khóa.");
    }

    private AdminReportResponse map(ResultSet rs) throws SQLException {
        Instant resolved=rs.getTimestamp("resolved_at")==null?null:rs.getTimestamp("resolved_at").toInstant();
        // FK SET NULL phản ánh target đã bị xóa, không query mỗi item (tránh N+1).
        boolean exists=rs.getObject(switch(rs.getString("target_type")) {
            case "PRODUCT" -> "product_id";case "BATCH" -> "batch_id";default -> "news_id";
        })!=null;
        return new AdminReportResponse(rs.getLong("id"),rs.getString("target_type"),rs.getLong("target_id"),
                rs.getString("target_title"),rs.getString("target_path"),exists,
                rs.getObject("reporter_account_id",Long.class),rs.getString("reason"),rs.getString("status"),
                rs.getInt("version"),rs.getTimestamp("created_at").toInstant(),resolved,
                rs.getObject("resolved_by",Long.class),rs.getString("resolution_note"));
    }
}
