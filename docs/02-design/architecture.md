# Kiến trúc

> Phần "Hiện trạng" mô tả mã **đang có** (đã đối chiếu ngày 2026-11-10). Phần "Định hướng" là **đề xuất** cho các module chưa làm.

## Quyết định có hiệu lực 2026-11-30

[ADR-0005](../decisions/0005-chot-pham-vi-backend-m2.md) chốt tám câu hỏi và chi tiết mục tiêu. Kiến trúc triển khai là VPS + Compose + volume DB/ảnh; giữ backend theo lớp. OTP có gate tạo/gửi RFQ và giới hạn thử/gửi; lịch xưởng có nhiều khung và ngoại lệ ngày là phần cần bổ sung, không phải hiện trạng đã chạy. Git chỉ ghi dữ liệu khi người dùng yêu cầu.

## 1. Tổng thể

```text
Trình duyệt ── React SPA (Vite) ──/api──▶ Spring Boot REST API ──▶ PostgreSQL 16
                    │                          │
                    └── /media (ảnh tĩnh) ◀────┴── thư mục ảnh đã resize (volume)
```

- **Frontend**: React 19, React Router 7, Vite 7, CSS thuần. Khi dev, Vite proxy `/api` sang `localhost:8080`. Khi chạy Compose, Nginx phục vụ bản build và proxy `/api`.
- **Backend**: Spring Boot 4.1.2, Java 17, Spring MVC + Spring Security + Spring Data JPA + JDBC, Flyway. Chỉ trả JSON, không render HTML.
- **Database**: PostgreSQL 16. Schema do Flyway quản lý, Hibernate chỉ `validate`.
- **Triển khai**: Docker Compose gồm `db`, `backend`, `frontend`. Nhóm đã chốt web **phải chạy trên Internet** (Q-09); chạy trên VPS (Q-23 đã chốt). Cần thêm: HTTPS, `APP_BASE_URL` trỏ tên miền thật, sao lưu DB + thư mục ảnh, cấu hình SMTP để gửi OTP email thật (Q-39).

Lý do chọn stack: [ADR-0002](../decisions/0002-stack-va-xac-thuc.md).

## 2. Backend — hiện trạng

Gói gốc `vn.vcraft.backend`, chia theo **lớp**:

| Gói | Trách nhiệm | Quy tắc |
|---|---|---|
| `controller` | Ánh xạ HTTP ↔ DTO. | Không chứa nghiệp vụ, không gọi repository trực tiếp. |
| `service` | Nghiệp vụ, validate, giao dịch (`@Transactional`), kiểm tra quyền sở hữu. | Ném ApiException có mã nghiệp vụ hoặc ResponseStatusException, thông báo tiếng Việt. |
| `repository` | Truy cập dữ liệu. | Hiện dùng lẫn JPA (`ProductRepository`) và JDBC (`AccountRepository`, `WorkshopRepository`). |
| `model` | Entity JPA và `Actor` (danh tính đã xác thực: `id`, `role`, `workshop`). | |
| `dto` | Java record cho request/response. | Không trả entity ra ngoài. |
| `security` | `BearerTokenFilter`, `BearerTokens`. | |
| `config` | `SecurityConfig`, seed dữ liệu demo theo profile `local`/`demo`. | |
| `exception` | `ApiErrors` (`@RestControllerAdvice`) chuyển lỗi thành JSON `{timestamp,status,code,message,path,fieldErrors}`. | |

Xác thực hiện có: đăng nhập trả token ngẫu nhiên; DB chỉ lưu mã băm token trong `account_sessions` kèm hạn; mỗi request gửi `Authorization: Bearer <token>`; `BearerTokenFilter` nạp `Actor` vào SecurityContext; đăng xuất xóa phiên. Phân quyền theo đường dẫn trong `SecurityConfig` (`/api/admin/**` → ADMIN, `/api/artisan/**` → ARTISAN, `/api/buyer/**` → BUYER), quyền sở hữu kiểm ở service.

## 3. Backend — định hướng và phần đã hiện thực

Đối chiếu 30/11/2026: role Buyer, dependency validation, chuẩn hóa lỗi, media, QR backend, máy trạng thái và PageResponse đã có mã. Các mục dưới giữ định hướng kỹ thuật, không phải danh sách chức năng còn phải viết từ đầu.

1. **Giữ kiến trúc phân lớp hiện có**, thêm tiền tố tên theo module để dễ tìm (`BatchController`, `BatchService`, `BatchRepository`…). Chỉ chuyển sang chia gói theo module nếu cả nhóm thống nhất; không tự ý tái cấu trúc.
2. **Truy cập dữ liệu**: mã mới dùng Spring Data JPA; dùng JDBC/native query khi cần khóa dòng hoặc truy vấn tổng hợp. Không viết lại phần JDBC đang chạy nếu không có lý do.
3. **Đường dẫn theo vai trò** (khớp `SecurityConfig` sẵn có):
   - công khai: `GET /api/...`
   - `/api/buyer/**` → BUYER (đã có trong `SecurityConfig`)
   - `/api/artisan/**` → ARTISAN
   - `/api/admin/**` → ADMIN
4. **Validation**: thêm `spring-boot-starter-validation`, dùng `@Valid` trên DTO; bổ sung handler trong `ApiErrors` trả `INVALID_INPUT` kèm danh sách trường lỗi.
5. **Lỗi**: chuẩn hóa mã lỗi nghiệp vụ (xem `api-contract.md` mục Lỗi). M1 đã thống nhất ApiErrorResponse cho ApiErrors và SecurityErrorWriter, gồm status/code/message/path/fieldErrors/timestamp.
6. **Ảnh** (FR-MEDIA): `POST` multipart → kiểm tra loại/dung lượng → sinh biến thể (thumbnail ~320 px, vừa ~800 px, lớn ~1600 px) bằng Thumbnailator → lưu qua interface `MediaStorage` (cài đặt mặc định: đĩa cục bộ, Q-13 đã chốt) → ghi bảng `media`. Ảnh được phục vụ như tệp tĩnh có cache dài hạn.
7. **QR** (FR-BATCH-04): mỗi lô có `public_code` ngẫu nhiên, không đoán được. QR hiện mã hóa URL `${app.frontend-url}/batches/{publicCode}`. `APP_BASE_URL` là biến môi trường để điện thoại quét được khi demo trong LAN. Sinh ảnh QR ở backend bằng ZXing, trả PNG (Q-20, ADR-0005).
8. **Luồng báo giá**: toàn bộ chuyển trạng thái đi qua **một** service (`QuoteRequestService`) với bảng chuyển trạng thái tường minh; chi tiết khóa bản ghi ở [quote-state-machine.md](quote-state-machine.md).
9. **Phân trang**: endpoint danh sách nhận `page`, `size` và trả `{items,page,size,totalElements,totalPages,first,last}`.

## 4. Frontend — hiện trạng

- Toàn bộ nằm trong `frontend/src/main.jsx` (~140 dòng) và `styles.css`: hook `useCatalog` (fetch + abort + thử lại), các trang `Home`, `Catalog`, `Detail`, route `/`, `/san-pham`, `/san-pham/:id`.
- Chưa có: đăng nhập, lưu phiên, route guard, form, `@vitejs/plugin-react`.

## 5. Frontend — định hướng (Q-18, Q-19 đã chốt — ADR-0003; cấu trúc thư mục là đề xuất)

```text
frontend/src/
├── main.jsx            điểm vào, router
├── api/                client fetch dùng chung (gắn token, xử lý lỗi {code,message}), hàm gọi theo module
├── auth/               AuthContext, RequireRole (route guard), trang đăng nhập/đăng ký
├── components/         thành phần dùng chung (ảnh, thẻ, phân trang, form, trạng thái tải/rỗng/lỗi)
├── features/<module>/  trang và thành phần riêng của từng module (workshops, products, batches, quotes, map, news, admin)
└── styles/             biến CSS (design tokens) và style chung
```

- **Dữ liệu server (đã chốt):** một client fetch dùng chung trong `api/` (gắn token, chuyển lỗi `{code, message}` thành exception) + hai hook tự viết: `useApi` để đọc (tải/lỗi/thử lại/hủy khi rời trang, phát triển từ `useCatalog` hiện có) và `useMutation` để ghi (trạng thái đang gửi, lỗi, gọi lại `reload` của dữ liệu liên quan sau khi thành công). Phiên đăng nhập giữ trong React Context. Không dùng TanStack Query, Redux, Zustand.
- **Style (đã chốt):** CSS thuần. Biến CSS (design tokens) khai báo trong `:root`; style riêng của component viết bằng CSS Modules (`Ten.module.css`, Vite hỗ trợ sẵn); style nền và tiện ích dùng chung đặt trong `styles/`. Không dùng Tailwind hay bộ component có sẵn.
- Bản đồ: Leaflet + OpenStreetMap (không cần khóa API).
- Tuyến đường tiếng Việt không dấu, xem `ui-ux.md`.
- Thêm thư viện mới (UI kit, form, state…) là quyết định của nhóm → ghi ADR trước khi cài.

## 6. Cấu hình và môi trường

- Compose đọc `.env` (mẫu: `.env.example`): `POSTGRES_*`, `SPRING_PROFILES_ACTIVE`, `BACKEND_PORT`, `FRONTEND_PORT`.
- Chạy backend local với profile local: application.properties hiện đặt spring.profiles.active=local; application-local.properties dùng VCRAFT_DB_URL/USER/PASSWORD. Không có mật khẩu mặc định; xem README về biến môi trường/file private.
- Profile `local`/`demo` nạp `db/seed/catalog.sql` rồi tạo tài khoản mẫu (`DemoData`, `DemoAccounts`).
- Biến/cấu hình đã dùng: APP_BASE_URL, APP_FRONTEND_URL (QR), MEDIA_STORAGE_PATH (ảnh), MAIL_USERNAME/MAIL_PASSWORD (SMTP). Compose chưa truyền hai biến SMTP; cần cấu hình riêng khi deploy. Bí mật của bản triển khai chỉ đặt trong `.env` trên máy chủ, không commit.

## Quyết định bổ sung ADR-0006 (2026-12-02)

Giữ token ngẫu nhiên lưu băm trong DB. Bảo vệ cả byte ảnh private, thumbnail và ảnh mốc bằng quyền chủ/share token còn hiệu lực; không để đường tĩnh công khai hoặc cache bypass. Không dùng chung media ID giữa dữ liệu public và lô private. Xem [ADR-0006](../decisions/0006-chot-cac-quyet-dinh-con-lai.md). Đây là mục tiêu cần triển khai; endpoint/DTO/schema hiện có không thay đổi trong bản tài liệu này. Nếu cần đổi DB, chỉ thêm migration mới sau khi đối chiếu nguồn thực tế.
