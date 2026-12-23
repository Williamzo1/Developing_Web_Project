# Quy trình Git

Trong chuỗi công việc backend này, nhánh tính năng là feat/thang-m1-backend, nhánh tích hợp đã dùng là backend_v1. Kiểm tra nhánh đích thật trước mở PR, không tự mặc định master hoặc đổi nhánh khi đang có thay đổi chưa lưu.

## Trước khi lưu thay đổi

```sh
git status
git diff --name-only
git --no-pager diff --cached --stat
```

Chỉ stage file/hunk thuộc chức năng muốn commit. Dùng đường dẫn đầy đủ từ gốc repo, không dùng biến chưa khai báo hoặc git add . khi còn thay đổi khác. Khi một file chứa nhiều chức năng, dùng git add -p để tách hunk nếu cần. Nếu đang merge, xử lý và kết thúc merge trước khi bắt đầu commit chức năng mới.

## Commit

Dạng `<loại>(<module>): <mô tả>`; ví dụ:

```text
feat(quote): bổ sung ảnh tham khảo riêng tư và badge yêu cầu mới
fix(news): rút xuất bản đúng khi publish=false
docs(project): tinh gọn và hợp nhất tài liệu dự án
```

Ví dụ stage tài liệu cụ thể (không bao gồm các file khác):

```sh
git add -- docs/README.md docs/03-engineering/backend-guide.md
git --no-pager diff --cached --stat
git --no-pager diff --cached --check
```

Kiểm nội dung trước git commit. --no-pager tránh màn hình (END); nếu đang ở pager cũ thì nhấn q. Commit chỉ lấy staging, không tự lấy file chưa stage. Không commit .env, cấu hình private, token, target, node_modules hoặc cache Python.

## PR và đồng bộ

Mô tả PR gồm vấn đề, hành vi sau sửa và kiểm chứng thật; ghi rõ phần chưa chạy. Kiểm migration không trùng số/checksum và tài liệu đồng bộ. Không force push để xử lý nhánh phân kỳ; fetch/log trước rồi chọn merge/rebase phù hợp sau khi giữ thay đổi local.

CI hiện có build trên push master/backend_v1 và pull request, không mặc định mọi push feature đều chạy. AI chỉ chuẩn bị lệnh theo yêu cầu; không tự commit/push/merge. Đợt dọn tài liệu có GIT_COMMANDS.md ở gói bàn giao để stage đúng các file được dọn.
