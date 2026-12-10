package vn.vcraft.backend.dto;
import java.time.Instant;
/** Giữ các trường NewsResponse cũ và bổ sung dữ liệu form quản trị. */
public record AdminNewsResponse(
    Long id,String slug,String title,String body,String kind,
    Instant eventStart,Instant eventEnd,String eventPlace,MediaResponse coverImage,
    Instant publishedAt,Instant createdAt,Boolean hidden,Instant updatedAt,Long coverMediaId
) {}
