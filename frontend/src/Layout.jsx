import React, { useEffect, useRef, useState } from "react";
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
// Gợi ý chạy trong ô tìm kiếm: gõ từng chữ, xóa rồi sang gợi ý tiếp theo, kèm con trỏ nhấp nháy.
const searchHints = [
  "Gốm Bát Tràng",
  "Bình men lam vẽ tay",
  "Bộ ấm chén men rạn",
  "Chum sành, lu đất nung",
  "Tượng gốm phong thủy",
  "Đĩa gốm sơn mài",
];
function useTypingHint(hints) {
  const [text, setText] = useState(hints[0]);
  const [caret, setCaret] = useState(true);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setText("Gốm Bát Tràng, bình men lam…");
      setCaret(false);
      return undefined;
    }
    let index = 0;
    let length = 0;
    let deleting = false;
    let timer;
    const tick = () => {
      const chars = Array.from(hints[index]);
      if (!deleting) {
        length += 1;
        setText(chars.slice(0, length).join(""));
        if (length >= chars.length) {
          deleting = true;
          timer = setTimeout(tick, 1800);
          return;
        }
        timer = setTimeout(tick, 85);
        return;
      }
      length -= 1;
      setText(chars.slice(0, length).join(""));
      if (length <= 0) {
        deleting = false;
        index = (index + 1) % hints.length;
        timer = setTimeout(tick, 400);
        return;
      }
      timer = setTimeout(tick, 35);
    };
    setText("");
    timer = setTimeout(tick, 600);
    const blink = setInterval(() => setCaret((on) => !on), 530);
    return () => {
      clearTimeout(timer);
      clearInterval(blink);
    };
  }, [hints]);
  return text + (caret ? "|" : "\u2009");
}
function SearchBox({ value, onChange, onSubmit }) {
  const hint = useTypingHint(searchHints);
  return (
    <form
      role="search"
      className={s.search}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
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
        placeholder={hint}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </form>
  );
}
function AccountButtons({ actor }) {
  return actor ? (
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
  );
}
export function Header() {
  const { actor } = useAuth();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => setMenu(false), [location.pathname, location.search]);
  const submit = () => navigate("/san-pham?tim=" + encodeURIComponent(search.trim()));
  // Thanh lớn trôi theo trang như thường. Khi đã cuộn qua nó, một thanh gọn trượt xuống
  // và dính ở trên cùng. Chỉ đổi transform/opacity nên trang không bị giật.
  const headerRef = useRef(null);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = headerRef.current?.offsetHeight ?? 160;
      setPinned(window.scrollY > height);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <>
      <header ref={headerRef} className={s.header}>
        <Link to="/" className={s.logo} aria-label="vCraft — Trang chủ">
          <span translate="no">vCraft</span>
          <small>Làng nghề Việt</small>
        </Link>
        <div className={s.navigation}>
          <div className={s.tools}>
            <SearchBox value={search} onChange={setSearch} onSubmit={submit} />
            <AccountButtons actor={actor} />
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
      <div
        className={s.bar + (pinned ? " " + s.barShown : "")}
        aria-hidden={!pinned}
        inert={!pinned}
      >
        <div className={s.barInner}>
          <Link to="/" className={s.barLogo} aria-label="vCraft — Trang chủ" translate="no">
            vCraft
          </Link>
          <nav aria-label="Điều hướng nhanh" className={s.barNav}>
            {links.map(([to, label]) => (
              <NavLink key={to} to={to}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className={s.barTools}>
            <SearchBox value={search} onChange={setSearch} onSubmit={submit} />
            <AccountButtons actor={actor} />
          </div>
        </div>
      </div>
    </>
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
