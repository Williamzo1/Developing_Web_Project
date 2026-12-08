
# Tài liệu vCraft

Bản gọn ngày 2026-12-06, dựa trên source tích lũy đến bước 7. Chỉ dọn tài liệu; không thay mã, migration, cấu hình chạy hoặc dữ liệu. Đọc theo nhu cầu, không cần đọc cả thư mục.

## Bốn file nên đọc trước

| Bạn cần | Đọc |
|---|---|
| Chạy dự án trên máy | [setup.md](03-engineering/setup.md) |
| Hiểu chức năng và flow backend | [backend-guide.md](03-engineering/backend-guide.md) |
| Biết đã có gì, còn thiếu gì | [status.md](04-plan/status.md) |
| Biết việc cần làm tiếp | [roadmap.md](04-plan/roadmap.md) |

## Tra cứu chuyên sâu

| Nhóm | File cần dùng |
|---|---|
| Yêu cầu | [Tổng quan](01-requirements/overview.md), [chức năng](01-requirements/functional-requirements.md), [phi chức năng](01-requirements/non-functional.md), [vai trò](01-requirements/roles-permissions.md) |
| Thuật ngữ và quyết định phạm vi | [glossary](01-requirements/glossary.md), [câu hỏi/điểm đã chốt](01-requirements/open-questions.md), [truy vết](01-requirements/traceability.md) |
| Thiết kế backend | [architecture](02-design/architecture.md), [API](02-design/api-contract.md), [database](02-design/data-model.md), [state machine báo giá](02-design/quote-state-machine.md) |
| Làm việc và kiểm tra | [Quy ước mã](03-engineering/conventions.md), [Git](03-engineering/git-workflow.md), [kiểm thử](03-engineering/testing.md), [bằng chứng kiểm chứng](03-engineering/verification.md) |
| Quyết định lâu dài | [Danh sách ADR](decisions/README.md); tra khi cần biết vì sao, không cần đọc hết trước |
| Frontend/demo | [UI/UX](02-design/ui-ux.md), [mẫu font](02-design/font-specimen.html), [kịch bản demo](04-plan/demo-script.md), [nguồn ảnh](04-plan/demo-image-sources.md), [preview ảnh](04-plan/demo-image-preview.html) |
| Đề và đặc tả gốc | [00-source/README.md](00-source/README.md), giữ nguyên và không sửa |

## Cách dùng bản gọn

Các hướng dẫn theo từng đợt vá, lệnh Git bước 4–7, log cũ và thư mục backend-supplement đã được đưa ra khỏi cây tài liệu đang dùng. Nội dung cần thiết được gom vào backend-guide/testing/verification; bản cũ có trong gói sao lưu trước dọn, không bị coi là “không liên quan” chỉ vì đã cũ. Không chép lại các file bị loại từ ZIP bước 1–7 sau khi đã dọn.

Nguồn sự thật: yêu cầu đã chốt trong 01-requirements/ và ADR; schema trong migration; API trong controller/DTO; trạng thái ở status.md. Tài liệu thiết kế có thể còn nhắc quá trình triển khai nhưng không thay bằng chứng chạy thật. Khi đổi API/schema/tình trạng, cập nhật đúng file tương ứng, tránh thêm một báo cáo trùng khác.
