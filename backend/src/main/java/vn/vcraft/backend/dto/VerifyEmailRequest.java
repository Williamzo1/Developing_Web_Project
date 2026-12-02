package vn.vcraft.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record VerifyEmailRequest(
    @NotBlank @Size(min=3,max=60) @Pattern(regexp="^[a-z0-9-]{3,60}$") String username,
    @NotBlank @Pattern(regexp="[0-9]{6}", message="OTP phải là 6 chữ số.") String otp) {}
