import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "./Auth";
import { useMutation, useApi } from "./useApi";
import { Button, Confirm, Feedback, ApiState } from "./UI";
import s from "./Portal.module.css";
export const portalLinks = {
  BUYER: [
    ["/mua-si/yeu-cau", "Yêu cầu của bạn"],
    ["/mua-si/yeu-cau/moi", "Tạo yêu cầu"],
    ["/mua-si/tai-khoan", "Phiên đăng nhập"],
  ],
  ARTISAN: [
    ["/xuong", "Không gian quản lý"],
    ["/xuong/ho-so", "Hồ sơ xưởng"],
    ["/xuong/lich", "Lịch đón khách"],
    ["/xuong/chung-nhan", "Chứng nhận"],
    ["/xuong/san-pham", "Sản phẩm"],
    ["/xuong/lo-hang", "Lô hàng & truy xuất"],
    ["/xuong/yeu-cau", "Yêu cầu & báo giá"],
  ],
  ADMIN: [
    ["/quan-tri", "Tổng quan"],
    ["/quan-tri/ho-gia-dinh", "Quản lý xưởng"],
    ["/quan-tri/tin-tuc", "Tin tức"],
    ["/quan-tri/the", "Tag sản phẩm"],
    ["/quan-tri/noi-bat", "Nội dung nổi bật"],
    ["/quan-tri/hau-kiem", "Hậu kiểm"],
  ],
};
const roleNames = { BUYER: "Buyer", ARTISAN: "Nghệ nhân", ADMIN: "Quản trị" };
export default function Portal() {
  const { actor, logout } = useAuth();
  const mutation = useMutation();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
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
  return (
    <>
      <PortalHeading
        title="Phiên đăng nhập"
        description="Tài khoản đang sử dụng vCraft trên trình duyệt này."
      />
      <Panel>
        <dl>
          <dt>Mã tài khoản</dt>
          <dd>{actor.id}</dd>
          <dt>Vai trò</dt>
          <dd>{roleNames[actor.role]}</dd>
        </dl>
        <p>Đăng xuất bằng nút ở đầu trang khi bạn kết thúc công việc.</p>
        <Button tone="brown" to="/xac-thuc-email">
          Xác thực email Buyer
        </Button>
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
