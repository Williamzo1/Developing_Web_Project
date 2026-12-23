package vn.vcraft.backend.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.vcraft.backend.dto.BatchDetailResponse;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.service.BatchService;

@RestController
@RequestMapping("/api/admin/batches")
public class AdminBatchReadController {
    private final BatchService batches;
    public AdminBatchReadController(BatchService batches) { this.batches=batches; }
    @GetMapping("/{id}")
    BatchDetailResponse detail(@AuthenticationPrincipal Actor actor,@PathVariable long id) {
        return batches.getForModeration(actor,id);
    }
}
