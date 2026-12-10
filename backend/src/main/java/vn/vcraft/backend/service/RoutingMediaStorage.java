package vn.vcraft.backend.service;

import java.io.IOException;
import java.io.UncheckedIOException;

/**
 * Chọn nơi lưu theo tiền tố khóa (ADR-0016): khóa {@code cloudinary/...} đi Cloudinary, còn lại
 * là đĩa cục bộ. Ảnh tạo ở chế độ cũ vẫn đọc/xóa được sau khi đổi {@code media.storage}.
 * Upload mới đi theo chế độ đang chọn.
 */
public class RoutingMediaStorage implements MediaStorage {
  private final LocalMediaStorage local;
  private final CloudinaryMediaStorage cloudinary; // null khi chưa cấu hình CLOUDINARY_URL
  private final boolean uploadToCloudinary;

  public RoutingMediaStorage(LocalMediaStorage local, CloudinaryMediaStorage cloudinary, boolean uploadToCloudinary) {
    if (uploadToCloudinary && cloudinary == null)
      throw new IllegalStateException("media.storage=cloudinary cần CLOUDINARY_URL.");
    this.local = local;
    this.cloudinary = cloudinary;
    this.uploadToCloudinary = uploadToCloudinary;
  }

  @Override public void save(String key, byte[] data) { target(key).save(key, data); }
  @Override public byte[] read(String key) { return target(key).read(key); }
  @Override public Blob fetch(String key, String accept) { return target(key).fetch(key, accept); }
  @Override public void delete(String key) { target(key).delete(key); }
  @Override public boolean transformsOnDelivery() { return uploadToCloudinary; }

  private MediaStorage target(String key) {
    if (!CloudinaryMediaStorage.owns(key)) return local;
    // Ảnh Cloudinary mà máy này chưa có khóa: đọc báo 503, xóa nằm lại hàng đợi để thử sau.
    if (cloudinary == null)
      throw new UncheckedIOException(new IOException("Chưa cấu hình CLOUDINARY_URL để đọc ảnh Cloudinary."));
    return cloudinary;
  }
}
