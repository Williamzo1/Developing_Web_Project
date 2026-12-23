package vn.vcraft.backend.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.service.AuthService;

@RestController
@RequestMapping("/api")
class AuthController {
    private final AuthService auth;
    AuthController(AuthService auth) { this.auth = auth; }

    @PostMapping("/login")
    LoginResponse login(@Valid @RequestBody LoginRequest input) { return auth.login(input); }

    @GetMapping("/me")
    CurrentUserResponse me(@AuthenticationPrincipal Actor actor) { return auth.me(actor); }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@RequestHeader("Authorization") String authorization) { auth.logout(authorization); }

    @PostMapping("/me/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changePassword(@AuthenticationPrincipal Actor actor,
                        @RequestHeader("Authorization") String authorization,
                        @Valid @RequestBody ChangePasswordRequest input) {
        auth.changePassword(actor, authorization, input);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    RegisterResponse register(@Valid @RequestBody RegisterRequest input, HttpServletRequest request) {
        return auth.register(input, request.getRemoteAddr());
    }

    @PostMapping("/register/verify-email")
    @ResponseStatus(HttpStatus.OK)
    void verifyEmail(@Valid @RequestBody VerifyEmailRequest input, HttpServletRequest request) {
        auth.verifyEmail(input, request.getRemoteAddr());
    }

    @PostMapping("/register/resend-otp")
    OtpDeliveryResponse resendOtp(@Valid @RequestBody ResendOtpRequest input, HttpServletRequest request) {
        return auth.resendOtp(input, request.getRemoteAddr());
    }
}
