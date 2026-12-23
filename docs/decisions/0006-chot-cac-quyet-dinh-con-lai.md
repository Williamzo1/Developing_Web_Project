# ADR-0006: Chốt các quyết định còn lại để triển khai xuyên suốt

- Trạng thái: Đã chốt theo ủy quyền của nhóm.
- Ngày: 2026-12-02.
- Nguồn: người dùng yêu cầu ChatGPT tự quyết định phương án tối ưu sau danh sách 10 Q còn lại.
- Quan hệ: bổ sung ADR-0005, chốt phần xác thực còn đề xuất trong ADR-0002; không sửa nội dung các ADR lịch sử.
- Phạm vi lần cập nhật: tài liệu. Không thay mã, dependency, cấu hình, migration, seed hoặc Postman; không thao tác Git ghi dữ liệu.

## Bối cảnh

Giữ nền Spring Boot/Java/PostgreSQL và phân vai M2 đã chốt. Chọn giải pháp phù hợp một BTL ba người, tận dụng mã đang có và bảo vệ đúng dữ liệu riêng. Mã/API/schema phải được kiểm chứng riêng khi triển khai, không lấy ADR làm bằng chứng hoàn thành.

## Quyết định

### Q-16

Giữ token ngẫu nhiên hiện tại, chỉ lưu mã băm và thời hạn trong account_sessions; logout thu hồi phiên. Không chuyển JWT hoặc viết lại cơ chế xác thực. Khóa tài khoản phải được kiểm ở request tiếp theo; đây là tiêu chí cần kiểm thử, không suy ra từ loại token.

### Q-22

Python cho kiểm thử HTTP đầu-cuối, phân quyền, sai chủ sở hữu và thao tác song song; JUnit cho logic thuần/state machine/lịch mở cửa. Kiểm tích hợp PostgreSQL riêng cho Flyway, repository, transaction và khóa. Không dùng H2 để kết luận khóa/constraint PostgreSQL đúng. CI dùng DB và email giả lập, không gửi thư thật. Giữ test đang có, không chuyển toàn bộ sang framework mới.

### Q-24

Seed bộ khung và tài khoản thử; mục tiêu dữ liệu demo theo tài liệu hiện có: 6–8 xưởng, 60–100 sản phẩm, 4–5 lô, 5–6 tin và yêu cầu/báo giá ở các trạng thái; bộ hiệu năng riêng ít nhất 300 sản phẩm. Dùng ảnh nhóm có quyền sử dụng, ưu tiên tự chụp hoặc giấy phép cho phép; lưu bằng chứng nguồn/giấy phép trong tài liệu nội bộ, không bắt buộc thêm màn hình ghi nguồn ngoài điều kiện giấy phép. Xưởng giả lập phải ghi rõ là dữ liệu demo; không trình bày tọa độ giả là địa chỉ thật. Mỗi thành viên chuẩn bị dữ liệu của luồng mình, dùng chung quy tắc định danh; sao lưu DB và ảnh sau khi nhập. Không tự gán thêm một người phụ trách chung.

### Q-26

Chốt thứ tự theo mốc nghiệm thu: G1 kiểm HTTP P0 và khóa rò rỉ dữ liệu; G2 hoàn thiện email/OTP và lịch; G3 tích hợp A/B/C và P1 bắt buộc; G4 kiểm thử toàn hệ thống, VPS và khôi phục; G5 đóng băng tính năng, chỉ sửa lỗi và tập demo. Khi có ngày bảo vệ T, mục tiêu đóng băng tại T−7 ngày; không có T thì tiếp tục theo G1→G5, không dừng triển khai hoặc tự bịa deadline. Ngày lịch thực tế là dữ liệu còn thiếu, không phải quyết định kỹ thuật còn mở.

### Q-27

Một nhánh cho một chức năng, PR có ít nhất một thành viên khác review. Với luồng backend Spring đang dùng, nhánh tích hợp là backend_v1; trước thao tác phải kiểm tra repo/nhánh đích thực tế. Dùng merge commit sau review để giữ các commit theo chức năng và lịch sử merge hiện có; không tự squash/rebase/force-push. Không tạo master chỉ vì gợi ý cũ nhắc tới. Số migration mới được phối hợp trước khi tạo; không sửa migration đã áp dụng. Mọi thao tác Git ghi dữ liệu chỉ khi người dùng yêu cầu.

### Q-28

Dùng chung AGENTS.md, requirements, ADR, status và checkpoint. Mỗi phiên xử lý một chức năng hoặc một mốc kiểm chứng được; đọc mã thực tế, không tự đánh dấu xong từ tài liệu. Dừng ở checkpoint rõ khi bị chặn: base nguồn, file đã đổi, lệnh/kết quả thật, phần còn lại và bước tiếp. Chỉ hỏi khi thiếu dữ liệu thực tế hoặc thay đổi phạm vi đã chốt; chủ động quyết chi tiết có thể đảo ngược trong phạm vi. Không tự add/commit/push/merge hoặc gửi thông điệp cho người khác. Người nhận bàn giao review diff và phải giải thích được mã khi bảo vệ.

### Q-34

Categories là danh mục seed cố định trong BTL; không bổ sung Admin CRUD category ở giai đoạn này. Admin CRUD tag theo Q-38 vẫn bắt buộc trong phạm vi đã chốt. Không xóa API category đang có; chỉ không mở rộng thêm CRUD.

### Q-36

Chỉ tiếng Việt cho giao diện, thông báo lỗi và báo cáo BTL. Giữ định danh mã/API và thuật ngữ kỹ thuật tiếng Anh. Không thêm hệ thống đa ngôn ngữ.

### Q-37

Không triển khai bình luận. Không thêm bảng/API kiểm duyệt bình luận; tập trung triển lãm, truy xuất, bản đồ và báo giá. Quyết định này không xóa yêu cầu báo cáo vi phạm đã có trong thứ tự ưu tiên Q-35.

### Q-40

Bảo vệ cả JSON/QR và byte ảnh riêng tư, gồm mọi biến thể ảnh, thumbnail và ảnh mốc lô. Người không có quyền dù biết URL vẫn không đọc được. Giữ share token hiện có của lô làm quyền đọc có thể thu hồi, kiểm lại trên từng request media; không chỉ dựa UUID hoặc URL đã ký sống lâu. Chủ sở hữu dùng phiên đăng nhập; người được chia sẻ dùng token còn hiệu lực đúng lô; Admin chỉ đọc theo quyền kiểm duyệt đã chốt, không có quyền giao dịch thay Buyer/Artisan. Ảnh private lưu ngoài đường tĩnh công khai; Nginx không được alias/proxy tắt kiểm quyền. Response private dùng Cache-Control: private, no-store; token không được ghi access log. Ảnh chưa gắn dữ liệu chỉ chủ upload đọc được. Không cho cùng media ID gắn đồng thời dữ liệu công khai và lô PRIVATE; nếu cần tái sử dụng thì upload bản riêng. Bản đã công khai trước đây không thể được bảo đảm thu hồi các bản tải xuống/cache bên ngoài. Chuyển public sang private phải bảo đảm URL công khai cũ không còn truy cập nguồn, xóa cache do hệ thống quản lý; nếu không bảo đảm được thì chặn chuyển và yêu cầu ảnh mới. Bảo mật private là điều kiện nghiệm thu trước public VPS, không phải chức năng tùy chọn.

## Hệ quả và tiêu chí nghiệm thu quan trọng

1. Không đổi JWT/package hoặc thêm dịch vụ cloud chỉ để thay nền đang có. Công việc tập trung vào thiếu sót đã có bằng chứng.
2. Q-40 là phạm vi bảo mật bắt buộc: test chủ/sai chủ/khách/token đúng/sai/thu hồi cho GET và HEAD của mọi biến thể; ảnh mốc, đường URL cũ và static Nginx không được bypass. Kiểm cả request song song khi gắn media hoặc đổi trạng thái. Không chốt tên endpoint/cột mới khi chưa đối chiếu schema và đường media thực tế.
3. Không dùng private no-store để tuyên bố đã xóa được cache công khai cũ. Kiểm riêng cache hiện có; thay tệp/URL và purge cache hệ thống nếu cần. Dữ liệu đã công khai không thể trở thành bí mật đối với người đã tải trước đó.
4. Thử trên PostgreSQL riêng với dữ liệu demo; email giả lập trong kiểm thử tự động. Không tự gửi thư thật, thuê dịch vụ hay thay đổi dữ liệu bên ngoài.
5. Ngày bảo vệ, tên miền, IP VPS và tài khoản SMTP là dữ liệu triển khai; thiếu chúng không chặn viết/kiểm thử nghiệp vụ trên môi trường riêng. Không đưa thông tin đăng nhập thật vào báo cáo.

## Thứ tự thực hiện

- G1: chạy HTTP P0 trên DB test, sửa lỗi nếu phát hiện; triển khai/kiểm quyền media private theo Q-40 trước public VPS. Trạng thái cũ là bằng chứng cần điều tra lại, không khẳng định đã thử khai thác trong phiên này.
- G2: gate email và giới hạn OTP, xử lý lỗi SMTP; lịch xưởng nâng cao theo ADR-0005.
- G3: P1 còn thiếu và tích hợp A/Huy, C/Thắng, B/Dương; giữ state machine, transaction và thứ tự khóa thống nhất.
- G4: migration/seed chạy lại theo quy trình, concurrent accept, build/CI và backup/restore DB+ảnh; kiểm VPS/HTTPS/QR khi có môi trường.
- G5: đóng băng tính năng, hoàn thiện dữ liệu demo và luyện bảo vệ. Các mục hoãn theo Q-35 vẫn áp dụng.

## Cách tiếp tục giữa các phiên

Đọc open-questions → ADR-0005/0006 → status → checkpoint gần nhất. Mỗi phiên hoàn thành một mốc có kiểm chứng, cập nhật file thay đổi và kết quả thật. Không lặp lại khảo sát toàn bộ repo nếu base chưa đổi; phải kiểm diff/base trước khi áp dụng patch cũ. Lỗi mới vượt phạm vi được ghi rõ và xử lý theo mức ảnh hưởng, không tự mở rộng chức năng.
