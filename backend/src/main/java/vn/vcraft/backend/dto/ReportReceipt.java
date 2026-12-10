package vn.vcraft.backend.dto;

import java.time.Instant;

/** Public chỉ nhận biên nhận; không trả nội dung/hồ sơ/khóa định danh người gửi. */
public record ReportReceipt(long id, String status, Instant createdAt) {}
