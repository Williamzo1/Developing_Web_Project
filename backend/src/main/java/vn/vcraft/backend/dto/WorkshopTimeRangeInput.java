package vn.vcraft.backend.dto;
import jakarta.validation.constraints.*;

public record WorkshopTimeRangeInput(
    @NotBlank @Pattern(regexp="(?:[01][0-9]|2[0-3]):[0-5][0-9]") String openTime,
    @NotBlank @Pattern(regexp="(?:(?:[01][0-9]|2[0-3]):[0-5][0-9]|24:00)") String closeTime) {}
