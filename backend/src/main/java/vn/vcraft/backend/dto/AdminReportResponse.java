package vn.vcraft.backend.dto;

import java.time.Instant;

public record AdminReportResponse(
        long id, String targetType, long targetId, String targetTitle, String targetPath,
        boolean targetExists, Long reporterAccountId, String reason, String status,
        int version, Instant createdAt, Instant resolvedAt, Long resolvedBy, String resolutionNote
) {}
