package vn.vcraft.backend.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.service.MediaService;

@RestController
@RequestMapping("/api/admin/media")
public class AdminMediaController {
    private final MediaService media;
    public AdminMediaController(MediaService media) { this.media=media; }
    @PostMapping("/cleanup")
    MediaService.CleanupResult cleanup(@AuthenticationPrincipal Actor actor) { return media.retryCleanup(actor); }
}
