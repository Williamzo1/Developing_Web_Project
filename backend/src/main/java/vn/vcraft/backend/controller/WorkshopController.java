package vn.vcraft.backend.controller;
import org.springframework.format.annotation.DateTimeFormat;

import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.service.WorkshopService;
import java.util.List;

@RestController
@RequestMapping("/api/workshops")
public class WorkshopController {

    private final WorkshopService workshopService;

    public WorkshopController(WorkshopService workshopService) {
        this.workshopService = workshopService;
    }

    @GetMapping
    PageResponse<WorkshopSummaryResponse> list(@Valid @ModelAttribute WorkshopSearchQuery page) {
        return workshopService.searchPublic(page);
    }

    @GetMapping("/map")
    List<MapPinResponse> map(@RequestParam(required=false) Boolean openNow,
                             @RequestParam(required=false) Boolean acceptsVisitors) {
        return workshopService.mapPins(openNow,acceptsVisitors);
    }

    @GetMapping("/{slug}")
    WorkshopDetailResponse detail(@PathVariable String slug) {
        return workshopService.getBySlug(slug);
    }
    @GetMapping("/{slug}/schedule")
    WorkshopScheduleResponse schedule(@PathVariable String slug,
            @RequestParam(required=false) @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) java.time.LocalDate from,
            @RequestParam(required=false) @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) java.time.LocalDate to) {
        return workshopService.publicSchedule(slug,from,to);
    }

}
