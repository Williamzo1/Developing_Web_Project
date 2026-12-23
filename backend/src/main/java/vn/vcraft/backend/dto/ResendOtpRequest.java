package vn.vcraft.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ResendOtpRequest(
    @NotBlank @Size(min=3,max=60) @Pattern(regexp="^[a-z0-9-]{3,60}$") String username) {}
