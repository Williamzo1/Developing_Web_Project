package vn.vcraft.backend.dto;

/** Giữ id/role/workshop của /me, bổ sung hồ sơ; không có hash/password/token. */
public record CurrentUserResponse(
    long id, String role, Long workshop, String username, String displayName,
    String email, String phone, boolean emailVerified) {}
