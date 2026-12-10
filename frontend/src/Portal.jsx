import React, { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { api } from "./api";
import { useAuth } from "./Auth";
import { useMutation, useApi } from "./useApi";
import { Button, Confirm, Feedback, ApiState, Field } from "./UI";
import s from "./Portal.module.css";
export const portalLinks = {
  BUYER: [
    ["/mua-si/yeu-cau", "Yêu cầu của bạn"],
    ["/mua-si/yeu-cau/moi", "Tạo yêu cầu"],
    ["/mua-si/tai-khoan", "Tài khoản"],
  ],
  ARTISAN: [
    ["/xuong", "Không gian quản lý"],
    ["/xuong/ho-so", "Hồ sơ xưởng"],
    ["/xuong/lich", "Lịch đón khách"],
    ["/xuong/chung-nhan", "Chứng nhận"],
    ["/xuong/san-pham", "Sản phẩm"],
    ["/xuong/lo-hang", "Lô hàng & truy xuất"],
    ["/xuong/yeu-cau", "Yêu cầu & báo giá"],
    ["/xuong/tai-khoan", "Tài khoản"],
  ],
  ADMIN: [
    ["/quan-tri", "Tổng quan"],
    ["/quan-tri/ho-gia-dinh", "Quản lý xưởng"],
    ["/quan-tri/tin-tuc", "Tin tức"],
    ["/quan-tri/the", "Tag sản phẩm"],
    ["/quan-tri/noi-bat", "Nội dung nổi bật"],
    ["/quan-tri/bao-cao", "Báo cáo vi phạm"],
    ["/quan-tri/hau-kiem", "Hậu kiểm"],
    ["/quan-tri/tai-khoan", "Tài khoản"],
  ],
};
const roleNames = { BUYER: "Buyer", ARTISAN: "Nghệ nhân", ADMIN: "Quản trị" };
// Số yêu cầu báo giá xưởng chưa mở; tải lại khi đổi trang hoặc khi vừa đọc.
function useUnreadBadge(enabled) {
  const location = useLocation();
  const [count, setCount] = useState(0);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const refresh = () => setTick((n) => n + 1);
    window.addEventListener("vcraft:badge", refresh);
    return () => window.removeEventListener("vcraft:badge", refresh);
  }, []);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    api("/api/artisan/quote-requests/badge", { signal: controller.signal })
      .then((r) => setCount(r?.count || 0))
      .catch(() => {});
    return () => controller.abort();
  }, [enabled, location.pathname, tick]);
  return count;
}
export default function Portal() {
  const { actor, logout } = useAuth();
  const mutation = useMutation();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const unread = useUnreadBadge(actor.role === "ARTISAN");
  return (
    <div className={s.portal}>
      <a className="skip-link" href="#portal-main">
        Đến nội dung
      </a>
      <header className={s.header}>
        <Link className={s.brand} to="/">
          vCraft
        </Link>
        <span>Khu vực {roleNames[actor.role]}</span>
        <Link className={s.website} to="/">
          Xem website
        </Link>
        <Button tone="brown" onClick={() => setConfirm(true)}>
          Đăng xuất
        </Button>
      </header>
      <div className={s.body}>
        <aside className={s.sidebar}>
          <h2>{roleNames[actor.role]}</h2>
          <nav aria-label="Điều hướng khu vực tài khoản">
            {portalLinks[actor.role].map(([to, label]) => (
              <NavLink
                to={to}
                key={to}
                end={
                  to === "/xuong" ||
                  to === "/quan-tri" ||
                  to === "/mua-si/yeu-cau"
                }
              >
                {label}
                {to === "/xuong/yeu-cau" && unread > 0 && (
                  <span
                    className={s.badge}
                    aria-label={unread + " yêu cầu chưa đọc"}
                  >
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main id="portal-main" className={s.main} tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <Confirm
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Đăng xuất khỏi vCraft?"
        pending={mutation.pending}
        onConfirm={async () => {
          const r = await mutation.execute(logout);
          if (r.ok) {
            setConfirm(false);
            navigate("/dang-nhap", { replace: true });
          }
        }}
      >
        Các thay đổi chưa lưu sẽ không được giữ lại.
      </Confirm>
      <div className={s.sessionFeedback}>
        <Feedback mutation={mutation} />
      </div>
    </div>
  );
}
export function PortalHeading({ title, description, children }) {
  return (
    <div className={s.heading}>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      {children}
    </div>
  );
}
export function Panel({ title, children }) {
  return (
    <section className={s.panel}>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
export function PortalRow({ title, description, to, status, children }) {
  return (
    <article className={s.row}>
      <div>
        <h3>{title}</h3>
        {description && <p>{description}</p>}
        {to && <Link to={to}>Xem chi tiết</Link>}
        {children}
      </div>
      {status && <span className={s.status}>{status}</span>}
    </article>
  );
}
export function Account() {
  const { actor } = useAuth();
  const navigate = useNavigate();
  const mutation = useMutation();
  const [mismatch, setMismatch] = useState("");
  async function change(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("newPassword") !== f.get("confirmPassword")) {
      setMismatch("Mật khẩu nhập lại chưa khớp.");
      return;
    }
    setMismatch("");
    const r = await mutation.execute(() =>
      api("/api/me/change-password", {
        method: "POST",
        body: {
          currentPassword: f.get("currentPassword"),
          newPassword: f.get("newPassword"),
        },
      }),
    );
    if (r.ok) {
      // Backend đã thu hồi mọi phiên, kể cả phiên hiện tại.
      window.dispatchEvent(new Event("vcraft:session-expired"));
      navigate("/dang-nhap", {
        replace: true,
        state: {
          notice: "Đã đổi mật khẩu. Vui lòng đăng nhập lại bằng mật khẩu mới.",
        },
      });
    }
  }
  const fe = (name) => mutation.error?.fieldErrors?.[name];
  return (
    <>
      <PortalHeading
        title="Tài khoản"
        description="Thông tin đăng nhập và bảo mật của tài khoản đang sử dụng."
      />
      <Panel title="Thông tin">
        <dl className={s.facts}>
          <dt>Tên đăng nhập</dt>
          <dd>{actor.username || "—"}</dd>
          {actor.displayName && (
            <>
              <dt>Tên hiển thị</dt>
              <dd>{actor.displayName}</dd>
            </>
          )}
          <dt>Vai trò</dt>
          <dd>{roleNames[actor.role]}</dd>
          {actor.email && (
            <>
              <dt>Email</dt>
              <dd>
                {actor.email} ·{" "}
                {actor.emailVerified ? "đã xác thực" : "chưa xác thực"}
              </dd>
            </>
          )}
          {actor.phone && (
            <>
              <dt>Điện thoại</dt>
              <dd>{actor.phone}</dd>
            </>
          )}
        </dl>
        {actor.role === "BUYER" && !actor.emailVerified && (
          <>
            <p>
              Cần xác thực email trước khi gửi yêu cầu mua sỉ đến các xưởng.
            </p>
            <Button tone="brown" to="/xac-thuc-email">
              Xác thực email
            </Button>
          </>
        )}
      </Panel>
      <Panel title="Đổi mật khẩu">
        <p className="muted">
          Sau khi đổi, mọi phiên đăng nhập trên các thiết bị khác cũng kết thúc.
        </p>
        <form className="stack" onSubmit={change}>
          <Field
            label="Mật khẩu hiện tại"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            error={fe("currentPassword")}
          />
          <div className="form-grid">
            <Field
              label="Mật khẩu mới"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              hint="Tối thiểu 8 ký tự."
              error={fe("newPassword")}
            />
            <Field
              label="Nhập lại mật khẩu mới"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              error={mismatch}
            />
          </div>
          <Feedback mutation={mutation} />
          <Button type="submit" disabled={mutation.pending}>
            {mutation.pending ? "Đang đổi…" : "Đổi mật khẩu"}
          </Button>
        </form>
      </Panel>
    </>
  );
}
export function ArtisanHome() {
  const workshop = useApi("/api/artisan/workshop");
  return (
    <>
      <PortalHeading
        title="Không gian quản lý xưởng"
        description="Quản lý nội dung xưởng và những trao đổi mua sỉ thuộc phạm vi của bạn."
      />
      <ApiState resource={workshop}>
        {workshop.data && (
          <PortalRow
            title={workshop.data.name}
            description="Thông tin, liên hệ và câu chuyện công khai của xưởng"
            to="/xuong/ho-so"
          />
        )}
      </ApiState>
      {portalLinks.ARTISAN.slice(2).map(([to, title]) => (
        <PortalRow key={to} title={title} to={to} />
      ))}
    </>
  );
}
