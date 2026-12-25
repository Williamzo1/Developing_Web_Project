# Hiện trạng cài đặt

## Bình gốm qua lửa và mã QR gạch men — 2026-12-25

Chỉ đổi frontend; không đổi API, schema hay thư viện. Lấy từ hai mẫu "Qua lửa" và "Tường gạch" trong bản thiết kế "Mẫu giao diện vCraft".

- **Hoạt ảnh gốm** (`KilnSection` → `KilnJourney`, phần vẽ WebGL ở `kiln.js`): bình 3D đi qua bảy công đoạn, từ ủ đất đến ra lò, ở trang chủ và `/cau-chuyen`. Tự chạy một lượt, có nút dừng, kéo hoặc bấm từng mốc. Chỉ tải khi cuộn tới gần; máy không có WebGL thì hiện ảnh tĩnh. Nội dung là quy trình chung, không phải số liệu của một lô.
- **Mã QR gạch men** (`TileQr`, phần vẽ ở `qrMural.js`; FR-BATCH-04): đọc lại PNG của backend rồi ghép bằng gạch, nên vẫn mã hóa đúng địa chỉ đó (Q-20 giữ nguyên). Mở đầu bằng tranh ghép từ ảnh lô rồi lật thành QR. Có ở trang lô, trang chủ và trang sửa lô của xưởng. Nút tải vẫn trả PNG đen trắng để in.

Kiểm chứng: `npm test` 15/15, `npm run build`; Chrome headless 1440 px với **API giả**, QR sinh bằng ZXing 3.5.3 như backend. 45 biến thể (cỡ, độ mờ, góc nghiêng) mỗi nơi: ZXing đọc 43–45/45, OpenCV 35–42/45. **Chưa kiểm**: backend thật, điện thoại thật, ảnh Cloudinary, màn hẹp, ảnh tĩnh khi thiếu WebGL.

## Khu vực tài khoản theo phong cách trang chủ — 2026-12-24

Chỉ đổi giao diện; không đổi luồng, API hay thư viện.

- Trang nghệ nhân và người mua chuyển từ hướng Organic (nền cát, bo 16–32 px, thanh bên tối) sang ngôn ngữ của trang chủ: nền trắng, mảng kem, viền mảnh, nút mực, bo 3–4 px, tiêu đề Fraunces nét 400. Tổng quan xưởng có khối nâu kèm ảnh bìa của xưởng.
- Khu Ban quản lý dùng chung khung và thành phần nên đổi theo.

Kiểm chứng: `npm test`, `npm run build`; Chrome headless 1440 px trên 15 trang tài khoản và trang chủ (dữ liệu demo, chỉ đọc; danh sách và chi tiết yêu cầu của người mua, chi tiết yêu cầu của xưởng dùng dữ liệu giả lập). **Chưa kiểm** màn hẹp và các trang quản trị ngoài Tổng quan, Nội dung nổi bật.

## Sửa 8 điểm UX — 2026-12-24

Chỉ đổi frontend; không đổi API, schema hay thư viện.

- **Truy xuất (FR-PROD, FR-BATCH):** `SequenceEditor` gửi kèm `id` của công đoạn/mốc và đọc lại `id` của mục mới sau khi lưu. Trước đây đổi thứ tự hoặc xóa công đoạn ở giữa làm mốc của lô trỏ sang công đoạn khác mà không báo lỗi. Còn lại: xóa **hết** công đoạn rồi thêm mới trong cùng một lần lưu vẫn bị backend ghép theo vị trí (nhánh tương thích cũ trong `ProductService.updateSteps`). Dữ liệu đã bị lệch từ trước không tự sửa.
- **Đăng ký cho xưởng:** `/dang-ky?vai-tro=ARTISAN` mở trang hướng dẫn liên hệ Ban quản lý (Q-33) thay vì biểu mẫu người mua. Chưa có kênh liên hệ cụ thể: Q-42.
- **Giữ trang đích:** tham số `next` đi qua đăng ký, xác thực email và đăng nhập; chỉ nhận đường dẫn `/mua-si/…`.
- **Tự cập nhật:** danh sách và chi tiết yêu cầu báo giá, tổng quan xưởng và badge đọc lại mỗi 12 giây khi tab đang mở và khi quay lại tab. Trang chi tiết tạm ngừng khi xưởng đang nhập báo giá.
- **Danh mục:** thêm sắp xếp mới nhất/giá (sản phẩm) và mới nhất (xưởng) ở backend. Từ khóa có dấu tìm ở backend; từ khóa không dấu và sắp theo tên vẫn tải hết danh sách để xử lý ở trình duyệt, vì backend tìm có phân biệt dấu. Lô và tin chưa có API tìm/sắp xếp.
- Tiêu đề tab riêng cho từng trang; trang Câu chuyện mới (`Story.jsx`, nguồn ở [demo-content-sources.md](demo-content-sources.md)); chữ "Buyer" trên giao diện đổi thành "người mua sỉ".

Kiểm chứng: `npm test` 14/14, `npm run build` đạt; Chrome headless 1440 px với backend thật trên stack Docker riêng (DB trống + seed, Mailpit): đăng ký → OTP → đăng nhập → về đúng biểu mẫu, sửa công đoạn/mốc, báo giá tự hiện, danh mục, tiêu đề, không lỗi JavaScript. **Chưa kiểm**: màn hẹp, bộ dữ liệu demo đầy đủ ảnh.

## Gộp `master` vào `feat/huy_fontend` — 2026-12-24

- Mang về bản đồ Leaflet (ADR-0018), chế độ Wi-Fi quét QR và các sửa quyền lô/ảnh bìa ở backend. Xung đột duy nhất là file này; giữ mục của cả hai nhánh.
- Khối "Ghé tận xưởng" ở trang chủ dùng chung `PinPopup` với trang `/ban-do`, vì `TileMap` mới luôn mở popup khi chọn ghim.
- Đã kiểm: build Docker backend và frontend, `npm test` 11/11; Chrome 1440 px với database demo: popup ở trang chủ và `/ban-do`, các khối tự chuyển, giảm chuyển động, không tràn ngang.
- Kiểm thử toàn bộ bản gộp trên ba stack Docker tạm (DB trống V1–V11, mail giả lập, ảnh local): `docker_smoke` 59/59, `quotes` 147 (gồm khóa dòng), `media` 98, `m1`, `phase02`, `m1_extension` 97 (gồm OTP), `reports --race --quota`, `change_password --race`, `public_ui_smoke` 18, `owner_price_service` 37 + 59, ba file SQL kiểm tra; Postman Integration-Fix, P0, P2-Change-Password, P2-Reports (trừ folder 04 tùy chọn) và v0 đều đạt. Chrome 1440 px: 34 lượt mở trang của ba vai trò, chọn vị trí xưởng, thêm công đoạn/mốc, tạo liên kết và QR.
- Lỗi đã sửa: "Lấy mã QR" của lô riêng tư chưa có liên kết trả 500 (bộ xử lý lỗi không ghi được JSON khi client chỉ nhận `image/png`); nay trả 409 kèm lời nhắc tạo liên kết. Test cũ đã sửa: `m1_extension` và Postman v0 theo quyền ảnh ADR-0008 và quy tắc 404 khi sai chủ; `quotes` mặc định gọi `127.0.0.1` vì `localhost` trên Windows chậm khoảng 2 giây mỗi request.
- **Chưa kiểm**: màn hẹp; Postman Step1–Step7, bộ "Toàn bộ chức năng backend theo flow" và `frontend-owner-read` (cần thao tác tay hoặc nhập ID/token); Neon, Cloudinary, Gmail thật.

## Trang chủ kiểu tạp chí theo video tham khảo — 2026-12-24

Theo yêu cầu và video người dùng quay trang Faire: học bố cục, nhịp chuyển động và độ bo góc; màu, ảnh, chữ và logo là của vCraft. Mục này **thay** phần mô tả trang chủ ở mục 2026-12-23 bên dưới.

- `HeroSlider.jsx`: ảnh phủ kín chiều ngang, 5 cảnh tan vào nhau mỗi 3,8 giây, mỗi cảnh trôi/phóng chậm; chữ trắng đè lên.
- `Showcase.jsx`: hàng tab loại gốm tự chuyển mỗi 5,5 giây (sản phẩm lấy từ `/api/products/page?categoryId=`), mảng xanh có hai ảnh đổi cảnh so le, khối kết có tên loại hàng và bốn ảnh cùng đổi. Một nút dừng chung cho các chuyển động này; tự tắt khi hệ điều hành bật giảm chuyển động.
- `Marquee`: từng thẻ lướt sang một ô, thẻ sau nối thẻ trước, rồi nghỉ; sản phẩm nổi bật sang trái, lô mua sỉ sang phải.
- `HomeSections.jsx` (bổ sung nội dung, FR-HOME-01/02/03): số liệu xưởng/sản phẩm/lô từ API; năm dòng men và mốc di sản (nguồn ở [demo-content-sources.md](demo-content-sources.md)); hành trình một lô theo mốc sản xuất thật kèm QR; câu chuyện từng xưởng (`familyHistory`); bản đồ ghé xưởng; tìm theo đặc trưng; hỏi đáp mua sỉ. Không thêm endpoint.
- Bo góc toàn website công khai giảm còn 3–4 px (token `--radius-*` của `.market`); thêm token mảng màu `--band-*`.
- Ảnh mới `hero-trim`, `hero-glaze`, `hero-kiln`, `workshop` từ Wikimedia Commons, giấy phép ghi trong `credits.json`.

Kiểm chứng: Docker với database demo riêng, Chrome 1440 px. Chưa kiểm màn hẹp/mobile.

## Làm lại website công khai theo phong cách sàn bán sỉ — 2026-12-23

Theo yêu cầu người dùng: lấy cách trình bày của các sàn bán sỉ hàng thủ công (tham khảo Faire) cho phần công khai. Chỉ học bố cục, màu và chuyển động; **không dùng logo, tên, ảnh hay chữ của Faire**. Không đổi API, route, schema hay thư viện (dùng `lucide-react` có sẵn theo ADR-0017). Khu vực tài khoản giữ giao diện Organic. Xem [ui-ux.md](../02-design/ui-ux.md) mục "Giao diện công khai kiểu sàn bán sỉ".

- `PublicLayout` bọc trong lớp `.market`; token riêng (nền trắng, chữ mực, mảng kem, viền mảnh, bo 4–12 px) khai báo trên lớp này trong `styles.css`, nên portal không bị ảnh hưởng.
- Đầu trang: dải thông báo đổi thông điệp; một thanh dính duy nhất (logo, ô tìm kiếm dạng viên thuốc có gợi ý chạy, Đăng nhập / Đăng ký mua sỉ); hàng danh mục có menu thả xuống cho Sản phẩm (danh mục, đặc trưng, ô ảnh) và Xưởng gốm (danh sách xưởng, xưởng đang mở cửa). **Thay** thanh gọn trượt xuống ghi ở mục bên dưới.
- Trang chủ: ô chữ nền kem + cụm 3 ảnh (ảnh lớn là băng ảnh tự lướt `HeroSlider.jsx`: 4 ảnh theo trình tự làm gốm, 4,5 giây/ảnh, có vạch chọn và nút dừng; hai dải sản phẩm/lô dùng `Marquee` tự trôi ngang liên tục, sản phẩm sang trái, lô sang phải, rê chuột thì chậm lại, có nút dừng; giới hạn lô nổi bật tăng từ 3 lên 8 ở cả `/api/home` và `PUT /api/admin/featured`; dải trôi khi có từ 3 mục; đã kiểm trên Docker với database demo riêng: 6 lô lưu được, 9 lô trả 400, không đăng nhập trả 401), dải 4 cam kết, ô danh mục ảnh lớn, băng chuyền sản phẩm/lô có nút mũi tên, thẻ xưởng có huy hiệu chữ cái, khối mua sỉ 3 bước, khối câu chuyện nền mực, tin, hai thẻ đăng ký (người mua / xưởng).
- Danh sách (sản phẩm, xưởng, lô, tin): cột lọc dính bên trái dạng radio, thanh đếm + sắp xếp, nhãn bộ lọc đang bật có nút xóa, lưới 4 cột. Tham số URL giữ nguyên.
- Chi tiết sản phẩm và lô: ảnh lớn + cột ảnh nhỏ dọc, khung thông tin dính (giá tham khảo, "Gửi yêu cầu báo giá", cam kết, mục mở/đóng), thêm "Thêm từ xưởng này". Trang xưởng: ảnh bìa, huy hiệu, nút mua sỉ/bản đồ, thanh mục dính tự đánh dấu mục đang xem.
- Ảnh tĩnh mới ở `frontend/public/images/market/` lấy từ Wikimedia Commons (CC BY-SA 4.0); tác giả và giấy phép ghi trong `credits.json` cùng thư mục, không hiện trên web theo Q-24.

Kiểm chứng: `npm run build` đạt. Chụp Chrome headless ở 1440 px với API giả lập (đúng hình DTO): trang chủ, danh sách sản phẩm, chi tiết sản phẩm, xưởng, lô, đăng ký. **Chưa kiểm**: với backend thật (máy chưa có `VCRAFT_DB_PASSWORD`), menu thả xuống bằng chuột/bàn phím trong trình duyệt thật, màn hẹp/mobile. Hướng "Hai lối rõ ràng (Tham quan / Mua sỉ)" ghi ở mục 2026-12-22 chưa làm và khác hướng này; nhóm cần chốt giữ hướng nào.

## Điện thoại cùng Wi-Fi quét được QR của lô — 2026-12-23

- `scripts/wifi.ps1` bật/tắt chế độ Wi-Fi cho stack Docker: đặt `APP_BASE_URL` theo địa chỉ mạng của máy và mở riêng cổng web. `compose.yaml` thêm `FRONTEND_BIND` (mặc định `127.0.0.1`) và luôn cho CORS từ localhost. Cách dùng: [setup.md](../03-engineering/setup.md).
- Sửa kèm: trang sửa công đoạn/mốc lô không còn dùng `crypto.randomUUID`, vốn bị trình duyệt tắt khi mở web qua `http://<địa chỉ Wi-Fi>`; nút sao chép liên kết riêng chọn sẵn chữ khi không có clipboard.
- Đã kiểm: giải mã ảnh QR của 3 lô công khai ra đúng địa chỉ Wi-Fi, trang và API đều 200, ảnh hiện đủ ở 390 px; CORS nhận hai địa chỉ của web và trả 403 cho nguồn lạ; cổng 8080, 8025, 5432 không mở qua Wi-Fi; `public_ui_smoke` 18 qua địa chỉ Wi-Fi; `npm test` 11/11. người dùng quét QR bằng điện thoại thật cùng Wi-Fi và mở được trang lô (2026-12-23). **Chưa kiểm**: QR của lô riêng tư, đăng nhập qua địa chỉ Wi-Fi.
- Đây là phương án dự phòng trên laptop. Q-09 (triển khai Internet) vẫn **chưa làm**; khi có tên miền chỉ cần đặt `APP_BASE_URL`.

## Bản đồ chuyển sang Leaflet, popup trên ghim — 2026-12-23

- Theo [ADR-0018](../decisions/0018-ban-do-leaflet.md) (đề gốc §4.3, FR-MAP-01..04). `TileMap.jsx` dùng `leaflet` 1.9.4 thay phần tự vẽ; không đổi API hay schema.
- Trang `/ban-do`: bấm ghim hoặc tên trong danh sách thì popup mở ngay tại ghim, gồm ảnh, tên, trạng thái mở cửa, lịch thường của thứ hôm nay, mô tả ngắn, địa chỉ (ẩn trên điện thoại) và nút sang hồ sơ. Khung thông tin bên phải nay là danh sách xưởng. Ghim mở/đóng khác nhau cả màu lẫn ký hiệu. Xưởng đang chọn và bộ lọc vẫn nằm trong URL.
- Trang sửa hồ sơ xưởng: bấm bản đồ, kéo ghim hoặc nhấn Enter tại tâm để đặt vị trí; tọa độ làm tròn 6 chữ số. Sửa kèm lỗi có sẵn: hai ô tọa độ làm trang tràn ngang ở 390 px.
- Đã kiểm: `npm run build`, `npm test` 11/11, `public_ui_smoke` 18; trên Docker ở 1440 px và 390 px: mở/đổi/đóng popup, Escape trả focus về ghim, mở thẳng từ URL, kéo ghim, con lăn, không tràn ngang, console không lỗi. Trạng thái "đang mở" và bộ lọc kiểm bằng dữ liệu API sửa tạm trong trình duyệt vì lúc thử mọi xưởng đã đóng cửa. **Chưa kiểm**: thu phóng hai ngón trên điện thoại thật, lưu tọa độ mới xuống DB từ giao diện.

## Gộp `feat/huy_fontend` vào `master` — 2026-12-23

- Gộp bản `f57d1b4`. Mã `backend/` và `frontend/` sau gộp trùng hoàn toàn với nhánh Huy: phần M1 trên `master` (`ca3317b`) đã nằm sẵn trong nhánh này. Tài liệu xung đột lấy bản Huy (mới hơn); các file M1 mà nhánh Huy đã hợp nhất thì không khôi phục.
- Kiểm trên Docker với DB trống (Flyway V1–V11): `docker_smoke` 59/59, `quotes` 147 (gồm khóa dòng PostgreSQL), `media` 98, `m1`, `phase02`, `reports --race`, `change_password --race`, `public_ui_smoke` 18, test frontend 11/11 đều đạt. `quotes` cần đánh dấu `buyer`, `buyer-other` đã xác thực email trong DB thử.
- Script test đã cũ, chưa sửa: `m1_extension.py` dòng 170 đòi ảnh vừa tải lên phải công khai, trái ADR-0008 (chạy bản tạm sửa đúng dòng này: 93 đạt).
- Sau đó gộp tiếp `feat/thang-m1-backend` (`0deb137`, `ec4407e`, `ffdc1d9`): `PUT` lô bỏ `visibility`/`priceVisible` nay giữ nguyên quyền và giá đã lưu; ảnh bìa xưởng ở hồ sơ, danh sách và bản đồ dùng `/api/media/{id}/…` với id thật. Chạy lại toàn bộ bộ test trên: đạt; thêm kiểm tra HTTP cho hai lỗi (liên kết riêng còn dùng được, sai chủ 404, khách đọc được bìa cả 3 cỡ) và `owner_price_service.py`, `run_owner_read_check.py` (37 + 59 kiểm tra) đều đạt. Chưa kiểm ảnh bìa với Cloudinary thật.

## Nạp dữ liệu demo vào Docker local — 2026-12-23 (một phần)

- Phạm vi: PostgreSQL và ảnh trong volume Docker của một máy (`MEDIA_STORAGE=local`), không phải database Neon/Cloudinary nêu ở các mục 2026-12-15. Nguồn ảnh Flickr trả HTTP 502 từ khoảng 17:10 đến 22:47 (mọi phép thử đều từ một máy), nên chỉ tải được 107/161 ảnh mà hai script dùng. `import_demo_images.py` và `import_demo_content.py` **chưa chạy trọn**; phần đủ ảnh được nạp bằng script tạm ngoài repo, gọi lại hàm của hai script này.
- Đã có: 6 xưởng demo (giới thiệu, câu chuyện, tọa độ), 46/86 sản phẩm có ảnh, 30 sản phẩm có công đoạn, 3/7 lô công khai có mốc (`TG-LON-2027`, `MR-BV-2026`, `DN-CHAU-12`), 7/7 tin.
- Còn thiếu: 54 ảnh, 40 sản phẩm, ảnh bìa/ảnh xưởng của cả 6 xưởng, công đoạn của 16 sản phẩm (Men Lam, Ấm Chén), 4 lô (gồm lô riêng tư duy nhất), mục nổi bật trang chủ. Cốc đất nung, Cốc men lam, Bình men lam chưa có giá vì script không ghi đè mô tả cũ.
- Đã kiểm: `public_ui_smoke` 18 đạt; khách đọc được 261 URL ảnh; log backend không có ERROR; xem sản phẩm, trang xưởng, bản đồ, tin, trang lô ở 1440 px; trang sản phẩm và trang lô ở 390 px không tràn ngang. **Chưa kiểm**: ẩn lô riêng tư với dữ liệu này, trang chủ khi có mục nổi bật, quét QR bằng điện thoại.
- Nạp nốt khi Flickr mở được (chạy lại không tạo trùng, script nội dung chỉ chạy sau khi script ảnh xong): `python scripts/import_demo_images.py; if ($?) { python scripts/import_demo_content.py }`.
- Trước khi demo: QR đang mã hóa `http://localhost:5173/…` và `compose.yaml` chỉ mở cổng web ở `127.0.0.1`, nên điện thoại chưa mở được; 4 "Xưởng thử Phase 02" vẫn hiện công khai trong DB này.

## Thanh trên cùng dính theo khi cuộn — 2026-12-23

- Website công khai (`Layout.jsx`, `Layout.module.css`): thanh lớn ở đầu trang trôi theo trang như cũ. Khi cuộn qua nó, một thanh gọn (logo, menu, ô tìm kiếm, nút tài khoản; nền mờ có bóng) trượt xuống từ trên và dính ở đầu màn hình; cuộn lên lại thì trượt đi. Chỉ đổi `transform`/`opacity` nên nội dung trang không bị đẩy, không giật. Thanh gọn bị ẩn khỏi bàn phím và trình đọc màn hình (`inert`, `aria-hidden`) khi chưa hiện. Có `prefers-reduced-motion` thì chỉ mờ dần, không trượt. Từ 1200 px trở lên mới có thanh gọn; màn hẹp hơn giữ như cũ.
- Ô tìm kiếm có gợi ý chạy: gõ từng chữ rồi xóa, lần lượt "Gốm Bát Tràng", "Bình men lam vẽ tay", "Bộ ấm chén men rạn"…, kèm con trỏ nhấp nháy. Chỉ đổi `placeholder`; nhãn đọc cho trình đọc màn hình vẫn là "Tìm sản phẩm". Có `prefers-reduced-motion` thì hiện chữ tĩnh "Gốm Bát Tràng, bình men lam…".
- `scroll-padding-top` tăng lên để liên kết neo không bị thanh che.
- Kiểm trên Docker với dữ liệu thật: thanh gọn ẩn ở đầu trang và khi mới cuộn 120 px, hiện khi cuộn sâu; menu vừa khít ở 1200, 1280, 1440 px; không tràn ngang; bản đồ nằm dưới thanh. Không kiểm mobile.

## Làm lại giao diện khu vực tài khoản — 2026-12-22

Theo [ADR-0017](../decisions/0017-portal-ui-icons-motion.md) (thêm `lucide-react`, `framer-motion`). Không đổi API, route hay schema.

- Khung portal: thanh bên màu mực có icon, menu chia nhóm theo việc (Giao dịch · Hàng hóa · Xưởng của bạn; Xưởng & nội dung · Trang công khai), khối tài khoản ở đáy (tên, vai trò, Xem website, Đăng xuất). Dưới 860 px là thanh trên + ngăn kéo trượt, có chấm báo yêu cầu chưa đọc.
- Tổng quan Nghệ nhân (`/xuong`): khối chào theo trạng thái duyệt và số yêu cầu chưa đọc, 4 ô số liệu, 5 yêu cầu gần đây, danh sách "Hoàn thiện hồ sơ" 8 mục tính từ dữ liệu thật, thao tác nhanh.
- Tổng quan Ban quản lý (`/quan-tri`): 5 ô số liệu, mục "Cần xử lý" gộp xưởng chờ duyệt và báo cáo `PENDING`, lối tắt.
- Danh sách yêu cầu báo giá (cả hai phía): nhãn trạng thái theo màu, thanh tiến trình 6 bước theo máy trạng thái, hạn nhận báo giá còn lại, kiểu gửi (riêng xưởng/theo tag), ghi chú quyền riêng tư; trạng thái rỗng có nút tạo yêu cầu. Phân trang chỉ hiện khi có từ 2 trang.
- Danh sách sản phẩm/lô của xưởng: ảnh bìa (thiếu ảnh thì icon), giá, mã lô, ngày có hàng, nhãn Có sẵn/Làm theo đơn.
- Chi tiết yêu cầu báo giá (`QuoteDetail.jsx`, cả hai phía): thẻ trạng thái có tiến trình 6 bước, hạn còn lại và câu "bước tiếp theo" theo vai trò; nút thao tác (gửi/sửa/xóa nháp, hủy, bắt đầu sản xuất, đã giao) lên đầu trang; cột phụ dính gồm thông tin yêu cầu có icon, ảnh tham khảo, liên hệ người mua (chỉ phía xưởng). Người mua: thẻ so sánh báo giá với đơn giá/tổng tiền/thời gian, nhãn "Giá tốt nhất", "Nhanh nhất", "Bạn đã chọn", sắp xếp bằng nút chuyển; báo giá đã rút/không được chọn mờ đi. Xưởng: thẻ báo giá đã gửi + biểu mẫu có tổng tiền tạm tính (đơn giá × số lượng, chỉ hiển thị; tổng thật vẫn do backend tính). Lịch sử thành dòng thời gian mới nhất trên cùng. Logic version/409/403 và hộp xác nhận giữ nguyên. Kiểm bằng ảnh chụp 1440 px với API giả lập (đang nhận báo giá, đang sản xuất, nháp, xưởng đã/chưa gửi); không kiểm mobile theo yêu cầu người dùng.
- Tạo/sửa yêu cầu mua sỉ (`QuoteEditor.jsx`): 4 bước đánh số (Gửi cho ai · Bạn cần gì · Thời hạn · Liên hệ), chọn hình thức bằng hai thẻ lớn, tag dạng chip, gợi ý đơn vị; liên hệ yêu cầu mới điền sẵn từ tài khoản. Cột tóm tắt dính cập nhật theo từng lần nhập, có danh sách "Đủ điều kiện để gửi" lấy đúng điều kiện `QuoteRequestService.send` (chỉ để hướng dẫn, backend vẫn kiểm). Body gửi lên không đổi. `MediaPicker` (dùng chung với sản phẩm/lô) làm lại giao diện: ô tải lên viền đứt có icon, nút icon trên ảnh, nhãn "Ảnh bìa"; logic không đổi. Kiểm bằng ảnh chụp 1440 px với API giả lập (tạo mới, sửa nháp).
- Tạo/sửa lô hàng (`BatchEditor.jsx` + `BatchEditor.module.css`, dùng lại khung bước/tóm tắt của `QuoteEditor.module.css`): 4 bước (Thuộc sản phẩm nào · Số lượng, giá, cung ứng · Ai được xem · Câu chuyện và hình ảnh); loại lô và quyền xem chọn bằng thẻ lớn (vẫn hỏi xác nhận khi chuyển sang Công khai); công khai giá thành công tắc có giải thích. Cột tóm tắt dính hiện mã truy xuất, giá đang ẩn/hiện, quyền xem, cờ ẩn của ban quản lý. Sau khi lưu: mốc sản xuất bên trái, thẻ QR và chia sẻ dính bên phải (khung QR, nút sao chép liên kết riêng, thu hồi). `SequenceEditor` (dùng chung với quy trình sản phẩm) đổi thành dòng thời gian đánh số với nút icon lên/xuống/xóa. Body và endpoint không đổi. Kiểm bằng ảnh chụp 1440 px với API giả lập (lô công khai có 3 mốc, lô riêng tư chưa có mốc, tạo mới); chưa chạy với backend thật.
- Tạo/sửa sản phẩm (`ProductEditor.jsx` + `ProductEditor.module.css`, dùng lại khung của trang báo giá và lô): 4 bước (Sản phẩm gì · Đặc trưng/tag dạng chip · Giá tham khảo với công tắc công khai · Hình ảnh). Cột tóm tắt dính có ảnh bìa, phân loại, giá đang ẩn/hiện, tag đã chọn (cảnh báo khi chưa gắn tag vì yêu cầu gửi theo tag sẽ không khớp), liên kết trang công khai, nút "Ẩn sản phẩm" (ẩn đi khi sản phẩm đã ẩn). Sau khi lưu: công đoạn chế tác dạng dòng thời gian và thẻ "Lô của sản phẩm này". Body/endpoint không đổi. Kiểm bằng ảnh chụp 1440 px với API giả lập; chưa chạy với backend thật.
- Hồ sơ xưởng (`WorkshopEditor.jsx` + `WorkshopEditor.module.css`): 4 bước (Giới thiệu · Cách liên hệ · Vị trí và đón khách · Hình ảnh); bản đồ ghim vị trí nằm trong khung riêng, vĩ độ/kinh độ đặt cạnh gợi ý; đón khách thành công tắc, bật lên thì có lối sang trang Lịch đón khách. Cột tóm tắt dính: ảnh bìa, trạng thái (đã duyệt / chờ duyệt / bị khóa), địa chỉ, thanh "Hồ sơ đã đủ" 6 mục cập nhật khi nhập, liên kết hồ sơ công khai chỉ hiện khi đã duyệt. Body/endpoint không đổi. Kiểm bằng ảnh chụp 1440 px với API giả lập; chưa chạy với backend thật.
- Lịch đón khách (`WorkshopHours.jsx` + `.module.css`): thẻ "Hôm nay" theo trạng thái (đang mở / đóng / tắt nhận khách, có lối sang Hồ sơ xưởng), lịch tuần hiển thị từ thứ hai, mỗi ngày một công tắc và các khung giờ nằm ngang, nút "Thêm khung giờ"; ngày ngoại lệ dạng lịch nhỏ (ngày/tháng) + nút xóa, biểu mẫu thêm ngày với chọn "Nghỉ cả ngày / Mở giờ riêng". `dayNames`, `ranges` vẫn export cho `Detail.jsx`. Body/endpoint không đổi.
- Chứng nhận (`Certificates.jsx` + `.module.css`): lưới thẻ chứng nhận (huy hiệu, đơn vị cấp, ngày cấp, ảnh), biểu mẫu thêm ở cột phải dính; xóa dùng mutation riêng nên lỗi xóa hiện dưới danh sách.
- Tài khoản (`Account` trong `Portal.jsx`): thẻ danh tính (chữ cái đầu, vai trò, trạng thái email) và thẻ đổi mật khẩu cạnh nhau.
- Quản trị (`Admin.jsx`, `AdminNews.jsx`, `AdminReports.jsx`, CSS chung `AdminPages.module.css`):
  - Quản lý xưởng: tab lọc Tất cả / Chờ duyệt / Đã duyệt / Đang khóa có đếm, ô tìm theo tên/username (lọc phía client), mỗi dòng có badge và nút nhỏ Hồ sơ / Duyệt / Khóa / Mở khóa; cấp tài khoản ở cột phải; hộp thoại hồ sơ dùng badge + số đếm.
  - Tag: lưới thẻ tag có nút sửa/xóa dạng icon, biểu mẫu thêm/sửa ở cột phải (tag đang sửa được viền nổi).
  - Nội dung nổi bật: chọn bằng thẻ có ảnh thu nhỏ, đếm "Đã chọn x/y" từng nhóm, thanh lưu dính ở đáy.
  - Hậu kiểm: tab Sản phẩm / Lô công khai, ô tìm, danh sách có nút Xem (mở trang công khai) và Ẩn — thay cho hai ô chọn thả xuống; API ẩn không đổi.
  - Báo cáo vi phạm: lọc bằng tab thay ô chọn, thẻ báo cáo có loại, thời gian, badge, lý do nổi bật, ghi chú xử lý; hộp thoại xử lý chọn bằng hai thẻ Ẩn nội dung / Bỏ qua.
  - Tin tức: danh sách có ảnh bìa, badge Đã công bố / Bản nháp / Đang ẩn; trang soạn theo khung bước, loại tin dạng chip, khối sự kiện riêng, thẻ tóm tắt tối có công tắc "Công bố khi lưu".
- Tất cả kiểm bằng ảnh chụp 1440 px với API giả lập, không tràn ngang; chưa chạy với backend thật. Toàn bộ trang trong khu vực tài khoản đã theo giao diện mới; website công khai chưa làm lại (lối "Hai lối rõ ràng" vẫn chờ).

Kiểm chứng: `npm run build` đạt (bundle 492 kB), `npm test` 11/11. Chụp bằng Edge headless qua CDP với API giả lập ở 1440 px và 390 px: tổng quan Nghệ nhân/Ban quản lý, danh sách yêu cầu (có dữ liệu và rỗng), sản phẩm, lô, ngăn kéo menu; không tràn ngang ở 390 px. **Chưa kiểm** với backend thật, chưa thử bàn phím/trình đọc màn hình trong ngăn kéo (chưa có bẫy focus). Hướng điều hướng hai lối "Tham quan / Mua sỉ" cho trang công khai đã được chọn nhưng chưa làm.

## Database ngoài (Neon) — 2026-12-15

`compose.yaml` nhận `DB_URL`, `DB_USER`, `DB_PASSWORD` để trỏ backend sang database ngoài; không đặt thì vẫn dùng dịch vụ `db`. Đã chép dữ liệu demo lên Neon (PostgreSQL 18.7) và chạy Docker local: 28 bảng khớp số dòng, Flyway validate 11 migration, khách đọc được 140 ảnh, đăng nhập và upload/xóa ảnh đạt. API đo được khoảng 0,5–2,2 giây mỗi lượt. Chưa kiểm luồng báo giá/khóa dòng trên Neon và chưa có sao lưu Neon. Cách dùng: [setup](../03-engineering/setup.md).

## Ảnh demo cho 6 xưởng — 2026-12-15

`scripts/import_demo_images.py` tải ảnh theo [danh sách nguồn](demo-image-sources.md) rồi nhập qua API: tạo 4 xưởng còn thiếu, 86 sản phẩm, ảnh bìa/ảnh xưởng và mục nổi bật trang chủ (chỉ khi chưa chọn gì). Chạy lại không tạo trùng. `db/seed/catalog.sql` thêm phân loại `tuong-trang-tri` và đổi tên `coc-gom` thành "Ấm chén, bát đĩa"; cả hai theo **đề xuất** trong danh sách nguồn.

`scripts/import_demo_content.py` (2026-12-22) điền nội dung chữ cho 6 xưởng demo qua API, dữ liệu ở `scripts/demo_content.py`, nguồn ở [demo-content-sources.md](demo-content-sources.md). Đã chạy thử với API giả trong bộ nhớ: lần đầu điền đủ hồ sơ, 86 mô tả, quy trình, 7 lô, 7 tin; lần hai không ghi gì. Ngày 2026-12-23 đã chạy với backend thật (Docker, DB dùng chung, ảnh lên Cloudinary): cập nhật hồ sơ cả 6 xưởng, 83 mô tả và 86 quy trình sản phẩm, 6 lô công khai có mốc, 7 tin, chọn 3 lô nổi bật. Lần chạy đầu dừng ở tin sự kiện (backend bắt buộc có thời gian và địa điểm), nên script đã được sửa: tin sự kiện lấy thứ Bảy kế tiếp, 8:00–17:00 giờ Việt Nam, tại chợ gốm Bát Tràng. Lần chạy lại chỉ thêm phần còn thiếu, rồi chọn lô nổi bật từ các lô công khai đã có.

Đã chạy trên Docker local với Cloudinary: 140 ảnh, khách đọc được cả 140 ở cỡ medium; đã xem trang chủ, danh sách xưởng ở màn hình rộng, danh sách sản phẩm ở 1400 px và 390 px. Chưa có: giá, tọa độ bản đồ, công đoạn, lô hàng và ảnh làng. Email/điện thoại 4 xưởng mới là dữ liệu giả.
## Sửa tích hợp sau rà soát ZIP — 2026-12-13

**Đã sửa source và kiểm phần lõi.** Bìa hồ sơ/list/map dùng URL canonical có ID thật, tương thích local/Cloudinary, không phát URL /media/cloudinary/... sai route. PUT lô thiếu/null visibility/priceVisible giữ giá trị đang lưu và share token khi quyền không đổi; lựa chọn tường minh vẫn đổi quyền/thu hồi token. POST giữ default cũ, không đổi UI/schema/migration.

Harness giá đã được cấp baseUrl và runner cũ dùng source hiện tại thay cache target/classes. Chạy 37+59 service checks bằng repository doubles ở chế độ core-only (155 main Java, loại7 file phụ thuộc media/Cloudinary) đạt; npm test11/11 đạt. Full Maven còn chặn vì cache thiếu parent4.1.2; 29 request Postman chưa HTTP. Không nâng thành nghiệm thu toàn backend; xem verification/testing.

Còn cần: build sạch có SDK Cloudinary, HTTP/DB/Cloudinary thực và test cleanup timeout; trusted proxy/quota; production profile/CI/backup-restore và dữ liệu demo. Gói vá không chứa cấu hình riêng, dependency, build output hoặc .git; không xóa cấu hình cá nhân trên máy người dùng. Các mục dưới là lịch sử và trạng thái theo từng mốc.

## Lưu ảnh trên Cloudinary (tùy chọn) — 2026-12-11

Theo [ADR-0016](../decisions/0016-cloudinary-media-storage.md). Mặc định `media.storage=local` nên hành vi cũ không đổi. Đặt `MEDIA_STORAGE=cloudinary` và `CLOUDINARY_URL` thì ảnh mới được tải bản gốc lên Cloudinary (kiểu `authenticated`). Ba biến thể thumb/medium/large (320/800/1600, `c_limit,q_auto,f_auto`) do Cloudinary sinh khi đọc. Backend vẫn kiểm quyền mọi lần đọc rồi chuyển tiếp byte, nên trình duyệt không thấy URL Cloudinary; ảnh trả về là WebP/AVIF tùy header `Accept`, kèm `Vary: Accept`. Ảnh cũ trên đĩa vẫn đọc được vì storage chọn nơi lưu theo tiền tố khóa `cloudinary/`. Không có migration mới.

Kiểm chứng: `mvnw -B package` (JDK 24) đạt. Có một harness offline, ngoài repo, gồm 23/23 kiểm tra đạt: đọc kích thước/EXIF và từ chối GIF/không phải ảnh; kiểm cấu hình URL/thư mục; ánh xạ khóa → public id và từ chối khóa lạ/`../`; link ký có `authenticated` và tham số tối ưu, không lộ secret; định tuyến local/Cloudinary; khóa giả → lỗi lưu trữ, không lộ secret.

Ngày 2026-12-15 đã chạy qua HTTP với tài khoản Cloudinary thật trên Docker Compose local: upload, đọc ba cỡ (WebP/JPEG), chặn khách xem ảnh rời và xóa đều đạt; chi tiết ở [verification](../03-engineering/verification.md). **Chưa kiểm**: upload trên giao diện, trả AVIF, ảnh đã gắn sản phẩm/lô/RFQ và thử lại hàng đợi dọn khi Cloudinary lỗi.

## Thiết kế lại giao diện theo hướng Organic — 2026-12-10

Thiết kế lại giao diện theo skill `frontend-design` (trong `skill/`), hướng **Organic**: chất liệu của làng gốm thay cho kiểu nền kem + Cormorant của bản Figma. Không đổi API, route hay thư viện npm.

- Token trong `frontend/src/styles.css`: nền cát `#e8dcc7`, yến mạch, đất sét, đất nung, hoàng thổ, rêu, xô thơm, chữ màu mực `#2b2117`; bo góc 16–32 px; lớp hạt 2,5 %. Tên biến cũ (`--accent`, `--navy`…) giữ nguyên và trỏ sang màu mới, nên các module khác không phải đổi tên biến.
- Font: Fraunces (tiêu đề) và Epilogue (nội dung), đều có bộ tiếng Việt, lưu cục bộ ở `public/fonts/*.woff2` (giấy phép SIL OFL). Đã xóa 4 file font Cormorant/IBM Plex và `google.css` không còn dùng.
- Điểm nhấn: vân bàn xoay sau ảnh hero trang chủ, quay chậm dần trong 4,5 giây rồi dừng; tắt khi bật giảm chuyển động. Ô ảnh trống cũng dùng vân này.
- Bỏ nền SVG/PNG trang trí lấy từ Figma (nút, thanh menu, nền giấy). Ký tự dùng thay icon (×, +, −, ●) đổi thành SVG hoặc CSS.
- Nội dung: trang chủ, footer, trang đăng nhập và tiêu đề danh mục viết lại để mô tả đúng chức năng có thật; bỏ câu trích dẫn không nguồn và các câu slogan.
- Tương phản đã tính: chữ ≥ 5,29:1, viền ô nhập 4,11:1, viền focus ≥ 5,38:1.

Kiểm chứng: `npm run build` đạt, `npm test` 11/11; Playwright (Edge headless, API giả lập) ở 390 px và 1440 px đạt, gồm trang chủ, đăng nhập, danh mục, bản đồ, khu vực xưởng; không tràn ngang, không lỗi console. Chưa xem với dữ liệu thật (thẻ sản phẩm/lô/tin có ảnh) và chưa rà chữ ở trang chi tiết, câu chuyện, quản trị.

## Rà soát UI/UX theo Web Interface Guidelines — 2026-12-10

Rà toàn bộ `frontend/src` theo bộ quy tắc trong `skill/` (Vercel Web Interface Guidelines) và sửa các điểm chưa đạt; không đổi API, schema hay thư viện.

- Biểu mẫu: gửi lỗi thì focus vào ô sai đầu tiên (`Feedback`); `Field` mặc định `autocomplete="off"` cho ô không phải xác thực, tắt kiểm chính tả/viết hoa ở tên đăng nhập, email, OTP; ô tìm kiếm dùng `type="search"`.
- Khu vực tài khoản: cảnh báo khi rời trang (đóng tab hoặc bấm liên kết) trong lúc biểu mẫu còn thay đổi chưa lưu.
- Bản đồ: xưởng đang chọn và bộ lọc "đang mở cửa" nằm trong URL (`?xuong=`, `?dang-mo=1`); phím +/− để thu phóng, Enter để đặt tọa độ tại tâm khi chọn vị trí xưởng.
- Ảnh có `width/height` (chống nhảy bố cục), ảnh chính dùng `fetchpriority="high"`; preconnect tới máy chủ tile bản đồ.
- Typography/theme: `text-wrap` cho tiêu đề và đoạn văn, số dạng bảng (`tabular-nums`) ở giá, bảng, phân trang; mô tả thẻ giới hạn 3 dòng; `color-scheme`, `theme-color` khớp nền; `touch-action: manipulation`; hộp thoại `overscroll-behavior: contain`; tên thương hiệu `translate="no"`; ngày giờ dùng `Intl.DateTimeFormat`.

Kiểm chứng: `npm run build` đạt, `npm test` 11/11. Kiểm thử Playwright (Edge headless) trên bản build, API giả lập, ở 390 px và 1440 px: không tràn ngang, không lỗi console, focus tới ô lỗi khi đăng nhập sai, trạng thái bản đồ giữ được sau khi tải lại. Chưa kiểm với backend thật và chưa bấm thử cảnh báo rời trang trên từng trình soạn thảo.

## Nối giao diện với backend bước 1–7 và chạy Docker — 2026-12-10

Đã merge `feat/thang-m1-backend` vào `feat/huy_fontend`, rồi bổ sung giao diện cho các chức năng backend trước đó chưa có màn hình:

- Tài khoản (cả 3 vai trò): xem thông tin `/api/me`, đổi mật khẩu (sau khi đổi, đưa về trang đăng nhập vì mọi phiên đã bị thu hồi).
- Báo cáo vi phạm: nút gửi báo cáo ở trang sản phẩm, lô và tin tức (khách chưa đăng nhập cũng gửi được). Admin có trang `/quan-tri/bao-cao` để lọc, ẩn nội dung hoặc bỏ qua báo cáo.
- Yêu cầu báo giá: Buyer đính kèm ảnh tham khảo; hai bên xem ảnh trong chi tiết. Nghệ nhân thấy badge số yêu cầu chưa đọc; mở yêu cầu thì tự đánh dấu đã đọc.
- Lịch đón khách: nhiều khung giờ mỗi ngày, ngày ngoại lệ (nghỉ / mở giờ riêng), trạng thái hôm nay. Trang xưởng công khai hiển thị lịch theo `/api/workshops/{slug}/schedule`.
- Admin: ẩn/hiện tin, sửa tin đọc trực tiếp `/api/admin/news/{id}`, xem hồ sơ xưởng để duyệt, dọn tệp ảnh.
- Sửa lỗi: ảnh riêng tư (ảnh vừa tải chưa gắn, ảnh tham khảo RFQ, nội dung đang ẩn) trước đây hiện ô "Chưa có ảnh" vì `<img>` không gửi token; `Photo` nay tải lại bằng fetch có token. Khung Portal ở 390 px bị cột nội dung giãn quá màn hình do menu ngang; đã sửa.

Docker Compose thêm Mailpit để nhận email OTP khi chạy local. Kiểm chứng ngày 2026-12-10 trên stack Docker thật (PostgreSQL 16, Flyway V1–V11): `backend/tests/docker_smoke.py` đạt **59/59** qua Nginx, gồm đăng ký + OTP qua Mailpit, RFQ có ảnh đến DELIVERED, quyền ảnh riêng tư (khách/xưởng khác 404), Buyer khác 404, Buyer gọi API Admin 403, đầu vào xấu 400, phiên cũ 401 sau khi đổi mật khẩu. Chụp màn hình 12 trang ở 390 px và 1440 px bằng Chrome headless: không tràn ngang, không lỗi console, không ảnh hỏng.

Chưa làm/chưa kiểm: dữ liệu demo vẫn là seed tối thiểu (2 xưởng, 3 sản phẩm, chưa có ảnh thật; bộ ảnh Q-24 còn ở mức đề xuất) nên trang công khai còn thưa; chưa kiểm SMTP thật; chưa kiểm thủ công từng thao tác bấm trên giao diện (chỉ kiểm API qua Nginx và hiển thị trang).

## Chuyển Figma thành giao diện ngày 01/12/2026

Đã triển khai frontend React theo [Figma vCraft](https://www.figma.com/design/BSaGawWPJ6KR50zdyx8GeH): trang chủ, danh mục/tìm kiếm/lọc, nghệ nhân/hồ sơ xưởng, sản phẩm/quy trình, lô/QR/truy xuất, tin tức, bản đồ và các biểu mẫu tài khoản. Có khu Buyer, Artisan, Admin theo vai trò; dùng API client/hooks chung, CSS Modules, font/ảnh cục bộ, hiệu ứng cuộn và giảm chuyển động. Không có tài khoản demo hoặc đăng nhập giả trong UI.

Đã nối các thao tác tương ứng với controller hiện có: nháp/gửi/hủy/chấp nhận báo giá, cập nhật sản xuất/giao hàng; hồ sơ/ảnh/chứng nhận/lịch, sản phẩm/tag/công đoạn, lô/mốc/QR/share token; thống kê/duyệt/khóa/cấp tài khoản/tag/tin/nổi bật/hậu kiểm. Đây là phạm vi **đã viết và tích hợp mã**, chưa nâng toàn bộ FR thành ✅: luồng ghi dữ liệu sau đăng nhập và SMTP thật chưa kiểm đầu-cuối bằng tài khoản thực tế.

Bổ sung đọc giá quản lý đúng cho chủ sở hữu; public/token/nested public vẫn ẩn giá. BatchDetailResponse thêm `priceVisible`, `partnerNote` để biểu mẫu không đoán trạng thái giá hoặc làm mất ghi chú. Không đổi schema/endpoint/dependency ứng dụng. Đích QR `/batches/:code` được giao diện hỗ trợ bên cạnh `/lo/:code`.

Kiểm chứng và giới hạn: [biên bản giao diện](../03-engineering/verification/frontend-figma-2026-12-01.md), [hướng dẫn chạy](../../frontend/README.md). Database QA riêng có 0 tài khoản, không chạy bộ seed demo. Tìm theo tên/sort hiện lọc toàn bộ tập public theo trang size≤50 vì API chưa có keyword/sort. Lịch còn một khung/ngày, chưa GET ngày nghỉ; email gate/OTP rate limit, SMTP error, ảnh RFQ, gỡ công bố tin, Q-40 vẫn là các khoảng trống backend đã nêu trước đó.

> Tài liệu **sống**: cập nhật trong cùng thay đổi mỗi khi một yêu cầu đổi tình trạng. Đây là nơi duy nhất ghi "đã làm đến đâu".
>

Ký hiệu: ✅ xong (API + giao diện) · 🟡 một phần · ⬜ chưa làm.

## Quyết định mới ngày 2026-11-30

Tám câu hỏi đã chốt tại [ADR-0005](../decisions/0005-chot-pham-vi-backend-m2.md). Đây là thay đổi tài liệu, không nâng trạng thái tính năng. Còn cần triển khai gate và giới hạn OTP, phản hồi gửi lỗi, nhiều khung giờ/ngày và giờ ngoại lệ ngày; VPS/SMTP thật vẫn cần kiểm chứng vận hành. Giữ các kết quả kiểm tra bản vá P0 bên dưới. Không thực hiện commit/push/merge.

## Chốt các Q còn lại ngày 2026-12-02

ADR-0006 đã chốt chính sách kỹ thuật và phối hợp; Q-26 còn thiếu ngày bảo vệ thực tế. Không sửa mã hoặc chạy lại build/HTTP/DB/SMTP ở phiên chốt này. Bảo vệ byte ảnh private chưa được đánh dấu hoàn thành; phải kiểm mã hiện tại và triển khai trước public VPS. Kết quả kiểm thử cũ bên dưới được giữ nguyên ngày/phạm vi, không phải kết quả mới.

## Bước 1 tài khoản và OTP — 2026-12-02

**Đã triển khai, chờ kiểm thử tổng thể.** Buyer đăng ký/login/logout/me; phản ánh SMTP SENT/FAILED; gate email tại create/send RFQ; cooldown/quota theo account và IP; 5 lần sai/mã; verify một lần, resend vô hiệu mã cũ; salt hash; V7 và dữ liệu profile /me. Giữ kiểm xưởng approved/unlocked ở login/session, không thêm chức năng khóa Buyer ngoài yêu cầu.

Kiểm tra tối thiểu: 131 Java source hiện tại biên dịch bằng compiler module, source/target 17 trên OpenJDK 21. Maven offline package bị chặn do thiếu parent POM 4.1.2 trong cache. Chưa chạy ứng dụng/Flyway/HTTP/SMTP hoặc suite nghiệp vụ. Không nâng thành “đã kiểm thử đạt”. Theo chỉ đạo mới, hoàn thiện chức năng trước, kiểm thử tổng thể sau; xem ADR-0007 và step1-auth-otp.md.

## Bước 2 Media/ảnh riêng tư — 2026-12-02

**Đã triển khai, chờ kiểm thử tổng thể.** Bỏ static filesystem handler; GET/HEAD canonical và legacy đều qua kiểm quyền. Landing private cấp URL ảnh đúng lô/token, thu hồi được trên request tiếp theo; cache no-store và log không ghi query/Referer. Guard dùng chung chặn mixed scope và ảnh từng public chuyển private; cleanup queue/retry Admin, endpoint Admin đọc lô để kiểm duyệt. Nginx là thay đổi tích hợp backend, không sửa component frontend.

V8 đã viết, chưa áp PostgreSQL. Biên dịch 135 main Java sources bằng source/target 17 trên runtime 21. Chưa chạy HTTP/DB/Nginx/concurrency/storage integration hoặc suite tổng thể. Không tuyên bố ảnh đã cache/tải trước đây bị thu hồi. Các kết quả lịch sử bên dưới giữ nguyên ngày/phạm vi.

## Bước 3 Hồ sơ và lịch xưởng — 2026-12-03

**Đã triển khai, chờ kiểm thử tổng thể.** Lịch tuần nhiều khung, ngoại lệ ngày OPEN/CLOSED và danh sách/xóa ngoại lệ; ngày nghỉ cũ trả ID. openNow gồm cờ nhận khách/trạng thái duyệt/khóa, theo giờ Việt Nam, [mở,đóng), không lịch=false. Map có filter openNow/acceptsVisitors; list/map/home lấy trạng thái theo nhóm. Summary xưởng trong lô dùng cùng quy tắc. Detail hồ sơ thêm trạng thái duyệt/khóa/ID bìa thật, Admin đọc hồ sơ xét duyệt; thêm sửa chứng nhận.

Base: nhánh remote feat/thang-m1-backend tại ef3ea2bd1334a345fcfb308851df2d4907992871, đối chiếu và áp đúng byte của ZIP Step2. Remote Nginx còn bản cũ nên bản vá tích lũy giữ Nginx Step2. Không sửa branch/commit/push trên remote.

Maven build bị chặn DNS Maven Central và thiếu parent POM; không có bộ dependency cũ để full type-check ở phiên này. Đã kiểm cú pháp Java và biên dịch class quy tắc JDK độc lập, chưa đủ để kết luận toàn backend build được. V9/HTTP/DB/concurrency và suite tổng thể chưa chạy. Xem verification/step3-workshop-build.txt.

## Bước 4 Sản phẩm và tra cứu — 2026-12-03

**Đã triển khai source, chờ kiểm thử tổng thể.** /api/products/page thêm q, bộ lọc kết hợp, sort/direction có whitelist và phân trang ổn định; /api/workshops tìm tên/sort, giữ openNow Step3. Read model DTO giảm query ảnh từng item ở catalog. Sort giá chỉ dùng giá public, không suy ra giá ẩn từ thứ tự. Product detail thêm ID phân loại/tag và hidden; validate tiền, ID/tag/media limits. Công đoạn giữ ID khi sửa/đổi thứ tự, chặn xóa khi còn mốc tham chiếu. Không có V10, V1–V9 giữ nguyên.

Base là exact ZIP Step3 đã bàn giao; không cập nhật source từ HEAD khác hay sửa branch người dùng. Lần này chỉ chuẩn bị lệnh git add/commit kèm gói để người dùng chạy, không tạo commit/push tự động. Maven package bị chặn parent POM cache; kiểm cú pháp Java và biên dịch helper JDK, chưa full type-check/backend build, HTTP/DB/concurrency.

## Bước 5 Lô/mốc/truy xuất/QR — 2026-12-05

**Đã triển khai source bổ sung, chờ kiểm thử tổng thể.** Detail lô trả partnerNote, workshopFamilyHistory, productId/priceVisible/hidden; validate ID/NUMERIC(15,2)/10 ảnh/100 mốc. Mốc có id tùy chọn để giữ PK/createdAt/ảnh khi sửa; bỏ mục mới xóa, công đoạn phải thuộc sản phẩm. Share chỉ PRIVATE chưa ẩn; sinh lại thay token, đổi visibility xóa token để không sống lại. Owner QR có attachment và chặn ẩn; no-store/no-referrer quản lý lô. List có id tie-break, lấy tên công đoạn từ dữ liệu đã tải. Không có migration mới; V1–V9 giữ nguyên.

Base exact ZIP bước4 + remote lịch sử trong manifest, không đồng bộ HEAD mới hay Git của người dùng. Đã parse cú pháp148 Java sources và JSON/JS/Python, chưa resolve/type-check cả backend. Maven offline package exit1 do thiếu parentPOM4.1.2. 60 request Postman chỉ chuẩn bị, chưa chạy HTTP/DB/migration/QR decode/concurrency/media. Không tự commit/push; kèm lệnh Git cho người dùng. Xem [flow bước5](../03-engineering/step5-batch-trace-qr.md) và verification/step5-batch-build.txt. Bước tiếp theo6 báo giá theo ADR-0007.

## Bước 6 RFQ/báo giá — 2026-12-05

**Đã bổ sung source, chờ kiểm thử tổng thể.** Ảnh tham khảo Buyer (mediaIds/referenceImages), V10 hai bảng FK RFQ-media/read; byte ảnh theo quyền RFQ, Admin/guest/token lô không bypass. Badge count và POST read idempotent theo xưởng. QuoteMatching dùng chung visibility, approved+unlocked; sửa điều kiện phone rỗng ở send, read snapshot và no-store/no-referrer. Giữ state machine/parent lock/@Version/unique1ACCEPTED của V4, không tuyên bố viết mới hay vừa kiểm thử đạt chúng.

Đã parse cú pháp149 Java sources (148 main+1 harness), Python/JSON/JS; Maven offline package bị chặn parent4.1.2, chưa full compile/type-check/HTTP/DB/V10/held-lock/concurrency/media. Collection83 request là kịch bản chưa chạy (53 chính+14 lỗi/quyền+14 ảnh+2 race). ZIP/lệnh Git tích lũy, không tự commit/push. Kế tiếp7 quản trị/tin tức/trang chủ rồi kiểm thử tổng thể. Xem step6-quote-workflow.md và verification/step6-quote-build.txt.

## Bước 7 — Quản trị, tin tức và trang chủ (2026-12-05)

**Đã bổ sung source, chờ kiểm thử tổng thể.** Admin news có detail/flags, hide/unhide và rút xuất bản; DELETE vật lý giữ riêng. Bổ sung validation sự kiện, lọc loại/giờ xuất bản, GET featured và kiểm lựa chọn trước reset. Sửa query xưởng nổi bật, giới hạn query sản phẩm/lô, thêm bìa tin trên Home; read snapshot/cache header và slug tag đồng nhất search. Không migration mới, V1–V10 giữ nguyên.

Đã parse 151 Java sources (150 main +1 harness), JSON/JS/Python. Maven thiếu parent POM 4.1.2; chưa full compile/HTTP/DB/JPQL/media/concurrency. Có 67 request Postman chuẩn bị, chưa chạy. Không tự commit/push. Đã đi qua 7 nhóm chức năng chính ở mức source; đổi mật khẩu/báo cáo vi phạm P2 vẫn còn. Xem step7-admin-news-home.md và verification/step7-admin-build.txt.

## Tóm tắt

## Rà soát backend và database ngày 30/11/2026

Nguồn: `vCraft-Quote-backend (4).zip`, SHA-256 `3f93ae96c5f35b180cdd653d7ceac52c8cb3034f45fc9dce0379108db35d748f`.
Đánh giá riêng backend/database; không dùng tình trạng frontend để hạ trạng thái backend.
“Đã triển khai” nghĩa là đã đối chiếu đủ luồng mã trong phạm vi mô tả, không có nghĩa đã chạy kiểm thử.
Phiên này chưa chạy được Maven package do parent POM thiếu và DNS Maven Central; runtime Java thiếu javac.
Chưa có PostgreSQL thử nghiệm, không chạy HTTP/SMTP thật. Python kiểm cú pháp 5 script đạt.
Bản đồ FR → API → service → repository → migration → test nằm tại
[backend-database-audit-2026-11-30.md](../03-engineering/backend-database-audit-2026-11-30.md).



## Bản vá P0 giá quản lý ngày 30/11/2026

Đã sửa giá sản phẩm/lô cho chủ xưởng ở list/detail/create/update; public, share token và các đối tượng public nhúng vẫn ẩn giá. Không đổi schema, field DTO, dependency, cấu hình hoặc endpoint.
Kiểm chứng: compiler module jdk.compiler biên dịch 129 source bằng source/target 17 trên runtime 21; 37 service checks với repository doubles đạt. Cùng harness trên source ZIP (4) thất bại 12/37. Chưa chạy HTTP/DB/SMTP. Maven package offline bị chặn parent POM thiếu cache. Không tuyên bố package hay validate schema đạt.
Xem [bản vá P0](../03-engineering/p0-owner-price.md) và [log mới](../03-engineering/verification/p0-owner-price-results.txt). Giới hạn “không có javac” ở lần rà soát trước là lịch sử: executable thiếu nhưng nay đã gọi được compiler module.

## Cập nhật 2026-11-24 — THẮNG M1 Backend bước 1–10

Đã ghép hoàn chỉnh repository/service/controller/DTO cho auth đăng ký + OTP, media,
hồ sơ xưởng + lịch + chứng nhận, CRUD sản phẩm + công đoạn + tag, lô + mốc + QR + liên kết riêng,
news, admin và home. V5/V6 đã có trong ZIP đầu vào, giữ nguyên nội dung migration.
Mã nguồn được kiểm tra biên dịch và chạy HTTP với PostgreSQL. Xem kết quả cụ thể tại
`../03-engineering/m1-steps-1-10.md`. Chưa tuyên bố hoàn thành giao diện hoặc xác nhận SMTP thật.
Bước 11 trên máy nhóm vẫn cần cấu hình DB/SMTP thực tế và chạy build/test theo hướng dẫn.

## Trạng thái backend riêng theo module

| Module | Triển khai backend | Phần cần làm tiếp |
|---|---|---|
| AUTH | Đã triển khai source bước 1 và P2 đổi mật khẩu, chờ kiểm thử | OTP/gate email/me; POST /api/me/change-password, thu hồi mọi phiên và khóa account với login. Chưa kiểm HTTP/DB/SMTP/concurrency; SMS và reset quên mật khẩu ngoài phạm vi thay đổi này. |
| WS | Bước 3 đã triển khai trong phạm vi hồ sơ/lịch, chờ test | Đã thêm nhiều khung/ngoại lệ, GET closures/POST trả ID, sửa chứng nhận và Admin profile/status; tìm tên đã bổ sung bước 4; HTTP/DB chưa kiểm chứng. |
| PROD | Bước 4 đã bổ sung, chờ test | CRUD/giá/tag/ảnh/công đoạn, tìm tên/lọc/sort/page public, giữ ID step và chặn xóa còn reference; HTTP/DB chưa kiểm chứng. |
| BATCH | Bước 5 đã bổ sung, chờ test | Note/câu chuyện/ID/flags, mốc giữ ID, share/QR/thu hồi và validation; chưa kiểm HTTP/DB/QR decode/media đồng thời. Không thêm Artisan DELETE ngoài FR đã chốt. |
| QUOTE | Bước 6 đã bổ sung, chờ test | Giữ state machine/khóa/version/privacy/deadline; gate email bước1; thêm ảnh tham khảo được bảo vệ và unread badge theo xưởng. V10/HTTP/DB/accept đồng thời chưa kiểm chứng. |
| MAP | Backend bước 3 đã cập nhật, chờ test | Ghim/detail/ghi tọa độ; lọc openNow/acceptsVisitors, lịch tuần/ngoại lệ; chưa kiểm tích hợp frontend. |
| NEWS | Bước 7 đã bổ sung, chờ test | Nháp/đăng/sửa/ẩn/hiện/rút xuất bản, chi tiết quản trị và validation sự kiện; DELETE vật lý giữ riêng; chưa HTTP/DB/media. |
| HOME / ADMIN | Bước 7 đã bổ sung, chờ test | Featured được kiểm/đọc lại, Home có bìa tin và thống kê snapshot; luồng quản trị cũ giữ nguyên. Reports P2 đã bổ sung source/V11 ngày 2026-12-08, chờ test; Admin không xem giao dịch. |
| MEDIA | Bước 2 đã triển khai, chờ test | JPEG/PNG resize, quyền byte ảnh/HEAD/legacy, token scoped/revoke, chống mixed scope, queue dọn tệp; V8 đã áp dụng trên DB Docker local. WebP/AVIF có khi bật Cloudinary (ADR-0016); đã kiểm WebP với tài khoản thật (2026-12-15). |
| DB / OPS | Một phần kiểm chứng | Nền V1–V6 có 21 bảng/29 FK; V7 thêm OTP/IP, V8 media lifecycle, V9 lịch chi tiết, V10 RFQ media/read; chưa chạy Flyway trong các phiên bước 3–5. CI/Compose/backup có; chưa kiểm vận hành, Compose chưa truyền SMTP env. |

Các mục sau giữ nguyên thông tin frontend/tích hợp của bản trước; không dùng bảng này để kết luận backend chưa có API.

## Theo module và phụ thuộc giao diện

| Module | Tình trạng | Đã có | Còn thiếu |
|---|---|---|---|
| HOME | 🟡 | API nội dung nổi bật động, trang chủ cũ | Giao diện tích hợp API |
| AUTH | 🟡 | Login/logout/me, đăng ký Buyer, OTP email, kiểm định dạng SĐT, khóa phiên hộ | Giao diện, SMTP thực tế, nghiệp vụ sau M1 |
| WS | 🟡 | API hồ sơ, ảnh, lịch, ngày nghỉ, chứng nhận và hồ sơ công khai | Giao diện M2 |
| PROD | 🟡 | API CRUD, slug/id, công đoạn, tag, lọc hộ/phân loại/tag và phân trang | Giao diện CRUD, tìm kiếm/sort tùy chọn |
| BATCH | 🟡 | API lô, mốc, QR, quyền chủ sở hữu, liên kết riêng/thu hồi | Landing page và giao diện M2 |
| MAP | 🟡 | API ghim, tọa độ và openNow | Bản đồ frontend |
| NEWS | 🟡 | API tin công khai và CRUD admin, ảnh bìa | Giao diện M3 |
| ADMIN | 🟡 | Cấp/duyệt/khóa hộ, thống kê thật, tag, hậu kiểm, nổi bật; backend report V11 đã viết | Giao diện; kiểm chứng build/HTTP/DB/transaction report |
| MEDIA | 🟡 | Upload nhiều ảnh, kiểm MIME/dung lượng, resize và phục vụ ảnh, kiểm chủ ảnh | UI upload; AVIF qua Cloudinary (ADR-0016) chưa kiểm, WebP đã kiểm qua API |

## Nợ kỹ thuật đã biết

| # | Vấn đề | Mức |
|---|---|---|
| 1 | Đã sửa: cấu hình chung không chứa mật khẩu, local bật tường minh | Xong M1 backend |
| 2 | Đã sửa: ApiErrorResponse chung cho MVC và Security | Xong M1 backend |
| 3 | Đã thêm Bean Validation tại DTO/service, constraint UTF-8 cho BCrypt | Xong M1 backend |
| 4 | Đã có `/api/products/page`; API cũ giữ mảng. URL chi tiết còn id số | Một phần |
| 5 | Frontend dồn trong một file `main.jsx`; chưa có `@vitejs/plugin-react`, chưa có client API/phiên đăng nhập | Trước khi 3 người cùng làm frontend |
| 6 | Truy cập dữ liệu lẫn JPA và JDBC | Chấp nhận; mã mới theo `architecture.md` |
| 7 | Đã có CI build backend/frontend; chưa chạy HTTP suite trong CI, chưa có JUnit source | P1 |
| 8 | Đã cấu hình CORS trong SecurityFilterChain | M1 bước 9 |
| 9 | Đã có restart, media volume, cache Nginx và script backup/restore; chưa kiểm chứng deploy/restore trong phiên | Một phần |
| 10 | README đã viết lại theo M1 backend, chạy local IntelliJ/React | Xong |

## Nhật ký thay đổi lớn

| Ngày | Thay đổi |
|---|---|
| 2026-11-10 | Dựng hệ thống tài liệu `docs/`, `AGENTS.md`, `CLAUDE.md`. Chưa đổi mã. |
| 2026-11-10 | Họp nhóm lần 1: chốt 18 câu hỏi mở (Q-01..12, 14, 15, 30..33, trừ Q-29 cần làm rõ). Thay đổi đáng chú ý: khớp yêu cầu mở theo **tag**; Buyer đăng ký có xác thực email + SĐT; **bắt buộc triển khai Internet** với dữ liệu như người dùng thật; hộ chọn công khai/ẩn giá; Buyer chỉ định một hộ. Phát sinh Q-37, Q-38, Q-39. Bảng "sẵn sàng cài đặt" ở `roadmap.md`. |
| 2026-11-10 | Chốt Q-18 (CSS thuần + CSS Modules) và Q-19 (hook tự viết + client API chung) — ADR-0003. Phần giao diện không còn bị chặn. |

| 2026-11-12 | Hoàn thành phần backend foundation của M1: lỗi JSON chung, Bean Validation, phân trang danh mục thật, quyền Buyer và cấu hình local. Không thay migration. MEDIA và phần frontend foundation chưa hoàn thành. |

| 2026-11-24 | Hoàn thiện THẮNG M1 Backend đến bước 10, bổ sung kiểm thử HTTP và tài liệu hợp đồng API. |

| 2026-11-30 | Rà soát ZIP (4), sửa trạng thái backend/database theo mã; không sửa source hoặc lấy log cũ làm test mới. |

## P2 — Đổi mật khẩu FR-AUTH-06 (2026-12-08)

**Đã triển khai source, chưa nghiệm thu chạy.** Thêm POST /api/me/change-password cho tài khoản hiện tại của cả ba vai trò, kiểm mật khẩu cũ/validation UTF-8/trùng cũ, BCrypt và thu hồi mọi session trong một transaction. Login lấy cùng khóa account khi kiểm hash và tạo phiên; đổi mật khẩu đọc lại session sau khóa để chặn token đã bị request khác thu hồi. Không thay schema/config/seed/SMTP hoặc tự commit/push.

Kiểm trong phiên: parse cú pháp 151 main Java sources bằng JDK 21 với ngôn ngữ source 17; Python AST và JSON/JS Postman. Maven offline package bị chặn do thiếu parent POM Spring Boot 4.1.2; không phải lỗi biên dịch Java đã xác định. Chưa full type-check/build, DB/HTTP/concurrency. Postman có 22 request chuẩn bị, chưa chạy. Không dùng số request làm kết quả test đạt.

FR-ADMIN-04 reports vẫn chưa triển khai; đây là mục chức năng tiếp theo trước kiểm thử tổng thể theo chỉ đạo chức năng trước. Các kết quả/checkpoint lịch sử phía trên không phải trạng thái hoặc kết quả chạy mới.

## P2 — Báo cáo vi phạm FR-ADMIN-04 (2026-12-08)

**Đã triển khai source/V11, chưa nghiệm thu chạy.** Guest/Buyer/Artisan gửi report PRODUCT/BATCH PUBLIC/NEWS public; kiểm public eligibility, quota/trùng và receipt tối thiểu. Admin list/filter/detail, HIDE hoặc DISMISS có ghi chú/version; transaction chung với ẩn nội dung, snapshot giữ khi target xóa. Quyền xem báo cáo chỉ Admin, không cấp quyền giao dịch/private cho người gửi. Chính sách Q-41/ADR-0015 theo ủy quyền chi tiết của người dùng.

Kiểm cú pháp 160 main Java; Python AST/help, JSON/JS Postman và hash migration cũ. Maven offline vẫn thiếu parent4.1.2; chưa full type-check/build hoặc PostgreSQL/Flyway V11/HTTP/race/quota/rollback. Postman 50 request, runner reports.py và SQL constraint chỉ được chuẩn bị, không phải test đã pass. Không SMTP thật/Git mutation; không có frontend mới.

Cả hai P2 đổi mật khẩu và report đã có source. Mốc tiếp theo là kiểm thử tổng thể và sửa lỗi (bao gồm N+1/DB nếu có bằng chứng), sau đó CI/VPS/SMTP/backup-restore; không suy ra backend đã hoàn thiện chỉ vì đủ API hoặc số request.
