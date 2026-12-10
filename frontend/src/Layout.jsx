import React, { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { accountHome, useAuth } from "./Auth";
import { Button } from "./UI";
import s from "./Layout.module.css";
const links = [
  ["/nghe-nhan", "Nghệ nhân"],
  ["/san-pham", "Sản phẩm"],
  ["/lo-mua-si", "Lô mua sỉ"],
  ["/cau-chuyen", "Câu chuyện"],
  ["/ban-do", "Bản đồ"],
  ["/tin-tuc", "Tin tức"],
];
export function Header() {
  const { actor } = useAuth();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => setMenu(false), [location.pathname, location.search]);
  return (
    <header className={s.header}>
      <Link to="/" className={s.logo} aria-label="vCraft — Trang chủ">
        <span translate="no">vCraft</span>
        <small>Làng nghề Việt</small>
      </Link>
      <div className={s.navigation}>
        <div className={s.tools}>
          <form
            role="search"
            className={s.search}
            onSubmit={(e) => {
              e.preventDefault();
              navigate("/san-pham?tim=" + encodeURIComponent(search.trim()));
            }}
          >
            <button type="submit" aria-label="Tìm sản phẩm">
              <svg
                viewBox="0 0 20 20"
                width={20}
                height={20}
                aria-hidden="true"
                focusable="false"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              >
                <circle cx="8.75" cy="8.75" r="5.4" />
                <path d="M13.3 13.3l4.2 4.2" />
              </svg>
            </button>
            <input
              type="search"
              name="tim"
              autoComplete="off"
              enterKeyHint="search"
              aria-label="Tìm sản phẩm"
              placeholder="Tìm sản phẩm…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          {actor ? (
            <Button to={accountHome(actor.role)} tone="brown">
              Khu vực của tôi
            </Button>
          ) : (
            <>
              <Button to="/dang-nhap" tone="brown">
                Đăng nhập
              </Button>
              <Button to="/dang-ky">Đăng ký</Button>
            </>
          )}
        </div>
        <button
          className={s.menuToggle}
          aria-expanded={menu}
          aria-controls="primary-navigation"
          onClick={() => setMenu(!menu)}
        >
          <svg
            viewBox="0 0 24 24"
            width={20}
            height={20}
            aria-hidden="true"
            focusable="false"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <path d="M3 7h18M3 12h18M3 17h18" />
          </svg>
          {menu ? "Đóng" : "Danh mục"}
        </button>
        <nav
          id="primary-navigation"
          aria-label="Điều hướng chính"
          className={`${s.nav} ${menu ? s.open : ""}`}
        >
          {links.map(([to, label]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className={s.footer}>
      <div className="shell">
        <Link to="/" className={s.footerBrand} translate="no">
          vCraft
        </Link>
        <p>Triển lãm số làng gốm Bát Tràng và kết nối mua sỉ.</p>
        <nav aria-label="Liên kết cuối trang">
          {links.map(([to, label]) => (
            <Link to={to} key={to}>
              {label}
            </Link>
          ))}
        </nav>
        <div className={s.footerEnd}>
          <small>
            Người mua và xưởng tự thương lượng giá, giao hàng và thanh toán.
            vCraft không tiếp nhận thanh toán.
          </small>
        </div>
      </div>
    </footer>
  );
}
export function PublicLayout() {
  return (
    <>
      <a className="skip-link" href="#main">
        Đến nội dung
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
