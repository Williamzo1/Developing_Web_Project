# Bước 5 — Lô sản xuất, mốc nhật ký, truy xuất và QR

Ngày 2026-12-05. Base: mã remote lịch sử ef3ea2bd1334a345fcfb308851df2d4907992871 + exact ZIP bước 4 (manifest/hash), không dùng HEAD mới của remote hay suy ra trạng thái máy người dùng. Phạm vi backend theo lớp. Mốc này đã viết source, chưa nghiệm thu build/DB/HTTP.

## Thay đổi

| Phần | File chính | Hành vi |
|---|---|---|
| Nội dung và chỉnh sửa lô | dto/BatchDetailResponse, service/BatchService.toDetail | Thêm partnerNote, workshopFamilyHistory, productId, priceVisible, hidden |
| Input | dto/BatchCreateInput, BatchUpdateInput, MilestoneInput | ID dương, tiền NUMERIC(15,2), tối đa 10 ảnh; tối đa 100 mốc tại controller/service |
| Mốc | BatchService.updateMilestones, MilestoneInput | id tùy chọn để sửa tại chỗ, giữ createdAt/ảnh khi null; chỉ xóa mục bị bỏ |
| Liên kết riêng | BatchService.generateShareToken/update | Chỉ sinh cho PRIVATE chưa ẩn; sinh lại thay token cũ; đổi visibility xóa token để không sống lại |
| QR | BatchService.generateArtisanQr/landingUrl, ArtisanBatchController | Chặn lô ẩn; PRIVATE cần share token; URL bỏ slash cuối cấu hình; response tải PNG có attachment/no-store |
| Phản hồi bảo mật | controller/MediaResponseHeaders | No-store/no-referrer cho route quản lý lô và Admin đọc lô, kể cả lỗi |
| Đọc | BatchRepository, BatchService.toDetail | id tie-break trong danh sách; tái dùng bảng tên công đoạn, cover xưởng dùng media ID thật |

Các lớp nằm dưới backend/src/main/java/vn/vcraft/backend/. Không thêm dependency, endpoint, bảng, migration hay seed. ZXing đã có từ trước; không tuyên bố viết mới toàn bộ QR/token/media.

## Flow 1 — Chủ xưởng tạo và sửa lô

1. Đăng nhập Artisan thuộc xưởng đã duyệt/chưa khóa; GET /api/artisan/products và chọn productId của chính xưởng. Xem các bước của sản phẩm nếu sẽ liên kết mốc.
2. Upload ảnh bằng flow bước 2 khi cần. Đối với lô PRIVATE, dùng ảnh mới chưa từng public và không gắn nội dung public/lô khác. Mỗi payload tối đa 10 ID ảnh không trùng, thuộc tài khoản.
3. POST /api/artisan/batches với productId, code, kind và các trường tùy chọn. workshopId do backend lấy từ Actor, không do client gán. code là mã nội bộ do hộ nhập (không UNIQUE hiện tại); publicCode là mã truy xuất tự sinh, UNIQUE trong DB.
4. GET /api/artisan/batches/{id} để lấy lại dữ liệu quản lý: giá thật dù priceVisible=false; partnerNote được giữ; productId/priceVisible/hidden giúp form sửa không phải suy đoán.
5. PUT /api/artisan/batches/{id} là thay thế các trường scalar, không phải PATCH. Gửi lại các giá trị muốn giữ. visibility null mặc định PUBLIC; priceVisible null mặc định true theo hợp đồng cũ. mediaIds null giữ ảnh, [] gỡ liên kết. partnerNote null xóa ghi chú, không phải giữ nguyên.
6. Có mốc thì không đổi productId (409 DATA_CONFLICT); không tự dời nhật ký sang sản phẩm khác. Cần chủ động xử lý mốc trước nếu thực sự muốn đổi.

Giá nếu có >0, tối đa 13 chữ số nguyên +2 chữ số thập phân; quantity nếu có >=1; không bắt số lượng/giá/ngày dự kiến thành bắt buộc ngoài yêu cầu. availableFrom có thể là ngày tương lai vì là ngày dự kiến. Không thêm luật tự ý cấm ngày mốc tương lai trong bước này.

partnerNote là ghi chú văn bản các hộ tham gia theo FR-BATCH-08, KHÔNG phải ghi chú nội bộ bí mật. Nó được trả cho người có quyền xem landing (public hoặc token đúng), chủ và Admin kiểm duyệt. Không lưu mật khẩu/chi phí kín trong trường này. Không thêm phối hợp/điều phối nhiều hộ hoặc quyền chủ sở hữu thứ hai.

## Flow 2 — Nhật ký lô gắn công đoạn sản phẩm

1. GET /api/artisan/batches/{id} đọc milestones và productSteps.
2. PUT /api/artisan/batches/{id}/milestones, body là toàn bộ danh sách mong muốn; tối đa 100 mục. Mục cũ gửi id, mục mới không id. happenedOn bắt buộc; processStepId nếu có phải thuộc sản phẩm của lô.
3. Backend kiểm ID thuộc đúng lô và không lặp. Sai/lạ ID trả 404, lặp trả 400, công đoạn sai sản phẩm trả 400; transaction rollback nếu lỗi.
4. Mốc giữ id sẽ giữ createdAt. mediaIds null giữ ảnh mốc cũ, [] xóa liên kết; mốc mới null không có ảnh. Các scalar còn lại được thay thế theo payload.
5. Mốc bị bỏ khỏi danh sách sẽ bị xóa cùng media_links; file media không bị xóa ngay do bỏ liên kết, tiếp tục lifecycle/delete API bước 2. [] xóa toàn bộ mốc, nên chỉ dùng có chủ đích.
6. Đọc lại timeline được xếp happenedOn tăng dần, cùng ngày theo id; thứ tự mảng input không phải vị trí timeline. Tên công đoạn là tên hiện tại, không phải snapshot bất biến. Luồng payload cũ không có id vẫn tạo bộ mốc mới, không giữ ID/createdAt; muốn sửa tại chỗ phải gửi explicit id.

Ví dụ: [{"id":101,"title":"Đã tạo hình","happenedOn":"2026-12-05","processStepId":12,"mediaIds":null}]. Thay ID bằng dữ liệu thật. Không có version/ETag: hai PUT hợp lệ nối tiếp vẫn có nghĩa toàn bộ danh sách của request sau thắng; UI cần đọc lại trước thao tác, chưa có optimistic conflict detection. Writer mốc, đổi lô và quy trình dùng chung media mutation lock từ bước 2/4, không đổi thứ tự khóa báo giá.

## Flow 3 — Lô PUBLIC, QR và landing

GET /api/batches?productId=...&workshopId=...&kind=IN_STOCK&page=0&size=12 chỉ liệt kê PUBLIC, chưa ẩn, xưởng đã duyệt/chưa khóa. Filter kết hợp AND; productId/workshopId phải dương, kind=IN_STOCK|MADE_TO_ORDER. size1..50, page0..100000. Sort hiện cố định featured DESC, createdAt DESC, id DESC; không thêm q/sort mới ngoài phạm vi FR-BATCH-07.

GET /api/batches/{publicCode} trả thông tin lô, partnerNote, workshopFamilyHistory (workshops.family_history), summary sản phẩm/xưởng, productSteps, milestones và ảnh. Giá lô/sản phẩm lồng nhau tiếp tục theo cờ public tương ứng. Lô truy xuất độc lập với cờ ẩn sản phẩm: ẩn sản phẩm không tự xóa các trang lô đã phát hành; lô/xưởng có cờ kiểm soát riêng như nguồn hiện có.

GET /api/batches/{publicCode}/qr.png trả PNG ZXing 300×300 mã hóa app.frontend-url + /batches/{publicCode}. Hộ tải bằng GET /api/artisan/batches/{id}/qr.png (có Bearer). Đây là landing route đã có, không chuyển frontend/router. URL localhost chỉ dùng local; trước VPS phải cấu hình frontend-url thành domain HTTPS mà khách truy cập được. Sinh PNG chưa chứng minh frontend route/HTTPS/thiết bị quét hoạt động.

## Flow 4 — Lô PRIVATE và thu hồi

1. POST /api/artisan/batches/{id}/share-token: chỉ PRIVATE chưa ẩn, trả {shareUrl}. Chuỗi token không nằm thành trường shareToken trong detail. PUBLIC hoặc ẩn trả 409 PRIVATE_SHARE_REQUIRED. Mỗi lần sinh thay token cũ ngay khi transaction commit.
2. GET QR qua route Artisan mã hóa chính shareUrl. Chưa có token trả 409 SHARE_TOKEN_REQUIRED; QR lô ẩn trả 404. Route public qr.png của PRIVATE luôn 404 kể cả đưa token query.
3. Chủ tự gửi shareUrl cho người cần xem. Người nhận GET /api/batches/{publicCode}?token=... không cần đăng nhập; thiếu/sai/thu hồi token trả404. Biết publicCode không đủ quyền; đăng nhập chủ trên route public vẫn không thay token cho private.
4. Ảnh lô và ảnh mốc trong landing private mang batch/token để media service kiểm trên từng GET/HEAD, giữ scope Q-40. Ảnh sản phẩm/quy trình/xưởng là nội dung public riêng, không tự thêm token vào chúng.
5. DELETE /api/artisan/batches/{id}/share-token trả204, làm link/QR cũ không đọc được dữ liệu riêng tư ở request mới. PNG/file/trang đã tải trước đó không thể bị xóa từ thiết bị người nhận. Request đang xử lý có thể hoàn thành theo snapshot đã được cấp quyền; không hứa hủy dữ liệu đã truyền.
6. Đổi PUBLIC↔PRIVATE xóa share_token; muốn chia sẻ sau khi chuyển về PRIVATE phải sinh lại. Guard ảnh bước 2 vẫn áp dụng: ảnh đã từng public không được giữ để chuyển PRIVATE; cần gỡ/đổi ảnh cả lô và mốc trước. Guard từ chối làm rollback cả visibility/token/nội dung.

Token hiện lưu nguyên chuỗi trong batches.share_token VARCHAR(64) UNIQUE và không có hạn mặc định; chỉ xoay/thu hồi, không tự thêm thời hạn/schema ngoài chốt. Dùng HTTPS, không log query/Referer, không commit link/token thực tế. Không coi UUID/token khó đoán là lý do bỏ kiểm quyền byte ảnh.

## Phân quyền và kiểm duyệt

Guest/Buyer không dùng route Artisan (401/403). Artisan khác nhận404 ở GET/PUT/milestones/share/QR. Admin đọc GET /api/admin/batches/{id}, kể cả PRIVATE/ẩn, phục vụ kiểm duyệt; vẫn che giá không public và không có quyền sửa thay chủ qua route Artisan. Admin hide hiện có tiếp tục chặn public landing/media; không thêm Artisan DELETE/unhide ngoài yêu cầu FR-BATCH. Workshop khóa/chưa duyệt chặn public và phiên Artisan theo cơ chế hiện tại.

## Kiểm chứng và bàn giao

Postman Step5 chuẩn bị 60 request: 43 thao tác chính +17 ca đầu vào/quyền. Chỉ chạy trên DB thử riêng có V1–V9/category seed, Artisan đã duyệt/chưa khóa. Điền biến collection s5OwnerUsername/s5OwnerPassword; folder ca quyền cần s5BuyerToken/s5OtherToken/s5AdminToken hợp lệ. Collection tạo 2 sản phẩm/1 lô PRIVATE, còn 1 mốc sau cùng, không cleanup toàn bộ; không gửi mail.

Chưa chạy HTTP/DB/QR decode/đồng thời; kiểm cú pháp không phải build. Xem verification/step5-batch-build.txt. Ca media cần chạy riêng: upload mới, gắn lô/mốc private, đúng/sai/thu hồi token GET+HEAD mọi biến thể; đổi visibility với ảnh từng public phải409; QR decode rồi mở trang thật trên local/VPS.

Áp dụng ZIP tích lũy theo đường dẫn dự án, review diff trước khi ghi đè nếu máy có sửa khác. Không chép STEP5_* metadata vào mã. Lệnh add/commit có trong step5-git-commands.md và STEP5_GIT_COMMANDS.md ở gốc ZIP; chỉ chạy một phương án A/B, không tự push. Bước kế tiếp theo ADR-0007: 6 — báo giá/state machine, quyền riêng tư và thao tác đồng thời; kiểm thử tổng thể sau chức năng.
