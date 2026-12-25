import React, { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { mediaUrl } from "./format";
import { session } from "./api";
import s from "./UI.module.css";
export function Button({
  to,
  href,
  tone = "navy",
  className = "",
  children,
  ...props
}) {
  const classes = `${s.button} ${s[tone] || ""} ${className}`;
  if (to)
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  if (href)
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
export function Notice({ loading, error, retry, children, title }) {
  if (loading)
    return (
      <div className={s.notice} role="status">
        <div className={s.skeleton} />
        <p>Đang tải nội dung…</p>
      </div>
    );
  return (
    <div className={s.notice} role={error ? "alert" : "status"}>
      {title && <h3>{title}</h3>}
      <p>
        {error?.status === 404
          ? "Nội dung không tồn tại hoặc không còn khả dụng."
          : error?.message || children || "Chưa có nội dung được công bố."}
      </p>
      {error?.status === 409 &&
        !["SHARE_TOKEN_REQUIRED", "STEP_IN_USE"].includes(error.code) && (
        <p>
          Hãy tải lại để xem phiên bản mới nhất; các thay đổi chưa lưu vẫn nằm
          trong biểu mẫu.
        </p>
      )}
      {retry && (
        <Button tone="brown" onClick={retry}>
          Thử lại
        </Button>
      )}
    </div>
  );
}
export function ApiState({ resource, empty, children }) {
  if (resource.loading) return <Notice loading />;
  if (resource.error)
    return <Notice error={resource.error} retry={resource.reload} />;
  if (empty)
    return (
      <Notice>
        Chưa có nội dung phù hợp. Hãy thử thay đổi bộ lọc hoặc quay lại sau.
      </Notice>
    );
  return children;
}
// Khi gửi biểu mẫu lỗi: đưa focus tới ô đầu tiên bị đánh dấu sai trong cùng
// biểu mẫu; nếu lỗi chung (không gắn với ô nào) thì cuộn thông báo vào tầm nhìn.
export function Feedback({ mutation }) {
  const ref = useRef();
  useEffect(() => {
    const box = ref.current;
    if (!mutation.error || !box) return;
    const scope = box.closest("form") || box.parentElement;
    const invalid = scope?.querySelector('[aria-invalid="true"]');
    if (invalid) invalid.focus();
    else box.scrollIntoView?.({ block: "nearest" });
  }, [mutation.error]);
  return (
    <div ref={ref} style={{ display: "contents" }}>
      {mutation.error && <Notice error={mutation.error} />}
      {mutation.success && (
        <div className={s.success} role="status">
          {mutation.success}
        </div>
      )}
    </div>
  );
}
// Tên đăng nhập, email, mã OTP… không cần kiểm chính tả hay viết hoa tự động.
const literalField = (name, type, autoComplete) =>
  type === "email" ||
  /^(username|one-time-code|email)$/.test(autoComplete || "") ||
  /(username|email|otp|code|slug)$/i.test(name || "");
export function Field({
  label,
  name,
  error,
  children,
  hint,
  multiline,
  ...props
}) {
  const id = useId();
  const literal = literalField(name, props.type, props.autoComplete);
  props = {
    // Ô không phải xác thực: tắt autocomplete để tránh trình quản lý mật khẩu.
    autoComplete: "off",
    ...(literal ? { spellCheck: false, autoCapitalize: "none" } : {}),
    ...props,
  };
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      {children ? (
        React.cloneElement(children, {
          id,
          name,
          "aria-invalid": !!error,
          "aria-describedby": error || hint ? id + "-help" : void 0,
          ...props,
        })
      ) : multiline ? (
        <textarea
          id={id}
          name={name}
          aria-invalid={!!error}
          aria-describedby={error || hint ? id + "-help" : void 0}
          {...props}
        />
      ) : (
        <input
          id={id}
          name={name}
          aria-invalid={!!error}
          aria-describedby={error || hint ? id + "-help" : void 0}
          {...props}
        />
      )}
      {(error || hint) && (
        <small id={id + "-help"} className={error ? s.fieldError : ""}>
          {error || hint}
        </small>
      )}
    </div>
  );
}
export function Check({ label, ...props }) {
  return (
    <label className={s.check}>
      <input type="checkbox" {...props} />
      <span>{label}</span>
    </label>
  );
}
// Ảnh riêng tư (ảnh vừa tải chưa gắn, ảnh tham khảo RFQ, nội dung đang ẩn) chỉ
// trả cho người có quyền qua header Authorization; thẻ <img> không gửi được
// header nên khi ảnh lỗi và đang đăng nhập thì tải lại bằng fetch có token.
function usePrivateImage(src, failed) {
  const [blobUrl, setBlobUrl] = useState("");
  const [done, setDone] = useState("");
  useEffect(() => {
    const token = session.get();
    if (!failed || !token || !src || done === src) return;
    const url = new URL(src, window.location.origin);
    if (
      url.origin !== window.location.origin ||
      !/^\/(api\/)?media\//.test(url.pathname)
    ) {
      setDone(src);
      return;
    }
    let objectUrl = "";
    const controller = new AbortController();
    fetch(url, {
      headers: { Authorization: "Bearer " + token, Accept: "image/*" },
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setDone(src);
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src, failed]);
  return { blobUrl, settled: done === src };
}
export function Photo({
  image,
  alt,
  size = "medium",
  className = "",
  eager = false,
}) {
  const src = mediaUrl(image, size);
  const [broken, setBroken] = useState("");
  const failed = !!src && broken === src;
  const { blobUrl, settled } = usePrivateImage(src, failed);
  if (src && (!failed || blobUrl))
    return (
      <img
        src={failed ? blobUrl : src}
        className={`${s.photo} ${className}`}
        alt={alt}
        width={800}
        height={600}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : void 0}
        decoding="async"
        onError={() => setBroken(src)}
      />
    );
  if (failed && !settled)
    return <div className={`${s.placeholder} ${className}`} aria-busy="true" />;
  return (
    <div
      className={`${s.placeholder} ${className}`}
      role="img"
      aria-label={alt + " — chưa có ảnh"}
    >
      <span translate="no">vCraft</span>
      <small>Chưa có ảnh</small>
    </div>
  );
}
export function Dialog({ open, onClose, title, children }) {
  const ref = useRef();
  const id = useId();
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => {
    const d = ref.current;
    const f = () => close.current();
    d.addEventListener("close", f);
    return () => d.removeEventListener("close", f);
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={s.dialog}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={s.dialogHeader}>
        <h2 id={id}>{title}</h2>
        <button type="button" onClick={onClose} aria-label="Đóng hộp thoại">
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path
              d="M4 4l12 12M16 4L4 16"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Confirm({
  open,
  onClose,
  title,
  onConfirm,
  pending,
  children,
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div>{children}</div>
      <div className="actions">
        <Button tone="brown" onClick={onClose} disabled={pending}>
          Quay lại
        </Button>
        <Button onClick={onConfirm} disabled={pending}>
          {pending ? "Đang xử lý…" : "Xác nhận"}
        </Button>
      </div>
    </Dialog>
  );
}
export function Gallery({ images = [], title, fallback, vertical = false }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setIndex(0);
    setOpen(false);
  }, [title]);
  const photos = images.length ? images : fallback ? [fallback] : [];
  const active = photos[Math.min(index, Math.max(0, photos.length - 1))];
  return (
    <div className={`${s.gallery} ${vertical ? s.galleryVertical : ""}`}>
      <button
        className={s.imageButton}
        disabled={!photos.length}
        onClick={() => setOpen(true)}
        aria-label={"Phóng to ảnh " + title}
      >
        <Photo image={active} alt={title} size="large" eager />
      </button>
      {photos.length > 1 && (
        <div className={s.thumbnails}>
          {photos.map((image, i) => (
            <button
              key={image.id || i}
              onClick={() => setIndex(i)}
              aria-label={"Xem ảnh " + (i + 1)}
              aria-pressed={index === i}
            >
              <Photo
                image={image}
                alt={title + ", ảnh " + (i + 1)}
                size="thumb"
              />
            </button>
          ))}
        </div>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} title={title}>
        <Photo image={active} alt={title} size="large" />
        {photos.length > 1 && (
          <div className="actions">
            <Button
              onClick={() =>
                setIndex((index + photos.length - 1) % photos.length)
              }
            >
              Ảnh trước
            </Button>
            <span>
              {index + 1} / {photos.length}
            </span>
            <Button onClick={() => setIndex((index + 1) % photos.length)}>
              Ảnh sau
            </Button>
          </div>
        )}
      </Dialog>
    </div>
  );
}
export function Pagination({ page, pages, onChange, total }) {
  if (!pages) return null;
  return (
    <nav className={s.pagination} aria-label="Phân trang">
      <Button
        tone="brown"
        disabled={page <= 0}
        onClick={() => onChange(page - 1)}
      >
        Trang trước
      </Button>
      <span aria-live="polite">
        Trang {page + 1} / {pages}
        {total != null ? " · " + total + " kết quả" : ""}
      </span>
      <Button
        tone="brown"
        disabled={page + 1 >= pages}
        onClick={() => onChange(page + 1)}
      >
        Trang sau
      </Button>
    </nav>
  );
}
export function Reveal({ children, className = "" }) {
  const ref = useRef();
  useEffect(() => {
    const element = ref.current;
    if (
      !window.IntersectionObserver ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    element.dataset.reveal = "pending";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((x) => x.isIntersecting)) {
          element.dataset.reveal = "visible";
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`${s.reveal} ${className}`}>
      {children}
    </div>
  );
}
