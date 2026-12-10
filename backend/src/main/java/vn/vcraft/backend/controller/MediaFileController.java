package vn.vcraft.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.service.MediaService;
import vn.vcraft.backend.service.MediaStorage;

@RestController
public class MediaFileController {
    private final MediaService media;
    public MediaFileController(MediaService media) { this.media=media; }

    @RequestMapping(value="/api/media/{id}/{variant}",method={RequestMethod.GET,RequestMethod.HEAD})
    ResponseEntity<byte[]> image(@AuthenticationPrincipal Actor actor,@PathVariable long id,
            @PathVariable String variant,@RequestParam(required=false) String batch,
            @RequestParam(required=false) String token,
            @RequestHeader(value="Accept",required=false) String accept) {
        return response(media.read(actor,id,variant,batch,token,accept));
    }
    @RequestMapping(value="/media/{year}/{month}/{filename}",method={RequestMethod.GET,RequestMethod.HEAD})
    ResponseEntity<byte[]> legacy(@AuthenticationPrincipal Actor actor,@PathVariable String year,
            @PathVariable String month,@PathVariable String filename,
            @RequestParam(required=false) String batch,@RequestParam(required=false) String token,
            @RequestHeader(value="Accept",required=false) String accept) {
        return response(media.readLegacy(actor,year+"/"+month+"/"+filename,batch,token,accept));
    }
    private ResponseEntity<byte[]> response(MediaStorage.Blob blob) {
        // Cloudinary (ADR-0016) có thể trả WebP/AVIF theo Accept; đĩa cục bộ luôn là JPEG.
        return ResponseEntity.ok().header("Content-Type",blob.contentType())
                .header("Vary","Accept")
                .header("Cache-Control","private, no-store")
                .header("Pragma","no-cache").header("Referrer-Policy","no-referrer")
                .header("X-Content-Type-Options","nosniff").body(blob.data());
    }
}
