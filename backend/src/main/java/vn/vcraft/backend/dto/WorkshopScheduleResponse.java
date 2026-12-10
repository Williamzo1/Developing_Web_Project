package vn.vcraft.backend.dto;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
public record WorkshopScheduleResponse(
    Long workshopId,String timeZone,Instant evaluatedAt,LocalDate today,
    boolean acceptsVisitors,boolean openNow,String source,
    List<WorkshopHourResponse> weeklyHours,List<WorkshopTimeRangeResponse> effectiveHours,
    List<WorkshopScheduleExceptionResponse> exceptions) {}
