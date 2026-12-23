# ADR-0018: Dùng Leaflet cho bản đồ làng nghề

- Trạng thái: Đã chốt; đã cài đặt trong mã (2026-12-23).
- Ngày: 2026-12-23.
- Người quyết định: người dùng của phiên làm việc (chọn "Làm bản đồ" sau khi được hỏi về việc thêm Leaflet). Hiện thực dự kiến ở ADR-0002.
- Liên quan: đề gốc §4.3, FR-MAP-01..04; quy tắc "không thêm thư viện khi chưa được đồng ý" trong `AGENTS.md`.

## Bối cảnh

Đề gốc §4.3 yêu cầu tích hợp API bản đồ (Google Maps API hoặc thư viện như Leaflet) và bấm ghim để xem popup. Bản trước tự vẽ ô bản đồ OpenStreetMap trong `TileMap.jsx`, thông tin xưởng hiện ở khung bên cạnh thay vì popup, không thu phóng được bằng con lăn hay hai ngón.

## Quyết định

1. Thêm một dependency: `leaflet` 1.9.4 (BSD-2-Clause). Không thêm `react-leaflet`; `TileMap.jsx` gọi Leaflet trực tiếp và đưa nội dung React vào popup bằng portal.
2. Nạp Leaflet bằng `import()` khi mở bản đồ, để trang khác không phải tải phần JavaScript này (tệp riêng 150 kB, gzip 43 kB).
3. Nền bản đồ vẫn là OpenStreetMap, không cần khóa API. Lớp nền đặt `referrerPolicy: strict-origin-when-cross-origin` vì Nginx đặt `no-referrer` cho cả trang còn OSM yêu cầu có Referer; OSM chỉ nhận tên miền, không nhận đường dẫn.
4. Con lăn chỉ thu phóng khi bản đồ đang được chọn, để không giữ mất thao tác cuộn trang.

## Phương án đã cân nhắc

- **Giữ bản tự viết, chỉ thêm popup**: không thêm thư viện, nhưng lệch chữ của đề và phải tự bảo trì thao tác chạm, thu phóng.
- **Google Maps API**: cần khóa API và tài khoản thanh toán.
- **`react-leaflet`**: gọn hơn một ít, nhưng thêm một thư viện nữa cho một component.

## Hệ quả

- `npm ci` tải thêm một gói. Bản đồ cần Internet để tải nền; mất mạng thì vẫn còn danh sách xưởng và liên kết hồ sơ.
- Máy chủ ô bản đồ công cộng của OSM phù hợp lượng truy cập nhỏ của bài tập lớn; nếu lượng truy cập lớn cần đổi nhà cung cấp.
