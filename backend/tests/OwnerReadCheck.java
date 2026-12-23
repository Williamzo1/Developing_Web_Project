/** Tên lớp cũ; dùng harness hiện tại thay cho constructor/mapper đã lỗi thời.
 * Chạy bằng: python backend/tests/run_owner_read_check.py
 */
public class OwnerReadCheck {
    public static void main(String[] args) throws Exception {
        vn.vcraft.backend.service.OwnerPriceServiceCheck.main(args);
    }
}
