package vn.vcraft.backend.dto;

import jakarta.validation.constraints.*;
import vn.vcraft.backend.validation.Utf8Bytes;
import java.util.List;
import java.math.BigDecimal;
import java.time.*;

public record ProductCreateInput(
    @NotBlank @Size(max=160) String name,
    @NotNull @Positive Long categoryId,
    @Size(max=5000) String description,
    @DecimalMin(value="0", inclusive=false) @Digits(integer=13,fraction=2) BigDecimal referencePrice,
    Boolean priceVisible,
    @Size(max=20) List<@NotNull @Positive Long> tagIds,
    @Size(max=10) List<@NotNull @Positive Long> mediaIds
) {
    public ProductCreateInput { name=name==null?null:name.trim(); }
}
