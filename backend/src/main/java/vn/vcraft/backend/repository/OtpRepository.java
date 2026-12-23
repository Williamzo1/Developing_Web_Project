package vn.vcraft.backend.repository;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class OtpRepository {
    private final JdbcTemplate db;
    public OtpRepository(JdbcTemplate db) { this.db = db; }

    public Instant now() {
        Timestamp value = db.queryForObject("SELECT clock_timestamp()", Timestamp.class);
        if (value == null) throw new IllegalStateException("Không đọc được thời gian database.");
        return value.toInstant();
    }

    public record Otp(long id, String hash, String salt, Instant expiresAt,
                      Instant usedAt, Instant createdAt, int failedAttempts, String deliveryStatus) {}

    // Các thao tác OTP phải được service bao bằng transaction và khóa accounts trước.
    public Optional<Otp> latest(long accountId, String purpose) {
        return db.query("""
            SELECT id, otp_hash, otp_salt, expires_at, used_at, created_at,
                   failed_attempts, delivery_status
            FROM email_otps WHERE account_id=? AND purpose=?
            ORDER BY created_at DESC, id DESC LIMIT 1
            """, (rs, row) -> new Otp(rs.getLong("id"), rs.getString("otp_hash"),
                rs.getString("otp_salt"), rs.getTimestamp("expires_at").toInstant(),
                rs.getTimestamp("used_at") == null ? null : rs.getTimestamp("used_at").toInstant(),
                rs.getTimestamp("created_at").toInstant(), rs.getInt("failed_attempts"),
                rs.getString("delivery_status")), accountId, purpose).stream().findFirst();
    }

    public long countRecent(long accountId, String purpose, Instant since) {
        Long count = db.queryForObject("""
            SELECT count(*) FROM email_otps
            WHERE account_id=? AND purpose=? AND created_at > ?
            """, Long.class, accountId, purpose, Timestamp.from(since));
        return count == null ? 0 : count;
    }

    public void invalidateExisting(long accountId, String purpose) {
        db.update("""
            UPDATE email_otps SET used_at=clock_timestamp()
            WHERE account_id=? AND purpose=? AND used_at IS NULL
            """, accountId, purpose);
    }

    public long create(long accountId, String hash, String salt, String purpose,
                       Instant createdAt, Instant expiresAt) {
        Long id = db.queryForObject("""
            INSERT INTO email_otps(account_id,otp_hash,otp_salt,purpose,created_at,expires_at,delivery_status)
            VALUES (?,?,?,?,?,?,'PENDING') RETURNING id
            """, Long.class, accountId, hash, salt, purpose,
                Timestamp.from(createdAt), Timestamp.from(expiresAt));
        if (id == null) throw new IllegalStateException("Không tạo được mã xác thực.");
        return id;
    }

    public void finishDelivery(long otpId, boolean sent) {
        // Không kích hoạt lại mã đã bị resend hoặc verify khác vô hiệu.
        db.update("""
            UPDATE email_otps SET delivery_status=?,
                used_at=CASE WHEN ? THEN used_at ELSE clock_timestamp() END
            WHERE id=? AND delivery_status='PENDING' AND used_at IS NULL
            """, sent ? "SENT" : "FAILED", sent, otpId);
    }

    public void failedAttempt(long otpId, int attempts, Instant now) {
        db.update("""
            UPDATE email_otps SET failed_attempts=?,
                used_at=CASE WHEN ? >= 5 THEN ? ELSE used_at END WHERE id=?
            """, attempts, attempts, Timestamp.from(now), otpId);
    }

    public void use(long otpId, Instant now) {
        db.update("UPDATE email_otps SET used_at=? WHERE id=?", Timestamp.from(now), otpId);
    }

    /** Sliding window theo IP: khóa transaction hoạt động qua nhiều instance backend. */
    public boolean takeIpPermit(String ipHash, String operation, int limit) {
        db.queryForList("SELECT pg_advisory_xact_lock(hashtextextended(?,0))", operation + ":" + ipHash);
        Instant now = now();
        Long count = db.queryForObject("""
            SELECT count(*) FROM auth_otp_ip_events
            WHERE ip_hash=? AND operation=? AND created_at > ?
            """, Long.class, ipHash, operation, Timestamp.from(now.minusSeconds(3600)));
        if (count != null && count >= limit) return false;
        db.update("INSERT INTO auth_otp_ip_events(ip_hash,operation,created_at) VALUES (?,?,?)",
                ipHash, operation, Timestamp.from(now));
        // IP chỉ lưu băm; giới hạn thời gian lưu và giữ index theo created_at để dọn.
        db.update("DELETE FROM auth_otp_ip_events WHERE created_at < ?",
                Timestamp.from(now.minusSeconds(86400)));
        return true;
    }
}
