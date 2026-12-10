package vn.vcraft.backend.config;

import java.nio.file.Path;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import vn.vcraft.backend.service.CloudinaryMediaStorage;
import vn.vcraft.backend.service.LocalMediaStorage;
import vn.vcraft.backend.service.MediaStorage;
import vn.vcraft.backend.service.RoutingMediaStorage;

/**
 * File nằm ngoài web root; mọi URL media đi qua controller kiểm quyền.
 * {@code media.storage}: {@code local} (mặc định) hoặc {@code cloudinary} (ADR-0016).
 */
@Configuration
class MediaConfig {
    private static final Logger log = LoggerFactory.getLogger(MediaConfig.class);

    @Bean
    MediaStorage mediaStorage(@Value("${media.storage-path:./media-data}") String path,
                              @Value("${media.storage:local}") String mode,
                              @Value("${media.cloudinary.url:}") String cloudinaryUrl,
                              @Value("${media.cloudinary.folder:vcraft}") String folder) {
        String chosen = mode == null ? "local" : mode.trim().toLowerCase(Locale.ROOT);
        if (!chosen.equals("local") && !chosen.equals("cloudinary"))
            throw new IllegalStateException("media.storage chỉ nhận 'local' hoặc 'cloudinary'.");
        boolean hasKey = cloudinaryUrl != null && !cloudinaryUrl.isBlank();
        if (chosen.equals("cloudinary") && !hasKey)
            throw new IllegalStateException(
                "media.storage=cloudinary nhưng chưa có CLOUDINARY_URL. Điền vào "
                + "backend/application-local-private.properties hoặc biến môi trường.");
        // Có khóa thì luôn tạo client để ảnh Cloudinary cũ vẫn đọc được khi đang ở chế độ local.
        CloudinaryMediaStorage cloudinary = hasKey ? new CloudinaryMediaStorage(cloudinaryUrl.trim(), folder) : null;
        log.info("Lưu ảnh mới: {}{}", chosen, hasKey ? " (đã cấu hình Cloudinary)" : "");
        return new RoutingMediaStorage(new LocalMediaStorage(Path.of(path)), cloudinary, chosen.equals("cloudinary"));
    }
}
