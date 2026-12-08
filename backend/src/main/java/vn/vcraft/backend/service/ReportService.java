package vn.vcraft.backend.service;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.validation.annotation.Validated;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.exception.ApiException;
import vn.vcraft.backend.model.Actor;
import vn.vcraft.backend.repository.*;
import vn.vcraft.backend.security.BearerTokens;
import static org.springframework.http.HttpStatus.*;

@Service
@Validated
public class ReportService {
    private final ReportRepository reports;
    private final MediaRepository media;
    private final AdminService admin;
    public ReportService(ReportRepository reports, MediaRepository media, AdminService admin) {
        this.reports=reports;this.media=media;this.admin=admin;
    }

    @Transactional
    public ReportReceipt create(Actor actor, String remoteAddress, String authorization,
                                 @NotNull @Valid CreateReportInput input) {
        if(actor==null && authorization!=null) throw new ApiException(UNAUTHORIZED,"UNAUTHENTICATED","Phiên đăng nhập không hợp lệ.");
        if(actor!=null && !"BUYER".equals(actor.role()) && !"ARTISAN".equals(actor.role()))
            throw new ApiException(FORBIDDEN,"FORBIDDEN","Chỉ khách, Buyer hoặc Artisan gửi báo cáo.");
        String key=actor==null?"IP:"+BearerTokens.hash("vcraft-report:"+(remoteAddress==null?"unknown":remoteAddress)):
                "ACCOUNT:"+actor.id();
        // Cùng thứ tự lock với các thao tác ẩn/xóa/gắn ảnh hiện có: media trước, report sau.
        media.lockMutations();
        var target=reports.publicTarget(input.targetType(),input.targetId()).orElseThrow(() ->
                new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy nội dung công khai."));
        if(reports.pendingExists(key,input.targetType(),input.targetId())) throw new ApiException(
                CONFLICT,"REPORT_ALREADY_PENDING","Bạn đã gửi báo cáo đang chờ xử lý cho nội dung này.");
        if(reports.countRecent(key)>=(actor==null?10:20)) throw new ApiException(
                TOO_MANY_REQUESTS,"REPORT_RATE_LIMITED","Bạn đã gửi quá nhiều báo cáo. Vui lòng thử lại sau.");
        return reports.create(input.targetType(),input.targetId(),target,actor==null?null:actor.id(),key,input.reason());
    }

    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public PageResponse<AdminReportResponse> list(Actor actor, @NotNull @Valid ReportQuery query) {
        requireAdmin(actor);return reports.list(query);
    }

    @Transactional(readOnly=true)
    public AdminReportResponse detail(Actor actor, @Positive long id) {
        requireAdmin(actor);return find(id,false);
    }

    @Transactional
    public AdminReportResponse resolve(Actor actor, @Positive long id, @NotNull @Valid ResolveReportInput input) {
        requireAdmin(actor);media.lockMutations();
        var report=find(id,true);
        if(!"PENDING".equals(report.status()) || report.version()!=input.version()) throw new ApiException(
                CONFLICT,"REPORT_CHANGED","Báo cáo đã được xử lý hoặc thay đổi. Vui lòng tải lại.");
        String status;
        if("HIDE".equals(input.action())) {
            if(!report.targetExists()) throw new ApiException(CONFLICT,"REPORT_TARGET_REMOVED",
                    "Nội dung đã bị xóa. Hãy đóng báo cáo bằng DISMISS.");
            switch(report.targetType()) {
                case "PRODUCT" -> admin.hideProduct(report.targetId());
                case "BATCH" -> admin.hideBatch(report.targetId());
                case "NEWS" -> admin.setNewsHidden(report.targetId(),true);
                default -> throw new IllegalStateException("Loại nội dung báo cáo không hợp lệ.");
            }
            status="HIDDEN";
        } else status="DISMISSED";
        reports.resolve(id,report.version(),actor.id(),status,input.note());
        return find(id,false);
    }

    private AdminReportResponse find(long id, boolean lock) {
        return reports.detail(id,lock).orElseThrow(() -> new ApiException(NOT_FOUND,"NOT_FOUND","Không tìm thấy báo cáo."));
    }
    private void requireAdmin(Actor actor) {
        if(actor==null) throw new ApiException(UNAUTHORIZED,"UNAUTHENTICATED","Vui lòng đăng nhập.");
        if(!"ADMIN".equals(actor.role())) throw new ApiException(FORBIDDEN,"FORBIDDEN","Bạn không có quyền xử lý báo cáo.");
    }
}
