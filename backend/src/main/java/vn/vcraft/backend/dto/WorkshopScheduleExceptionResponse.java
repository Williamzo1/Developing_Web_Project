package vn.vcraft.backend.dto;
import java.time.LocalDate;
import java.util.List;
public record WorkshopScheduleExceptionResponse(Long id,LocalDate date,String mode,String reason,
                                                List<WorkshopTimeRangeResponse> hours) {}
