// Trang người mua đang muốn tới trước khi phải đăng nhập/đăng ký, mang theo qua tham số "next".
// Chỉ nhận đường dẫn trong khu vực mua sỉ để không bị dùng làm liên kết chuyển hướng ra ngoài.
export const buyerNext = (next) => (next?.startsWith("/mua-si/") ? next : "");
export const withNext = (path, next) => {
  const target = buyerNext(next);
  if (!target) return path;
  return (
    path + (path.includes("?") ? "&" : "?") + "next=" + encodeURIComponent(target)
  );
};
