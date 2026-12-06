# Kiểm thử backend/database

Tài liệu này ghi **cần chạy gì**, không phải danh sách test đã đạt. Bằng chứng và giới hạn ở [verification](verification.md); flow ở [backend-guide](backend-guide.md).

## Chuẩn bị

Build backend trước; dùng PostgreSQL thử riêng có Flyway V1–V10 và seed category/tag. Không dùng DB thật/chung; không tự gửi email thật. Tạo Buyer verified, Buyer khác, Buyer chưa verified, hai Artisan khác xưởng đã duyệt/chưa khóa và Admin. Không commit credential/token.

Backend server phải đang chạy trước khi gọi script HTTP. backend/tests/phase02.py, m1.py, m1_extension.py, media.py là các suite HTTP hiện có; đọc header/env của từng script trước chạy vì có thể tạo/sửa dữ liệu. VCRAFT_TEST_URL đổi đích khi script hỗ trợ. owner_price_service.py và compile_current_source.py là công cụ theo phạm vi riêng, không thay kiểm chứng HTTP. Không chạy một script chỉ vì tên có chữ test rồi cho rằng đã kiểm cả hệ thống.

## Postman đang có

| Collection | Phạm vi | Điều kiện đặc biệt |
|---|---|---|
| Step1 Auth OTP | Đăng ký/verify/resend/gate | Mail giả lập cho tự động; SMTP thật chỉ kiểm khi được giao |
| Step2 Media Privacy | Byte ảnh, private/token/cache | GET+HEAD, mọi biến thể và URL legacy |
| Step3 Workshop Schedule | Hồ sơ, giờ tuần, ngoại lệ | Giờ Việt Nam, đầu/cuối khoảng, transaction |
| Step4 Product Catalog |45 request, sản phẩm/search/steps | Tạo demo; DB thử, có category/tag |
| Step5 Batch Trace QR |60 request, lô/mốc/link/QR | Tạo demo, cần decode QR riêng |
| Step6 Quote Workflow |83 request | Main53, lỗi14, ảnh14 chọn file, race2 **thay cho** accept main trước khi đã accept |
| Step7 Admin News Home |67 request | Featured thay toàn bộ cấu hình; ảnh phải chọn file; không cleanup tất cả |

File nằm trong postman/. Chuẩn bị request không có nghĩa đã thực chạy. Không RunAll mù khi thiếu token/file hoặc đã qua điểm race. Giữ collection cũ để hồi quy; đợt dọn tài liệu không sửa/xóa Postman.

## Ma trận nghiệm thu

| Nhóm | Ca quan trọng |
|---|---|
| Auth/OTP | Hết hạn/dùng lại/sai mã/quota/cooldown/resend vô hiệu mã cũ; SMTP lỗi không giả thành SENT; verified gate; phiên sau logout/khóa |
| Media | Chủ/sai chủ/guest/Admin/token đúng-sai-thu hồi, GET+HEAD và legacy; RFQ không được bypass bằng Admin/token lô; mixed scope, ever_public, rollback, cleanup |
| Xưởng/lịch/map | Hồ sơ/ảnh/tọa độ; nhiều khung, trùng/chồng/24:00/qua ngày; ngoại lệ, [mở,đóng), no-hours=false; calendar/range và ownership |
| Sản phẩm | Filter AND/sort/page/literal LIKE, giá ẩn không lộ qua sort, owner có giá thật; đổi thứ tự giữ ID; STEP_IN_USE rollback |
| Lô/QR | Note/câu chuyện/flags, mốc giữ ID/ảnh, wrong step/batch, token rotate/revoke/đổi visibility; decode PNG và mở URL thực; public không lộ PRIVATE |
| Báo giá | Tất cả chuyển trạng thái hợp lệ/sai; version request so với quote; submit/resubmit deadline; contact/history/quote privacy; badge/read đúng xưởng |
| Đồng thời | Hai accept đúng1success; submit/cancel/accept/edit/withdraw cạnh tranh; parent lock trước quote; advisory media trước parent ở writer DRAFT; không deadlock |
| Admin/news/home | Hide/unhide/unpublish/DELETE tách biệt, future timestamp, sự kiện; featured sai giữ config, 3/6/3/5, xưởng ngoài50 ID đầu; giá/ảnh/role/FK tag |
| DB/ops | Migration mới và DB nâng cấp, seed chạy lại, schema/entity, integrity query/index đo thật; CI HTTP DB riêng, backup/restore DB+ảnh, SMTP/VPS/HTTPS |

Mỗi luồng kiểm đường chính, thiếu phiên401, sai role403, sai sở hữu404 (ngoại lệ legacy theo contract), đầu vào400 và xung đột409. Không nới assertion để cho qua. Test được chạy phải ghi lệnh, môi trường, exit/result và phạm vi thực; chưa chạy ghi rõ. Nguồn code và collection không tự chứng minh tính đúng.
