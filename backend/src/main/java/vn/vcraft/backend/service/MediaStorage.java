package vn.vcraft.backend.service;

/**
 * Nơi lưu tệp ảnh (Q-13: mặc định là đĩa cục bộ). Khóa là đường dẫn tương đối dạng
 * {@code 2026/11/<uuid>-320.jpg}; cài đặt khác (S3, Cloudinary…) chỉ cần thay lớp này.
 */
public interface MediaStorage {
  /** Save đã tạo tệp nhưng không dọn được phần ghi dở; service phải đưa vào hàng đợi rollback. */
  class IncompleteWrite extends java.io.UncheckedIOException {
    private static final long serialVersionUID = 1L;
    public IncompleteWrite(java.io.IOException cause) { super("Cần dọn biến thể ghi dở.", cause); }
  }

  void save(String key, byte[] data);

  /** Đọc biến thể sau khi service đã kiểm quyền. */
  default byte[] read(String key) { throw new UnsupportedOperationException("Storage chưa hỗ trợ đọc."); }

  /** Xóa nếu có; không báo lỗi khi tệp không tồn tại. */
  void delete(String key);
}
