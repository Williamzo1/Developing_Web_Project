# Bản vá P0 giá quản lý sản phẩm và lô

Nguồn: ZIP (4), SHA-256 3f93ae96c5f35b180cdd653d7ceac52c8cb3034f45fc9dce0379108db35d748f, cộng tài liệu rà soát. Gói chỉ triển khai mục giá P0, không làm toàn bộ P1/P2.

## Nội dung

ProductService và BatchService trả giá thật cho owner sau kiểm sở hữu ở list/detail/create/update. Public giữ null khi ẩn. Dữ liệu public nhúng, share token, và token owner trên URL public không nâng quyền xem giá. Giá DB vốn null vẫn null. Không đổi JSON field, migration, dependency hay cấu hình. Comment DTO và kiểm thử HTTP cũ được cập nhật đúng ngữ cảnh, không nới kiểm privacy.

## Kiểm chứng

129 source biên dịch bằng compiler module jdk.compiler, source/target 17 trên Java 21. Cùng 37 checks service: mã gốc fail 12, bản vá pass 37. Repository doubles trong bộ nhớ, không phải kiểm SQL/transaction/HTTP/SMTP. Postman 45 request đã kiểm cấu trúc/script/biến, chưa chạy HTTP. Maven offline không có parent POM, chưa package hoặc validate DB.

## Áp dụng

1. Sao lưu thay đổi local trước khi chép; giải nén patch tại gốc vCraft-Quote-backend để backend/, docs/, postman/ đúng vị trí. Không có private config hoặc dữ liệu thật trong patch.
2. Tại backend/: `mvn -B package`, chạy local như trước. Không reset DB hoặc chạy SQL vì schema không đổi.
3. Import collection và environment Postman P0, điền adminPassword tại máy; chọn environment P0, chạy 1 iteration đúng thứ tự trên DB test. Không cần email. Có tạo 2 tài khoản/xưởng, sản phẩm/lô; cuối ẩn sản phẩm/lô, không xóa tài khoản.
4. Từ gốc chạy `python backend/tests/owner_price_service.py` sau khi có JAR. Có thể truyền `--jar` đường dẫn JAR tương thích để lấy dependency; source được biên dịch lại. Không tự tải dependency hoặc sửa DB.
5. Collection cũ từng mong null ở response owner cần đổi thành giá đã lưu; assertions public phải giữ null.

## Phần còn lại

Chạy HTTP và suite hiện có trên DB test; tiếp tục P1 theo roadmap. Gate email, search/sort, ảnh RFQ, ẩn tin, partnerNote/familyHistory chưa được sửa.
