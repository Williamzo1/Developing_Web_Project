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

## Bước 3 — Kiểm chứng để dành cho đợt tổng thể

Collection postman/vCraft-Step3-Workshop-Schedule.postman_collection.json gồm 38 request thủ công, trên DB riêng có V1–V9 và Artisan approved/unlocked. Luồng sửa profile/lịch tuần, nên không chạy trên DB thật. Token Admin/Buyer và ID chứng nhận xưởng khác chỉ dùng ở ca riêng; không có thông tin đăng nhập thật trong ZIP. Phiên triển khai chưa gửi request.

Cần kiểm: một/nhiều khung; liền nhau vs overlap/trùng/zero-length; 24:00 chỉ đóng; 22:00–02:00 phải tách; thứ 0/6; ranh giới mở gồm/đóng không gồm; không lịch false; nghỉ cả ngày ưu tiên tuần; OPEN override thay TOÀN BỘ lịch ngày; xóa fallback; acceptsVisitors=false hoặc chưa duyệt/khóa luôn false; múi giờ/đổi ngày/năm nhuận. from/to tối đa 366 ngày, không mô phỏng clock.

Kiểm atomic/concurrency: hai PUT tuần, PUT OPEN↔CLOSED, legacy POST closure vs PUT exception cùng ngày, profile tắt nhận khách trong lúc sửa lịch; không có child ở CLOSED hoặc partial DELETE. SQL service lock là bằng chứng thiết kế, chưa phải test song song đạt.

Kiểm quyền/schema: Guest 401, Buyer sai khu 403, certificate/closure sai chủ 404; public xưởng pending/locked 404; Admin GET profile đọc được pending/locked nhưng không ghi thay. Public calendar không có reason nội bộ. V9 bảo toàn id/ngày nghỉ cũ, minute CHECK không âm thầm cắt giây lẻ. Kiểm hồ sơ PUT đọc-trước-sửa-sau, vị trí thiếu một tọa độ 400, Facebook URL không phải http(s) bị từ chối, bìa/gallery giữ policy media.

Đo SQL list/map/home: lịch tính theo nhóm, không query lịch từng item; không suy ra các N+1 ảnh/chứng nhận khác đã hết. Chạy Maven package/JDK17 và PostgreSQL migration thật khi môi trường đủ; lần này syntax parse không thay type-check.

## Bước 4 — Kế hoạch kiểm chứng catalog/quy trình

Collection vCraft-Step4-Product-Catalog.postman_collection.json có 45 request thủ công. Cần DB thử sau V1–V9, seed category/tag và Artisan approved/unlocked; luồng tạo 3 sản phẩm + lô PRIVATE demo, không dùng DB thật. Chưa chạy trong phiên triển khai.

Kiểm search: q null/trống/160/161, tiếng Việt hoa-thường và dấu, literal %/_/!, apostrophe; kết hợp xưởng/category/tag; không tồn tại trả trang rỗng; 0/negative/type sai; page,size và trang vượt tổng; tie-break giữa tên/ngày/giá bằng nhau; count và items dưới concurrent insert/hide. Kiểm public không có sản phẩm hidden/xưởng pending/locked, kể cả dùng token chủ trên public URL. Giá ẩn null và thứ tự không phụ thuộc giá thật ở cả asc/desc.

Kiểm CRUD: tiền quá 13 số nguyên/2 số lẻ/âm/0, tag trùng/không tồn tại/quá số, ảnh sai chủ/private, guest/Buyer/Artisan khác; rollback không giữ links dở. Công đoạn: giữ ID khi sửa/đổi thứ tự, payload cũ positional, thêm mới id=null, id ngoại lai/lặp, xóa còn reference STEP_IN_USE, xóa sau khi tháo reference, concurrent cập nhật mốc và quy trình. Tên công đoạn vẫn là nội dung có thể sửa, không coi là snapshot audit.

Kiểm SQL: catalog product count+page tối đa 2 statement cho read model, cover trong LATERAL; workshop thêm clock+batch openNow cố định, không query lịch từng item. Đo EXPLAIN với >=300 sản phẩm; GIN to_tsvector cũ không được mặc định coi là tăng tốc ILIKE contains. Không hạ kiểm che giá để dùng index sort.

Price harness cũ được cập nhật constructor/getter tag IDs nhưng vẫn chỉ kiểm mapper với doubles; không chứng minh read model SQL mới đúng. Cần chạy thêm HTTP/DB/PostgreSQL suite sau khi hoàn thiện chức năng theo ADR-0007.

Bước 4 đồng bộ media mutation lock cho Admin hideProduct/setFeatured với các writer sản phẩm; tránh flush entity cũ ghi đè cờ hidden/featured khi thao tác đồng thời. Cần test owner update/tags/steps song song Admin hide/featured, chưa chạy thực.

Bước 4: đổi thứ tự công đoạn qua hai pha trong cùng transaction: chuyển các ID giữ lại vào vị trí SMALLINT không âm còn trống, flush, rồi gán vị trí cuối 0..n−1. Cách này giữ `UNIQUE(product_id, position)` và `CHECK(position >= 0)` của V5, không sửa migration. Cần chạy ca hoán đổi hai công đoạn trên PostgreSQL để xác nhận tích hợp.

## Bước 5 — Kiểm tra cần chạy sau phần chức năng

Postman Step5 có60 request (43 chính+17 quyền/đầu vào), chưa chạy. Dùng DB thử riêng V1–V9/category seed và tài khoản Artisan duyệt/unlocked. Main flow tạo2 sản phẩm/1 lô và còn1 mốc; không chạy trên dữ liệu thật. Điều kiện/tác dụng phụ ở step5-batch-trace-qr.md; kết quả thực phiên tại verification/step5-batch-build.txt.

Cần kiểm: note/câu chuyện/ID/flags round-trip; priceVisible mask public kể cả token/chủ trên public; timeline theo ngày/id; giữ PK/createdAt/ảnh khi id+null; bỏ mục xóa và lỗi rollback; wrong batch milestoneID404/cross-product step400; duplicateID400/giới hạn100; đổi product có mốc409. Hai PUT đồng thời được serialize qua mutation lock nhưng request sau vẫn thay toàn bộ danh sách (không version/ETag).

Private thiếu/sai/rotate/revoke token404; PUBLIC không sinh private share409, PRIVATE QR thiếu token409, public QR của private404, ẩnQR404. Đổi PUBLIC↔PRIVATE xóa token, ảnh từng public phải bị guard chặn; rollback không đổi token nếu request bị từ chối. Token mới/thu hồi phải kiểm GET+HEAD ảnh lô/mốc mọi biến thể/legacy. Admin read-only/sai chủ404, workshop khóa/unapproved không public. Save PNG, giải mã URL chính xác, mở landing đúng frontend-url, token private không vào query/referrer access log; dữ liệu đã tải không thể thu hồi khỏi thiết bị.

Chưa chạy SQL/HTTP/QR decode/đồng thời/SMTP. Không gán kết quả tài liệu cũ cho phiên mới. Không có migration Step5 để áp, không chạy sửa DB thật.


## Bước 6 — Kịch bản cần chạy

Collection Step6 có83 requests:53main (TARGETED, OPEN, stale version, withdraw/resubmit, accept→production→delivered, cancel, draftdelete),14 lỗi/quyền,14 ảnh cần chọn file,2 race dùng thay accept main. Chưa chạy; không Run all khi chưa chọn file/chuẩn bị token hoặc đã accept trước race. Điều kiện/side effects/điểm dừng ở step6-quote-workflow.md. Buyer verified và2 Artisan khác xưởng duyệt/unlocked, V1–V10 +seed category/tag trên DB thử riêng. Ca quyền cần Buyer khác/Admin/Buyer unverified.

Bắt buộc kiểm thêm: ảnh DRAFT/SENT/OPEN/closed theo quyền RFQ; GET/HEAD mọi variant và legacy; Admin/guest/share-token lô không đọc được byte; owner ảnh/ownerRFQ, mixed/public/ever_public bị chặn hai chiều, delete linked409, null/[]/replace semantics; rollback tạo RFQ nếu ảnh invalid không để orphanparent/event. V10 FK/UNIQUE/CHECK và row cleanup khi deleteDRAFT. Badge baseline/markRead idempotent/expired/quote cũ/unmatched/locked/unapproved; không đổi requestVersion khi mark.

Đồng thời: accept A/B đúng1success và1conflict; submit-vs-cancel/accept; edit/withdraw-vs-accept; hai resubmit cùng version; held-lock parent trước quote, stale entity không dùng lại; attach/delete media và DRAFTwriter-vs-send không deadlock (advisory trước parent chỉ ở media writers). Đọc cùng snapshot, riêng tư qua events/quotes/detail/byte ảnh; hồi quy bước2–5 sau V10. Deadline vượt ngưỡng chỉ chặn submit/resubmit, edit/withdraw/accept existing vẫn được; không scheduler.

Chưa chạy build toàn ứng dụng/HTTP/PostgreSQL/V10/concurrency/SMTP trong phiên. Log thật và lệnh tại verification/step6-quote-build.txt; parser cú pháp không thay full compile.


## Bước 7 — Tin tức, featured và Home

Chuẩn bị 67 request: 29 tin/tag/stats, 15 featured, 11 lỗi/quyền và 12 ảnh cần chọn file. Chưa chạy HTTP. Dùng DB thử riêng V1–V10, Admin/Artisan hợp lệ và category seed; BuyerToken cho ca 403. Featured PUT thay toàn bộ cờ, không tự restore; collection tạo dữ liệu demo, không cleanup toàn bộ. Xem điều kiện và tác dụng phụ tại step7-admin-news-home.md.

Cần kiểm: nháp → đăng → ẩn → hiện → rút → ẩn/hiện nháp (không tự đăng) → đăng lại. DELETE chỉ xóa tin thử. Admin detail/list có flags/ID bìa; giữ slug và timestamp khi sửa bài đang đăng, null gỡ bìa, Admin khác giữ bìa cũ đúng bài. Public list/detail/home và GET/HEAD ảnh phải tuân phạm vi; ảnh dùng chung public có thể vẫn được đọc. Kiểm future published_at bằng dữ liệu DB thử được kiểm soát, chưa thực hiện trong phiên này.

Featured sai ID/trùng/quá giới hạn/ẩn/private/xưởng khóa phải 400 và giữ cấu hình cũ. Home đúng 3/6/3/5, che giá, có bìa tin; xưởng nổi bật ngoài 50 ID đầu vẫn được trả. Tag đang dùng không xóa được, thống kê không lộ giao dịch. Kiểm đồng thời ẩn/sửa/đăng/featured không ghi đè cờ; text hai Admin vẫn last writer wins, không có version/ETag.

Chưa full build/DB/HTTP/JPQL/EXPLAIN/media/concurrency/SMTP/CI. Nhật ký tại verification/step7-admin-build.txt; parse cú pháp không phải compile, request đã chuẩn bị không phải test đã chạy.

## FR-AUTH-06 — Đổi mật khẩu (2026-12-08)

Collection riêng `postman/vCraft-P2-Change-Password.postman_collection.json`, environment cùng tên Local. Điền passwordUsername/currentPassword/newPassword cho account thử riêng. Chạy hai login → ca lỗi → đổi → hai token cũ 401 → mật khẩu cũ 401 → mật khẩu mới login được. Các bước cuối khôi phục mật khẩu là tùy chọn. Không dùng account thật hoặc Admin seed của cả nhóm; thay mật khẩu thu hồi mọi phiên, không khôi phục được phiên cũ.

HTTP runner chuẩn thư viện Python: đặt VCRAFT_PASSWORD_TEST_USERNAME, VCRAFT_PASSWORD_TEST_CURRENT, VCRAFT_PASSWORD_TEST_NEW tại máy, optional VCRAFT_PASSWORD_TEST_BASE_URL. Không ghi các giá trị thật vào tài liệu/commit. Mật khẩu cũ và mới đều >=8 ký tự, <=72 byte để test có thể khôi phục.

```bash
python backend/tests/change_password.py
python backend/tests/change_password.py --race
```

Chọn một lệnh: --race gồm cả chuỗi tuần tự rồi thêm bốn login chạy cạnh tranh với đổi mật khẩu. Runner thử khôi phục mật khẩu gốc trong finally và thu hồi phiên; nếu thất bại phải kiểm account test, không giả định tự khôi phục chắc chắn khi mạng/database lỗi. Chạy lại login để tiếp tục các flow cũ. Thử riêng cả BUYER/ARTISAN/ADMIN và token hết hạn/Artisan bị khóa trên DB thử; test không tự tạo tài khoản, bật bypass OTP hoặc gửi email.

**Kết quả phiên này:** cú pháp 151 main Java/Python AST/JSON/JS đã kiểm; Maven offline bị chặn thiếu parent4.1.2. HTTP runner, PostgreSQL transaction/rollback và race chưa chạy. Cần bổ sung test lỗi DELETE session để xác nhận rollback cả hash và phiên, hai change đồng thời bằng token cũ, và account khác không bị ảnh hưởng. Không dùng log Step1–7 thay kết quả mới.

## FR-ADMIN-04 — Báo cáo vi phạm (2026-12-08)

Cần backend mới và Flyway V11 trên database thử riêng; không dùng dữ liệu thật. Import hai file postman/vCraft-P2-Reports*.json. Điền reportAdminUsername/Password, reportBuyerUsername/Password; Artisan tùy chọn. Folder 00 login; 01 tạo tin và báo cáo; 02 ca lỗi/role/version; 03 HIDE, xóa tin, FK/snapshot và DISMISS; 04 tùy chọn sản phẩm/lô demo từ Full Flows; 90 logout. Không chạy 04 với ID dữ liệu thật; HIDE sản phẩm không tự khôi phục.

Runner backend/tests/reports.py cần VCRAFT_REPORT_TEST_ADMIN_USERNAME, VCRAFT_REPORT_TEST_ADMIN_PASSWORD, VCRAFT_REPORT_TEST_BUYER_USERNAME, VCRAFT_REPORT_TEST_BUYER_PASSWORD; optional VCRAFT_REPORT_TEST_BASE_URL (http://localhost:8080). Chọn lệnh phù hợp:

```bash
python backend/tests/reports.py
python backend/tests/reports.py --race
python backend/tests/reports.py --race --quota
```

Runner tạo/xóa tin demo, giữ lịch sử report/quota và logout phiên của mình; không gửi mail hay tạo account. --race thử HIDE/DISMISS cùng report/version, kỳ vọng một 200/một 409 và public visibility khớp quyết định. --quota tạo thêm tin để thử 429 khách; tiêu quota và không chạy lặp trên cùng IP đã hết quota. Các lần chạy trước/khách chung reverse proxy cũng tính vào quota, có thể khiến flow chính 429 sớm; chờ cửa sổ một giờ hoặc dùng DB thử mới, không sửa production để bypass.

SQL backend/tests/sql/reports_constraints.sql chạy với psql ON_ERROR_STOP trên PostgreSQL riêng đã V11/Admin seed; mọi fixture trong BEGIN/ROLLBACK. Kiểm partial UNIQUE, ID/FK/field/state CHECK, xóa target giữ report, và DISMISS lịch sử. Script dùng sequence có thể để lại khoảng trống ID sau rollback; không chạy vào DB thật.

**Đã chạy phiên này:** parse160 main Java, Python AST/help, JSON/JS/migration hash. **Chưa chạy:** full build (thiếu parent4.1.2), PostgreSQL/Flyway/SQL/HTTP/race/quota. Cần kiểm thêm thực tế HIDE PRODUCT/BATCH/media/cache, reportPRIVATE/hidden/draft404, role/sai chủ, Admin resolution rollback khi SQL cuối lỗi, nhiều instance/rate limit song song, client thao tác version cũ. Không dùng script hoặc controller hiện diện làm bằng chứng backend đã đạt.

## Hồi quy tích hợp ảnh/quyền lô — 2026-12-13

`owner_price_service.py` hiện chạy OwnerPriceServiceCheck (37) và IntegrationRegressionCheck (59). Harness cũ được cấp baseUrl như @Value khi gọi constructor trực tiếp, và run_owner_read_check.py chuyển sang runner này để không dựa target/classes cũ. Tất cả compile từ source hiện tại, chỉ mượn BOOT-INF/lib của JAR, không dùng application classes trong JAR.

```bash
python backend/tests/owner_price_service.py --jar backend/target/vcraft.jar
# Chỉ khi JDK thiếu ct.sym: thêm --source-target.
# Khi chỉ còn JAR cũ chưa có Cloudinary: chạy phần lõi có chủ đích, không coi là full build:
python backend/tests/owner_price_service.py --jar backend/target/vcraft.jar --source-target --core-only
```

--core-only loại bảy file wiring/media có phụ thuộc Cloudinary; in rõ giới hạn. Mặc định vẫn compile toàn backend và sẽ lỗi nếu dependency thiếu. Các test mới kiểm mapper JDBC và hồ sơ cho local/Cloudinary/no-cover, ID thật và route canonical; PUT lô giữ PRIVATE/ẩn giá/token khi bỏ flags, media guard nhận quyền hiệu lực; chọn quyền rõ thì đổi/xóa token; sai chủ404, POST giữ default cũ. Repository doubles không kiểm SQL thực, transaction/concurrency hoặc storage ngoài.

Import Postman `vCraft-Integration-Fix.postman_collection.json` và environment Local đi kèm. 00 login xưởng demo đã duyệt, category và sản phẩm fixture; 01 chọn một file upload, đọc snapshot hồ sơ rồi đặt bìa, xem public/list/map và byte ảnh; 02 tạo lô PRIVATE/ẩn giá, kiểm PUT bỏ flags/share token, chọn PUBLIC rồi PRIVATE và kiểm token cũ404; 03 sai chủ tùy chọn; 90 restore hồ sơ rồi xóa ảnh thử và logout. Xưởng không có tọa độ không xuất hiện trên map; không giả tọa độ để ép hiện. Chỉ dùng DB/xưởng demo vì PUT profile restore có thể ghi đè sửa đồng thời. Lô/sản phẩm fixture còn lại; không có DELETE lô và bộ test không tự đổi dữ liệu thật.

Kết quả phiên: 37+59 service checks đạt ở chế độ core-only, 11/11 test client frontend đạt. Postman mới chỉ kiểm JSON/JS, chưa HTTP. Full Maven offline vẫn thiếu parent POM4.1.2; JAR kèm ZIP gốc chưa có Cloudinary nên cần build sạch có dependency để nghiệm thu toàn backend. Không dùng kết quả partial làm bằng chứng Cloudinary/SMTP/DB đã đạt.
