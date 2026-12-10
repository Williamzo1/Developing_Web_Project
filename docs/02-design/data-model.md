# Mô hình dữ liệu

## 1. Nền schema V1–V6 (V7 mới ở mục bổ sung cuối file)

Đối chiếu ZIP (4) ngày 30/11/2026: **21 bảng nghiệp vụ, 29 REFERENCES/FK khai báo** (không tính Flyway history). Đây là đọc DDL, chưa thực thi migration/catalog hoặc Hibernate validate trong phiên này. Không dùng entity/tên bảng trong tài liệu cũ để giả định schema đã tồn tại.

| Bảng | Khóa và ràng buộc đáng chú ý |
|---|---|
| `workshops` | PK id; UNIQUE slug; approved mặc định TRUE, locked_at, cover_media_id FK SET NULL, accepts_visitors; lat/lon chưa có CHECK phạm vi/cặp trong DB. |
| `categories` | PK id; UNIQUE slug; name NOT NULL. |
| `products` | PK id; FK workshop_id/category_id NOT NULL; UNIQUE slug; reference_price NUMERIC(15,2) CHECK >0 hoặc NULL; hidden/featured/price_visible. |
| `accounts` | PK id GENERATED ALWAYS; UNIQUE username/email/workshop_id; CHECK role và role ARTISAN iff workshop_id khác NULL; email/phone nullable ở DB, DTO Buyer bắt buộc. |
| `account_sessions` | PK token_hash CHAR(64); account_id NOT NULL FK CASCADE; expires_at NOT NULL. |
| `tags` | PK id; UNIQUE slug; name NOT NULL. |
| `product_tags` | PK(product_id,tag_id); FK product/tag mặc định NO ACTION, không tự cascade. |
| `quote_requests` | PK id; FK Buyer/category/targetWorkshop; CHECK status/mode/quantity; DRAFT cho thiếu trường; version NOT NULL; accepted_quote_id qua composite FK. |
| `quote_request_tags` | PK(request_id,tag_id); request FK CASCADE, tag FK mặc định NO ACTION. |
| `quotes` | PK id; FK request CASCADE/workshop; UNIQUE(request_id,workshop_id), UNIQUE(request_id,id); partial UNIQUE một ACCEPTED; giá>0, lead_time_days 1..3650; version. |
| `quote_request_events` | PK id; FK request CASCADE/actor; to_status/note/created_at NOT NULL; DB không CHECK from/to status enum. |
| `email_otps` | PK id; FK account_id CASCADE; hash CHAR(64), purpose CHECK EMAIL_VERIFY/PASSWORD_RESET; expires_at; used_at; không có attempt_count/cooldown. |
| `media` | PK id; FK owner_account_id; CHECK MIME JPEG/PNG/WebP, size>0, width/height>0 khi có giá trị; 3 path NOT NULL. |
| `media_links` | PK ghép (media_id,entity_type,entity_id); media FK CASCADE; entity_type CHECK 7 loại; entity_id NOT NULL không có FK tới bảng đích; position không UNIQUE. |
| `certificates` | PK id; FK workshop_id CASCADE; name NOT NULL; issuer/issued_on tùy chọn. |
| `workshop_hours` | PK id; FK workshop CASCADE; UNIQUE(workshop_id,day_of_week); thứ 0..6; open_time<close_time. |
| `workshop_closures` | PK id; FK workshop CASCADE; UNIQUE(workshop_id,closed_on); closed_on NOT NULL. |
| `process_steps` | PK id; FK product CASCADE; UNIQUE(product_id,position); CHECK position>=0; name NOT NULL. |
| `batches` | PK id; FK product_id/workshop_id NOT NULL; UNIQUE public_code/share_token; CHECK kind, visibility, giá>0/số lượng>0 khi không NULL; share_token nguyên văn, không expires_at. |
| `batch_milestones` | PK id; FK batch CASCADE; process_step_id tùy chọn FK SET NULL; title/happened_on NOT NULL. |
| `news_posts` | PK id; FK author; UNIQUE slug; title/body/kind NOT NULL; CHECK kind; hidden, published_at; chưa CHECK event_end>=event_start. |

### Quan hệ và giới hạn bảo đảm

- Một batch thuộc đúng một product; một product có nhiều batch. Hai FK riêng của batches chưa bảo đảm workshop_id trùng product.workshop_id: BatchService.validateProduct kiểm điều này.
- accounts.workshop_id vừa nullable vừa UNIQUE; CHECK bắt ARTISAN có xưởng và vai trò khác không có. Quan hệ tổng quát accounts–workshops là 0..1 với 0..1, không phải mọi account có một workshop.
- products–tags và quote_requests–tags là M:N qua bảng nối.
- `FOREIGN KEY (quote_requests.id, accepted_quote_id) REFERENCES quotes(request_id,id)` bảo đảm quote được chọn thuộc đúng request. CHECK đồng bộ trạng thái ACCEPTED/IN_PRODUCTION/DELIVERED với accepted_quote_id khác NULL.
- Partial UNIQUE `quotes_one_accepted_per_request` là chốt tối đa một quote ACCEPTED mỗi request, bên cạnh khóa pessimistic và version ở service.
- media_links chỉ có FK media_id. CHECK entity_type gồm WORKSHOP, PRODUCT, PROCESS_STEP, BATCH, BATCH_MILESTONE, CERTIFICATE, NEWS; **không có QUOTE_REQUEST**. Service phải kiểm owner/entity và dọn liên kết.
- Không có bảng reports, phone_verified_at hoặc bảng unread; PASSWORD_RESET chỉ là giá trị purpose được schema cho phép, chưa có API reset password.
- DB CHECK media cho phép WebP nhưng bộ upload hiện tại chỉ JPEG/PNG. Schema cho phép không có nghĩa API hỗ trợ.
- Product/batch được ẩn thay vì xóa qua API; news DELETE xóa vật lý; công đoạn/mốc PUT hiện thay toàn bộ. Xóa step làm milestone.process_step_id NULL theo FK.

## 2. Index đã tồn tại và seed

PK/UNIQUE tạo index tương ứng. Các index khai báo tường minh dưới đây được đọc nguyên từ migration, không có nghĩa đã đo hiệu quả:

- `CREATE INDEX account_sessions_by_expiry ON account_sessions(expires_at)`
- `CREATE INDEX product_tags_tag_idx ON product_tags(tag_id)`
- `CREATE INDEX quote_requests_buyer_idx ON quote_requests(buyer_account_id,id)`
- `CREATE INDEX quote_requests_status_idx ON quote_requests(status)`
- `CREATE INDEX quote_requests_target_idx ON quote_requests(target_workshop_id)`
- `CREATE INDEX quote_request_tags_tag_idx ON quote_request_tags(tag_id)`
- `CREATE UNIQUE INDEX quotes_one_accepted_per_request ON quotes(request_id) WHERE status='ACCEPTED'`
- `CREATE INDEX quotes_workshop_idx ON quotes(workshop_id,request_id)`
- `CREATE INDEX quote_events_request_idx ON quote_request_events(request_id,id)`
- `CREATE INDEX workshops_approved_idx ON workshops(approved, id)`
- `CREATE INDEX workshops_featured_idx ON workshops(featured) WHERE featured = TRUE`
- `CREATE INDEX workshops_latlon_idx ON workshops(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL`
- `CREATE INDEX email_otps_account_idx ON email_otps(account_id, purpose)`
- `CREATE INDEX media_owner_idx ON media(owner_account_id)`
- `CREATE INDEX media_links_entity_idx ON media_links(entity_type, entity_id, position)`
- `CREATE INDEX certificates_workshop_idx ON certificates(workshop_id)`
- `CREATE INDEX products_workshop_hidden_idx ON products(workshop_id, hidden, id)`
- `CREATE INDEX products_category_hidden_idx ON products(category_id, hidden, id)`
- `CREATE INDEX products_featured_idx ON products(featured) WHERE featured = TRUE`
- `CREATE INDEX products_name_search_idx ON products USING gin(to_tsvector('simple', name))`
- `CREATE INDEX process_steps_product_idx ON process_steps(product_id, position)`
- `CREATE INDEX batches_product_idx ON batches(product_id, visibility, hidden)`
- `CREATE INDEX batches_workshop_idx ON batches(workshop_id, visibility, hidden)`
- `CREATE INDEX batch_milestones_batch_idx ON batch_milestones(batch_id, happened_on)`
- `CREATE INDEX news_posts_published_idx ON news_posts(published_at DESC) WHERE hidden = FALSE`
- `CREATE INDEX news_posts_kind_idx ON news_posts(kind, published_at DESC) WHERE hidden = FALSE`

Truy vấn sản phẩm lọc theo workshop/category/hidden có index ghép tương ứng; filter tag dùng product_tags/tag slug. GIN tên sản phẩm đã có nhưng API chưa tìm tên. Query lịch/ngày nghỉ và media có index theo khóa truy vấn nhưng service vẫn có N+1; thêm index không giải quyết số lần gọi query. Index cho expires_at của OTP hoặc account_sessions(account_id) chỉ nên đề xuất sau đo truy vấn cleanup/revokeAllSessionsForWorkshop bằng EXPLAIN trên DB thử.

Seed: DemoData (Order 10) đọc catalog.sql; DemoAccounts (20) tạo tài khoản theo profile local/demo; DemoQuoteData (30) đọc quotes.sql; INSERT có ON CONFLICT. UPDATE liên hệ dùng COALESCE nên không ghi đè liên hệ có sẵn. V5 có seed tag idempotent theo slug. Chưa chạy seed hai lần trong phiên; seed tối thiểu không đồng nghĩa đủ dữ liệu demo thật. Không ghi thông tin đăng nhập vào báo cáo.

### Entity và JDBC

JPA entity có cho Workshop/Product/Batch/BatchMilestone/ProcessStep/NewsPost/QuoteRequest/Quote/QuoteRequestEvent; Account/OTP/media/lịch/chứng nhận/tag chủ yếu truy cập JDBC. Không yêu cầu mỗi bảng phải có entity JPA. `QuoteRequest` và `Quote` có @Version. Tên/kiểu Java được đối chiếu tĩnh; `ddl-auto=validate` được cấu hình nhưng chưa được chạy ở phiên này. Không tuyên bố entity/schema đã validate thành công.

## 3. Quy ước schema

- Tên bảng/cột: `snake_case`, tiếng Anh, bảng ở số nhiều.
- Khóa chính `BIGINT GENERATED ... AS IDENTITY`. Thời gian `TIMESTAMPTZ`; ngày thuần `DATE`. Tiền `NUMERIC(15,2)` (VND).
- Enum lưu dạng `VARCHAR` + `CHECK`, giá trị viết HOA, khớp enum Java.
- Quy ước cho thay đổi mới: seed tách `db/seed/`, idempotent. Ngoại lệ lịch sử: V5 đã seed tag trong migration; không sửa migration đó.
- Entity JPA phải khớp schema vì `ddl-auto=validate`: thêm cột thì cập nhật entity trong cùng thay đổi.


## 4. Việc tiếp theo

Không sửa V1–V6. Mọi bổ sung (ảnh RFQ, báo cáo, giới hạn OTP nếu lưu DB, chính sách private media) cần migration mới khi thật sự đổi schema. Q-29/Q-38/Q-39 đã chốt tại ADR-0005; Q-40 đã chốt tại ADR-0006. Giới hạn OTP có V7, media private có V8, lịch nhiều khung/ngoại lệ có V9 và RFQ media/read có V10; các migration mới chưa được áp DB trong phiên bước3–6; không chuyển proposal thành schema đang có.

## Mục tiêu thiết kế đã chốt, chưa phải hợp đồng/schema đang có

Xem [ADR-0005](../decisions/0005-chot-pham-vi-backend-m2.md): OTP email thật, chặn Buyer chưa verified ở create/send RFQ; lịch nhiều khung theo thứ và ngoại lệ theo ngày; Admin CRUD tag; VPS/local MediaStorage, ZXing và Thumbnailator. Bản này không bổ sung endpoint, field hoặc migration. Thiết kế và triển khai phải cập nhật đồng thời contract/schema/test trước khi đánh dấu hoàn thành.

## Quyết định bổ sung ADR-0006 (2026-12-02)

Giữ token ngẫu nhiên lưu băm trong DB. Bảo vệ cả byte ảnh private, thumbnail và ảnh mốc bằng quyền chủ/share token còn hiệu lực; không để đường tĩnh công khai hoặc cache bypass. Không dùng chung media ID giữa dữ liệu public và lô private. Xem [ADR-0006](../decisions/0006-chot-cac-quyet-dinh-con-lai.md). Đây là mục tiêu cần triển khai; endpoint/DTO/schema hiện có không thay đổi trong bản tài liệu này. Nếu cần đổi DB, chỉ thêm migration mới sau khi đối chiếu nguồn thực tế.

## V7 — email OTP, giới hạn và trạng thái gửi (2026-12-02)

File mới: `backend/src/main/resources/db/migration/V7__email_otp_limits_and_delivery.sql`. V1–V6 giữ nguyên checksum. DDL đã viết, chưa chạy trên PostgreSQL ở phiên này.

- email_otps thêm otp_salt VARCHAR(32), failed_attempts SMALLINT CHECK 0..5, delivery_status CHECK PENDING/SENT/FAILED; hash mới là SHA-256(salt + ':' + otp).
- UNIQUE một OTP chưa dùng/account/purpose; index account/purpose/created_at/id cho latest, cooldown và quota giờ.
- Migration vô hiệu OTP cũ chưa dùng trước khi tạo unique index. Người dùng chưa verify phải yêu cầu mã mới; tài khoản không bị xóa.
- UNIQUE index accounts(lower(email)) cho email khác hoa/thường. Nếu dữ liệu cũ trùng, migration dừng; không tự gộp/xóa account. Chạy preflight trước.
- auth_otp_ip_events: id identity PK, ip_hash CHAR(64), operation CHECK SEND/VERIFY, created_at TIMESTAMPTZ. Index (ip_hash,operation,created_at), created_at để đếm/dọn. Chỉ lưu băm IP, dọn bản ghi quá 24 giờ khi có permit mới.
- PostgreSQL advisory transaction lock theo operation+ip_hash bảo vệ quota IP. SELECT accounts FOR UPDATE bảo vệ phát/verify OTP cho cùng Buyer; thời gian lấy clock_timestamp() từ DB. Consume OTP và markEmailVerified cùng transaction.
- Counter nhập sai được commit trước khi ném ApiException ngoài transaction. SMTP nằm ngoài transaction; reserve PENDING đã commit, gửi thư, rồi chốt SENT/FAILED. Nếu process chết giữa các bước, có thể resend sau cooldown; không tuyên bố có outbox/retry worker.
- Không có entity JPA email_otps; repository JDBC là nguồn truy vấn. Không đổi account_sessions hoặc token format.

## V8 — Media privacy và hàng đợi dọn tệp (2026-12-02)

`backend/src/main/resources/db/migration/V8__media_privacy_and_cleanup.sql`; không sửa V1–V7.

- media.ever_public BOOLEAN NOT NULL DEFAULT FALSE, backfill TRUE cho toàn bộ media cũ vì URL tĩnh trước đây công khai. Sticky khi gắn vào nội dung public-class; không reset khi unlink/ẩn.
- Unique index riêng path_thumb/path_medium/path_large; preflight kiểm cả trùng chéo cột để tránh lookup mơ hồ. Lookup legacy thấy nhiều hơn một row sẽ fail closed.
- media_file_deletions(storage_key PK, created_at, attempts CHECK>=0, last_attempt_at). Không FK tới media để còn dọn sau khi xóa row/rollback upload. Queue commit cùng delete DB; file chỉ xóa sau commit; rollback upload dọn file qua synchronization và transaction riêng. API Admin thử lại queue.
- ADR-0016 (không có migration): cột path_* và media_file_deletions.storage_key có thể chứa khóa Cloudinary `cloudinary/yyyy/MM/<uuid>-<320|800|1600>`. Ba khóa của một ảnh trỏ chung một public id `<folder>/yyyy/MM/<uuid>`. content_type là định dạng bản gốc (jpeg/png); width/height là kích thước biến thể lớn tính trước khi tải lên.
- MediaRepository.uses truy vấn 7 loại media_links và workshops.cover_media_id, join parent để lấy visibility/hidden/approved/locked/published. Polymorphic entity_id vẫn không có FK tới từng parent; không tuyên bố V8 đã thêm FK này.
- Ràng buộc không dùng chung scope và lịch sử ever_public được service/repository giữ dưới global advisory transaction lock 8643200261202. Không có trigger DB tự áp cho SQL trực tiếp bên ngoài app; các thay đổi schema/seed sau này phải giữ quy tắc. Cấm bỏ qua repo guard khi viết module mới.
- Không có entity JPA media nên V8 bổ sung cột qua JDBC. Không chuyển toàn bộ persistence sang ORM.

V8 chưa được chạy PostgreSQL trong phiên triển khai; migration/schema/concurrency còn chờ kiểm chứng. Upload crash hoặc DB không khả dụng khi ghi queue có thể để lại file mồ côi cần kiểm tra vận hành; queue không phải giải pháp giao dịch phân tán file/DB.

## V9 — Lịch nhiều khung và ngoại lệ ngày (2026-12-03)

File `V9__workshop_schedule_intervals_and_exceptions.sql`. V1–V8 giữ nguyên. Chưa chạy trên PostgreSQL ở phiên này.

- workshop_hours bỏ UNIQUE(workshop_id,day_of_week), thay bằng UNIQUE(workshop_id,day_of_week,open_time). CHECK open_time<close_time cũ giữ; CHECK mới yêu cầu chính xác phút và open_time<24:00. TIME PostgreSQL lưu được close_time=24:00.
- workshop_closures giữ tên/PK/id/closed_on/unique(workshop_id,closed_on)/FK cũ. Thêm mode OPEN/CLOSED, default CLOSED để bảo toàn nghĩa ngày nghỉ cũ. Bảng này nay là parent ngoại lệ theo ngày. Không có bảng holiday hoặc luật lặp hàng năm.
- workshop_exception_hours: PK(exception_id,open_time), exception_mode default OPEN với CHECK chỉ OPEN; FK (exception_id,exception_mode) tới UNIQUE(id,mode) của workshop_closures, ON DELETE CASCADE. Vì vậy CLOSED không thể có child giờ. CHECK giờ tăng/chính xác phút, mở trước 24:00.
- Overlap, tối đa khung và OPEN có >=1 giờ là quy tắc service, không phải EXCLUDE/trigger DB. Writer cùng workshop SELECT FOR UPDATE trước validate/replace; toàn bộ DELETE/INSERT tuần hoặc ngoại lệ ở một transaction để tránh trộn khung giữa request song song. Không cần extension/dependency mới. SQL trực tiếp ngoài app phải giữ quy tắc này.
- Unique tuần/ngày và PK child phục vụ truy vấn xưởng-thứ/ngày-giờ; không thêm index trùng. WorkshopHourRepository.openNowByWorkshop dùng một SQL theo nhóm IDs và cùng mốc thời gian từ DB, Asia/Ho_Chi_Minh.
- Chứng nhận sửa các cột sẵn có, trạng thái duyệt/lockedAt/coverMediaId đã có trong schema: chỉ bổ sung DTO/query, không migration thêm cột đó.

Preflight SELECT ở backend/tests/sql/step3_preflight.sql: giờ có giây lẻ/khung sai/overlap, tên constraint cũ và version Flyway. Không tự sửa dữ liệu cũ hoặc đổi checksum để ép V9 qua.

## Bước 4 — Chỉ query/validation, không migration (2026-12-03)

Giữ nguyên V1–V9. ProductDetailResponse.categoryId/tagIds/hidden dùng các cột/bảng đã có, Category thêm getter ID không đổi mapping/schema. StepInput.id là PK process_steps đã có, không thêm cột.

CatalogRepository dùng products/workshops/categories, EXISTS product_tags/tags, LATERAL media_links/media; điều kiện hidden/approved/locked và che giá nằm trong SQL public. Count và data chung predicate, service đọc REPEATABLE_READ. ORDER BY chỉ lấy biểu thức từ CatalogQueryRules, thêm id làm tie-break, price dùng giá public/null.

ILIKE '%q%' có escape literal không tự dùng products_name_search_idx (GIN to_tsvector simple). Không thêm pg_trgm/unaccent hoặc index phỏng đoán. Index filter và FK hiện có hỗ trợ các truy vấn liên quan; script step4_catalog_explain.sql chuẩn bị EXPLAIN trên DB thử trước quyết định tối ưu.

Update quy trình giữ entity ID, chỉ xóa mục bị bỏ nếu không có BatchMilestone tham chiếu. Count reference và sửa/xóa trong transaction, cùng advisory lock với writer Step2 cho mốc lô. FK ON DELETE SET NULL vẫn giữ khi SQL ngoài app xóa step; không tuyên bố schema đã đổi hành vi đó. Chuẩn thứ tự chỉ được service bảo đảm, không thêm unique position/exclusion ở DB.

Bước 4: đổi thứ tự công đoạn qua hai pha trong cùng transaction: chuyển các ID giữ lại vào vị trí SMALLINT không âm còn trống, flush, rồi gán vị trí cuối 0..n−1. Cách này giữ `UNIQUE(product_id, position)` và `CHECK(position >= 0)` của V5, không sửa migration. Cần chạy ca hoán đổi hai công đoạn trên PostgreSQL để xác nhận tích hợp.

## Đối chiếu bước 5 (2026-12-05)

Không thêm migration, không sửa V1–V9/entity/schema/seed. BatchDetailResponse đọc partnerNote từ batches.partner_note, workshopFamilyHistory từ workshops.family_history; productId/priceVisible/hidden đều cột hiện hữu. partner_note là văn bản hộ cộng tác, không thêm bảng quan hệ nhiều chủ.

BatchService.updateMilestones giữ PK/created_at khi input có id thuộc đúng batch; xóa hàng và media_links của mục bị bỏ, mới tạo mới. FK process_step_id vẫn ON DELETE SET NULL; API bước4 chặn xóa step còn mốc. Date timeline +id là thứ tự ổn định. Transaction và media advisory lock đã có tiếp tục bảo vệ writer qua API; không có version/ETag hay snapshot nhật ký bất biến. BatchRepository thêm id tie-break, không thêm index khi chưa đo.

share_token vẫn VARCHAR(64) UNIQUE nullable/plaintext, không expiry; POST xoay và DELETE thu hồi, đổi visibility xóa. Không ghi token thực tế vào tài liệu. Public read detail dùng REPEATABLE_READ để nội dung cùng snapshot, không hứa hủy request đang gửi khi token bị thu hồi. Index V5 batches_product_idx/batches_workshop_idx và batch_milestones_batch_idx giữ nguyên, chưa EXPLAIN.


## V10 — Ảnh tham khảo RFQ và đã đọc (2026-12-05)

Đã viết migration V10__quote_reference_media_and_reads.sql, chưa áp DB. V1–V9 unchanged. Hai bảng dùng JDBC, không thêm entity hay thay bảng quotes/quote_requests.

| Bảng | Cột và ràng buộc | Căn cứ |
|---|---|---|
| quote_request_media | request_id FK quote_requests ON DELETE CASCADE; media_id FK media RESTRICT; position SMALLINT CHECK0..9; PK(request_id,media_id); UNIQUE(media_id); UNIQUE(request_id,position) | FR-QUOTE-01: tối đa10 ảnh/request, không cùng ảnh giữa RFQ hoặc scope public/lô; FK thật, không đổi CHECK entity_type media_links |
| quote_request_reads | request_id FK CASCADE; workshop_id FK workshops CASCADE; first_read_at TIMESTAMPTZ NOT NULL DEFAULT now(); PK(request_id,workshop_id) | FR-QUOTE-10: trạng thái đọc theo xưởng, idempotent, không đổi requestVersion |

MediaRepository.isLinked tính cả RFQ để chặn xóa ảnh đang dùng. Guard cả chiều attach RFQ và public/batch/cover; ảnh từng public bị từ chối RFQ. Xóa DRAFT cascade links/read, không tự xóa bytes media. Unique(media_id) phục vụ tra quyền file; PK(request_id,workshop_id) phục vụ NOT EXISTS từng request khi count badge; chưa đo EXPLAIN, không thêm index tùy ý.

Giữ V4 partial unique quotes_one_accepted_per_request và composite FK accepted_quote_belongs_to_request, @Version/lock cha. DRAFT writer lấy advisory media trước RFQ row; quote transition không lấy advisory. Hai bảng này không đảm bảo toàn bộ rule owner/scope chỉ bằng FK: service/guard kiểm bổ sung, SQL trực tiếp ngoài API vẫn cần kiểm integrity bằng step6_schema_checks.sql.


## Đối chiếu bước 7 (2026-12-05)

Không migration mới; V1–V10 giữ nguyên. V6 news_posts.hidden phục vụ ẩn/hiện, published_at=NULL là nháp, published_at<=now và hidden=false mới công khai. Validation sự kiện nằm ở service, không thêm CHECK hoặc backfill dữ liệu cũ. AdminNewsResponse chỉ bổ sung trường đọc, không thêm cột.

Cờ featured và kiểu boolean giữ nguyên. Giới hạn 3/6/3 và phạm vi public là rule API, không constraint DB. Không thêm bảng rank. Query xưởng lọc featured trước LIMIT3; sản phẩm/lô giới hạn 6/3 và thứ tự ID ổn định. Chưa EXPLAIN, không tự thêm index. FK tag giữ nguyên; DELETE tin vẫn xóa vật lý và gỡ links.

## Bổ sung FR-AUTH-06 — Không đổi schema (2026-12-08)

Đổi mật khẩu dùng `accounts.password_hash` và `account_sessions` từ V3. Không migration mới; V1–V10 và seed giữ nguyên. AuthService đổi hash BCrypt và xóa session theo account_id trong cùng transaction. `AccountRepository.lockCredentials` dùng `SELECT ... FOR UPDATE` trên accounts; login dùng `FOR UPDATE OF a`, đọc lại hash sau khi lấy khóa. Kiểm token sau khóa là câu SQL riêng để không sử dụng snapshot Actor từ filter trước khi token bị thu hồi. Không lưu mật khẩu thuần, không tạo password-reset token/OTP. Index account_sessions hiện vẫn theo expiry; chưa thêm index account_id hoặc kết luận hiệu năng khi chưa đo dữ liệu thử.

## V11 — content_reports (2026-12-08)

Migration mới V11__content_reports.sql, không sửa V1–V10/seed. Một bảng JDBC read/write, không có entity Hibernate mới hoặc bảng bình luận.

- id identity PK; target_type CHECK PRODUCT/BATCH/NEWS và target_id>0 giữ định danh lịch sử. product_id/batch_id/news_id là FK thật tới target, ON DELETE SET NULL; CHECK chỉ cột đúng loại được có giá trị và nếu còn thì phải khớp target_id. Target_id/title/path snapshot vẫn giữ khi target bị xóa. CHECK cho phép FK null để phục vụ lịch sử; nó không tự chứng minh target từng tồn tại, service bắt buộc kiểm public và điền FK khi tạo.
- reporter_account_id/resolved_by FK accounts SET NULL. reporter_key là ACCOUNT:id hoặc IP:SHA256(namespace+remoteAddr), chỉ dùng nội bộ cho trùng/quota; không phải bằng chứng đã ẩn danh IP tuyệt đối và không trả qua API. Không lưu IP thô.
- reason NOT NULL, không trắng, <=2000; status CHECK PENDING/HIDDEN/DISMISSED; version>=0. PENDING chưa có metadata xử lý; trạng thái cuối có resolved_at và resolution_note không trắng <=1000. resolved_by có thể null khi account Admin bị xóa theo FK.
- Partial UNIQUE (reporter_key,target_type,target_id) WHERE status=PENDING; index reporter_key/created_at phục vụ quota giờ; status/created_at/id cho hàng đợi; created_at/id cho toàn bộ list; target_type/target_id/created_at/id cho lọc target. Chưa đo EXPLAIN/hiệu năng.
- ReportService lấy media advisory lock trước report FOR UPDATE; HIDE gọi AdminService trong cùng transaction rồi tăng version/lưu quyết định. List dùng REPEATABLE_READ để count/page nhất quán; mapper dùng FK nullness tính targetExists, không query N+1 từng target. Không tự cascade xóa report, không mở quyền media/rfq. V11 và constraint/rollback/race chưa thực thi ở PostgreSQL trong phiên này.
