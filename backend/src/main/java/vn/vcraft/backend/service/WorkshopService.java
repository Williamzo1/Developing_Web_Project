package vn.vcraft.backend.service;

import static org.springframework.http.HttpStatus.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.validation.annotation.Validated;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.exception.ApiException;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.repository.*;
import vn.vcraft.backend.validation.SlugUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Validated
@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
public class WorkshopService {

  private final WorkshopRepository workshops;
  private final CatalogRepository catalog;
  private final AccountRepository accounts;
  private final BCryptPasswordEncoder passwords;
  private final WorkshopHourRepository hourRepo;
  private final MediaRepository mediaRepo;
  private final ProductService products;
  private final BatchService batches;

  @Value("${app.base-url:http://localhost:8080}")
  private String baseUrl;

  public WorkshopService(WorkshopRepository workshops, AccountRepository accounts,
                         BCryptPasswordEncoder passwords,
                         WorkshopHourRepository hourRepo, MediaRepository mediaRepo, ProductService products, BatchService batches, CatalogRepository catalog) {
    this.workshops = workshops;
    this.catalog = catalog;
    this.accounts  = accounts;
    this.passwords = passwords;
    this.hourRepo  = hourRepo;
    this.mediaRepo = mediaRepo;
    this.products = products;
    this.batches = batches;
  }

  // ----------------------------------------------------------------
  // ADMIN — giữ nguyên
  // ----------------------------------------------------------------

  public List<WorkshopResponse> list() {
    return workshops.list().stream()
            .map(r -> new WorkshopResponse(r.id(), r.name(), r.slug(),
                    r.approved(), r.username(), r.lockedAt()))
            .toList();
  }

  @Transactional
  public WorkshopResponse provision(@NotNull @Valid NewArtisanRequest input) {
    // Sinh slug từ tên xưởng
    String slug = SlugUtils.uniqueSlug(input.workshopName(),
            s -> workshops.existsBySlug(s));
    String hash = passwords.encode(input.password());
    var workshop = workshops.createPending(slug, input.workshopName().strip());
    accounts.addArtisan(input.username(), hash, workshop.id());
    return workshop;
  }

  @Transactional
  public WorkshopResponse approve(long id) {
    return workshops.approve(id)
            .orElseThrow(() -> new ApiException(NOT_FOUND, "NOT_FOUND",
                    "Không tìm thấy xưởng."));
  }

  @Transactional
  public WorkshopResponse lock(long id, String reason) {
    workshops.lock(id, reason);
    accounts.revokeAllSessionsForWorkshop(id);
    return workshops.list().stream()
            .filter(r -> r.id() == id)
            .findFirst()
            .map(r -> new WorkshopResponse(r.id(), r.name(), r.slug(),
                    r.approved(), r.username(), r.lockedAt()))
            .orElseThrow(() -> new ApiException(NOT_FOUND, "NOT_FOUND",
                    "Không tìm thấy xưởng."));
  }

  @Transactional
  public void unlock(long id) {
    workshops.unlock(id);
  }

  // ----------------------------------------------------------------
  // ARTISAN — rename/contact (giữ nguyên pattern cũ)
  // ----------------------------------------------------------------

  @Transactional
  public WorkshopResponse rename(Actor actor, long id,
                                 @NotNull @Valid WorkshopUpdateRequest input) {
    if (!Long.valueOf(id).equals(actor.workshop())) {
      throw new ApiException(NOT_FOUND, "NOT_FOUND", "Không tìm thấy tài nguyên.");
    }
    return workshops.rename(id, input.name())
            .orElseThrow(() -> new ApiException(FORBIDDEN, "FORBIDDEN",
                    "Xưởng chưa được duyệt."));
  }

  @Transactional
  public ContactResponse updateContact(Actor actor, long id,
                                       @NotNull @Valid WorkshopContactInput input) {
    if (!"ARTISAN".equals(actor.role()) || !Long.valueOf(id).equals(actor.workshop())) {
      throw new ApiException(NOT_FOUND, "NOT_FOUND", "Không tìm thấy tài nguyên.");
    }
    if ((input.email() == null || input.email().isBlank()) && input.phone() == null) {
      throw new ApiException(BAD_REQUEST, "REQUEST_INCOMPLETE",
              "Cần email hoặc điện thoại để liên hệ.");
    }
    return workshops.updateContact(id, input.email(), input.phone())
            .orElseThrow(() -> new ApiException(NOT_FOUND, "NOT_FOUND",
                    "Không tìm thấy tài nguyên."));
  }

  // ----------------------------------------------------------------
  // PUBLIC
  // ----------------------------------------------------------------

  public PageResponse<WorkshopSummaryResponse> listPublic(PageQuery query) {
    int limit  = query.getSize();
    int offset = query.getPage() * limit;
    long total = workshops.countPublic();
    var rows=workshops.listPublic(limit,offset,baseUrl);
    var open=rows.isEmpty() ? java.util.Map.<Long,Boolean>of() : hourRepo.openNowByWorkshop(
        rows.stream().map(WorkshopSummaryResponse::id).toList(),hourRepo.now());
    List<WorkshopSummaryResponse> items=rows.stream().map(w -> new WorkshopSummaryResponse(
        w.id(),w.slug(),w.name(),w.description(),w.coverImage(),w.acceptsVisitors(),
        open.getOrDefault(w.id(),false))).toList();
    return PageResponse.of(items, query.getPage(), limit, total);
  }

  public PageResponse<WorkshopSummaryResponse> searchPublic(WorkshopSearchQuery query) {
    PageResponse<WorkshopSummaryResponse> page;
    try { page=catalog.workshops(query,baseUrl); }
    catch(IllegalArgumentException ex) { throw new ApiException(BAD_REQUEST,"INVALID_INPUT",ex.getMessage()); }
    var open=page.items().isEmpty()?java.util.Map.<Long,Boolean>of():hourRepo.openNowByWorkshop(
        page.items().stream().map(WorkshopSummaryResponse::id).toList(),hourRepo.now());
    var items=page.items().stream().map(w -> new WorkshopSummaryResponse(w.id(),w.slug(),w.name(),w.description(),
        w.coverImage(),w.acceptsVisitors(),open.getOrDefault(w.id(),false))).toList();
    return PageResponse.of(items,page.page(),page.size(),page.totalElements());
  }

  public WorkshopDetailResponse getBySlug(String slug) {
    var row = workshops.findBySlug(slug)
            .orElseThrow(() -> new ApiException(NOT_FOUND, "NOT_FOUND",
                    "Không tìm thấy xưởng."));
    return toDetailResponse(row);
  }

  public WorkshopDetailResponse getMyWorkshop(Actor actor) {
    long workshopId = requireWorkshopId(actor);
    var row = workshops.findByWorkshopId(workshopId)
            .orElseThrow(() -> new ApiException(NOT_FOUND, "NOT_FOUND",
                    "Không tìm thấy xưởng."));
    return toDetailResponse(row);
  }

  public List<MapPinResponse> mapPins() { return mapPins(null,null); }
  public List<MapPinResponse> mapPins(Boolean openNow,Boolean acceptsVisitors) {
    var pins=workshops.mapPins(baseUrl);
    var states=pins.isEmpty() ? java.util.Map.<Long,Boolean>of() : hourRepo.openNowByWorkshop(
        pins.stream().map(MapPinResponse::id).toList(),hourRepo.now());
    return pins.stream().map(p -> new MapPinResponse(p.id(),p.slug(),p.name(),p.latitude(),p.longitude(),
        p.thumbnail(),p.acceptsVisitors(),states.getOrDefault(p.id(),false),p.address()))
        .filter(p -> openNow==null || openNow.equals(p.openNow()))
        .filter(p -> acceptsVisitors==null || acceptsVisitors.equals(p.acceptsVisitors())).toList();
  }

  public WorkshopDetailResponse getForReview(Actor actor,long id) {
    if(actor==null || !"ADMIN".equals(actor.role())) throw new ApiException(FORBIDDEN,"FORBIDDEN","Bạn không có quyền xem hồ sơ xét duyệt.");
    return toDetailResponse(workshops.findByWorkshopId(id).orElseThrow(() ->
        new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy xưởng.")));
  }

  // ----------------------------------------------------------------
  // ARTISAN — Hồ sơ
  // ----------------------------------------------------------------

  @Transactional
  public WorkshopDetailResponse updateProfile(Actor actor,
                                              @NotNull @Valid WorkshopProfileInput input) {
        mediaRepo.lockMutations();
    long workshopId = requireWorkshopId(actor);

    // Kiểm tra cover_media_id thuộc người dùng
    if (input.coverMediaId() != null) {
      var media = mediaRepo.findById(input.coverMediaId())
              .orElseThrow(() -> new ApiException(BAD_REQUEST, "INVALID_INPUT",
                      "Ảnh bìa không hợp lệ."));
      if (media.ownerAccountId() != actor.id()) {
        throw new ApiException(NOT_FOUND, "NOT_FOUND", "Không tìm thấy tài nguyên.");
      }
    }

    if (input.coverMediaId()!=null) mediaRepo.preparePublicCover(input.coverMediaId());

    if(input.facebookUrl()!=null) {
      try {
        var uri=java.net.URI.create(input.facebookUrl());
        if(uri.getHost()==null || uri.getUserInfo()!=null ||
            !("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme())))
          throw new IllegalArgumentException();
      } catch(IllegalArgumentException ex) { throw scheduleError("Liên kết Facebook phải là URL http/https hợp lệ, không chứa thông tin đăng nhập."); }
    }

    // Kiểm tra tọa độ — phải có cả hai hoặc không cái nào
    if ((input.latitude() == null) != (input.longitude() == null)) {
      throw new ApiException(BAD_REQUEST, "VALIDATION_FAILED",
              "Vĩ độ và kinh độ phải được cung cấp cùng nhau.");
    }

    workshops.updateProfile(workshopId,
            input.name() != null ? input.name().strip() : null,
            input.description(),
            input.familyHistory(),
            input.address(),
            input.latitude(),
            input.longitude(),
            input.contactEmail(),
            input.phone(),
            input.facebookUrl(),
            input.acceptsVisitors() != null && input.acceptsVisitors(),
            input.coverMediaId());

    // Cập nhật ảnh xưởng nếu có
    if (input.mediaIds() != null) {
      validateMediaOwnership(actor.id(), input.mediaIds());
      mediaRepo.replaceLinks("WORKSHOP", workshopId, input.mediaIds());
    }

    return getMyWorkshop(actor);
  }

  public List<WorkshopHourResponse> getHours(Actor actor) { return hourRepo.findByWorkshop(requireWorkshopId(actor)); }

  @Transactional
  public void updateHours(Actor actor,@NotNull @Valid List<@NotNull @Valid WorkshopHourInput> hours) {
    long id=lockSchedule(actor);
    if(hours.size()>168) throw scheduleError("Tối đa 168 khung giờ trong tuần.");
    var byDay=new java.util.HashMap<Integer,java.util.List<WorkshopScheduleRules.Window>>();
    for(var h:hours) {
      if(h==null || h.dayOfWeek()==null || h.dayOfWeek()<0 || h.dayOfWeek()>6) throw scheduleError("Thứ phải từ 0 đến 6.");
      byDay.computeIfAbsent(h.dayOfWeek(),x -> new java.util.ArrayList<>())
          .add(new WorkshopScheduleRules.Window(h.openTime(),h.closeTime()));
    }
    byDay.values().forEach(this::validateWindows);
    hourRepo.replaceHours(id,hours);
  }

  public WorkshopScheduleResponse mySchedule(Actor actor,LocalDate from,LocalDate to) {
    return schedule(requireWorkshopId(actor),from,to);
  }
  public WorkshopScheduleResponse publicSchedule(String slug,LocalDate from,LocalDate to) {
    long id=workshops.findBySlug(slug).orElseThrow(() -> new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy xưởng.")).id();
    var full=schedule(id,from,to);
    // Ghi chú nghỉ có thể là thông tin cá nhân: public chỉ cần ngày/chế độ/khung giờ.
    return new WorkshopScheduleResponse(full.workshopId(),full.timeZone(),full.evaluatedAt(),full.today(),
        full.acceptsVisitors(),full.openNow(),full.source(),full.weeklyHours(),full.effectiveHours(),
        full.exceptions().stream().map(e -> new WorkshopScheduleExceptionResponse(
            e.id(),e.date(),e.mode(),null,e.hours())).toList());
  }
  private static final java.time.ZoneId VIETNAM=java.time.ZoneId.of("Asia/Ho_Chi_Minh");
  private record DateRange(LocalDate from,LocalDate to) {}
  private DateRange range(LocalDate from,LocalDate to,LocalDate today) {
    LocalDate first=from==null ? today : from;
    LocalDate last=to==null ? first.plusDays(30) : to;
    if(last.isBefore(first) || java.time.temporal.ChronoUnit.DAYS.between(first,last)>365)
      throw scheduleError("Khoảng ngày phải tăng dần và tối đa 366 ngày tính cả hai đầu.");
    return new DateRange(first,last);
  }
  private WorkshopScheduleResponse schedule(long id,LocalDate from,LocalDate to) {
    var state=hourRepo.state(id).orElseThrow(() -> new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy xưởng."));
    var at=hourRepo.now();var local=at.atZone(VIETNAM);var today=local.toLocalDate();
    var dates=range(from,to,today);
    var exceptions=hourRepo.exceptions(id,dates.from(),dates.to());
    var current=(!today.isBefore(dates.from()) && !today.isAfter(dates.to()) ? exceptions : hourRepo.exceptions(id,today,today))
        .stream().filter(e -> e.date().equals(today)).findFirst().orElse(null);
    var weekly=hourRepo.findByWorkshop(id);
    int day=local.getDayOfWeek().getValue()%7;
    List<WorkshopTimeRangeResponse> effective;
    String source;
    if(current!=null) {
      source="CLOSED".equals(current.mode()) ? "CLOSED_EXCEPTION" : "CUSTOM_HOURS";
      effective=current.hours();
    } else {
      effective=weekly.stream().filter(h -> h.dayOfWeek()==day)
          .map(h -> new WorkshopTimeRangeResponse(h.openTime(),h.closeTime())).toList();
      source=effective.isEmpty() ? "NO_HOURS" : "WEEKLY";
    }
    boolean open=hourRepo.openNowByWorkshop(List.of(id),at).getOrDefault(id,false);
    return new WorkshopScheduleResponse(id,VIETNAM.getId(),at,today,state.acceptsVisitors(),open,source,weekly,effective,exceptions);
  }
  public List<WorkshopScheduleExceptionResponse> scheduleExceptions(Actor actor,LocalDate from,LocalDate to) {
    long id=requireWorkshopId(actor);
    var dates=range(from,to,hourRepo.now().atZone(VIETNAM).toLocalDate());
    return hourRepo.exceptions(id,dates.from(),dates.to());
  }
  public WorkshopScheduleExceptionResponse scheduleException(Actor actor,LocalDate date) {
    return hourRepo.exceptions(requireWorkshopId(actor),date,date).stream().findFirst().orElseThrow(() ->
        new ApiException(NOT_FOUND,"NOT_FOUND","Ngày này chưa có ngoại lệ; dùng lịch tuần."));
  }
  @Transactional
  public WorkshopScheduleExceptionResponse putScheduleException(Actor actor,LocalDate date,
      @NotNull @Valid WorkshopScheduleExceptionInput input) {
    long id=lockSchedule(actor);
    if(date.isBefore(hourRepo.now().atZone(VIETNAM).toLocalDate())) throw scheduleError("Không khai ngoại lệ mới cho ngày quá khứ.");
    if(!"OPEN".equals(input.mode()) && !"CLOSED".equals(input.mode())) throw scheduleError("Chế độ ngoại lệ phải là OPEN hoặc CLOSED.");
    if("CLOSED".equals(input.mode()) && !input.hours().isEmpty()) throw scheduleError("Ngày nghỉ cả ngày không có khung giờ mở.");
    if("OPEN".equals(input.mode()) && input.hours().isEmpty()) throw scheduleError("Ngày mở giờ riêng cần ít nhất một khung giờ.");
    validateWindows(input.hours().stream().map(h -> new WorkshopScheduleRules.Window(h.openTime(),h.closeTime())).toList());
    return hourRepo.putException(id,date,input);
  }
  @Transactional
  public void deleteScheduleException(Actor actor,LocalDate date) {
    if(!hourRepo.deleteException(lockSchedule(actor),date)) throw new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy ngoại lệ lịch.");
  }
  public List<WorkshopClosureResponse> closures(Actor actor,LocalDate from,LocalDate to) {
    return scheduleExceptions(actor,from,to).stream().filter(e -> "CLOSED".equals(e.mode()))
        .map(e -> new WorkshopClosureResponse(e.id(),e.date(),e.reason())).toList();
  }
  @Transactional
  public WorkshopClosureResponse addClosure(Actor actor,@NotNull @Valid WorkshopClosureInput input) {
    var saved=putScheduleException(actor,input.closedOn(),new WorkshopScheduleExceptionInput("CLOSED",input.reason(),List.of()));
    return new WorkshopClosureResponse(saved.id(),saved.date(),saved.reason());
  }
  @Transactional
  public void deleteClosure(Actor actor,long closureId) {
    if(!hourRepo.deleteClosure(lockSchedule(actor),closureId)) throw new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy ngày đóng cửa.");
  }
  private long lockSchedule(Actor actor) {
    long id=requireWorkshopId(actor);
    if(!hourRepo.lockWorkshop(id)) throw new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy xưởng.");
    return id;
  }
  private void validateWindows(List<WorkshopScheduleRules.Window> windows) {
    try { WorkshopScheduleRules.validate(windows); }
    catch(IllegalArgumentException ex) { throw scheduleError(ex.getMessage()); }
  }
  private ApiException scheduleError(String message) { return new ApiException(BAD_REQUEST,"VALIDATION_FAILED",message); }

  // ----------------------------------------------------------------
  // CERTIFICATES
  // ----------------------------------------------------------------

  public List<CertificateResponse> getCertificates(Actor actor) {
    long workshopId = requireWorkshopId(actor);
    return certificatesWithImages(workshopId);
  }

  @Transactional
  public CertificateResponse addCertificate(Actor actor,
                                            @NotNull @Valid CertificateInput input) {
        mediaRepo.lockMutations();
    long workshopId = requireWorkshopId(actor);
    var cert = workshops.addCertificate(workshopId, input.name(),
            input.issuer(), input.issuedOn());

    if (input.mediaIds() != null && !input.mediaIds().isEmpty()) {
      validateMediaOwnership(actor.id(), input.mediaIds());
      mediaRepo.replaceLinks("CERTIFICATE", cert.id(), input.mediaIds());
    }
    return certificatesWithImages(workshopId).stream().filter(c -> c.id().equals(cert.id())).findFirst().orElseThrow();
  }

  @Transactional
  public CertificateResponse updateCertificate(Actor actor,long certId,@NotNull @Valid CertificateInput input) {
    mediaRepo.lockMutations();
    long id=requireWorkshopId(actor);
    if(!workshops.updateCertificate(id,certId,input.name().strip(),input.issuer(),input.issuedOn()))
      throw new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy chứng nhận.");
    if(input.mediaIds()!=null) {
      validateMediaOwnership(actor.id(),input.mediaIds());
      mediaRepo.replaceLinks("CERTIFICATE",certId,input.mediaIds());
    }
    return certificatesWithImages(id).stream().filter(c -> c.id().equals(certId)).findFirst().orElseThrow();
  }

  @Transactional
  public void deleteCertificate(Actor actor, long certId) {
        mediaRepo.lockMutations();
    long workshopId = requireWorkshopId(actor);
    if (workshops.findCertificates(workshopId).stream().noneMatch(c -> c.id().equals(certId)))
      throw new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy chứng nhận.");
    mediaRepo.replaceLinks("CERTIFICATE", certId, List.of());
    boolean deleted = workshops.deleteCertificate(workshopId, certId);
    if (!deleted) throw new ApiException(NOT_FOUND, "NOT_FOUND",
            "Không tìm thấy chứng nhận.");
  }

  // ----------------------------------------------------------------
  // Utility
  // ----------------------------------------------------------------

  private long requireWorkshopId(Actor actor) {
    if (actor==null || !"ARTISAN".equals(actor.role()) || actor.workshop() == null) {
      throw new ApiException(FORBIDDEN, "FORBIDDEN",
              "Tài khoản không có xưởng.");
    }
    return actor.workshop();
  }

  private void validateMediaOwnership(long accountId, List<Long> mediaIds) {
    for (long mediaId : mediaIds) {
      var media = mediaRepo.findById(mediaId)
              .orElseThrow(() -> new ApiException(BAD_REQUEST, "INVALID_INPUT",
                      "Ảnh id=" + mediaId + " không tồn tại."));
      if (media.ownerAccountId() != accountId) {
        throw new ApiException(NOT_FOUND, "NOT_FOUND", "Không tìm thấy tài nguyên.");
      }
    }
  }

  private WorkshopDetailResponse toDetailResponse(
          WorkshopRepository.WorkshopDetailRow row) {

    // Ảnh bìa
    MediaResponse coverImage = null;
    if (row.pathThumb() != null) {
      coverImage = new MediaResponse(row.coverMediaId(),
              baseUrl + "/media/" + row.pathThumb(),
              baseUrl + "/media/" + row.pathMedium(),
              baseUrl + "/media/" + row.pathLarge(),
              row.width(), row.height());
    }

    // Ảnh xưởng (từ media_links)
    List<MediaResponse> images = mediaRepo.findByEntity("WORKSHOP", row.id(), baseUrl);

    // Chứng nhận
    List<CertificateResponse> certs = certificatesWithImages(row.id());

    // Giờ mở cửa
    List<WorkshopHourResponse> hours = hourRepo.findByWorkshop(row.id());

    // openNow
    Boolean openNow = hourRepo.isOpenNow(row.id());

    return new WorkshopDetailResponse(
            row.id(), row.slug(), row.name(),
            row.description(), row.familyHistory(), row.address(),
            row.latitude(), row.longitude(),
            row.contactEmail(), row.phone(), row.facebookUrl(),
            row.acceptsVisitors(), openNow,
            coverImage, images, certs, hours,
            products.pageFiltered(new PageQuery(), row.id(), null, null).items(),
            batches.listPublic(new PageQuery(), null, row.id(), null).items(),
            row.approved(),row.lockedAt(),row.coverMediaId()
    );
  }
  private List<CertificateResponse> certificatesWithImages(long id) {
    return workshops.findCertificates(id).stream().map(c -> new CertificateResponse(c.id(), c.name(),
            c.issuer(), c.issuedOn(), c.createdAt(), mediaRepo.findByEntity("CERTIFICATE",c.id(),baseUrl))).toList();
  }
}
