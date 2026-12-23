package vn.vcraft.backend.dto;

import jakarta.validation.constraints.*;
import vn.vcraft.backend.validation.Utf8Bytes;
import java.util.List;
import java.math.BigDecimal;
import java.time.*;

public record FeaturedInput(
    @Size(max=3) List<@NotNull @Positive Long> workshopIds,
    @Size(max=6) List<@NotNull @Positive Long> productIds,
    @Size(max=FeaturedInput.MAX_BATCHES) List<@NotNull @Positive Long> batchIds
) {
    /** Số lô nổi bật tối đa; dùng chung cho Admin và trang chủ. */
    public static final int MAX_BATCHES = 8;
}
