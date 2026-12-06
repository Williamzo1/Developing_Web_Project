# Bước 7 — Quản trị, tin tức và trang chủ

Ngày rà soát: 2026-12-05. Base là commit lịch sử ef3ea2bd1334a345fcfb308851df2d4907992871 và đúng byte của ZIP bước 6 theo manifest. Không dùng HEAD mới của remote hoặc suy ra trạng thái Git trên máy nhóm. Phạm vi backend/database; source đã viết, chưa nghiệm thu build, HTTP hoặc PostgreSQL.

## Thay đổi và vị trí

Các lớp nằm dưới backend/src/main/java/vn/vcraft/backend/.

| Phần | File chính | Thay đổi |
|---|---|---|
| Vòng đời tin | service/AdminService, controller/AdminController | Admin đọc chi tiết, ẩn/hiện lại, rút xuất bản; giữ xóa vật lý riêng |
| Dữ liệu quản trị | dto/AdminNewsResponse | Giữ 11 trường JSON cũ và thêm hidden, updatedAt, coverMediaId; public NewsResponse không đổi |
| Tin sự kiện | dto/NewsCreateInput, AdminService.validateNews | Kiểm thời gian bắt đầu, địa điểm và thứ tự thời gian |
| Tin công khai | repository/NewsRepository, controller/NewsController | Chỉ trả bài đã đến giờ xuất bản, chưa ẩn; lọc loại hợp lệ, thứ tự ổn định |
| Nội dung nổi bật | dto/FeaturedInput, FeaturedResponse; AdminService | GET cấu hình; kiểm giới hạn, ID và phạm vi trước khi thay toàn bộ lựa chọn |
| Truy vấn trang chủ | WorkshopRepository, ProductRepository, BatchRepository, HomeService | Lọc featured ngay trong SQL, giới hạn số sản phẩm/lô từ query, trả bìa tin |
| Tag và cache | dto/TagInput, controller/MediaResponseHeaders | Slug khớp bộ lọc sản phẩm; no-store/no-referrer cho tin và home |

Duyệt/khóa xưởng, thu hồi phiên, tag CRUD, thống kê tổng và hậu kiểm sản phẩm/lô đã có trước bước này. Không tuyên bố vừa viết lại hoặc kiểm thử đạt các phần đó. Không thêm migration, dependency, seed, cấu hình chạy hay frontend; V1–V10 giữ nguyên. Báo cáo vi phạm và đổi mật khẩu P2 vẫn còn thiếu.

## Flow 1 — Soạn, đăng, ẩn và rút tin

1. Admin đăng nhập, upload bìa JPEG/PNG nếu cần qua POST /api/media. POST /api/admin/news với title, body, kind, publish=false để tạo nháp; coverMediaId tùy chọn.
2. GET /api/admin/news trả PageResponse, GET /api/admin/news/{id} trả chi tiết kể cả nháp/ẩn. AdminNewsResponse giữ các trường cũ ở cấp đầu, bổ sung hidden/updatedAt/coverMediaId để form sửa đọc lại đầy đủ.
3. PUT /api/admin/news/{id} gửi đầy đủ scalar muốn lưu và publish=true để đăng. Đây không phải PATCH. Phải gửi publish rõ ràng: bỏ trường boolean này sẽ thành false và rút bài về nháp. Title đổi không làm đổi slug.
4. coverMediaId=null gỡ bìa; muốn giữ thì gửi ID đọc từ detail. Chọn bìa mới phải thuộc Admin đang đăng nhập. Admin khác có thể giữ bìa đã gắn đúng bài khi sửa, nhưng không được gắn ảnh của người khác vào bài mới. Guard media vẫn chặn ảnh RFQ/lô PRIVATE.
5. POST /api/admin/news/{id}/hide trả 204, chỉ đặt hidden=true; giữ nội dung, publishedAt và liên kết ảnh. Public list/detail/home loại bài này. Gọi lại là idempotent; Admin vẫn đọc được.
6. POST /api/admin/news/{id}/unhide trả 204, chỉ đặt hidden=false. Bài có publishedAt đã đến giờ thì công khai lại; nháp vẫn không công khai. Hiện lại không tự xuất bản.
7. PUT publish=false đặt publishedAt=null và giữ hidden hiện tại. Xuất bản lại từ nháp đặt thời điểm mới; sửa bài đang đăng với publish=true giữ thời điểm xuất bản cũ. Bài hidden=true vẫn ẩn dù publish=true cho đến khi unhide.
8. DELETE /api/admin/news/{id} vẫn xóa vật lý và gỡ media_links. Không dùng DELETE để ẩn. File media không tự xóa cùng tin; chủ ảnh có thể dùng API xóa ảnh riêng khi không còn liên kết.

Byte ảnh không còn được cấp qua tin ẩn/nháp cho khách, trừ khi ảnh vẫn gắn một nội dung công khai khác. No-store không thu hồi được ảnh hoặc trang đã tải trên thiết bị/cache bên ngoài.

## Flow 2 — Tin sự kiện và truy cập công khai

kind nhận MATERIAL_PRICE, POWER_CUT, POLICY, EVENT hoặc OTHER. Tin EVENT cần eventStart ISO-8601 có Z/offset và eventPlace không rỗng. eventEnd tùy chọn; nếu có cần start và không được trước start. Thời điểm bằng nhau được phép. Không cấm sự kiện quá khứ, không bắt buộc end và không lấy ngày sự kiện làm lịch xuất bản. Validation áp dụng create/update, không tự backfill dữ liệu cũ.

GET /api/news?kind=EVENT&page=0&size=12 trả PageResponse; loại không hợp lệ trả 400. GET /api/news/{slug} chỉ trả bài hidden=false, publishedAt khác null và không ở tương lai; còn lại 404. Sort publishedAt DESC, id DESC. Public NewsResponse giữ nguyên 11 trường. Không thêm UI/lịch hẹn xuất bản ở bước này.

## Flow 3 — Chọn nội dung nổi bật

1. GET /api/admin/featured trả các ID đang có cờ featured=true. Dữ liệu quản trị này có thể gồm nội dung đã bị ẩn/khóa/private sau lần chọn trước; không phải danh sách chắc chắn xuất hiện trên Home.
2. PUT /api/admin/featured gửi workshopIds, productIds và batchIds để thay TOÀN BỘ ba nhóm. null hoặc [] nghĩa không chọn nhóm đó, không phải giữ nguyên.
3. Giới hạn BTL là 3 xưởng, 6 sản phẩm, 3 lô, khớp số vị trí Home. Đây là quyết định cài đặt ADR-0013, không phải FR mới. ID phải dương, không lặp. Xưởng cần duyệt/chưa khóa; sản phẩm chưa ẩn và thuộc xưởng công khai; lô cần PUBLIC/chưa ẩn và xưởng công khai.
4. Backend kiểm toàn bộ trước reset. Sai lựa chọn trả 400 INVALID_FEATURED_SELECTION hoặc VALIDATION_FAILED, transaction giữ cấu hình cũ. Không âm thầm bỏ ID sai rồi xóa hết lựa chọn trước.
5. Sau thành công, GET lại cấu hình và /api/home để đối chiếu. Không hỗ trợ rank tùy biến: Home theo ID tăng dần; thứ tự mảng PUT không là thứ tự ưu tiên.
6. Nếu nội dung bị ẩn/khóa sau đó, cờ DB có thể còn true nhưng Home luôn lọc khỏi public. Admin có thể thay lại cấu hình.

WorkshopRepository đã sửa cách lấy 50 xưởng rồi mới lọc: query trực tiếp featured/public trước LIMIT 3, bìa có media ID thật. Product/Batch giới hạn 6/3 ngay ở query; Product fetch workshop/category. Truy vấn ảnh Home vẫn có theo item nhưng số card được giới hạn. Chưa đo EXPLAIN hoặc tuyên bố loại bỏ toàn bộ N+1.

## Flow 4 — Home và quản trị đã có

GET /api/home không cần login: tối đa 3 xưởng, 6 sản phẩm, 3 lô và 5 tin. Tin có coverImage, body vẫn null vì là summary. openNow dùng lịch bước 3; giá không công khai vẫn null. Lô PRIVATE/ẩn, xưởng chưa duyệt/khóa, tin nháp/ẩn/chưa đến giờ đều bị lọc. Read snapshot REPEATABLE_READ chỉ áp dụng trong một request.

GET /api/admin/stats trả sáu số tổng: totalWorkshops, approvedWorkshops, totalProducts, totalBatches, totalQuoteRequests, totalBuyers. Tổng sản phẩm/lô gồm cả ẩn/private vì là thống kê Admin, không trả nội dung giao dịch hoặc giá. Các số đọc cùng snapshot.

Admin CRUD tag giữ route hiện tại. Slug dùng [a-z0-9]+(?:-[a-z0-9]+)* và trim đầu/cuối, đồng nhất ProductSearchQuery. Tag được FK tham chiếu vẫn không xóa được (409 theo xử lý lỗi hiện có); không cascade mất tag sản phẩm/RFQ và không tự sửa slug legacy trong DB/seed.

Duyệt/khóa/mở khóa xưởng và ẩn sản phẩm/lô giữ luồng đã có, cần hồi quy. Sai role vùng Admin trả 403, thiếu token 401, không có tin 404. Không thêm quyền Admin sửa/xem giao dịch RFQ. Hai Admin sửa text nối tiếp vẫn last writer wins; chưa có version/ETag cho form này.

## Kiểm chứng, Git và bước tiếp

Collection Step7 chuẩn bị 67 request: 29 tin/tag/stats, 15 featured, 11 lỗi/quyền và 12 ảnh cần chọn file trước. Chưa chạy. Dùng DB thử riêng V1–V10, Admin và Artisan đã duyệt/chưa khóa, category seed; BuyerToken cho ca 403.

Folder featured thay toàn bộ cấu hình và tạo 1 sản phẩm/1 lô demo, cuối cùng clear cờ. Không tự restore cấu hình cũ vì có thể không còn hợp lệ. Main tạo tin/sự kiện demo và tag thử (tag được xóa), không cleanup toàn bộ. Folder ảnh chỉ xóa tin thử do nó tạo. Không chạy toàn collection trên dữ liệu thật hoặc khi chưa chọn file.

Maven thiếu parent POM 4.1.2; kiểm cú pháp không phải full compile. Chưa HTTP/DB/JPQL/media/concurrency/CI. Không có V11 bước7; source tích lũy vẫn cần V10 bước6. Xem verification/step7-admin-build.txt, không dùng log cũ làm test mới.

Review diff máy nhóm trước khi chép đúng đường dẫn. Lệnh Git trong STEP7_GIT_COMMANDS.md và step7-git-commands.md: chọn A nếu đã commit các bước trước, B nếu còn thay đổi tích lũy. Không tự add/commit/push.

Đã đi qua 7 nhóm chức năng chính ở mức source, không phải 100% nghiệm thu. Tiếp theo hoàn thiện P2 đã chốt còn thiếu: FR-AUTH-06 đổi mật khẩu và FR-ADMIN-04 báo cáo vi phạm; sau đó build/Flyway/HTTP/private media/concurrent accept, sửa lỗi và vận hành VPS/backup-restore. Không public VPS trước khi nghiệm thu quyền dữ liệu/ảnh.
