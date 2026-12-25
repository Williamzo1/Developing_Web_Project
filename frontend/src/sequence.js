// API lưu công đoạn/mốc trả 204, nên sau khi lưu phải đọc lại để biết id của mục mới.
// Backend ghi mục mới theo thứ tự gửi lên: id tăng dần ứng với các mục chưa có id.
export function assignNewIds(sent, saved) {
  const known = new Set(sent.map((row) => row.id).filter(Boolean));
  const fresh = saved
    .map((row) => row.id)
    .filter((id) => !known.has(id))
    .sort((a, b) => a - b);
  const added = sent.filter((row) => !row.id);
  if (fresh.length !== added.length) return new Map();
  return new Map(added.map((row, i) => [row.key, fresh[i]]));
}
