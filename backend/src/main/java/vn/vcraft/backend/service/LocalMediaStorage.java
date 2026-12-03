package vn.vcraft.backend.service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.*;
import java.util.regex.Pattern;

/** Khóa sinh bởi backend; không cho traversal hoặc symlink ra ngoài root. */
public class LocalMediaStorage implements MediaStorage {
    private static final Pattern KEY = Pattern.compile(
        "[0-9]{4}/(?:0[1-9]|1[0-2])/[a-fA-F0-9-]{36}-(?:320|800|1600)\\.jpg");
    private final Path root;
    public LocalMediaStorage(Path root) {
        this.root = root.toAbsolutePath().normalize();
        try { Files.createDirectories(this.root); }
        catch (IOException ex) { throw new UncheckedIOException("Không tạo được thư mục ảnh.", ex); }
    }
    public Path root() { return root; }

    @Override public void save(String key, byte[] data) {
        Path target = resolve(key);
        boolean created = false;
        try {
            Files.createDirectories(target.getParent());
            ensureParent(target);
            // CREATE_NEW không chép đè tệp cũ; chỉ dọn tệp do chính lần gọi này tạo.
            try (var output = Files.newOutputStream(target, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE)) {
                created = true;
                output.write(data);
            }
        } catch (IOException ex) {
            if (created) {
                try { Files.deleteIfExists(target); }
                catch (IOException cleanup) { ex.addSuppressed(cleanup); throw new MediaStorage.IncompleteWrite(ex); }
            }
            throw new UncheckedIOException("Không ghi được biến thể ảnh.", ex);
        }
    }
    @Override public byte[] read(String key) {
        Path target = resolve(key);
        try {
            ensureParent(target);
            if (!Files.isRegularFile(target, LinkOption.NOFOLLOW_LINKS)) throw new NoSuchFileException(key);
            if (!target.toRealPath().startsWith(root.toRealPath())) throw new NoSuchFileException(key);
            return Files.readAllBytes(target);
        } catch (IOException ex) { throw new UncheckedIOException("Không đọc được biến thể ảnh.", ex); }
    }
    @Override public void delete(String key) {
        Path target = resolve(key);
        try {
            if (!Files.exists(target.getParent(), LinkOption.NOFOLLOW_LINKS)) return;
            ensureParent(target);
            Files.deleteIfExists(target);
        } catch (IOException ex) { throw new UncheckedIOException("Không xóa được biến thể ảnh.", ex); }
    }
    private void ensureParent(Path target) throws IOException {
        if (!target.getParent().toRealPath().startsWith(root.toRealPath()))
            throw new IOException("Thư mục ảnh không hợp lệ.");
    }
    private Path resolve(String key) {
        if (key == null || !KEY.matcher(key).matches()) throw new IllegalArgumentException("Khóa ảnh không hợp lệ.");
        Path target = root.resolve(key).normalize();
        if (!target.startsWith(root) || target.equals(root)) throw new IllegalArgumentException("Khóa ảnh không hợp lệ.");
        return target;
    }
}
