# ADR-0016: Lưu và tối ưu ảnh bằng Cloudinary, backend vẫn giữ quyền truy cập

- Trạng thái: Đã chốt; đã cài đặt trong mã; đã chạy với tài khoản Cloudinary thật qua API ngày 2026-12-15 ([kết quả](../03-engineering/verification.md)), chưa thử upload trên giao diện.
- Ngày: 2026-12-11.
- Người quyết định: nhóm (Huy đề xuất, nhóm đồng ý thêm thư viện).
- Liên quan: thay đổi một phần Q-13 (lưu ảnh trên đĩa cục bộ) và hai điểm của ADR-0008 ("không nhận thêm WebP/dependency"). Mọi quy tắc quyền truy cập của ADR-0008 giữ nguyên.

## Bối cảnh

Nhóm muốn ảnh không phụ thuộc ổ đĩa của máy chạy backend (dùng chung giữa các thành viên, không mất khi cài lại server) và muốn Cloudinary đảm nhận phần thu nhỏ, nén, chọn định dạng (WebP/AVIF) thay cho bộ xử lý JPEG tự viết.

Ràng buộc phải giữ: ảnh riêng tư (ảnh tham khảo RFQ, nội dung đang ẩn, ảnh lô PRIVATE) chỉ trả cho người có quyền; ảnh từng công khai rồi chuyển riêng tư không được đọc lại bằng link cũ (ADR-0008). Link ký của Cloudinary không tự hết hạn ở gói miễn phí, nên không thể đưa link Cloudinary thẳng cho trình duyệt mà vẫn giữ được quy tắc này.

Đề gốc ghi tối ưu ảnh "ở Backend". Nhóm chấp nhận phần thu nhỏ/nén do Cloudinary làm; backend vẫn kiểm tra tệp, kiểm quyền và quản lý vòng đời ảnh. Nên hỏi giảng viên trước buổi bảo vệ.

## Quyết định

1. **Hai chế độ lưu, chọn bằng cấu hình** `media.storage`:
   - `local` (mặc định): như cũ, backend tạo ba biến thể JPEG và lưu trên đĩa.
   - `cloudinary`: backend kiểm tra tệp (loại thật theo nội dung, dung lượng, chặn ảnh quá 30 megapixel, giải mã thử) rồi tải **ảnh gốc một lần** lên Cloudinary với kiểu phân phối `authenticated`. Không tạo biến thể trên backend.
2. **Biến thể do Cloudinary tạo khi đọc**: `c_limit`, cạnh dài 320/800/1600, `q_auto`, `f_auto`. Cloudinary tự xoay ảnh theo EXIF và bỏ metadata ở ảnh trả về.
3. **Mọi lần đọc vẫn đi qua backend** (`/api/media/{id}/{variant}`): backend kiểm quyền như ADR-0008, tự tạo link ký, tải ảnh từ Cloudinary và trả lại với `no-store`, `Vary: Accept`. Trình duyệt không bao giờ nhận link Cloudinary. Content-Type lấy theo ảnh Cloudinary trả về (có thể là WebP/AVIF tùy header `Accept` của trình duyệt).
4. **Nhà cung cấp ghi trong khóa lưu trữ**: khóa Cloudinary có dạng `cloudinary/yyyy/MM/<uuid>-<cỡ>` (không đuôi `.jpg`), khóa cục bộ giữ dạng `yyyy/MM/<uuid>-<cỡ>.jpg`. Một bộ định tuyến chọn nơi lưu theo tiền tố, nên ảnh cũ trên đĩa vẫn đọc được sau khi chuyển chế độ, và hàng đợi xóa tệp (`media_file_deletions.storage_key`) dùng được cho cả hai. **Không cần migration.**
5. Public id trên Cloudinary: `<thư mục>/yyyy/MM/<uuid>` (thư mục mặc định `vcraft`). Xóa ảnh gọi `destroy` kèm `invalidate`; "không tìm thấy" coi như đã xóa. Ba khóa của một ảnh trỏ chung một public id.
6. Khóa truy cập đọc từ `CLOUDINARY_URL` (dạng `cloudinary://<api_key>:<api_secret>@<cloud_name>`) trong biến môi trường hoặc `backend/application-local-private.properties`. Không commit, không ghi log. Chọn `cloudinary` mà thiếu khóa thì backend dừng khi khởi động với thông báo rõ.
7. Thư viện mới: `com.cloudinary:cloudinary-http5` 2.6.0. Tải ảnh về dùng `java.net.http.HttpClient` của JDK.

## Phương án đã cân nhắc

- **Trả link Cloudinary thẳng cho trình duyệt** (nhanh hơn nhờ CDN): bỏ vì link ký không hết hạn, phá quy tắc thu hồi của ADR-0008; muốn làm phải đổi tên ảnh khi chuyển riêng tư và xóa cache CDN, sửa mọi chỗ dựng URL ảnh trong service. Có thể làm sau cho riêng ảnh chưa từng riêng tư.
- **Lưu biến thể do backend tạo lên Cloudinary** (Cloudinary chỉ là kho): giữ trọn phần tối ưu ở backend, nhưng không dùng được `q_auto`/`f_auto` mà nhóm muốn.
- **Cloudflare R2**: chỉ là kho, không tối ưu ảnh.
- **Thêm cột `storage_provider` bằng migration**: rõ ràng hơn, nhưng phải thêm cột cho cả hàng đợi xóa; tiền tố khóa đạt cùng mục đích mà không đổi schema.

## Hệ quả

- Ảnh vẫn đi qua backend: chậm hơn đọc đĩa cục bộ một lượt gọi mạng, không hưởng CDN ở phía trình duyệt. Bù được sau bằng cache cho ảnh công khai.
- Mỗi lần xem ảnh tốn băng thông Cloudinary (tính vào hạn mức gói miễn phí); biến thể đã tạo được Cloudinary giữ lại nên chỉ tốn công xử lý ở lần đầu.
- Chế độ `cloudinary` cần mạng; kiểm thử tự động và máy chưa có khóa dùng `local`.
- Đổi qua lại chế độ không làm hỏng ảnh cũ; nhưng ảnh Cloudinary chỉ đọc được khi backend có `CLOUDINARY_URL`.
- Cả nhóm thấy cùng một bộ ảnh khi dùng chung database và chung tài khoản Cloudinary.

## Sửa URL tiêu thụ ảnh ngày 2026-12-13

Bìa hồ sơ xưởng, danh sách legacy/featured và bản đồ phải dùng media ID thật qua /api/media/{id}/{variant}, không ghép prefix /media với storage key cloudinary/.... Đổi mapper không cần migration/di chuyển ảnh; bản local cũng dùng cùng canonical route, legacy URL local vẫn được hỗ trợ. Kiểm hồi quy repository doubles đạt, chưa xác nhận upload/đọc/xóa với Cloudinary thật. Nhánh timeout sau khi provider có thể đã nhận upload vẫn cần xử lý và kiểm riêng; bản vá URL không tự giải quyết việc đó.
