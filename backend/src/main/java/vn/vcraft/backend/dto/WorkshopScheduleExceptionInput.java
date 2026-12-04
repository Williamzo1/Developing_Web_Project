package vn.vcraft.backend.dto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record WorkshopScheduleExceptionInput(
    @NotNull @Pattern(regexp="OPEN|CLOSED") String mode,
    @Size(max=200) String reason,
    @Size(max=24) List<@NotNull @Valid WorkshopTimeRangeInput> hours) {
    public WorkshopScheduleExceptionInput {
        hours=hours==null ? List.of() : hours;
    }
}
