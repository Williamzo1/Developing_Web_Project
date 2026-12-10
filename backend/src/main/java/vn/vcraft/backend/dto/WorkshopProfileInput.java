package vn.vcraft.backend.dto;

import jakarta.validation.constraints.*;
import vn.vcraft.backend.validation.Utf8Bytes;
import java.util.List;
import java.math.BigDecimal;
import java.time.*;

public record WorkshopProfileInput(
    @NotBlank @Size(max=160) String name,
    @Size(max=5000) String description,
    @Size(max=5000) String familyHistory,
    @Size(max=500) String address,
    @DecimalMin("-90") @DecimalMax("90") BigDecimal latitude,
    @DecimalMin("-180") @DecimalMax("180") BigDecimal longitude,
    @Email @Size(max=254) String contactEmail,
    @Pattern(regexp="^[+]?[0-9]{7,20}$", message="Số điện thoại gồm 7–20 chữ số, có thể bắt đầu bằng +.") String phone,
    @Size(max=500) String facebookUrl,
    Boolean acceptsVisitors,
    @Positive Long coverMediaId,
    @Size(max=10) List<@NotNull @Positive Long> mediaIds       // thứ tự ảnh xưởng
) {
    public WorkshopProfileInput {
        name=name==null ? null : name.trim();
        contactEmail=blankToNull(contactEmail);
        if(contactEmail!=null) contactEmail=contactEmail.toLowerCase(java.util.Locale.ROOT);
        facebookUrl=blankToNull(facebookUrl);
        phone=blankToNull(phone);
        if(phone!=null) phone=phone.replaceAll("[\\s().-]", "");
    }
    private static String blankToNull(String s) { return s==null || s.isBlank() ? null : s.trim(); }
}
