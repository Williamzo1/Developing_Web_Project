# Giao diện vCraft từ Figma

Bản thiết kế: https://www.figma.com/design/BSaGawWPJ6KR50zdyx8GeH

## Chạy giao diện

Từ thư mục `frontend`, chạy `npm ci` nếu chưa cài dependency, sau đó `npm run dev`.
Mở http://127.0.0.1:5173. Giao diện chuyển `/api` và `/media` tới backend ở cổng 8080.
`npm run build` tạo bản triển khai trong `dist`; `npm test` kiểm tra client API.
Ngoài React, Router và Vite, ứng dụng dùng `lucide-react`, `framer-motion` (ADR-0017) và `leaflet` cho bản đồ (ADR-0018).

Backend cần cấu hình database và SMTP theo môi trường của bạn. Không có nút/tài khoản demo hoặc cơ chế bỏ qua đăng nhập trong giao diện. Backend cũ có bộ seed tự chạy với profile `local`/`demo`; muốn không tự sinh tài khoản, hãy dùng profile triển khai riêng và cấu hình datasource tương ứng. Không chạy các suite tạo tài khoản vào dữ liệu thật.

## Màn hình và tương tác

- Công khai: trang chủ, danh mục/tìm kiếm, nghệ nhân và hồ sơ riêng từng xưởng, sản phẩm/quy trình, lô/truy xuất/QR, bản đồ, câu chuyện, tin tức.
- Tài khoản: đăng nhập theo vai trò thực tế, đăng ký Buyer, nhập/gửi lại OTP, phục hồi phiên và đăng xuất.
- Buyer: nháp có thể chưa đầy đủ, gửi/hủy/xóa nháp, so sánh/chọn báo giá, lịch sử tiến trình. Xung đột phiên bản 409 được hiển thị và yêu cầu tải lại.
- Nghệ nhân: hồ sơ, tọa độ bản đồ, lịch tuần/ngày nghỉ, chứng nhận, ảnh, sản phẩm/tag/công đoạn, lô/mốc sản xuất, QR/liên kết riêng, gửi/sửa/rút báo giá, cập nhật sản xuất/đã giao.
- Quản trị: thống kê tổng hợp, cấp/duyệt/khóa xưởng, tin tức, tag, nổi bật và ẩn nội dung công khai. Không mở nội dung báo giá hoặc lô riêng tư cho Admin.

Đường dẫn `/batches/:code` được giữ làm đích QR của backend, cùng hiển thị trang `/lo/:code`; token riêng được giữ đúng khi mở QR. Không có giỏ hàng/thanh toán.

Thiết kế dùng Cormorant Garamond + IBM Plex Serif, giấy có vân, nâu đất/xanh đậm và hình trang trí xuất từ Figma. Font và ảnh nền được lưu cục bộ. Hiệu ứng cuộn dùng IntersectionObserver, tôn trọng giảm chuyển động; ảnh chi tiết có phóng to/thư viện. Video giữ đúng liên kết Pexels trong Figma; Figma hiện chưa chứa tệp video nhúng.

## Các giới hạn backend còn tồn tại

- API chưa tìm theo tên/sort: khi tìm kiếm hoặc sắp xếp tên, frontend tải toàn bộ **nội dung công khai** theo các trang tối đa 50 phần tử rồi lọc/phân trang. Không chỉ lọc trang hiện tại. Với dữ liệu lớn nên thêm tìm kiếm ở backend.
- Lịch API hiện chỉ có một khung/ngày; chỉ thêm ngày nghỉ, chưa có GET danh sách ngày nghỉ để sửa/xóa có căn cứ. Chưa triển khai nhiều khung giờ/giờ ngoại lệ ngày.
- Gate email, giới hạn OTP và phản hồi SMTP lỗi còn là phần backend cần hoàn thiện; frontend không thể thay thế kiểm quyền phía máy chủ. Không có API quên mật khẩu/ảnh tham khảo RFQ/báo cáo vi phạm nên không giả lập thành công các chức năng này.
- Tin đã công bố chưa có API ẩn/gỡ công bố; hành động xóa được ghi rõ là xóa hẳn và yêu cầu xác nhận.
- Media chỉ JPEG/PNG. API chưa có thư viện ảnh toàn cục nên dùng ảnh hiện có của nội dung và ảnh vừa tải lên. Quyền truy cập byte ảnh riêng tư Q-40 vẫn là giới hạn backend.

## Kiểm chứng 01/12/2026

Frontend build đạt; kiểm tra API client 11/11. Backend Maven package đạt với JDK 24, release 17. Kiểm tra mapper/quyền sở hữu giá bằng repository doubles, không tạo account/DB: 14/14. Kiểm HTTP chỉ đọc qua proxy trên database QA riêng: xem kết quả thực tế tại `docs/03-engineering/verification/frontend-figma-2026-12-01.md`.

Đã kiểm 9 trang công khai ở 390/768/1440 px, không tràn ngang; menu mobile, thanh tìm kiếm cạnh đăng nhập, guard chưa đăng nhập và hiệu ứng cuộn. Database QA không có account. Luồng ghi dữ liệu sau đăng nhập và SMTP thật **chưa được kiểm thử đầu-cuối**; không coi build/kiểm mapper là kiểm thử hoàn chỉnh các luồng này.
