# ADR-0017: Thêm lucide-react và framer-motion cho giao diện khu vực tài khoản

- Trạng thái: Đã chốt; đã cài đặt trong mã (2026-12-22).
- Ngày: 2026-12-22.
- Người quyết định: Huy (chọn "Thêm icon + hiệu ứng" khi được hỏi), áp dụng cho nhánh `feat/huy_fontend`.
- Liên quan: quy tắc "không thêm thư viện khi chưa được đồng ý" trong `AGENTS.md`.

## Bối cảnh

Khu vực tài khoản (portal Nghệ nhân, Người mua sỉ, Ban quản lý) bị nhận xét là "giống AI, đơn giản, khó hiểu": menu dài toàn chữ, các trang chỉ là chuỗi khung viền giống nhau, trạng thái báo giá chỉ là một chữ, không có trang tổng quan thật. Giao diện đẹp và giàu hình ảnh là một tiêu chí chấm.

## Quyết định

1. Thêm `lucide-react` (bộ icon SVG, nạp từng icon nên bundle chỉ chứa icon đã dùng) và `framer-motion` (hiệu ứng vào trang, ngăn kéo menu trên điện thoại).
2. Chỉ dùng `framer-motion` qua `LazyMotion` + `domAnimation` + component `m`, không dùng `motion` đầy đủ, để giữ bundle dưới 500 kB (đo được 492 kB, gzip 158 kB, so với 546 kB khi dùng `motion`).
3. Mọi hiệu ứng tôn trọng `prefers-reduced-motion` (`useReducedMotion`; ngăn kéo chỉ đổi độ mờ, trang không trượt).
4. Thành phần dùng chung của portal nằm ở `frontend/src/PortalKit.jsx`: nhãn trạng thái theo màu men, tiến trình báo giá sáu bước, ô số liệu, dòng danh sách có ảnh/icon, trạng thái rỗng có lời mời hành động, danh sách việc cần làm.
5. Màu trạng thái là biến CSS mới trong `styles.css` (`--glaze-*`, `--celadon`, `--portal-*`); chữ luôn màu mực để đủ tương phản.

## Phương án đã cân nhắc

- **Chỉ CSS thuần + SVG tự vẽ**: không thêm thư viện, nhưng phải tự vẽ và bảo trì khoảng 20 icon; người dùng chọn thêm thư viện.
- **Chỉ thêm icon**: đủ cho phần lớn cải thiện; hiệu ứng ngăn kéo và vào trang có thể làm bằng CSS. Người dùng chọn thêm cả hiệu ứng.

## Hệ quả

- Thêm hai dependency vào `frontend/package.json`; `npm ci` cần mạng lần đầu.
- Vite in cảnh báo `"use client"` từ hai thư viện khi build; vô hại với ứng dụng chạy phía trình duyệt.
- Trang công khai chưa dùng hai thư viện này, nhưng vẫn tải chung bundle vì chưa tách mã theo route.
