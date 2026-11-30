# Mô hình dữ liệu

## 1. Hiện trạng theo migration V1–V6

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

Không sửa V1–V6. Mọi bổ sung (ảnh RFQ, báo cáo, giới hạn OTP nếu lưu DB, chính sách private media) cần migration mới khi thật sự đổi schema. Q-29/Q-38/Q-39 đã chốt tại ADR-0005; Q-40 còn mở. Lịch nhiều khung/ngoại lệ ngày và giới hạn OTP phải thiết kế migration mới khi cần; không chuyển proposal thành schema đang có.

## Mục tiêu thiết kế đã chốt, chưa phải hợp đồng/schema đang có

Xem [ADR-0005](../decisions/0005-chot-pham-vi-backend-m2.md): OTP email thật, chặn Buyer chưa verified ở create/send RFQ; lịch nhiều khung theo thứ và ngoại lệ theo ngày; Admin CRUD tag; VPS/local MediaStorage, ZXing và Thumbnailator. Bản này không bổ sung endpoint, field hoặc migration. Thiết kế và triển khai phải cập nhật đồng thời contract/schema/test trước khi đánh dấu hoàn thành.
