package vn.vcraft.backend.dto;

/** SENT nghĩa là SMTP nhận thư, không bảo đảm thư đã vào Inbox. */
public record OtpDeliveryResponse(String emailDeliveryStatus, int retryAfterSeconds, String message) {}
