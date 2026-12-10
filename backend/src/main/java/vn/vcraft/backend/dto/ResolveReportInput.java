package vn.vcraft.backend.dto;

import jakarta.validation.constraints.*;

public record ResolveReportInput(
        @NotBlank @Pattern(regexp = "HIDE|DISMISS") String action,
        @NotNull @PositiveOrZero Integer version,
        @NotBlank @Size(max = 1000) String note
) {
    public ResolveReportInput { note = note == null ? null : note.strip(); }
}
