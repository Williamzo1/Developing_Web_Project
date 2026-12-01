import { useCallback, useEffect, useState } from "react";
import { api, allPages } from "./api";
export function useApi(path, { all = false } = {}) {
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
  const current =
    result.path === path && result.revision === revision && result.all === all;
  return {
    data: current ? result.data : void 0,
    error: current ? result.error : null,
    loading: !!path && (!current || (!result.error && result.data === void 0)),
    reload: useCallback(() => setRevision((n) => n + 1), []),
  };
}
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
