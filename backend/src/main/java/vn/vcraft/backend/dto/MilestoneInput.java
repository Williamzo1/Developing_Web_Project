package vn.vcraft.backend.dto;

import jakarta.validation.constraints.*;
import vn.vcraft.backend.validation.Utf8Bytes;
import java.util.List;
import java.math.BigDecimal;
import java.time.*;

public record MilestoneInput(
    @NotBlank @Size(max=200) String title,
    @Size(max=2000) String note,
    @NotNull LocalDate happenedOn,
    @Positive Long processStepId,         // nullable — liên kết với công đoạn sản phẩm
    @Size(max=10) List<@NotNull @Positive Long> mediaIds,
    @Positive Long id
) {
    public MilestoneInput(String title,String note,LocalDate happenedOn,Long processStepId,List<Long> mediaIds) {
        this(title,note,happenedOn,processStepId,mediaIds,null);
    }
    public MilestoneInput { title=title==null?null:title.trim(); }
}
