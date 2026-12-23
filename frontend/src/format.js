export const money = (value) =>
  value == null
    ? "Liên hệ báo giá"
    : new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 2,
      }).format(value);
const dateParts = {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
};
const dateFormat = new Intl.DateTimeFormat("vi-VN", dateParts);
const dateTimeFormat = new Intl.DateTimeFormat("vi-VN", {
  ...dateParts,
  hour: "2-digit",
  minute: "2-digit",
});
const formatOr = (format, value) => {
  const d = value ? new Date(value) : null;
  return d && !Number.isNaN(d.getTime()) ? format.format(d) : "Chưa xác định";
};
export const date = (value) => formatOr(dateFormat, value);
export const dateTime = (value) => formatOr(dateTimeFormat, value);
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
