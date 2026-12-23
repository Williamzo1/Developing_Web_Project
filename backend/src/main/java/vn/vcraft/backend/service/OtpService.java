package vn.vcraft.backend.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import vn.vcraft.backend.dto.OtpDeliveryResponse;
import vn.vcraft.backend.exception.ApiException;
import vn.vcraft.backend.repository.AccountRepository;
import vn.vcraft.backend.repository.OtpRepository;

@Service
public class OtpService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String PURPOSE = "EMAIL_VERIFY";
    private static final int MINUTES = 15;
    private final JavaMailSender mailer;
    private final OtpRepository otps;
    private final AccountRepository accounts;
    private final TransactionTemplate tx;
    @Value("${spring.mail.username:}")
    private String fromAddress = "";

    public OtpService(JavaMailSender mailer, OtpRepository otps, AccountRepository accounts,
                      PlatformTransactionManager transactionManager) {
        this.mailer = mailer;
        this.otps = otps;
        this.accounts = accounts;
        this.tx = new TransactionTemplate(transactionManager);
        // Các counter phải commit kể cả khi bước gọi sau trả lỗi nghiệp vụ.
        tx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        tx.setIsolationLevel(TransactionDefinition.ISOLATION_READ_COMMITTED);
    }

    public void requireIpPermit(String remoteAddress, boolean verifying) {
        // Chỉ dùng remoteAddr đã được servlet/trusted proxy xác lập; không đọc X-Forwarded-For tùy ý.
        String ipHash = sha256("vcraft-otp-ip:" + remoteAddress);
        Boolean allowed = tx.execute(status -> otps.takeIpPermit(ipHash,
                verifying ? "VERIFY" : "SEND", verifying ? 100 : 20));
        if (!Boolean.TRUE.equals(allowed)) throw error(HttpStatus.TOO_MANY_REQUESTS,
                "OTP_IP_RATE_LIMITED", "Quá nhiều yêu cầu xác thực từ kết nối này. Vui lòng thử lại sau.");
    }

    private record Issued(long id, String otp, String email) {}

    public OtpDeliveryResponse sendEmailOtp(long accountId) {
        Issued issued = tx.execute(status -> {
            var account = accounts.lockBuyerEmail(accountId).orElseThrow(() -> error(
                    HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy tài khoản Buyer."));
            if (account.emailVerified()) throw error(HttpStatus.BAD_REQUEST,
                    "ALREADY_VERIFIED", "Email đã được xác thực.");
            if (account.email() == null || account.email().isBlank()) throw error(
                    HttpStatus.BAD_REQUEST, "EMAIL_REQUIRED", "Tài khoản chưa có email nhận mã.");
            Instant now = otps.now();
            var previous = otps.latest(accountId, PURPOSE);
            if (previous.isPresent() && previous.get().createdAt().plusSeconds(60).isAfter(now))
                throw error(HttpStatus.TOO_MANY_REQUESTS, "OTP_COOLDOWN",
                        "Vui lòng chờ đủ 60 giây từ lần gửi trước.");
            if (otps.countRecent(accountId, PURPOSE, now.minusSeconds(3600)) >= 5)
                throw error(HttpStatus.TOO_MANY_REQUESTS, "OTP_SEND_LIMITED",
                        "Đã đạt 5 lần gửi mã trong một giờ. Vui lòng thử lại sau.");
            String otp = String.format(Locale.ROOT, "%06d", RANDOM.nextInt(1_000_000));
            // Tránh gửi lại đúng mã ngay trước đó dù RNG trùng ngẫu nhiên.
            while (previous.isPresent()
                    && sha256(previous.get().salt() + ":" + otp).equals(previous.get().hash()))
                otp = String.format(Locale.ROOT, "%06d", RANDOM.nextInt(1_000_000));
            String salt = UUID.randomUUID().toString().replace("-", "");
            otps.invalidateExisting(accountId, PURPOSE);
            long id = otps.create(accountId, sha256(salt + ":" + otp), salt, PURPOSE,
                    now, now.plusSeconds(MINUTES * 60L));
            return new Issued(id, otp, account.email());
        });
        if (issued == null) throw new IllegalStateException("Không tạo được mã xác thực.");
        // SMTP ở ngoài transaction: tài khoản và reservation đã commit, không giữ khóa khi chờ mail.
        var message = new SimpleMailMessage();
        if (!fromAddress.isBlank()) message.setFrom(fromAddress);
        message.setTo(issued.email());
        message.setSubject("[vCraft] Mã xác thực email");
        message.setText("Mã xác thực của bạn là: " + issued.otp()
                + "\nMã có hiệu lực trong 15 phút. Chỉ dùng mã trong email mới nhất."
                + "\nNếu bạn không yêu cầu, hãy bỏ qua email này.");
        boolean sent;
        try {
            mailer.send(message);
            sent = true;
        } catch (MailException ex) {
            sent = false;
            // Không log exception SMTP, địa chỉ, OTP hoặc thông tin đăng nhập.
            LoggerFactory.getLogger(OtpService.class).warn("SMTP không nhận thư OTP; cho phép gửi lại theo giới hạn.");
        }
        boolean deliverySucceeded = sent;
        tx.executeWithoutResult(status -> otps.finishDelivery(issued.id(), deliverySucceeded));
        return new OtpDeliveryResponse(sent ? "SENT" : "FAILED", 60,
                sent ? "SMTP đã nhận thư xác thực. Vui lòng kiểm tra Inbox và Spam."
                     : "Chưa gửi được thư xác thực. Tài khoản vẫn được giữ; vui lòng gửi lại sau 60 giây.");
    }

    public void verifyEmail(long accountId, String otp) {
        // Trả lỗi RA NGOÀI transaction rồi mới throw: số lần sai không bị rollback.
        ApiException failure = tx.execute(status -> {
            var account = accounts.lockBuyerEmail(accountId).orElse(null);
            if (account == null) return error(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy tài khoản Buyer.");
            if (account.emailVerified()) return error(HttpStatus.BAD_REQUEST,
                    "ALREADY_VERIFIED", "Email đã được xác thực trước đó.");
            var optional = otps.latest(accountId, PURPOSE);
            if (optional.isEmpty()) return invalid();
            var current = optional.get();
            Instant now = otps.now();
            if (current.failedAttempts() >= 5) return exhausted();
            if (current.usedAt() != null || !current.expiresAt().isAfter(now)) return invalid();
            if ("PENDING".equals(current.deliveryStatus())) return error(HttpStatus.CONFLICT,
                    "OTP_NOT_READY", "Đang gửi mã xác thực. Vui lòng thử lại sau.");
            if (!"SENT".equals(current.deliveryStatus())) return invalid();
            String suppliedHash = sha256(current.salt() + ":" + otp);
            if (!MessageDigest.isEqual(current.hash().getBytes(StandardCharsets.US_ASCII),
                    suppliedHash.getBytes(StandardCharsets.US_ASCII))) {
                int attempts = current.failedAttempts() + 1;
                otps.failedAttempt(current.id(), attempts, now);
                return attempts >= 5 ? exhausted() : invalid();
            }
            otps.use(current.id(), now);
            accounts.markEmailVerified(accountId);
            return null;
        });
        if (failure != null) throw failure;
    }

    private static ApiException invalid() {
        return error(HttpStatus.BAD_REQUEST, "INVALID_OTP", "Mã xác thực không đúng hoặc đã hết hạn.");
    }
    private static ApiException exhausted() {
        return error(HttpStatus.TOO_MANY_REQUESTS, "OTP_ATTEMPTS_EXCEEDED",
                "Mã đã bị vô hiệu sau 5 lần nhập sai. Vui lòng yêu cầu mã mới.");
    }
    private static ApiException error(HttpStatus status, String code, String message) {
        return new ApiException(status, code, message);
    }
    private static String sha256(String input) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
