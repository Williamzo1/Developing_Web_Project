package vn.vcraft.backend.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.Transformation;
import com.cloudinary.utils.ObjectUtils;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.NoSuchFileException;
import java.time.Duration;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Lưu ảnh gốc trên Cloudinary ở kiểu phân phối {@code authenticated}; Cloudinary tạo các cỡ
 * khi đọc (ADR-0016). Backend tải ảnh qua link ký rồi mới trả cho trình duyệt, nên link Cloudinary
 * không bao giờ lộ ra ngoài và quyền truy cập vẫn do MediaService quyết định.
 */
public class CloudinaryMediaStorage implements MediaStorage {
  static final String PREFIX = "cloudinary/";
  /** cloudinary/yyyy/MM/<uuid>-<cỡ>; ba cỡ của một ảnh dùng chung một public id. */
  private static final Pattern KEY = Pattern.compile(
      "cloudinary/([0-9]{4}/(?:0[1-9]|1[0-2])/[a-fA-F0-9-]{36})-(320|800|1600)");
  private static final String DEFAULT_ACCEPT = "image/avif,image/webp,image/jpeg;q=0.9,*/*;q=0.5";

  private final Cloudinary cloudinary;
  private final String folder;
  private final HttpClient http;

  public CloudinaryMediaStorage(String cloudinaryUrl, String folder) {
    if (cloudinaryUrl == null || !cloudinaryUrl.startsWith("cloudinary://"))
      throw new IllegalStateException(
          "CLOUDINARY_URL phải có dạng cloudinary://<api_key>:<api_secret>@<cloud_name>.");
    this.cloudinary = new Cloudinary(cloudinaryUrl);
    if (cloudinary.config.cloudName == null || cloudinary.config.apiKey == null
        || cloudinary.config.apiSecret == null)
      throw new IllegalStateException("CLOUDINARY_URL thiếu cloud name, API key hoặc API secret.");
    cloudinary.config.secure = true;
    String cleaned = folder == null ? "" : folder.replaceAll("^/+|/+$", "");
    if (!cleaned.matches("[A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)*"))
      throw new IllegalStateException("Thư mục Cloudinary chỉ gồm chữ, số, '-', '_' và '/'.");
    this.folder = cleaned;
    this.http = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(10))
        .followRedirects(HttpClient.Redirect.NEVER)
        .build();
  }

  /** Lưu ảnh gốc. Gọi với bất kỳ khóa nào của ảnh; ba cỡ dùng chung một public id. */
  @Override public void save(String key, byte[] data) {
    try {
      cloudinary.uploader().upload(data, ObjectUtils.asMap(
          "public_id", publicId(key),
          "resource_type", "image",
          "type", "authenticated",
          "overwrite", false));
    } catch (IOException ex) {
      throw new UncheckedIOException("Không tải được ảnh lên Cloudinary.", ex);
    } catch (RuntimeException ex) {
      throw new UncheckedIOException("Không tải được ảnh lên Cloudinary.", new IOException(ex.getMessage(), ex));
    }
  }

  @Override public byte[] read(String key) { return fetch(key, null).data(); }

  @Override public Blob fetch(String key, String accept) {
    int size = size(key);
    String url = cloudinary.url()
        .resourceType("image")
        .type("authenticated")
        .signed(true)
        .secure(true)
        .transformation(new Transformation()
            .crop("limit").width(size).height(size).quality("auto").fetchFormat("auto"))
        .generate(publicId(key));
    HttpRequest request = HttpRequest.newBuilder(URI.create(url))
        .timeout(Duration.ofSeconds(20))
        .header("Accept", accept == null || accept.isBlank() || accept.length() > 300 ? DEFAULT_ACCEPT : accept)
        .GET()
        .build();
    try {
      HttpResponse<byte[]> response = http.send(request, HttpResponse.BodyHandlers.ofByteArray());
      if (response.statusCode() == 404) throw new UncheckedIOException(new NoSuchFileException(key));
      if (response.statusCode() != 200)
        throw new UncheckedIOException(new IOException("Cloudinary trả mã " + response.statusCode() + "."));
      String type = response.headers().firstValue("Content-Type").orElse("image/jpeg");
      if (!type.startsWith("image/")) throw new UncheckedIOException(new IOException("Cloudinary không trả ảnh."));
      return new Blob(response.body(), type);
    } catch (IOException ex) {
      throw new UncheckedIOException("Không đọc được ảnh từ Cloudinary.", ex);
    } catch (InterruptedException ex) {
      Thread.currentThread().interrupt();
      throw new UncheckedIOException(new IOException("Bị ngắt khi đọc ảnh từ Cloudinary.", ex));
    }
  }

  /** Xóa ảnh gốc và các cỡ đã tạo; "not found" coi như đã xóa. */
  @Override public void delete(String key) {
    try {
      Map<?, ?> result = cloudinary.uploader().destroy(publicId(key), ObjectUtils.asMap(
          "resource_type", "image",
          "type", "authenticated",
          "invalidate", true));
      Object status = result == null ? null : result.get("result");
      if (!"ok".equals(status) && !"not found".equals(status))
        throw new UncheckedIOException(new IOException("Cloudinary không xóa được ảnh."));
    } catch (IOException ex) {
      throw new UncheckedIOException("Không xóa được ảnh trên Cloudinary.", ex);
    } catch (UncheckedIOException ex) {
      throw ex;
    } catch (RuntimeException ex) {
      throw new UncheckedIOException("Không xóa được ảnh trên Cloudinary.", new IOException(ex.getMessage(), ex));
    }
  }

  @Override public boolean transformsOnDelivery() { return true; }

  static boolean owns(String key) { return key != null && key.startsWith(PREFIX); }

  String publicId(String key) { return folder + "/" + match(key).group(1); }

  private static int size(String key) { return Integer.parseInt(match(key).group(2)); }

  private static Matcher match(String key) {
    Matcher m = key == null ? null : KEY.matcher(key);
    if (m == null || !m.matches()) throw new IllegalArgumentException("Khóa ảnh không hợp lệ.");
    return m;
  }
}
