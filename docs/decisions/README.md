# Nhật ký quyết định (ADR)

Mỗi quyết định có ảnh hưởng lâu dài (phạm vi, kiến trúc, thư viện, cách diễn giải yêu cầu) ghi thành một file ngắn để người và AI vào sau hiểu **vì sao**, không phải đoán.

## Khi nào viết ADR

- Chọn/đổi công nghệ, thư viện, cấu trúc thư mục.
- Chốt một câu hỏi mở có ảnh hưởng schema hoặc luồng nghiệp vụ.
- Chủ động làm khác đề gốc hoặc đặc tả.

Không cần ADR cho chi tiết cài đặt đọc mã là thấy.

## Cách viết

File `NNNN-ten-ngan.md`, số tăng dần, theo mẫu:

```markdown
# ADR-NNNN: Tiêu đề

- Trạng thái: Đề xuất | Đã chốt | Thay thế bởi ADR-XXXX
- Ngày: YYYY-MM-DD
- Người quyết định: ...

## Bối cảnh
## Quyết định
## Phương án đã cân nhắc
## Hệ quả
```

ADR đã chốt thì không sửa nội dung; muốn đổi thì viết ADR mới và đánh dấu cái cũ "Thay thế bởi".

## Danh sách

| ADR | Tiêu đề | Trạng thái |
|---|---|---|
| [0001](0001-thu-tu-uu-tien-nguon-yeu-cau.md) | Thứ tự ưu tiên giữa các nguồn yêu cầu | Đã chốt |
| [0002](0002-stack-va-xac-thuc.md) | Stack công nghệ và cơ chế xác thực | Stack: Đã chốt · Xác thực: Đề xuất |
| [0003](0003-frontend-style-va-du-lieu.md) | Frontend: CSS thuần + CSS Modules, hook tự viết để lấy dữ liệu | Đã chốt |

| [0004](0004-backend-foundation.md) | Hợp đồng lỗi, validation, phân trang và cấu hình M1 backend | Đã áp dụng |

| [0005](0005-chot-pham-vi-backend-m2.md) | Chốt backend M2: OTP, VPS, lịch, tag, thư viện và phân vai | Đã chốt |

| [0006](0006-chot-cac-quyet-dinh-con-lai.md) | Token DB, bảo mật media riêng tư, kiểm thử, dữ liệu demo và cách làm việc | Đã chốt; ngày lịch chờ dữ liệu |

| [0007](0007-uu-tien-trien-khai-chuc-nang.md) | Hoàn thiện chức năng trước, kiểm thử tổng thể sau | Đã chốt |

| [0008](0008-media-access-and-file-lifecycle.md) | Quyền media theo ngữ cảnh, cache/token và vòng đời tệp | Đã triển khai, chờ kiểm thử |

| [0009](0009-workshop-schedule-and-profile.md) | Lịch nhiều khung/ngoại lệ ngày và hồ sơ xét duyệt | Đã triển khai source, chờ kiểm thử |

| [0010](0010-product-catalog-and-step-identity.md) | Tra cứu public, che giá khi sort và công đoạn giữ ID | Đã triển khai source, chờ kiểm thử |

- [0011 — Nội dung truy xuất và danh tính mốc lô](0011-batch-trace-content-and-milestone-identity.md): source bước5, chờ kiểm thử.

- [0012 — Ảnh RFQ và badge theo xưởng](0012-quote-reference-media-and-workshop-unread.md): V10/source bước6, chờ kiểm thử.

- [0013 — Vòng đời tin và cấu hình nổi bật](0013-news-lifecycle-and-featured-selection.md): source bước 7, chờ kiểm thử.

- [0014 — Đổi mật khẩu và thu hồi mọi phiên](0014-password-change-and-session-revocation.md): đã viết source FR-AUTH-06, chờ kiểm thử.

- [0015 — Báo cáo nội dung và quyết định kiểm duyệt](0015-content-reports-and-moderation.md): Q-41, source/V11 đã viết, chờ kiểm thử.

- [0016 — Lưu ảnh trên Cloudinary, tối ưu khi chuyển giao](0016-cloudinary-media-storage.md): tùy chọn qua `MEDIA_STORAGE`, đã chạy với tài khoản thật qua API (2026-12-15), chưa thử trên giao diện.

- [0017 — Icon và hiệu ứng cho khu vực tài khoản](0017-portal-ui-icons-motion.md): thêm `lucide-react`, `framer-motion` (LazyMotion), đã cài đặt 2026-12-22.

- [0018 — Bản đồ Leaflet](0018-ban-do-leaflet.md): thêm `leaflet`, thay bản đồ tự viết, popup trên ghim; đã cài đặt 2026-12-23.
