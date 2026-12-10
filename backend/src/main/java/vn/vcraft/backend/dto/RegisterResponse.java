package vn.vcraft.backend.dto;

public record RegisterResponse(
    Long id, String username, String displayName, String email, boolean emailVerified,
    String message, String emailDeliveryStatus, int retryAfterSeconds) {}
