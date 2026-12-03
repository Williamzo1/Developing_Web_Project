package vn.vcraft.backend.config;

import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import vn.vcraft.backend.service.LocalMediaStorage;
import vn.vcraft.backend.service.MediaStorage;

/** File nằm ngoài web root; mọi URL media đi qua controller kiểm quyền. */
@Configuration
class MediaConfig {
    @Bean
    MediaStorage mediaStorage(@Value("${media.storage-path:./media-data}") String path) {
        return new LocalMediaStorage(Path.of(path));
    }
}
