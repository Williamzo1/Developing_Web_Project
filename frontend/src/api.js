export class ApiError extends Error {
  constructor(status, payload = {}) {
    super(
      payload.message ||
        {
          401: "Phiên đăng nhập đã hết hạn.",
          403: "Bạn không có quyền thực hiện thao tác này.",
          404: "Không tìm thấy nội dung.",
          409: "Dữ liệu đã thay đổi. Vui lòng tải lại trước khi tiếp tục.",
        }[status] ||
        "Chưa thể kết nối với máy chủ. Vui lòng thử lại.",
    );
    this.status = status;
    this.code = payload.code;
    this.fieldErrors = payload.fieldErrors || {};
  }
}
const TOKEN_KEY = "vcraft.session";
export const session = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (token) =>
    token
      ? sessionStorage.setItem(TOKEN_KEY, token)
      : sessionStorage.removeItem(TOKEN_KEY),
};
export async function api(
  path,
  { method = "GET", body, signal, blob = false, authenticated = true } = {},
) {
  const headers = { Accept: blob ? "image/png" : "application/json" };
  const token = authenticated && session.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== void 0 && !(body instanceof FormData))
    headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch(path, {
      method,
      headers,
      signal,
      credentials: "same-origin",
      body:
        body instanceof FormData
          ? body
          : body === void 0
            ? void 0
            : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(0);
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    if (response.status === 401 && token)
      window.dispatchEvent(new Event("vcraft:session-expired"));
    throw new ApiError(response.status, payload);
  }
  if (response.status === 204 || response.headers.get("content-length") === "0")
    return null;
  if (blob) return response.blob();
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(0);
  }
}
export function query(path, values = {}) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== void 0 && value !== null && value !== "")
      params.set(key, String(value));
  });
  return path + (params.size ? "?" + params : "");
}
export async function allPages(path, signal) {
  const url = new URL(path, window.location.origin);
  url.searchParams.set("size", "50");
  url.searchParams.set("page", "0");
  const first = await api(url.pathname + url.search, { signal });
  if (Array.isArray(first)) return first;
  const result = [...(first.items || [])];
  for (let page = 1; page < first.totalPages; page++) {
    url.searchParams.set("page", String(page));
    const data = await api(url.pathname + url.search, { signal });
    result.push(...data.items);
  }
  return result;
}
