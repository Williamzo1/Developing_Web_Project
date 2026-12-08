package vn.vcraft.backend.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.service.ReportService;

@RestController
@RequestMapping("/api/reports")
public class ReportController {
    private final ReportService reports;
    public ReportController(ReportService reports) { this.reports=reports; }

    @PostMapping
    ResponseEntity<ReportReceipt> create(@AuthenticationPrincipal Actor actor, HttpServletRequest request,
                         @RequestHeader(value="Authorization",required=false) String authorization,
                         @Valid @RequestBody CreateReportInput input) {
        return ResponseEntity.status(HttpStatus.CREATED).header("Cache-Control","private, no-store")
                .body(reports.create(actor,request.getRemoteAddr(),authorization,input));
    }
}
