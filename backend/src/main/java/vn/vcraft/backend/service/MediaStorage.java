package vn.vcraft.backend.service;

/**
 * Nơi lưu tệp ảnh. Khóa là đường dẫn tương đối do backend sinh:
 * đĩa cục bộ {@code 2026/11/<uuid>-320.jpg}, Cloudinary {@code cloudinary/2026/11/<uuid>-320}
 * (ADR-0016). Lớp gọi chỉ đọc ảnh sau khi service đã kiểm quyền.
 */
public interface MediaStorage {
  /** Save đã tạo tệp nhưng không dọn được phần ghi dở; service phải đưa vào hàng đợi rollback. */
  class IncompleteWrite extends java.io.UncheckedIOException {
    private static final long serialVersionUID = 1L;
    public IncompleteWrite(java.io.IOException cause) { super("Cần dọn biến thể ghi dở.", cause); }
  }

  /** Nội dung ảnh kèm loại tệp thật (Cloudinary có thể trả WebP/AVIF). */
  record Blob(byte[] data, String contentType) {}

  void save(String key, byte[] data);

  /** Đọc biến thể sau khi service đã kiểm quyền. */
  default byte[] read(String key) { throw new UnsupportedOperationException("Storage chưa hỗ trợ đọc."); }

  /**
   * Đọc biến thể kèm loại tệp. {@code accept} là header Accept của trình duyệt, để nơi lưu
   * chọn định dạng phù hợp; cài đặt không hỗ trợ thì bỏ qua.
   */
  default Blob fetch(String key, String accept) { return new Blob(read(key), "image/jpeg"); }

  /** Xóa nếu có; không báo lỗi khi tệp không tồn tại. */
  void delete(String key);

  /**
   * true: upload mới chỉ lưu ảnh gốc một lần dưới khóa cỡ lớn, nơi lưu tự tạo các cỡ khi đọc
   * (Cloudinary). false: backend tự tạo và lưu đủ ba biến thể.
   */
  default boolean transformsOnDelivery() { return false; }
}
