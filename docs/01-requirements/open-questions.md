# Câu hỏi mở — tài liệu họp nhóm

Đây là nơi **duy nhất** theo dõi những điều chưa rõ. Mỗi câu có bối cảnh, các phương án, **gợi ý** (của người soạn tài liệu — Claude) và chỗ để nhóm ghi kết quả.

## Cách dùng

- **Gợi ý cũng là giả định làm việc**: cho đến khi nhóm chốt, mã và tài liệu thiết kế tạm đi theo gợi ý để không bị chặn. Gợi ý không phải quyết định.
- Khi chốt một câu: điền dòng **Nhóm chốt** (phương án, ngày, ai chốt), đổi trạng thái trong bảng mục lục thành `Đã chốt`, rồi sửa các chỗ ghi "Giả định Q-xx" trong `functional-requirements.md` và tài liệu thiết kế liên quan trong cùng một lần thay đổi. Quyết định lớn thì thêm ADR.
- Câu đã chốt giữ lại để tra cứu, không xóa, không đánh số lại.
- AI gặp điểm mơ hồ mới: thêm câu hỏi (mã kế tiếp, hiện là **Q-43**) kèm gợi ý, rồi báo người dùng.
- Nhãn mức ảnh hưởng: 🔴 chặn schema/kiến trúc — chốt trước khi code · 🟡 ảnh hưởng một module · 🟢 chốt lúc nào cũng được.

## Quyết định bổ sung ngày 2026-11-30

Mười mã Q liên quan tám câu hỏi đã chốt tại [ADR-0005](../decisions/0005-chot-pham-vi-backend-m2.md). Các gợi ý cũ dưới mỗi câu được giữ để tra cứu; dòng Nhóm chốt mới là quyết định có hiệu lực. Chốt thiết kế không đồng nghĩa mã đã đáp ứng. AI không tự commit, push hoặc merge; chỉ thực hiện khi người dùng yêu cầu. Các Q ngoài nhóm này được chốt tiếp tại ADR-0006 ngày 2026-12-02; nội dung phần này ghi nhận lịch sử ngày 30/11.

## Kết luận ngày 2026-12-02

Nhóm đã ủy quyền ChatGPT tự quyết phương án phù hợp. Q-16/22/24/26/27/28/34/36/37/40 có quyết định tại [ADR-0006](../decisions/0006-chot-cac-quyet-dinh-con-lai.md). Q-26 đã chốt cách lập mốc nhưng chưa có ngày nộp/bảo vệ thực tế. Không cần xác nhận lại các lựa chọn kỹ thuật; không đánh đồng chốt với đã triển khai. Gợi ý lịch sử giữ để tra cứu; quyết định mới nhất có hiệu lực.

## Đề xuất thứ tự bàn

1. **Buổi 1 (trước khi code):** nhóm A (thống nhất câu hỏi gửi giảng viên) → các câu 🔴 của nhóm B, C → nhóm E (chia việc, mốc thời gian).
2. **Buổi 2 (khi có wireframe):** nhóm D và các câu 🟡 còn lại.
3. Các câu 🟢: người phụ trách module tự đề xuất, nhóm xác nhận qua chat.

## Mục lục

| Mã | Vấn đề | Nhóm | Mức | Gợi ý / Kết quả | Trạng thái |
|---|---|---|---|---|---|
| Q-01 | Khách chưa đăng nhập xem được gì | A | 🟡 | Xem công khai tự do; không bình luận, không báo giá | Đã chốt |
| Q-03 | Yêu cầu mở hiển thị cho hộ nào | A | 🟡 | Khớp theo tag của sản phẩm | Đã chốt |
| Q-04 | Có nút chấp nhận báo giá không | A | 🔴 | Có | Đã chốt |
| Q-05 | Nhiều hộ cùng cung ứng một lô | A | 🟢 | Một hộ chịu trách nhiệm | Đã chốt |
| Q-06 | QR dẫn tới đâu | A | 🔴 | Trang lô: quy trình + mốc + ảnh | Đã chốt |
| Q-07 | Xác minh pháp nhân lưu gì | A | 🟢 | Lưu Gmail + Facebook của hộ | Đã chốt |
| Q-09 | Có bắt buộc triển khai Internet | A | 🟡 | Bắt buộc chạy trên Internet | Đã chốt |
| Q-10 | Lô có mốc sản xuất riêng không | A | 🔴 | Có, hai tầng | Đã chốt |
| Q-11 | Giữ `In Production`/`Delivered` không | A | 🔴 | Giữ đủ 6 trạng thái | Đã chốt |
| Q-02 | Cách xem lô riêng tư | B | 🟡 | Liên kết riêng, hộ tự gửi cho ai tùy ý | Đã chốt |
| Q-08 | Kênh thông báo | B | 🟢 | Badge trong trang quản lý | Đã chốt |
| Q-12 | Buyer đăng ký thế nào | B | 🟡 | Tự đăng ký, OTP email; SĐT kiểm định dạng (Q-39) | Đã chốt |
| Q-14 | Chỉ định một hay nhiều hộ | B | 🟡 | Buyer chỉ định một hộ; hộ tự rủ hộ khác bên ngoài | Đã chốt |
| Q-15 | Hạn chót nhận báo giá | B | 🟡 | Hạn chót tùy chọn | Đã chốt |
| Q-29 | "Đang mở cửa" xác định thế nào | B | 🟡 | Nhiều khung theo thứ + ngoại lệ ngày | Đã chốt |
| Q-30 | Hiển thị giá sản phẩm/lô | B | 🟡 | Hộ chọn công khai hoặc ẩn giá | Đã chốt |
| Q-31 | Sửa/rút/từ chối báo giá | B | 🟡 | Hộ sửa được báo giá | Đã chốt |
| Q-32 | Kiểm duyệt nội dung trước hay sau | B | 🟡 | Hậu kiểm | Đã chốt |
| Q-33 | Hộ tự đăng ký hay Admin cấp | B | 🟡 | Admin cấp | Đã chốt |
| Q-34 | Ai quản lý phân loại | B | 🟢 | Seed cố định | Đã chốt |
| Q-35 | Cắt gì khi thiếu thời gian | B | 🟡 | Danh sách cắt theo thứ tự | Đã chốt |
| Q-37 | Có chức năng bình luận không | B | 🟡 | Không làm | Đã chốt |
| Q-38 | Tổ chức tag sản phẩm thế nào | B | 🔴 | Danh sách tag do Admin quản lý, nhiều tag mỗi sản phẩm | Đã chốt |
| Q-13 | Lưu ảnh ở đâu | C | 🔴 | Đĩa cục bộ qua volume, sau interface | Đã chốt |
| Q-16 | Giữ token DB hay đổi JWT | C | 🔴 | Giữ token DB | Đã chốt |
| Q-17 | Cấu trúc gói backend | C | 🔴 | Giữ theo lớp | Đã chốt |
| Q-19 | Lấy dữ liệu ở frontend | C | 🔴 | Hook tự viết + client chung | Đã chốt |
| Q-20 | Sinh QR ở backend hay frontend | C | 🟡 | Backend trả PNG | Đã chốt |
| Q-21 | Resize ảnh: thư viện, kích thước, giới hạn | C | 🟡 | Thumbnailator, 3 cỡ, JPEG | Đã chốt |
| Q-22 | Công cụ kiểm thử | C | 🟡 | Python cho HTTP + JUnit cho logic | Đã chốt |
| Q-23 | Phương án demo/triển khai | C | 🔴 | Triển khai Internet là bắt buộc (Q-09); chọn nơi đặt máy chủ | Đã chốt |
| Q-40 | Phạm vi bảo mật ảnh của lô riêng tư | C | 🔴 | Bảo vệ cả byte ảnh, kiểm quyền/share token từng request | Đã chốt |
| Q-41 | Phạm vi và xử lý báo cáo vi phạm | B | 🟡 | Khách/Buyer/Artisan báo cáo nội dung public; Admin HIDE/DISMISS, giữ lịch sử | Đã quyết theo ủy quyền; ADR-0015 |
| Q-42 | Kênh liên hệ Ban quản lý cho xưởng muốn tham gia | B | 🟢 | Hiện chỉ hướng dẫn chung, chưa ghi email/SĐT | Còn mở |
| Q-39 | Xác thực email và SĐT bằng cách nào | C | 🔴 | Email bằng mã OTP; SĐT chỉ kiểm định dạng | Đã chốt |
| Q-18 | CSS thuần hay thư viện UI | D | 🔴 | CSS thuần + CSS Modules | Đã chốt |
| Q-24 | Nguồn ảnh và dữ liệu demo | D | 🟡 | Ảnh giấy phép tự do, ghi nguồn | Đã chốt |
| Q-36 | Ngôn ngữ giao diện | D | 🟢 | Chỉ tiếng Việt | Đã chốt |
| Q-25 | Chia việc theo tính năng | E | 🔴 | Ba luồng A/B/C | Đã chốt |
| Q-26 | Mốc thời gian | E | 🔴 | Đếm ngược từ ngày thi | Chốt mốc; thiếu ngày thực tế |
| Q-27 | Review và merge | E | 🟡 | PR + 1 review, squash | Đã chốt |
| Q-28 | Cách dùng AI trong nhóm | E | 🟡 | Một phiên một FR, người giao đọc diff | Đã chốt |

---

## A. Cần hỏi giảng viên — nhóm thống nhất cách hỏi

Nhóm không tự chốt được các câu này, nhưng nên thống nhất **phương án mình muốn** rồi hỏi dạng xác nhận ("Nhóm em định làm X, như vậy có được không ạ?") — dễ được trả lời hơn câu hỏi mở. Bản nháp tin nhắn ở cuối mục.

### Q-10 🔴 Lô có cần mốc sản xuất riêng không?

- **Bối cảnh:** Đề gốc §4.1: "mỗi lô sản phẩm có 1 mảng các mốc thời gian và hình ảnh chứng minh". Đặc tả §4.3: quy trình dùng chung theo loại sản phẩm, không lặp lại cho từng lô. Hai câu này quyết định có bảng `batch_milestones` hay không.
- **Phương án:** (a) Chỉ quy trình chung ở sản phẩm. (b) Chỉ mốc theo lô như đề gốc. (c) Hai tầng: công đoạn chung ở sản phẩm + mốc riêng của lô (ngày, ảnh), nhập tùy chọn.
- **Gợi ý:** (c). Thỏa cả hai văn bản; phần thêm chỉ là một bảng và một form. Landing page lô nhờ đó có ngày tháng thật — chính là thứ làm "truy xuất nguồn gốc" thuyết phục khi demo. Nếu giảng viên nói (a) là đủ thì bỏ bớt, không phải làm lại.
- **Nhóm chốt:** **(c)** — hai tầng: quy trình chung của sản phẩm + mốc riêng của lô. (2026-11-10, nhóm)

### Q-11 🔴 Có giữ trạng thái `In Production` và `Delivered` không?

- **Bối cảnh:** Đề gốc §4.2 liệt kê đủ 6 trạng thái. Đặc tả §4.5, §7: không quản lý sản xuất/giao hàng.
- **Phương án:** (a) Dừng ở `Accepted`. (b) Giữ đủ 6, hai trạng thái cuối do hộ tự bấm, chỉ mang tính thông tin. (c) Quản lý giao hàng đầy đủ (xác nhận hai phía, khiếu nại).
- **Gợi ý:** (b). Hai trạng thái thêm gần như không tốn công (hai lần chuyển trạng thái, không có dữ liệu mới) nhưng khớp từng chữ với đề gốc. (c) trái đặc tả.
- **Nhóm chốt:** **(b)** — giữ `In Production` và `Delivered`. (2026-11-10, nhóm)

### Q-04 🔴 Có thao tác chấp nhận báo giá trên website không?

- **Bối cảnh:** Đặc tả để ngỏ ("nếu có"). Đề gốc yêu cầu `Buyer Accepted` và "logic khóa bản ghi" — chỗ duy nhất trong hệ thống có tranh chấp đồng thời thật sự là bước chấp nhận.
- **Phương án:** (a) Báo giá chỉ để tham khảo, liên hệ ngoài nền tảng. (b) Buyer chấp nhận đúng một báo giá; các báo giá khác tự chuyển "không được chọn".
- **Gợi ý:** (b). Không có bước này thì không có gì để khóa, mất điểm kỹ thuật §4.2. Giao diện ghi rõ "chấp nhận chỉ ghi nhận lựa chọn, không thay thế hợp đồng".
- **Nhóm chốt:** **(b)** — có thao tác chấp nhận báo giá trên website. (2026-11-10, nhóm)

### Q-06 🔴 QR dẫn đến đâu?

- **Phương án:** (a) Landing page của lô. (b) Trang quy trình của loại sản phẩm.
- **Gợi ý:** (a), trang lô nhúng luôn quy trình của sản phẩm. Đề gốc ghi "các sản phẩm cùng lô sẽ cùng QR code của lô" nên QR phải gắn với lô.
- **Nhóm chốt:** QR do hộ gửi cho khách hàng; dẫn đến trang của lô gồm quy trình, mốc thời gian và hình ảnh. Lô công khai thì ai cũng xem được; lô riêng tư thì xem qua liên kết do hộ tạo (QR của lô riêng tư mã hóa chính liên kết đó). (2026-11-10, nhóm)

### Q-01 🟡 Khách chưa đăng nhập xem được gì?

- **Phương án:** (a) Mọi thứ công khai xem tự do; chỉ gửi yêu cầu báo giá mới cần đăng nhập. (b) Phải đăng nhập mới xem chi tiết.
- **Gợi ý:** (a). Người quét QR là khách vãng lai, bắt đăng nhập thì landing page vô nghĩa.
- **Nhóm chốt:** **(a)** — khách chưa đăng nhập chỉ xem nội dung công khai; không được bình luận, không gửi yêu cầu/báo giá. (2026-11-10, nhóm) Ghi chú: "bình luận" là khái niệm mới, xem Q-37.

### Q-03 🟡 Yêu cầu mở hiển thị cho hộ nào?

- **Phương án:** (a) Mọi hộ đã duyệt. (b) Hộ có ít nhất một sản phẩm thuộc phân loại của yêu cầu. (c) Hệ thống chấm điểm phù hợp.
- **Gợi ý:** (b). Khớp chữ "các hộ gia đình phù hợp" của đề gốc, cài bằng một câu truy vấn. (c) quá sức với bài tập.
- **Cần bàn thêm:** hộ mới chưa có sản phẩm sẽ không thấy yêu cầu mở nào — chấp nhận được không?
- **Nhóm chốt:** Khớp theo **tag** — yêu cầu mở hiển thị cho các hộ có sản phẩm mang tag trùng/tương tự tag của yêu cầu. (2026-11-10, nhóm) Thay cho gợi ý "cùng phân loại". Cách tổ chức tag: xem Q-38.

### Q-09 🟡 Có bắt buộc triển khai lên Internet và dùng dữ liệu thật không?

- **Gợi ý:** Hỏi rõ. Tạm coi là không bắt buộc, dữ liệu minh họa. Liên quan Q-23.
- **Nhóm chốt:** **Bắt buộc** triển khai trên Internet. Kèm chỉ dẫn chung: nhóm tự tạo tài khoản Admin, Buyer, hộ gia đình và thực hiện giao dịch, đăng bài mẫu, chào giá… sao cho trang web trông như có người dùng thật. (2026-11-10, nhóm) Kéo theo Q-23, Q-13, Q-24.

### Q-05 🟢 Lô do nhiều hộ cùng cung ứng thể hiện thế nào?

- **Phương án:** (a) Một hộ chịu trách nhiệm, các hộ khác ghi bằng văn bản. (b) Lô liên kết nhiều hộ có vai trò.
- **Gợi ý:** (a). Đặc tả nói các hộ tự thỏa thuận; (b) kéo theo phân quyền nhiều chủ rất rắc rối.
- **Nhóm chốt:** **(a)** — một hộ chịu trách nhiệm. (2026-11-10, nhóm)

### Q-07 🟢 Xác minh pháp nhân cần lưu gì?

- **Phương án:** (a) Chỉ trạng thái đã duyệt + ngày duyệt. (b) Lưu tệp giấy tờ/con dấu.
- **Gợi ý:** (a). Chứng nhận chất lượng do hộ tự đăng ảnh là đủ cho mục "chứng nhận" của đề gốc; lưu giấy tờ pháp lý kéo theo yêu cầu bảo mật không cần thiết.
- **Nhóm chốt:** Lưu **Gmail và Facebook** của hộ làm thông tin xác minh; không lưu giấy tờ/con dấu. (2026-11-10, nhóm)

### Bản nháp tin nhắn gửi giảng viên

> **Cập nhật 2026-11-10:** nhóm đã tự thống nhất các câu nhóm A (trừ phần còn mở ở Q-29). Đây là quyết định của nhóm, chưa phải xác nhận của giảng viên. Vẫn nên gửi các câu 1–3 bên dưới, vì đó là những chỗ nhóm làm khác/diễn giải đề gốc §4.1–4.2.

> Thưa thầy/cô, nhóm em xin xác nhận vài điểm trước khi lập trình vCraft:
> 1. Nhật ký sản xuất: nhóm em định cho mỗi loại sản phẩm một quy trình dùng chung, và mỗi lô có thêm các mốc ngày + ảnh riêng. Như vậy có đáp ứng mục 4.1 không ạ?
> 2. Luồng báo giá: nhóm em giữ đủ 6 trạng thái, Buyer chấp nhận một báo giá trên web; "Đang sản xuất" và "Đã giao" do hộ tự cập nhật, không kèm hợp đồng/thanh toán. Như vậy có được không ạ?
> 3. Mã QR của lô dẫn đến trang giới thiệu lô (có kèm quy trình). Đúng ý đề chưa ạ?
> 4. Yêu cầu báo giá không chỉ định hộ sẽ hiện cho các hộ có sản phẩm cùng phân loại. Như vậy có được coi là "hộ phù hợp" không ạ?
> 5. Khách xem nội dung công khai không cần đăng nhập, chỉ đăng nhập khi gửi yêu cầu báo giá — được không ạ?
> 6. Buổi vấn đáp có yêu cầu web chạy trên Internet không, hay chạy trên máy nhóm là đủ ạ?

---

## B. Nghiệp vụ — nhóm tự chốt

### Q-02 🟡 Người ngoài xem lô riêng tư bằng cách nào?

- **Phương án:** (a) Liên kết riêng chứa mã bí mật, chủ lô tạo và thu hồi được. (b) Mời theo tài khoản Buyer. (c) Lô riêng tư chỉ chủ lô xem.
- **Gợi ý:** (a). Một cột `share_token`, không cần bảng phân quyền; demo trực quan (mở liên kết thì thấy, bỏ mã thì 404). (b) chặt chẽ hơn nhưng tốn công gấp nhiều lần.
- **Nhóm chốt:** **(a)** — hộ tự quyết định gửi cho ai: chia sẻ liên kết riêng của lô. (2026-11-10, nhóm)

### Q-12 🟡 Buyer có tài khoản bằng cách nào?

- **Phương án:** (a) Tự đăng ký tên đăng nhập + mật khẩu. (b) Đăng ký có xác minh email. (c) Admin cấp.
- **Gợi ý:** (a), kèm thông tin liên hệ (tên hiển thị, điện thoại/email) để hộ gọi lại. Xác minh email cần dịch vụ gửi thư — không đáng cho bài tập.
- **Nhóm chốt:** Tự đăng ký, **có xác thực email và số điện thoại**. (2026-11-10, nhóm) Khác gợi ý ban đầu. Làm rõ ngày 2026-11-30 theo Q-39/ADR-0005: OTP email thật; SĐT chỉ kiểm định dạng, không xác minh sở hữu bằng SMS.

### Q-33 🟡 Hộ tự đăng ký chờ duyệt, hay chỉ Admin cấp tài khoản?

- **Bối cảnh:** Mã hiện tại: Admin tạo xưởng + tài khoản, rồi duyệt. Đề gốc: "kiểm duyệt và cấp tài khoản".
- **Phương án:** (a) Giữ nguyên: chỉ Admin cấp. (b) Thêm form hộ tự đăng ký → chờ Admin duyệt.
- **Gợi ý:** (a). Đã chạy, đã có test, đúng chữ "cấp tài khoản". (b) để P2 nếu dư thời gian.
- **Nhóm chốt:** **(a)** — Admin cấp tài khoản hộ. (2026-11-10, nhóm)

### Q-14 🟡 Yêu cầu chỉ định gửi được cho một hay nhiều hộ?

- **Gợi ý:** Nhiều hộ. Bảng nối `quote_request_targets` xử lý cả hai trường hợp; chỉ cho một hộ thì luồng "so sánh báo giá" mất ý nghĩa.
- **Nhóm chốt:** Hộ đã nhận đơn có thể tự chỉ định/rủ các hộ khác, việc này chốt **bên ngoài** nền tảng. (2026-11-10, nhóm) *Diễn giải của Claude, cần nhóm xác nhận:* Buyer chỉ định **một** hộ (đúng đặc tả); hệ thống không quản lý việc chia cho hộ khác, chỉ có ô ghi chú.

### Q-15 🟡 Yêu cầu có hạn chót nhận báo giá không?

- **Phương án:** (a) Không có hạn; Buyer tự chấp nhận hoặc hủy. (b) Hạn tùy chọn, kiểm tra lúc hộ gửi báo giá. (c) Hạn bắt buộc + job nền tự đóng.
- **Gợi ý:** (b). Không cần job nền; quá hạn thì chỉ từ chối báo giá mới, Buyer vẫn chấp nhận được báo giá đã có.
- **Nhóm chốt:** **(b)** — hạn chót tùy chọn. (2026-11-10, nhóm)

### Q-31 🟡 Hộ có sửa/rút báo giá được không? Buyer có từ chối từng báo giá không?

- **Phương án:** (a) Gửi rồi là cố định. (b) Sửa và rút được cho đến khi yêu cầu được chấp nhận; không có "từ chối" riêng lẻ. (c) Thêm từ chối từng báo giá + thương lượng nhiều vòng.
- **Gợi ý:** (b). Sửa/rút tạo ra tình huống tranh chấp với thao tác chấp nhận — đúng thứ cần để trình diễn khóa bản ghi. (c) thành hệ thống đàm phán, vượt phạm vi.
- **Nhóm chốt:** Hộ được phép sửa báo giá; Buyer có thể tự liên hệ với hộ. (2026-11-10, nhóm) Chưa nói tới rút báo giá và từ chối lẻ: tạm giữ theo gợi ý (rút được, không từ chối lẻ).

### Q-29 🟡 "Xưởng đang mở cửa" xác định thế nào?

- **Bối cảnh:** Đề gốc: bản đồ "để biết xưởng nào đang mở cửa cho khách vào tham quan".
- **Phương án:** (a) Hộ tự bật/tắt công tắc "đang mở". (b) Tính từ giờ mở cửa theo thứ trong tuần. (c) Kết hợp: giờ theo thứ + công tắc "tạm đóng" + cờ "có nhận khách tham quan".
- **Gợi ý:** (c) nhưng làm theo bước: trước tiên (b) + cờ nhận khách, thêm công tắc tạm đóng sau. Tính `openNow` ở backend theo múi giờ Việt Nam để không lệch khi demo.
- **Nhóm chốt:** Lịch lặp theo thứ, có nhiều khung giờ không chồng lấn trong ngày; ngoại lệ theo ngày đầy đủ năm-tháng-ngày cho nghỉ cả ngày hoặc giờ mở khác. Ngoại lệ ưu tiên lịch tuần; múi giờ Asia/Ho_Chi_Minh, đầu khoảng gồm và cuối khoảng không gồm. Không khai lịch = không có giờ mở, openNow=false. Khung qua nửa đêm phải tách theo hai ngày. acceptsVisitors là cờ cho phép đón khách, tách việc nhận đơn; openNow chỉ true khi xưởng công khai hợp lệ, có nhận khách và nằm trong giờ mở. Không tự thêm lịch âm, quy tắc lặp hàng năm hay đặt lịch tham quan. (2026-11-30; nhóm xác nhận và ủy quyền chốt chi tiết, ADR-0005).

### Q-30 🟡 Hiển thị giá thế nào?

- **Phương án:** (a) Bắt buộc có giá. (b) Giá tham khảo tùy chọn; để trống thì hiện "Liên hệ báo giá". (c) Khoảng giá theo số lượng.
- **Gợi ý:** (b), ở cả sản phẩm và lô. Phù hợp định hướng mua sỉ (giá phụ thuộc số lượng); nút kêu gọi dẫn sang tạo yêu cầu báo giá.
- **Nhóm chốt:** Giá sản phẩm/lô có thể **công khai hoặc riêng tư** do hộ chọn; khi ẩn giá, hai bên tự liên lạc trao đổi. (2026-11-10, nhóm)

### Q-32 🟡 Nội dung của hộ cần Admin duyệt trước khi hiển thị không?

- **Phương án:** (a) Duyệt trước từng sản phẩm/lô. (b) Hậu kiểm: hiển thị ngay, Admin ẩn khi vi phạm. 
- **Gợi ý:** (b). Chỉ tài khoản hộ cần duyệt trước (đã có). Duyệt trước từng nội dung làm demo chậm và thêm một hàng đợi không ai yêu cầu.
- **Nhóm chốt:** **(b)** — hậu kiểm. (2026-11-10, nhóm)

### Q-08 🟢 Thông báo cho người dùng qua kênh nào?

- **Gợi ý:** Chỉ số đếm "mới" trên menu trang quản lý của hộ và của Buyer. Không email, không realtime.
- **Nhóm chốt:** Badge trong trang quản lý. (2026-11-10, nhóm)

### Q-34 🟢 Ai quản lý danh sách phân loại?

- **Gợi ý:** Seed cố định cho gốm (cốc chén, bình lọ, đĩa bát, tượng trang trí, đồ thờ, quà tặng theo đơn…). Admin thêm/sửa là P2.
- **Nhóm chốt:** Categories là danh mục seed cố định trong BTL; không bổ sung Admin CRUD category ở giai đoạn này. Admin CRUD tag theo Q-38 vẫn bắt buộc trong phạm vi đã chốt. Không xóa API category đang có; chỉ không mở rộng thêm CRUD. (2026-12-02; ChatGPT quyết định theo ủy quyền, ADR-0006).

### Q-35 🟡 Thiếu thời gian thì cắt gì trước?

- **Gợi ý (cắt theo thứ tự):** báo cáo vi phạm (FR-ADMIN-04) → sự kiện có thời gian/địa điểm (FR-NEWS-03) → đổi mật khẩu (FR-AUTH-06) → ghi chú nhiều hộ (FR-BATCH-08) → nội dung nổi bật do Admin chọn (thay bằng "mới nhất") → liên kết riêng cho lô riêng tư (lô riêng tư chỉ chủ xem). **Không cắt:** bốn yêu cầu kỹ thuật §4.1–4.4 và giao diện các trang công khai.
- **Nhóm chốt:** Áp dụng thứ tự giảm phạm vi đã đề xuất: báo cáo vi phạm → sự kiện có thời gian/địa điểm → đổi mật khẩu → ghi chú nhiều hộ → nổi bật do Admin chọn (thay bằng mới nhất) → liên kết riêng cho lô. Chỉ hoãn phần chưa làm; không xóa phần đang hoạt động. Không cắt bốn yêu cầu kỹ thuật §4.1–4.4, luồng chính và giao diện công khai; không cắt kiểm quyền, toàn vẹn dữ liệu hoặc sửa lỗi chặn luồng. Nếu thực sự hoãn, phải ghi rõ trong status và demo. (2026-11-30; nhóm xác nhận và ủy quyền chốt chi tiết, ADR-0005).

### Q-38 🔴 Tag sản phẩm tổ chức thế nào? (phát sinh từ Q-03)

- **Bối cảnh:** Nhóm chốt yêu cầu mở khớp với hộ theo **tag**. Hiện hệ thống chỉ có `categories` (mỗi sản phẩm đúng một phân loại), chưa có tag. Cần quyết trước khi viết migration cho sản phẩm và yêu cầu báo giá.
- **Cần bàn:**
  1. Tag là danh sách cố định (Admin quản lý) hay hộ/Buyer tự gõ tự do?
  2. Tag thay thế phân loại hay tồn tại song song?
  3. "Tương tự" nghĩa là gì: trùng ít nhất một tag, hay cần so khớp gần đúng?
- **Gợi ý:** Danh sách tag do Admin quản lý (seed sẵn: chất liệu men, công năng, kỹ thuật, "in logo theo yêu cầu"…); mỗi sản phẩm và mỗi yêu cầu gắn nhiều tag chọn từ danh sách. Giữ `categories` song song làm bộ lọc danh mục (đề gốc yêu cầu "xem theo phân loại"). "Tương tự" = **trùng ít nhất một tag**. Tag tự do dễ sinh trùng lặp ("coc"/"cốc"/"ly") làm việc khớp sai.
- **Nhóm chốt:** Admin CRUD tag, seed bộ tag khởi đầu; Artisan/Buyer chọn tag có sẵn, không tự tạo tag tự do. Giữ categories song song; sản phẩm/yêu cầu nhiều tag; khớp yêu cầu mở khi trùng ít nhất một tag. Tag đang được tham chiếu không được xóa làm mất quan hệ nghiệp vụ. (2026-11-30; nhóm xác nhận và ủy quyền chốt chi tiết, ADR-0005).

### Q-37 🟡 Có chức năng bình luận không? (phát sinh từ Q-01)

- **Bối cảnh:** Kết quả Q-01 ghi khách chưa đăng nhập "không được comment". Đề gốc và đặc tả không có chức năng bình luận nào.
- **Phương án:** (a) Không làm bình luận; câu ở Q-01 chỉ mang nghĩa "khách không tương tác được". (b) Người đã đăng nhập bình luận được trên sản phẩm/lô/tin tức.
- **Gợi ý:** (a). Bình luận kéo theo kiểm duyệt, báo cáo vi phạm, chống spam — không được chấm. Nếu muốn tăng cảm giác "có người dùng thật" thì luồng yêu cầu/báo giá và tin tức đã đủ.
- **Nhóm chốt:** Không triển khai bình luận. Không thêm bảng/API kiểm duyệt bình luận; tập trung triển lãm, truy xuất, bản đồ và báo giá. Quyết định này không xóa yêu cầu báo cáo vi phạm đã có trong thứ tự ưu tiên Q-35. (2026-12-02; ChatGPT quyết định theo ủy quyền, ADR-0006).

---

## C. Kỹ thuật

### Q-39 🔴 Xác thực email và số điện thoại bằng cách nào? (phát sinh từ Q-12)

- **Bối cảnh:** Nhóm chốt Buyer tự đăng ký có xác thực email và SĐT. Xác thực email cần dịch vụ gửi thư; xác thực SĐT bằng OTP cần dịch vụ SMS **trả phí**.
- **Phương án cho email:** (a) Gửi mã OTP 6 số qua SMTP (ví dụ tài khoản Gmail của nhóm với mật khẩu ứng dụng). (b) Gửi liên kết xác nhận. (c) Đăng nhập bằng Google.
- **Phương án cho SĐT:** (a) Chỉ kiểm định dạng số Việt Nam, không gửi OTP. (b) OTP qua SMS (trả phí). (c) OTP giả lập: mã hiện trong trang/nhật ký server, chỉ để demo.
- **Gợi ý:** Email (a) — đơn giản, demo được thật trên Internet; cần tài khoản gửi thư riêng và giới hạn số lần gửi. SĐT (a) — kiểm định dạng, hiển thị cho hộ để gọi lại; việc gọi được hay không chính là xác thực thực tế. Tránh (c) vì giả lập bảo mật dễ bị hỏi vặn khi vấn đáp.
- **Cần bàn thêm:** tài khoản chưa xác thực email có đăng nhập được không? Gợi ý: đăng nhập được nhưng chưa gửi được yêu cầu báo giá. Tên đăng nhập hiện là `username`; có chuyển sang đăng nhập bằng email không? Gợi ý: giữ `username`, thêm email là trường bắt buộc và duy nhất cho Buyer.
- **Nhóm chốt:** OTP email thật qua SMTP đến email Buyer đăng ký; Gmail là tài khoản gửi, không bắt buộc người nhận dùng Gmail. Giữ username để đăng nhập; email Buyer bắt buộc và duy nhất. SĐT chỉ kiểm định dạng, không xác minh sở hữu bằng SMS. Cho đăng nhập khi chưa xác thực nhưng chặn tạo và gửi yêu cầu báo giá (kể cả draft cũ), trả 403. OTP 6 số, lưu băm, hạn 15 phút, dùng một lần; gửi lại vô hiệu mã cũ. Mục tiêu bổ sung: chờ 60 giây giữa lần gửi, tối đa 5 lần gửi/giờ/tài khoản và 5 lần nhập sai/mã, chống lách bằng IP. Lỗi gửi phải trả trạng thái rõ và cho gửi lại; không báo email đã giao thành công nếu chỉ SMTP đã nhận. Không lộ OTP trong API/log hoặc dùng mã cố định trên bản Internet. (2026-11-30; nhóm xác nhận và ủy quyền chốt chi tiết, ADR-0005).

### Q-16 🔴 Giữ cơ chế token lưu DB hay chuyển sang JWT?

- **Bối cảnh:** Mã đang dùng token ngẫu nhiên, DB lưu mã băm. Bản đánh giá v0 trong ghi chú nhóm gợi ý JWT.
- **Gợi ý:** Giữ nguyên. Đang chạy, có test, đăng xuất và khóa hộ có hiệu lực ngay. JWT không đem lại gì ở quy mô này mà phải viết lại. Chi tiết: ADR-0002.
- **Nhóm chốt:** Giữ token ngẫu nhiên hiện tại, chỉ lưu mã băm và thời hạn trong account_sessions; logout thu hồi phiên. Không chuyển JWT hoặc viết lại cơ chế xác thực. Khóa tài khoản phải được kiểm ở request tiếp theo; đây là tiêu chí cần kiểm thử, không suy ra từ loại token. (2026-12-02; ChatGPT quyết định theo ủy quyền, ADR-0006).

### Q-17 🔴 Backend chia gói theo lớp hay theo module?

- **Phương án:** (a) Giữ theo lớp (`controller/`, `service/`…), đặt tên file theo module. (b) Chuyển sang theo module (`batch/`, `quote/`…).
- **Gợi ý:** (a). Sẽ có khoảng 10 controller — vẫn dễ tìm; đổi cấu trúc lúc này tốn công và gây xung đột khi ba người cùng làm. Nếu muốn (b) thì phải làm **ngay bây giờ**, trước khi chia việc.
- **Nhóm chốt:** Giữ gói theo lớp controller/service/repository/model/dto/security/config/exception; không chuyển sang package theo chức năng. (2026-11-30; nhóm xác nhận và ủy quyền chốt chi tiết, ADR-0005).

### Q-13 🔴 Ảnh upload lưu ở đâu?

- **Phương án:** (a) Đĩa server qua Docker volume. (b) Dịch vụ ngoài (Cloudinary, S3…). (c) Lưu trong PostgreSQL.
- **Gợi ý:** (a), viết sau một interface `MediaStorage`. Demo không phụ thuộc mạng và tài khoản bên ngoài; và tự resize ở backend mới đúng yêu cầu §4.4 (Cloudinary resize hộ thì mất điểm kỹ năng). Nhớ sao lưu thư mục ảnh cùng dữ liệu seed.
- **Nhóm chốt:** Lưu ảnh trên đĩa VPS qua interface MediaStorage, Docker volume bền vững; sao lưu đồng bộ DB và ảnh. Không dùng đĩa tạm PaaS hoặc lưu byte ảnh trong PostgreSQL. (2026-11-30; nhóm xác nhận và ủy quyền chốt chi tiết, ADR-0005).
- **Đang cài đặt (2026-11-24):** theo gợi ý (a): đĩa qua interface `MediaStorage`, volume `media_data` trong Compose. Đổi nơi lưu chỉ cần viết lớp mới.

### Q-19 🔴 Frontend lấy và lưu dữ liệu server thế nào?

- **Phương án:** (a) Mở rộng hook tự viết hiện có (`useCatalog`) thành `useApi`/`useMutation` + một client fetch chung; phiên đăng nhập bằng Context. (b) Thêm TanStack Query. (c) Redux/Zustand.
- **Gợi ý:** (a). Ít thứ phải học và phải giải thích khi vấn đáp. Chọn (b) nếu trong nhóm đã có người quen — nó giảm nhiều mã lặp cho tải lại sau khi sửa. (c) không cần.
- **Nhóm chốt:** **(a)** — hook tự viết (`useApi`/`useMutation`) + một client fetch dùng chung; phiên đăng nhập bằng React Context; không thêm TanStack Query, Redux, Zustand. (2026-11-10, nhóm — theo gợi ý; xem ADR-0003)

### Q-20 🟡 Sinh mã QR ở backend hay frontend?

- **Phương án:** (a) Backend sinh PNG (ZXing) qua `GET /api/batches/{code}/qr.png`. (b) Frontend vẽ bằng thư viện JS.
- **Gợi ý:** (a). Hộ tải về in được, ảnh có URL ổn định, cùng chỗ với `APP_BASE_URL`. Đề cho phép cả hai.
- **Cần bàn thêm:** khi demo, điện thoại quét QR phải truy cập được máy chạy web → `APP_BASE_URL` là IP LAN hoặc tên miền (xem Q-23).
- **Nhóm chốt:** Backend sinh QR PNG bằng ZXing; QR dẫn tới URL trang lô trên tên miền HTTPS cấu hình được. Không đổi đường dẫn API hiện có chỉ để khớp ví dụ cũ. (2026-11-30; nhóm xác nhận và ủy quyền chốt chi tiết, ADR-0005).

### Q-21 🟡 Resize ảnh: thư viện, kích thước, giới hạn?

- **Gợi ý:** Thumbnailator. Ba biến thể theo cạnh dài: 320 px (danh sách), 800 px (chi tiết), 1600 px (xem lớn); JPEG chất lượng khoảng 80 (WebP cần thêm plugin, để sau). Nhận JPEG/PNG/WebP, tối đa 8 MB mỗi ảnh và 10 ảnh mỗi lần. Xử lý đồng bộ trong request; bỏ metadata EXIF và xoay ảnh theo hướng chụp.
- **Cần bàn thêm:** có giữ ảnh gốc không? Gợi ý: không, chỉ giữ bản 1600 px để tiết kiệm đĩa.
- **Nhóm chốt:** Dùng Thumbnailator, 320/800/1600 px, JPEG chất lượng khoảng 80%, không phóng lớn, không giữ ảnh gốc, tối đa 5 MB/ảnh và 10 ảnh/lần. Phạm vi BTL nhận JPEG/PNG; WebP là cải thiện sau, cần codec và kiểm thử riêng. Không coi xác nhận Thumbnailator là đã hỗ trợ WebP. (2026-11-30; nhóm xác nhận và ủy quyền chốt chi tiết, ADR-0005).
- **Đang cài đặt (2026-11-24):** Thumbnailator (đã có trong `pom.xml`), 3 cỡ 320/800/1600 px, JPEG chất lượng 80, **tối đa 5 MB/ảnh** (theo cấu hình multipart sẵn có, không phải 8 MB), 10 ảnh/lần, không giữ ảnh gốc, xử lý đồng bộ. **Chỉ nhận JPEG và PNG**: JDK không đọc được WebP, muốn nhận WebP phải thêm thư viện (cần nhóm đồng ý).

### Q-22 🟡 Kiểm thử bằng công cụ gì?

- **Phương án:** (a) Tiếp tục script Python gọi HTTP (đang có `phase02.py`). (b) Chuyển hết sang JUnit + Spring test. (c) Cả hai: Python cho phân quyền/luồng đầu-cuối, JUnit cho logic thuần (bảng chuyển trạng thái, tính giờ mở cửa).
- **Gợi ý:** (c). Script Python đã có nền, viết nhanh, kiểm được cả ca hai request song song. Mỗi module một file `backend/tests/<module>.py`.
- **Nhóm chốt:** Python cho kiểm thử HTTP đầu-cuối, phân quyền, sai chủ sở hữu và thao tác song song; JUnit cho logic thuần/state machine/lịch mở cửa. Kiểm tích hợp PostgreSQL riêng cho Flyway, repository, transaction và khóa. Không dùng H2 để kết luận khóa/constraint PostgreSQL đúng. CI dùng DB và email giả lập, không gửi thư thật. Giữ test đang có, không chuyển toàn bộ sang framework mới. (2026-12-02; ChatGPT quyết định theo ủy quyền, ADR-0006).

### Q-23 🟡 Demo và triển khai theo phương án nào?

- **Phương án:** (a) Laptop chạy Docker Compose; điện thoại quét QR qua cùng mạng (phát hotspot từ điện thoại). (b) Triển khai lên một máy chủ có tên miền. (c) Cả hai: (b) là chính, (a) dự phòng.
- **Cập nhật 2026-11-10:** Q-09 đã chốt **bắt buộc chạy trên Internet**, nên (b) là bắt buộc; câu còn lại là đặt máy chủ ở đâu. Hai hướng: (b1) một máy chủ ảo (VPS) chạy nguyên `compose.yaml` hiện có, thêm tên miền + HTTPS; (b2) dịch vụ PaaS (frontend tĩnh + backend container + PostgreSQL quản lý sẵn).
- **Gợi ý:** (b1). Dùng lại đúng Compose đang có, ảnh upload nằm trên volume của máy chủ nên Q-13 giữ được phương án đĩa cục bộ. (b2) thường có đĩa tạm (mất ảnh mỗi lần triển khai lại) → buộc phải dùng kho lưu trữ ngoài. Triển khai **sớm** (ngay sau M1) để nhóm tạo dữ liệu thật dần theo chỉ dẫn chung, và sao lưu DB + thư mục ảnh định kỳ. Vẫn giữ phương án laptop + Compose làm dự phòng khi thi.
- **Nhóm chốt:** VPS chạy Docker Compose (PostgreSQL, backend, frontend/Nginx), HTTPS và tên miền; volume DB/ảnh, sao lưu và thử khôi phục. Laptop Compose là phương án demo dự phòng. Không tự thuê VPS hoặc mua tên miền. (2026-11-30; nhóm xác nhận và ủy quyền chốt chi tiết, ADR-0005).

---

## D. Giao diện và nội dung

### Q-18 🔴 CSS thuần hay dùng thư viện UI?

- **Phương án:** (a) CSS thuần + biến CSS + CSS Modules (Vite hỗ trợ sẵn). (b) Tailwind CSS. (c) Bộ component có sẵn (MUI, Ant Design…).
- **Gợi ý:** (a) cho khu công khai — giao diện là tiêu chí chấm và cần bản sắc riêng; bộ component có sẵn dễ ra giao diện "trang quản trị" na ná nhau. Nếu người làm frontend quen Tailwind thì (b) cũng ổn. Khu quản trị có thể dùng style đơn giản dùng chung.
- **Phải chốt trước khi chia việc**, vì đổi giữa chừng là viết lại toàn bộ style.
- **Nhóm chốt:** **(a)** — CSS thuần + biến CSS + CSS Modules; không dùng Tailwind hay bộ component có sẵn. (2026-11-10, nhóm — theo gợi ý; xem ADR-0003)

### Q-24 🟡 Ảnh và dữ liệu demo lấy từ đâu, ai chuẩn bị?

- **Bối cảnh:** Hiện chỉ có 3 ảnh SVG minh họa. Giao diện image-centric cần ảnh thật, chất lượng tốt.
- **Gợi ý:** Ưu tiên ảnh tự chụp (đi Bát Tràng một buổi nếu được) hoặc ảnh giấy phép tự do (Wikimedia Commons, Unsplash, Pexels), ghi nguồn trong một file danh sách. **Cập nhật 2026-11-10 (chỉ dẫn chung của nhóm):** dữ liệu phải trông như có người dùng thật — nhóm tự tạo tài khoản Admin/Buyer/hộ và thao tác qua giao diện trên bản đã triển khai (đăng bài, tạo lô, gửi yêu cầu, chào giá). Vì vậy seed chỉ nên là bộ khung tối thiểu; phần còn lại nhập tay qua web và **sao lưu** để không mất. Mục tiêu: 6–8 hộ có tọa độ thật ở Bát Tràng, 60–100 sản phẩm thật + sinh thêm để đủ vài trăm cho bài toán hiệu năng, 4–5 lô có mốc sản xuất, 5–6 tin tức, vài yêu cầu ở các trạng thái khác nhau. Giao một người phụ trách.
- **Cập nhật 2026-11-24:** Đã lọc 189 ảnh ứng viên (98 từ Wikimedia Commons, 91 từ Flickr qua Openverse; 99 ảnh sản phẩm) cho 6 hộ giả lập và 3 loại sản phẩm (bình lọ chum chậu · ấm chén bát đĩa · tượng & trang trí) — xem `04-plan/demo-image-sources.md`. **Đề xuất**, chưa nhập vào hệ thống. Nhóm chốt: giả định ảnh do các hộ tự chuẩn bị; không cần ghi nguồn ảnh trong hệ thống hay trên web. Còn mở: thêm phân loại thứ 3, bổ sung ảnh để đủ số lượng.
- **Nhóm chốt:** Seed bộ khung và tài khoản thử; mục tiêu dữ liệu demo theo tài liệu hiện có: 6–8 xưởng, 60–100 sản phẩm, 4–5 lô, 5–6 tin và yêu cầu/báo giá ở các trạng thái; bộ hiệu năng riêng ít nhất 300 sản phẩm. Dùng ảnh nhóm có quyền sử dụng, ưu tiên tự chụp hoặc giấy phép cho phép; lưu bằng chứng nguồn/giấy phép trong tài liệu nội bộ, không bắt buộc thêm màn hình ghi nguồn ngoài điều kiện giấy phép. Xưởng giả lập phải ghi rõ là dữ liệu demo; không trình bày tọa độ giả là địa chỉ thật. Mỗi thành viên chuẩn bị dữ liệu của luồng mình, dùng chung quy tắc định danh; sao lưu DB và ảnh sau khi nhập. Không tự gán thêm một người phụ trách chung. (2026-12-02; ChatGPT quyết định theo ủy quyền, ADR-0006).

### Q-36 🟢 Giao diện chỉ tiếng Việt?

- **Gợi ý:** Chỉ tiếng Việt. Đa ngôn ngữ không được yêu cầu.
- **Nhóm chốt:** Chỉ tiếng Việt cho giao diện, thông báo lỗi và báo cáo BTL. Giữ định danh mã/API và thuật ngữ kỹ thuật tiếng Anh. Không thêm hệ thống đa ngôn ngữ. (2026-12-02; ChatGPT quyết định theo ủy quyền, ADR-0006).

---

## E. Cách làm việc

### Q-25 🔴 Chia việc thế nào?

- **Bối cảnh:** Ghi chú nhóm: Huy điều phối frontend, Thắng điều phối backend/DB, Dương fullstack/QA/triển khai; sau khi có nền thì chia theo tính năng.
- **Gợi ý:**
  - Nền tảng (M1): Huy — khung frontend, client API, đăng nhập, bố cục, design tokens. Thắng — validation, chuẩn hóa lỗi, phân trang, migration nền cho `workshops`/`products`. Dương — module ảnh (upload + resize), seed, Docker.
  - Song song (M2), mỗi người làm trọn API + giao diện: **A. Triển lãm** (hồ sơ hộ, sản phẩm, quy trình, danh mục, trang chủ) — Huy · **C. Báo giá** (state machine, khóa bản ghi) — Thắng · **B. Truy xuất + bản đồ** (lô, mốc, QR, Leaflet) — Dương.
  - Quản trị + tin tức (M3): ai xong trước nhận.
- **Cần bàn thêm:** mỗi người có muốn làm cả hai phía không; ai trình bày phần nào khi vấn đáp.
- **Nhóm chốt:** M2: A. Triển lãm — Huy; C. Báo giá, state machine và khóa bản ghi — Thắng; B. Truy xuất + bản đồ, lô, mốc, QR, Leaflet — Dương. Mỗi luồng gồm API và tích hợp giao diện. Không tự gán người cho việc chung/M3. (2026-11-30; nhóm xác nhận và ủy quyền chốt chi tiết, ADR-0005).

### Q-26 🔴 Các mốc thời gian?

- **Bối cảnh:** Chưa rõ ngày thi vấn đáp; kế hoạch 8 tuần trong ghi chú nhóm chưa gắn ngày.
- **Gợi ý:** Xác định ngày thi rồi đếm ngược: đóng băng tính năng trước thi 1 tuần (chỉ sửa lỗi, seed, tập demo); M2 xong trước đó 1 tuần; M1 gói trong 1 tuần kể từ khi chốt tài liệu. Điền ngày cụ thể vào `04-plan/roadmap.md`.
- **Nhóm chốt:** Chốt thứ tự theo mốc nghiệm thu: G1 kiểm HTTP P0 và khóa rò rỉ dữ liệu; G2 hoàn thiện email/OTP và lịch; G3 tích hợp A/B/C và P1 bắt buộc; G4 kiểm thử toàn hệ thống, VPS và khôi phục; G5 đóng băng tính năng, chỉ sửa lỗi và tập demo. Khi có ngày bảo vệ T, mục tiêu đóng băng tại T−7 ngày; không có T thì tiếp tục theo G1→G5, không dừng triển khai hoặc tự bịa deadline. Ngày lịch thực tế là dữ liệu còn thiếu, không phải quyết định kỹ thuật còn mở. (2026-12-02; ChatGPT quyết định theo ủy quyền, ADR-0006).

### Q-27 🟡 Quy trình review và merge?

- **Gợi ý:** Mỗi việc một nhánh + PR vào `master`; cần một người khác xem; squash merge; bật bảo vệ nhánh `master` trên GitHub. PR nhỏ (dưới vài trăm dòng) để review kịp. Ai thêm migration thì báo số trong nhóm chat để tránh trùng. Chi tiết: `03-engineering/git-workflow.md`.
- **Nhóm chốt:** Một nhánh cho một chức năng, PR có ít nhất một thành viên khác review. Với luồng backend Spring đang dùng, nhánh tích hợp là backend_v1; trước thao tác phải kiểm tra repo/nhánh đích thực tế. Dùng merge commit sau review để giữ các commit theo chức năng và lịch sử merge hiện có; không tự squash/rebase/force-push. Không tạo master chỉ vì gợi ý cũ nhắc tới. Số migration mới được phối hợp trước khi tạo; không sửa migration đã áp dụng. Mọi thao tác Git ghi dữ liệu chỉ khi người dùng yêu cầu. (2026-12-02; ChatGPT quyết định theo ủy quyền, ADR-0006).

### Q-28 🟡 Dùng AI trong nhóm theo quy tắc nào?

- **Gợi ý:** Cả nhóm dùng chung `AGENTS.md` và `docs/` làm ngữ cảnh. Mỗi phiên AI làm một FR hoặc một nhóm FR cùng module, trên nhánh riêng. Người giao việc đọc toàn bộ diff trước khi mở PR và phải giải thích được mã đó khi vấn đáp. AI không tự commit/push. Tài liệu lệch mã thì sửa ngay trong PR đó.
- **Nhóm chốt:** Dùng chung AGENTS.md, requirements, ADR, status và checkpoint. Mỗi phiên xử lý một chức năng hoặc một mốc kiểm chứng được; đọc mã thực tế, không tự đánh dấu xong từ tài liệu. Dừng ở checkpoint rõ khi bị chặn: base nguồn, file đã đổi, lệnh/kết quả thật, phần còn lại và bước tiếp. Chỉ hỏi khi thiếu dữ liệu thực tế hoặc thay đổi phạm vi đã chốt; chủ động quyết chi tiết có thể đảo ngược trong phạm vi. Không tự add/commit/push/merge hoặc gửi thông điệp cho người khác. Người nhận bàn giao review diff và phải giải thích được mã khi bảo vệ. (2026-12-02; ChatGPT quyết định theo ủy quyền, ADR-0006).

## Q-40 — Phạm vi bảo mật ảnh của lô riêng tư

- **Bằng chứng trước triển khai:** rà soát 30/11/2026 thấy JSON/QR có kiểm token nhưng GET/HEAD /media/** công khai. Cần kiểm tra lại mã mới trước khi sửa.
- **Nhóm chốt:** Bảo vệ cả JSON/QR và byte ảnh riêng tư, gồm mọi biến thể ảnh, thumbnail và ảnh mốc lô. Người không có quyền dù biết URL vẫn không đọc được. Giữ share token hiện có của lô làm quyền đọc có thể thu hồi, kiểm lại trên từng request media; không chỉ dựa UUID hoặc URL đã ký sống lâu. Chủ sở hữu dùng phiên đăng nhập; người được chia sẻ dùng token còn hiệu lực đúng lô; Admin chỉ đọc theo quyền kiểm duyệt đã chốt, không có quyền giao dịch thay Buyer/Artisan. Ảnh private lưu ngoài đường tĩnh công khai; Nginx không được alias/proxy tắt kiểm quyền. Response private dùng Cache-Control: private, no-store; token không được ghi access log. Ảnh chưa gắn dữ liệu chỉ chủ upload đọc được. Không cho cùng media ID gắn đồng thời dữ liệu công khai và lô PRIVATE; nếu cần tái sử dụng thì upload bản riêng. Bản đã công khai trước đây không thể được bảo đảm thu hồi các bản tải xuống/cache bên ngoài. Chuyển public sang private phải bảo đảm URL công khai cũ không còn truy cập nguồn, xóa cache do hệ thống quản lý; nếu không bảo đảm được thì chặn chuyển và yêu cầu ảnh mới. Bảo mật private là điều kiện nghiệm thu trước public VPS, không phải chức năng tùy chọn. (2026-12-02; ChatGPT quyết định theo ủy quyền, ADR-0006).
- **Triển khai:** lần này chỉ cập nhật tài liệu; chưa sửa media hoặc chứng minh quyền truy cập thực tế.

## Q-41 — Phạm vi FR-ADMIN-04 và quyền khách gửi báo cáo

- **Căn cứ:** FR-ADMIN-04 đã chốt, ma trận quyền để Guest ✔*; Admin đã có quyền ẩn PRODUCT/BATCH/NEWS. Chưa có thiết kế trạng thái/schema report trước mốc này.
- **Quyết định chi tiết theo ủy quyền của người dùng:** Cho Guest, BUYER, ARTISAN gửi báo cáo PRODUCT, lô BATCH PUBLIC và NEWS đã xuất bản, chưa ẩn, xưởng đủ điều kiện public. Không nhận hồ sơ xưởng/RFQ/quote/ảnh rời làm target ở mốc này; hồ sơ xưởng vẫn theo luồng duyệt/khóa Admin hiện có. Không nhận lô PRIVATE dù có share token. Admin chỉ tiếp nhận/xử lý, không gửi thay người dùng.
- PENDING → HIDDEN hoặc DISMISSED bằng quyết định Admin có version và ghi chú. HIDE ẩn nội dung cùng transaction; DISMISS không đổi nội dung. Target bị xóa vẫn giữ snapshot báo cáo và cho DISMISS, không giả vờ ẩn thành công. Không có tự động ẩn hoặc tự xóa lịch sử.
- Mỗi account tối đa 20 báo cáo thành công/giờ; Guest 10/IP kết nối/giờ, không tin X-Forwarded-For. Chặn trùng đang chờ theo nguồn + target. Biên nhận public chỉ id/status/createdAt; không mở API tra cứu công khai. Proxy có thể gom nhiều khách vào một IP; cần kiểm khi vận hành. Chi tiết schema/quyền tại ADR-0015.
- Trạng thái: đã viết source/V11; chưa chạy DB/HTTP. Quyết định áp dụng theo ủy quyền “ChatGPT tự quyết định tối ưu” và yêu cầu tiếp tục chức năng, không phải xác nhận nghiệm thu của nhóm.

## Q-42 — Kênh liên hệ Ban quản lý cho xưởng muốn tham gia

- **Bối cảnh:** Admin cấp tài khoản hộ (Q-33) nên trang "Mở gian trưng bày" chỉ hướng dẫn liên hệ Ban quản lý, nhưng chưa có email hay số điện thoại nào được chốt.
- **Gợi ý:** dùng một email chung của nhóm khi triển khai. Tạm thời trang không ghi địa chỉ để khỏi bịa thông tin.
- **Nhóm chốt:** _(chưa)_
