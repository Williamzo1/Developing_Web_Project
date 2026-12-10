package vn.vcraft.backend.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.service.ReportService;

@RestController
@Validated
@RequestMapping("/api/admin/reports")
public class AdminReportController {
    private final ReportService reports;
    public AdminReportController(ReportService reports) { this.reports=reports; }

    @GetMapping
    ResponseEntity<PageResponse<AdminReportResponse>> list(@AuthenticationPrincipal Actor actor,@Valid @ModelAttribute ReportQuery query) {
        return ResponseEntity.ok().header("Cache-Control","private, no-store").body(reports.list(actor,query));
    }
    @GetMapping("/{id}")
    ResponseEntity<AdminReportResponse> detail(@AuthenticationPrincipal Actor actor,@PathVariable @Positive long id) {
        return ResponseEntity.ok().header("Cache-Control","private, no-store").body(reports.detail(actor,id));
    }
    @PostMapping("/{id}/resolve")
    ResponseEntity<AdminReportResponse> resolve(@AuthenticationPrincipal Actor actor,@PathVariable @Positive long id,
                                @Valid @RequestBody ResolveReportInput input) {
        return ResponseEntity.ok().header("Cache-Control","private, no-store").body(reports.resolve(actor,id,input));
    }
}
