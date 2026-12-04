package vn.vcraft.backend.dto;
import java.time.LocalDate;
public record WorkshopClosureResponse(Long id,LocalDate closedOn,String reason) {}
