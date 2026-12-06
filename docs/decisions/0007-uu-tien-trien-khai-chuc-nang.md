# ADR-0007: Hoàn thiện chức năng trước, kiểm thử tổng thể sau

- Trạng thái: Đã chốt theo chỉ đạo người dùng.
- Ngày: 2026-12-02.
- Bổ sung ADR-0005/0006; thay thứ tự thực hiện G1–G5 bằng thứ tự chức năng trong roadmap, không thay yêu cầu nghiệp vụ/bảo mật.

## Quyết định

Làm đủ chức năng từng nhóm theo thứ tự tài khoản → media → xưởng → sản phẩm → lô/QR → báo giá → quản trị/tin tức/trang chủ. Sau đó kiểm thử tổng thể, sửa lỗi và hoàn thiện vận hành. Không dùng kiểm thử tổng thể làm điều kiện chuyển nhóm chức năng trong giai đoạn viết mã.

Trong khi viết vẫn rà soát nguồn, kiểm biên dịch/khởi động/migration bị ảnh hưởng khi đủ môi trường; validation, phân quyền, transaction, constraint phải được triển khai cùng chức năng. Không hoãn bảo mật sang sau public VPS. Không bỏ qua lỗi chặn triển khai đang phát hiện.

Trạng thái tách “đã triển khai, chờ kiểm thử” và “đã kiểm thử đạt”. Báo lệnh/kết quả thật và điều kiện bị chặn. Không tự gửi email thật hoặc tác động DB ngoài môi trường thử. Giữ layered packages và phân vai đã chốt. Không tự add/commit/push/merge.

## Hệ quả

Có thể tích lũy lỗi nghiệp vụ đến giai đoạn kiểm thử; phải giữ checkpoint, hợp đồng API và kế hoạch test để sửa có căn cứ. Không sửa ADR lịch sử hoặc tuyên bố các module đã kiểm chứng chỉ vì đã có mã.
