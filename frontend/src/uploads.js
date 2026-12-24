import { api } from "./api.js";

// Id các ảnh tải lên từ khi mở trang. Chỉ những ảnh này được xóa khi bỏ chọn; ảnh có sẵn của
// nội dung đã lưu thì không, vì bỏ chọn chỉ có hiệu lực khi người dùng bấm lưu.
const uploaded = new Set();

export function trackUploads(images) {
  images.forEach((image) => uploaded.add(image.id));
}

/**
 * Xóa trên máy chủ các ảnh vừa tải lên mà không dùng nữa. Ảnh đã kịp gắn vào nội dung được
 * backend giữ lại (409). Lỗi chỉ để lại ảnh thừa nên không làm phiền người dùng.
 */
export async function discardUploads(images) {
  const ids = images.map((image) => image.id).filter((id) => uploaded.delete(id));
  await Promise.allSettled(
    ids.map((id) => api("/api/media/" + id, { method: "DELETE" })),
  );
}
