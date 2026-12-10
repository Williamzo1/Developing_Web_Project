package vn.vcraft.backend.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.vcraft.backend.dto.WorkshopDetailResponse;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.service.WorkshopService;

@RestController
@RequestMapping("/api/admin/workshops")
public class AdminWorkshopProfileReadController {
    private final WorkshopService workshops;
    public AdminWorkshopProfileReadController(WorkshopService workshops) { this.workshops=workshops; }
    @GetMapping("/{id}/profile")
    WorkshopDetailResponse profile(@AuthenticationPrincipal Actor actor,@PathVariable long id) {
        return workshops.getForReview(actor,id);
    }
}
