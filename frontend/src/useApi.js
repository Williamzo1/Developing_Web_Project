import { useCallback, useEffect, useRef, useState } from "react";
import { api, allPages } from "./api";
// `every` (mili giây): tự đọc lại ngầm khi tab đang mở và khi quay lại tab, không hiện
// trạng thái tải nên nội dung trên trang không bị dựng lại. `paused()` trả true thì bỏ qua.
export function useApi(path, { all = false, every = 0, paused } = {}) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState({});
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    const request = all
      ? allPages(path, controller.signal)
      : api(path, { signal: controller.signal });
    request.then(
      (data) => setResult({ path, revision, all, data }),
      (error) => {
        if (error.name !== "AbortError")
          setResult({ path, revision, all, error });
      },
    );
    return () => controller.abort();
  }, [path, all, revision]);
  const hold = useRef(paused);
  hold.current = paused;
  useEffect(() => {
    if (!path || !every) return undefined;
    let controller = null;
    const refresh = () => {
      if (controller || document.hidden || hold.current?.()) return;
      const request = new AbortController();
      controller = request;
      (all ? allPages(path, request.signal) : api(path, { signal: request.signal }))
        .then((data) => {
          if (request.signal.aborted || hold.current?.()) return;
          setResult((now) =>
            now.path === path &&
            now.revision === revision &&
            now.data !== void 0 &&
            JSON.stringify(now.data) !== JSON.stringify(data)
              ? { ...now, data }
              : now,
          );
        })
        // Lỗi mạng thoáng qua: giữ dữ liệu đang có, lần sau thử lại.
        .catch(() => {})
        .finally(() => {
          controller = null;
        });
    };
    const timer = setInterval(refresh, every);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
      controller?.abort();
    };
  }, [path, all, revision, every]);
  const current =
    result.path === path && result.revision === revision && result.all === all;
  return {
    data: current ? result.data : void 0,
    error: current ? result.error : null,
    loading: !!path && (!current || (!result.error && result.data === void 0)),
    reload: useCallback(() => setRevision((n) => n + 1), []),
  };
}
// Nhịp tự cập nhật của các trang báo giá.
export const LIVE = 12000;
export function useMutation() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");
  const execute = async (task, message = "") => {
    setPending(true);
    setError(null);
    setSuccess("");
    try {
      const data = await task();
      setSuccess(message);
      return { ok: true, data };
    } catch (cause) {
      setError(cause);
      return { ok: false };
    } finally {
      setPending(false);
    }
  };
  return {
    pending,
    error,
    success,
    execute,
    clear: () => {
      setError(null);
      setSuccess("");
    },
  };
}
