package vn.vcraft.backend.dto;

import jakarta.validation.constraints.*;

public record CreateReportInput(
        @NotBlank @Pattern(regexp = "PRODUCT|BATCH|NEWS") String targetType,
        @NotNull @Positive Long targetId,
        @NotBlank @Size(max = 2000) String reason
) {
    public CreateReportInput { reason = reason == null ? null : reason.strip(); }
}
