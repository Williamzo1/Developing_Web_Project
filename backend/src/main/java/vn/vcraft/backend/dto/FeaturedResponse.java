package vn.vcraft.backend.dto;
import java.util.List;
public record FeaturedResponse(List<Long> workshopIds,List<Long> productIds,List<Long> batchIds) {}
