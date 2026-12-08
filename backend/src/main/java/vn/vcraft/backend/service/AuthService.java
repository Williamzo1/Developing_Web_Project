package vn.vcraft.backend.service;

import java.util.UUID;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.exception.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.validation.annotation.Validated;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import vn.vcraft.backend.dto.LoginRequest;
import vn.vcraft.backend.dto.LoginResponse;
import vn.vcraft.backend.repository.AccountRepository;
import vn.vcraft.backend.security.BearerTokens;
import static org.springframework.http.HttpStatus.*;

@Service
@Validated
public class AuthService {
    private final AccountRepository accounts;
    private final BCryptPasswordEncoder passwords;
    private final String dummyHash;
    private final OtpService otpService;
    private final TransactionTemplate tx;

    public AuthService(AccountRepository accounts, BCryptPasswordEncoder passwords, OtpService otpService, PlatformTransactionManager manager) {
        this.tx = new TransactionTemplate(manager);
        this.accounts = accounts;
        this.otpService = otpService;
        this.passwords = passwords;
        this.dummyHash = passwords.encode(UUID.randomUUID().toString());
    }

    public LoginResponse login(@NotNull @Valid LoginRequest input) {
        // Kiểm hash và tạo session trong cùng khóa với đổi mật khẩu.
        // Nếu login xong trước thì session bị thu hồi; nếu chạy sau thì phải dùng mật khẩu mới.
        return tx.execute(status -> {
            var credentials = accounts.lockActiveCredentials(input.username());
            String expected = credentials.map(AccountRepository.Credentials::passwordHash).orElse(dummyHash);
            if (!passwords.matches(input.password(), expected) || credentials.isEmpty()) {
                throw new ResponseStatusException(UNAUTHORIZED, "Thông tin đăng nhập không hợp lệ");
            }
            var account = credentials.get();
            String token = UUID.randomUUID().toString() + UUID.randomUUID();
            accounts.createSession(account.id(), BearerTokens.hash(token));
            return new LoginResponse(token, account.role());
        });
    }

    public void changePassword(Actor actor, String authorization,
                               @NotNull @Valid ChangePasswordRequest input) {
        String tokenHash = BearerTokens.extract(authorization).map(BearerTokens::hash)
                .orElseThrow(() -> new ApiException(UNAUTHORIZED, "UNAUTHENTICATED", "Vui lòng đăng nhập."));
        tx.executeWithoutResult(status -> {
            var credentials = accounts.lockCredentials(actor.id()).orElseThrow(() -> new ApiException(
                    UNAUTHORIZED, "UNAUTHENTICATED", "Phiên đăng nhập không còn hợp lệ."));
            // Filter có thể đã đọc token trước khi một request khác thu hồi nó.
            // Đọc lại sau khóa account để không dùng Actor cũ làm bằng chứng phiên còn hiệu lực.
            var currentActor = accounts.findActiveSession(tokenHash).orElseThrow(() -> new ApiException(
                    UNAUTHORIZED, "UNAUTHENTICATED", "Phiên đăng nhập không còn hợp lệ."));
            if (currentActor.id() != actor.id()) throw new ApiException(
                    UNAUTHORIZED, "UNAUTHENTICATED", "Phiên đăng nhập không còn hợp lệ.");
            if (!passwords.matches(input.currentPassword(), credentials.passwordHash())) throw new ApiException(
                    BAD_REQUEST, "CURRENT_PASSWORD_INVALID", "Mật khẩu hiện tại không đúng.");
            if (passwords.matches(input.newPassword(), credentials.passwordHash())) throw new ApiException(
                    BAD_REQUEST, "PASSWORD_UNCHANGED", "Mật khẩu mới phải khác mật khẩu hiện tại.");
            accounts.updatePassword(actor.id(), passwords.encode(input.newPassword()));
            accounts.revokeAllSessions(actor.id());
        });
    }

    public void logout(String authorization) {
        BearerTokens.extract(authorization).ifPresent(token -> accounts.revokeSession(BearerTokens.hash(token)));
    }

    public CurrentUserResponse me(Actor actor) {
        return accounts.profile(actor.id()).orElseThrow(() -> new ApiException(
                UNAUTHORIZED, "UNAUTHENTICATED", "Phiên đăng nhập không còn hợp lệ."));
    }

    public RegisterResponse register(@NotNull @Valid RegisterRequest input, String remoteAddress) {
        otpService.requireIpPermit(remoteAddress, false);
        String email = input.email().trim().toLowerCase(java.util.Locale.ROOT);
        if (accounts.existsByUsername(input.username())) throw new ApiException(CONFLICT,
                "DATA_CONFLICT", "Tên đăng nhập đã được sử dụng.");
        if (accounts.existsByEmail(email)) throw new ApiException(CONFLICT,
                "DATA_CONFLICT", "Email đã được đăng ký.");
        String hash = passwords.encode(input.password());
        Long accountId = tx.execute(status -> accounts.createBuyer(input.username(), hash,
                input.displayName().trim(), email, input.phone().trim()));
        if (accountId == null) throw new IllegalStateException("Không tạo được tài khoản.");
        var delivery = otpService.sendEmailOtp(accountId);
        return new RegisterResponse(accountId, input.username(), input.displayName().trim(), email,
                false, "Tạo tài khoản thành công. " + delivery.message(),
                delivery.emailDeliveryStatus(), delivery.retryAfterSeconds());
    }

    public void verifyEmail(@NotNull @Valid VerifyEmailRequest input, String remoteAddress) {
        otpService.requireIpPermit(remoteAddress, true);
        var info = accounts.findEmailInfo(input.username()).orElseThrow(() -> new ApiException(
                NOT_FOUND, "NOT_FOUND", "Không tìm thấy tài khoản Buyer."));
        otpService.verifyEmail(info.id(), input.otp());
    }

    public OtpDeliveryResponse resendOtp(@NotNull @Valid ResendOtpRequest input, String remoteAddress) {
        otpService.requireIpPermit(remoteAddress, false);
        var info = accounts.findEmailInfo(input.username()).orElseThrow(() -> new ApiException(
                NOT_FOUND, "NOT_FOUND", "Không tìm thấy tài khoản Buyer."));
        var delivery = otpService.sendEmailOtp(info.id());
        if ("FAILED".equals(delivery.emailDeliveryStatus())) throw new ApiException(
                SERVICE_UNAVAILABLE, "OTP_DELIVERY_FAILED", delivery.message());
        return delivery;
    }
}
