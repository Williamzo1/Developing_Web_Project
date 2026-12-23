# ADR-0013: Vòng đời tin và cấu hình nổi bật

Ngày 2026-12-05. Source đã viết, chờ kiểm thử. Căn cứ FR-NEWS-01..03, FR-ADMIN-02/03/05/06, FR-HOME-02 và quyền tự quyết chi tiết phù hợp BTL do người dùng giao.

Dùng hidden/published_at của V6: ẩn giữ dữ liệu, hiện lại không tự đăng, publish=false đặt NULL để rút bài. DELETE vật lý giữ hợp đồng cũ. DTO Admin giữ 11 trường JSON cũ và thêm hidden/updatedAt/coverMediaId; public DTO không đổi. EVENT cần start/place, end không trước start; không backfill hay thêm CHECK. No-store không thu hồi bản đã tải.

Featured PUT thay cả ba nhóm, giới hạn 3/6/3 khớp Home. Đây là quyết định cài đặt, không tạo FR mới. Kiểm phạm vi public và trùng ID trước reset; GET cấu hình cho Admin, Home lọc lại dữ liệu đủ điều kiện hiện thời. Thứ tự ID tăng dần, không rank tùy biến. Sửa query xưởng lọc trước LIMIT, giới hạn query sản phẩm/lô và trả bìa tin; chưa đo SQL hoặc loại toàn bộ N+1.

Giữ media mutation lock chung, không thêm version cho form Admin nên sửa text nối tiếp vẫn last writer wins. Slug tag khớp search. Không migration/dependency/config/frontend mới; V1–V10 giữ nguyên. Reports và đổi mật khẩu P2 còn thiếu, làm tiếp trước full test. Không tự commit/push.
