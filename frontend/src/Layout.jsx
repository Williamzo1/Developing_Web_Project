import React, { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowRight,
  Search,
  ShieldCheck,
  QrCode,
  MessagesSquare,
  MapPin,
} from "lucide-react";
import { accountHome, useAuth } from "./Auth";
import { useApi } from "./useApi";
import { items } from "./format";
import { Button } from "./UI";
import s from "./Layout.module.css";

// Ảnh minh họa cho từng danh mục (theo slug); danh mục mới chưa có ảnh dùng ảnh mặc định.
export const categoryImages = {
  "coc-gom": "/images/market/cat-am-chen.jpg",
  "binh-gom": "/images/market/cat-binh.jpg",
  "tuong-trang-tri": "/images/market/cat-tuong.jpg",
};
export const categoryImage = (slug, i = 0) =>
  categoryImages[slug] ||
  [
    "/images/market/cat-dat-nung.jpg",
    "/images/market/cat-binh.jpg",
    "/images/market/cat-am-chen.jpg",
  ][i % 3];

const links = [
  ["/san-pham", "Sản phẩm", "products"],
  ["/nghe-nhan", "Xưởng gốm", "workshops"],
  ["/lo-mua-si", "Lô mua sỉ"],
  ["/ban-do", "Bản đồ làng nghề"],
  ["/cau-chuyen", "Câu chuyện"],
  ["/tin-tuc", "Tin tức"],
];
const announcements = [
  ["Mua sỉ trực tiếp từ các xưởng gốm Bát Tràng", "/lo-mua-si"],
  ["Gửi một yêu cầu, nhận báo giá từ nhiều xưởng", "/dang-ky"],
  ["Quét mã QR để xem hành trình của từng lô gốm", "/lo-mua-si"],
];
// Gợi ý chạy trong ô tìm kiếm: gõ từng chữ, xóa rồi sang gợi ý tiếp theo, kèm con trỏ nhấp nháy.
const searchHints = [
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
      setText("Bình men lam, bộ ấm chén…");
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
  return "Tìm " + text.toLocaleLowerCase("vi") + (caret ? "|" : "\u2009");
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
      <Search size={18} strokeWidth={1.8} aria-hidden="true" />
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
      <button type="submit">Tìm</button>
    </form>
  );
}
// Dải thông báo trên cùng: các thông điệp thay nhau trượt lên.
function Announcement() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
      return undefined;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % announcements.length),
      4800,
    );
    return () => clearInterval(timer);
  }, []);
  const [text, to] = announcements[index];
  return (
    <div className={s.announcement}>
      <Link to={to} key={index} className={s.announcementText}>
        {text}
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}
// Menu thả xuống khi rê chuột hoặc đưa focus bàn phím vào mục cha.
function MegaMenu({ kind }) {
  const categories = useApi(kind === "products" ? "/api/quote-categories" : null);
  const tags = useApi(kind === "products" ? "/api/quote-tags" : null);
  const workshops = useApi(kind === "workshops" ? "/api/workshops" : null, {
    all: true,
  });
  if (kind === "products") {
    const list = categories.data || [];
    return (
      <div className={s.mega}>
        <div className={s.megaColumn}>
          <p className={s.megaTitle}>Danh mục</p>
          <Link to="/san-pham">Tất cả sản phẩm</Link>
          {categories.loading && <span className={s.megaMuted}>Đang tải…</span>}
          {categories.error && (
            <span className={s.megaMuted}>Chưa tải được danh mục</span>
          )}
          {list.map((c) => (
            <Link key={c.id} to={"/san-pham?danh-muc=" + c.id}>
              {c.name}
            </Link>
          ))}
        </div>
        <div className={s.megaColumn}>
          <p className={s.megaTitle}>Đặc trưng</p>
          {(tags.data || []).slice(0, 8).map((t) => (
            <Link key={t.id} to={"/san-pham?the=" + encodeURIComponent(t.slug)}>
              {t.name}
            </Link>
          ))}
          {!tags.loading && !tags.data?.length && (
            <span className={s.megaMuted}>Chưa có đặc trưng</span>
          )}
        </div>
        <div className={s.megaTiles}>
          {list.slice(0, 3).map((c, i) => (
            <Link
              key={c.id}
              to={"/san-pham?danh-muc=" + c.id}
              className={s.megaTile}
            >
              <span className={s.megaTileImage}>
                <img src={categoryImage(c.slug, i)} alt="" loading="lazy" />
              </span>
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    );
  }
  const list = items(workshops.data);
  return (
    <div className={s.mega}>
      <div className={`${s.megaColumn} ${s.megaWide}`}>
        <p className={s.megaTitle}>Các xưởng trong làng</p>
        {workshops.loading && <span className={s.megaMuted}>Đang tải…</span>}
        {workshops.error && (
          <span className={s.megaMuted}>Chưa tải được danh sách xưởng</span>
        )}
        <div className={s.megaList}>
          {list.slice(0, 12).map((w) => (
            <Link key={w.id} to={"/nghe-nhan/" + encodeURIComponent(w.slug)}>
              {w.name}
              {w.openNow && <span className={s.megaOpen}>Đang mở cửa</span>}
            </Link>
          ))}
        </div>
        <Link to="/nghe-nhan" className={s.megaMore}>
          Xem tất cả xưởng <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
      <Link to="/ban-do" className={s.megaPromo}>
        <img src="/images/market/story.jpg" alt="" loading="lazy" />
        <span>
          <strong>Bản đồ làng nghề</strong>
          Xem xưởng nào đang mở cửa đón khách
        </span>
      </Link>
    </div>
  );
}
function NavItem({ to, label, kind }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname, location.search]);
  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);
  if (!kind)
    return (
      <li>
        <NavLink to={to} className={s.navLink}>
          {label}
        </NavLink>
      </li>
    );
  return (
    <li
      className={s.navItem}
      data-open={open}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <NavLink to={to} className={s.navLink} aria-expanded={open}>
        {label}
      </NavLink>
      <div className={s.megaWrap} inert={!open}>
        {(open || mounted) && <MegaMenu kind={kind} />}
      </div>
    </li>
  );
}
export function Header() {
  const { actor } = useAuth();
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const submit = () =>
    navigate("/san-pham?tim=" + encodeURIComponent(search.trim()));
  // Viền và bóng dưới thanh trên cùng chỉ hiện khi đã cuộn khỏi đầu trang.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 40);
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
      <Announcement />
      <header className={s.header} data-scrolled={scrolled}>
        <div className={s.headerMain}>
          <Link to="/" className={s.logo} aria-label="vCraft — Trang chủ">
            <span translate="no">vCraft</span>
          </Link>
          <SearchBox value={search} onChange={setSearch} onSubmit={submit} />
          <div className={s.account}>
            {actor ? (
              <Button to={accountHome(actor.role)}>Khu vực của tôi</Button>
            ) : (
              <>
                <Link to="/dang-nhap" className={s.signIn}>
                  Đăng nhập
                </Link>
                <Button to="/dang-ky">Đăng ký mua sỉ</Button>
              </>
            )}
          </div>
        </div>
        <nav aria-label="Điều hướng chính" className={s.nav}>
          <ul>
            {links.map(([to, label, kind]) => (
              <NavItem key={to} to={to} label={label} kind={kind} />
            ))}
          </ul>
          <Link to="/dang-ky?vai-tro=ARTISAN" className={s.navSell}>
            Bạn là xưởng gốm? Mở gian trưng bày
          </Link>
        </nav>
      </header>
    </>
  );
}
const promises = [
  [ShieldCheck, "Xưởng đã được duyệt", "Hồ sơ do Ban quản lý làng nghề kiểm tra."],
  [QrCode, "Truy xuất theo lô", "Mỗi lô gốm có mã QR và các mốc sản xuất."],
  [MessagesSquare, "Báo giá trực tiếp", "Trao đổi thẳng với xưởng, không qua trung gian."],
  [MapPin, "Ghé thăm tận nơi", "Lịch đón khách và vị trí xưởng trên bản đồ."],
];
export function Promises({ className = "" }) {
  return (
    <ul className={`${s.promises} ${className}`}>
      {promises.map(([Icon, title, text]) => (
        <li key={title}>
          <Icon size={26} strokeWidth={1.4} aria-hidden="true" />
          <div>
            <strong>{title}</strong>
            <span>{text}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={`shell ${s.footerTop}`}>
        <Promises />
      </div>
      <div className={`shell ${s.footerGrid}`}>
        <div className={s.footerBrand}>
          <Link to="/" translate="no">
            vCraft
          </Link>
          <p>
            Triển lãm số làng gốm Bát Tràng và kết nối mua sỉ giữa người mua với
            các hộ, xưởng làm nghề.
          </p>
        </div>
        <nav aria-label="Khám phá">
          <h2>Khám phá</h2>
          <Link to="/san-pham">Sản phẩm</Link>
          <Link to="/nghe-nhan">Xưởng gốm</Link>
          <Link to="/lo-mua-si">Lô mua sỉ</Link>
        </nav>
        <nav aria-label="Làng nghề">
          <h2>Làng nghề</h2>
          <Link to="/cau-chuyen">Câu chuyện</Link>
          <Link to="/ban-do">Bản đồ làng nghề</Link>
          <Link to="/tin-tuc">Tin tức</Link>
        </nav>
        <nav aria-label="Tài khoản">
          <h2>Tham gia</h2>
          <Link to="/dang-ky">Đăng ký người mua sỉ</Link>
          <Link to="/dang-ky?vai-tro=ARTISAN">Đăng ký cho xưởng</Link>
          <Link to="/dang-nhap">Đăng nhập</Link>
        </nav>
      </div>
      <div className={`shell ${s.footerEnd}`}>
        <small>© vCraft · Bài tập lớn INT3306</small>
        <small>
          Người mua và xưởng tự thương lượng giá, giao hàng và thanh toán.
          vCraft không tiếp nhận thanh toán.
        </small>
      </div>
    </footer>
  );
}
export function PublicLayout() {
  return (
    <div className="market">
      <a className="skip-link" href="#main">
        Đến nội dung
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
