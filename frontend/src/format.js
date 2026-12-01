export const money = (value) =>
  value == null
    ? "Liên hệ báo giá"
    : new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 2,
      }).format(value);
export const date = (value) =>
  value
    ? new Date(value).toLocaleDateString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
      })
    : "Chưa xác định";
export const dateTime = (value) =>
  value
    ? new Date(value).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })
    : "Chưa xác định";
export const normalize = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi");
export const statuses = {
  DRAFT: "Bản nháp",
  SENT: "Đã gửi",
  BIDDING: "Đang nhận báo giá",
  ACCEPTED: "Đã chọn báo giá",
  IN_PRODUCTION: "Đang sản xuất",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã hủy",
  SUBMITTED: "Đã gửi báo giá",
  WITHDRAWN: "Đã rút",
  REJECTED: "Không được chọn",
  NOT_SELECTED: "Không được chọn",
};
export const kinds = { IN_STOCK: "Có sẵn", MADE_TO_ORDER: "Làm theo đơn" };
export const newsKinds = {
  MATERIAL_PRICE: "Giá nguyên liệu",
  POWER_CUT: "Lịch cúp điện",
  POLICY: "Chính sách",
  EVENT: "Sự kiện",
  OTHER: "Tin làng nghề",
};
export const mediaUrl = (image, size = "medium") => {
  const value =
    typeof image === "string"
      ? image
      : image?.[size + "Url"] || image?.mediumUrl || image?.thumbUrl;
  if (!value) return "";
  try {
    const url = new URL(value, window.location.origin);
    return ["http:", "https:"].includes(url.protocol) ? value : "";
  } catch {
    return "";
  }
};
export const items = (data) => (Array.isArray(data) ? data : data?.items || []);
export const nullable = (value) =>
  value === "" || value === void 0 ? null : value;
