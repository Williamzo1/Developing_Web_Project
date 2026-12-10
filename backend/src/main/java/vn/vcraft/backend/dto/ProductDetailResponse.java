package vn.vcraft.backend.dto;

import jakarta.validation.constraints.*;
import vn.vcraft.backend.validation.Utf8Bytes;
import java.util.List;
import java.math.BigDecimal;
import java.time.*;

public record ProductDetailResponse(
    Long id, String slug, String name,
    String workshopSlug, String workshopName,
    String categoryName,
    String description,
    BigDecimal referencePrice,  // Public: null khi ẩn; API quản lý của chủ xưởng trả giá đã lưu.
    Boolean priceVisible,
    List<String> tags,
    List<MediaResponse> images,
    List<StepResponse> steps,
    List<BatchSummaryResponse> publicBatches,
    String imageUrl,
    Long categoryId, List<Long> tagIds, Boolean hidden
) {
    @com.fasterxml.jackson.annotation.JsonProperty("workshop") public String workshop() { return workshopName; }
    @com.fasterxml.jackson.annotation.JsonProperty("category") public String category() { return categoryName; }
}
