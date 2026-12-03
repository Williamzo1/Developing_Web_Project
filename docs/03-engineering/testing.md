# Kiểm thử

## Hiện trạng

- `backend/tests/phase02.py`: script Python gọi HTTP vào backend đang chạy (profile `local`), kiểm đăng nhập, phân quyền vai trò, quyền sở hữu xưởng, duyệt hộ, thu hồi token, danh mục. Địa chỉ đổi bằng biến `VCRAFT_TEST_URL`.
- `backend/tests/media.py`: upload/resize/phục vụ/xóa ảnh (96 kiểm tra: 3 cỡ, không phóng to, EXIF, JPEG/PNG, giới hạn, tất cả-hoặc-không, chống path traversal, quyền sở hữu khi xóa). Chỉ dùng thư viện chuẩn Python, ảnh mẫu ở `backend/tests/fixtures/`. Chạy được cả qua Nginx: `$env:VCRAFT_TEST_URL='http://localhost:5173'`.
- `postman/`: collection + environment để thử tay.
- Đã có `.github/workflows/ci.yml`: build backend và frontend; chưa chạy HTTP suite. Chưa có source JUnit trong `backend/src/test`. Test frontend ngoài phạm vi rà soát này.

## Chiến lược (đề xuất)

Ưu tiên theo giá trị cho buổi demo, không chạy theo độ phủ:

| Tầng | Công cụ | Dùng cho |
|---|---|---|
| Kiểm thử HTTP đầu-cuối trên backend thật + PostgreSQL thật | Tiếp tục kiểu script `backend/tests/*.py` (mỗi module một file) hoặc chuyển sang test tích hợp Spring — nhóm chọn một, ghi ADR | Phân quyền, quyền riêng tư, luồng báo giá, upload ảnh |
| Unit test | JUnit (cần thêm `spring-boot-starter-test`) | Logic thuần: bảng chuyển trạng thái, tính `openNow` từ giờ mở cửa, validate |
| Thử tay theo kịch bản | `04-plan/demo-script.md` | Giao diện, QR bằng điện thoại thật, responsive |

## Ca kiểm bắt buộc cho mỗi endpoint mới

1. Đường chính thành công.
2. Chưa đăng nhập → 401. Sai vai trò → 403.
3. **Sai chủ sở hữu** (hộ A thao tác dữ liệu hộ B; Buyer A đọc yêu cầu của Buyer B) → 403 hoặc 404 theo `roles-permissions.md`.
4. Đầu vào xấu → 400 với `code` đúng.
5. Với dữ liệu riêng tư: xác nhận nó **không xuất hiện** trong các endpoint danh sách/công khai.

Riêng luồng báo giá: xem danh sách ở `02-design/quote-state-machine.md` mục 5, gồm ca hai request chấp nhận song song.

## Quy tắc

- Test phải tự dọn hoặc dùng dữ liệu có tên ngẫu nhiên để chạy lại nhiều lần được (script hiện tại đã làm vậy).
- Test hỏng thì sửa nguyên nhân; không xóa hay nới lỏng assertion để cho qua.
- Khi báo "đã xong", ghi rõ đã chạy những kiểm thử nào và kết quả; phần nào chưa kiểm được thì nói thẳng.

## Rà soát và kiểm chứng ngày 30/11/2026

| Kiểm tra | Lệnh/môi trường | Kết quả phiên này |
|---|---|---|
| Maven offline | `cd backend && bash mvnw -B -o package` | Bị chặn: parent Spring Boot 4.1.2 chưa có cache |
| Maven có tải dependency | `bash mvnw -B -Dmaven.wagon.http.retryHandler.count=1 -Dmaven.wagon.rto=10000 package` | Bị chặn: DNS repo.maven.apache.org; chưa tới compile/test |
| Compiler dự phòng | Tìm javac sau kiểm tra `java -version` | Có Java runtime 21.0.13.1, không có javac; không biên dịch dự phòng |
| Cú pháp test Python | `ast.parse` 5 script backend/tests/*.py, không thực thi HTTP | Đạt cú pháp; không phải kiểm thử chức năng |
| Migration/schema/HTTP/SMTP | Không có PostgreSQL test, không gọi DB ngoài; không gửi email thật | Chưa chạy |

Log PASS trong `verification/m1-http-results.txt` là lịch sử từ lần trước; không phải kết quả mới. JAR trong ZIP cũng không chứng minh source hiện tại đã build. Log lần rà soát này ở `verification/backend-db-audit-2026-11-30.txt`.

### Suite hiện có và cách chạy sau khi có DB thử

Tại gốc repo, backend đã chạy với DB local/demo riêng:

```bash
python backend/tests/phase02.py
python backend/tests/m1.py
python backend/tests/m1_extension.py
python backend/tests/quotes.py
python backend/tests/media.py
```

Các suite tạo/sửa/ẩn/khóa dữ liệu và có thể thay toàn bộ danh sách nổi bật. Không chạy vào DB thật. Chưa cấu hình SMTP giả lập thì không chạy phần tạo account vào Gmail thật. Các test DB/held-lock tùy chọn của quotes.py cần VCRAFT_TEST_DB_URL và dependency trong quote_requirements.txt; kiểm đúng biến đầu vào trong script trước khi chạy. Không in hoặc commit mật khẩu DB.

### Ca còn cần bổ sung

- Buyer chưa verify: chặn create/send sau khi chính sách được chốt; điều chỉnh setup Buyer seed/test tương ứng.
- SMTP giả lập lỗi/thành công, resend/verify đồng thời, expiry/one-time/cooldown/attempt cap nếu bổ sung.
- Owner đọc giá ẩn của sản phẩm/lô; guest không thấy giá; partnerNote đọc lại đúng.
- News hide/unhide/unpublish và event thời gian sai khi bổ sung validation.
- POST closures trả id/GET list nếu bổ sung; không đoán ID.
- Ảnh RFQ và quyền xem; private media theo Q-40; Admin private batch theo ma trận.
- Sửa công đoạn đã được mốc tham chiếu không làm mất lịch sử ngoài ý muốn.
- SQL-count theo page/map và EXPLAIN với seed >=300 sản phẩm; không kết luận hiệu năng từ index hiện có.
- Migration DB mới, validate entity, seed hai lần; test đồng thời accept/edit/withdraw/cancel; backup/restore DB và ảnh trên môi trường riêng.

## Kiểm thử bản vá P0 giá quản lý

`backend/tests/owner_price_service.py` lấy dependency từ JAR tương thích của dự án, biên dịch source hiện tại rồi chạy OwnerPriceServiceCheck. Không chạy class ứng dụng cũ trong JAR và không gọi HTTP/DB/SMTP. Từ gốc, sau khi build backend/target/vcraft.jar:

```bash
python backend/tests/owner_price_service.py
```

Mặc định --release 17 với JDK đầy đủ. Runtime thiếu ct.sym có thể dùng `--source-target` và `--jar <JAR tương thích>`; source/target 17 trên Java 21 không thay kiểm runtime JDK 17.
Phiên này: biên dịch 129 source; 37 service checks đạt. Source gốc cùng harness có 12 failures. Có owner list/detail/create/update, public id/slug/page/tag, nested public, share token đúng/sai và sai chủ.
m1_extension.py cập nhật assertion owner giá thật, thêm public null/owner GET; chưa chạy lại suite HTTP này.
Collection Postman P0 có 45 request, biến sinh prefix p0 tránh environment cũ. Import environment riêng, điền adminPassword ở máy mình, chạy 1 iteration đúng thứ tự trên DB test. Không đăng ký Buyer/gửi email; tạo 2 xưởng/tài khoản test còn lại trong DB, cuối chỉ ẩn sản phẩm/lô vừa tạo.
Đã kiểm JSON, cú pháp JS, thứ tự biến và body; chưa chạy HTTP. Các kiểm tra Security 401/403 trong collection chưa được xác nhận bằng service test.

## Bước 1 Auth/OTP — chuẩn bị cho đợt kiểm thử tổng thể

Phiên 2026-12-02 chỉ kiểm biên dịch và artifact, chưa chạy các ca dưới đây. Collection mới: `postman/vCraft-Step1-Auth-OTP.postman_collection.json`; thao tác từng request, không chạy cả collection như một bộ tự động.

Cần PostgreSQL riêng áp V1–V7 và SMTP giả lập. Seed Buyer cũ không tự được mark verified; các suite phase02/m1 tạo RFQ phải dùng Buyer verified chuẩn bị rõ ràng trong DB thử. Không tự bỏ gate để suite cũ chạy. m1_extension.py đã đổi kỳ vọng resend ngay thành 429; nhánh SMTP giả lập chờ 61 giây khi chạy sau này.

Ca cần chạy: đăng ký email trùng khác hoa/thường; SMTP nhận/lỗi; account vẫn tồn tại khi gửi lỗi; verify đúng/sai/hết hạn/dùng lại; 5 lần sai và counter không rollback; resend dưới 60 giây, 5 lần/giờ và quota IP; unknown username cũng bị quota IP; resend/verify đồng thời và nhiều backend instance; crash ở PENDING; Buyer chưa verify create/send cũ 403; sai chủ send 404; role sai 403; workshop locked/pending không login/dùng token cũ; logout/token hết hạn; /me không lộ bí mật. Dữ liệu đủ để gửi RFQ phải đáp ứng toàn bộ điều kiện/version hiện có.

Không dùng Gmail thật cho CI hoặc suite tự động. Chỉ thử Gmail thủ công khi được giao với cấu hình thật riêng; SENT chỉ chứng minh SMTP chấp nhận. Behind Nginx: remoteAddr phải được servlet cấu hình trusted proxy đáng tin cậy, không bật tin X-Forwarded-For từ mọi IP. Nếu chưa cấu hình, proxy sẽ gom nhiều client vào chung quota; không mở public trước khi xử lý cấu hình này.

## Bước 2 — kế hoạch kiểm chứng media sau khi đủ chức năng

Collection `postman/vCraft-Step2-Media-Privacy.postman_collection.json` có 32 request thao tác thủ công. Phiên triển khai chỉ kiểm cú pháp artifact/biên dịch, chưa gửi các request. Dùng DB riêng áp V1–V8, Artisan có sản phẩm của mình, Admin và tài khoản sai chủ; chọn file JPEG/PNG thật nhỏ hơn 5 MB ở upload form-data.

Cần kiểm: cả 3 biến thể, GET và HEAD, orphan owner/guest/Admin, public eligible, hidden/draft/locked/pending workshop; private owner/token đúng/sai/sai lô/rotate/revoke; ảnh mốc và URL legacy; token cũ không bypass bằng ETag/If-Modified-Since/Range; mixed scope legacy phải fail closed. Lỗi 404 cũng no-store.

Kiểm write: upload rỗng/sai loại/file giả JPEG/quá dung lượng/quá số/bom pixel; lỗi ở file thứ N rollback cả DB và file; collision CREATE_NEW không xóa tệp cũ; giả lập không xóa được file tạo queue rồi Admin retry; linked delete 409; delete/attach/visibility/resend token đồng thời trên PostgreSQL và nhiều instance. Đo tác động khóa media global khi có nhiều write; chưa hứa performance.

Đổi PUBLIC→PRIVATE: thay batch media bằng ảnh mới, tháo/thay ảnh mốc từng public; không thể bảo đảm bí mật với người đã tải/cache trước đó. Thử Nginx không có alias/static bypass, không cache proxy và log thật không ghi token (bao gồm cả log upstream/gateway riêng). Nginx -t/runtime chưa chạy trong môi trường phiên này.
