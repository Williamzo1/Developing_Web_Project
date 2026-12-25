import React, { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "framer-motion";
import {
  LayoutDashboard,
  Store,
  CalendarClock,
  BadgeCheck,
  Package,
  Layers,
  MessagesSquare,
  UserRound,
  FilePlus2,
  ClipboardList,
  Newspaper,
  Tags,
  Sparkles,
  Flag,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ArrowLeft,
  KeyRound,
  MailWarning,
} from "lucide-react";
import { api } from "./api";
import { useAuth } from "./Auth";
import { LIVE, useMutation, useApi } from "./useApi";
import { useTitle } from "./useTitle";
import { Button, Confirm, Feedback, ApiState, Field, Photo } from "./UI";
import {
  PageMotion,
  StatGrid,
  StatTile,
  Section,
  ItemList,
  ListItem,
  StatusBadge,
  EmptyState,
  Checklist,
  deadlineText,
} from "./PortalKit";
import { items, date } from "./format";
import s from "./Portal.module.css";
import a from "./AdminPages.module.css";
// Menu chia nhóm theo việc người dùng cần làm; mục cuối luôn là Tài khoản.
export const portalNav = {
  BUYER: [
    {
      items: [
        ["/mua-si/yeu-cau", "Yêu cầu của bạn", ClipboardList],
        ["/mua-si/yeu-cau/moi", "Tạo yêu cầu mới", FilePlus2],
      ],
    },
  ],
  ARTISAN: [
    { items: [["/xuong", "Tổng quan", LayoutDashboard]] },
    {
      title: "Giao dịch",
      items: [["/xuong/yeu-cau", "Yêu cầu & báo giá", MessagesSquare]],
    },
    {
      title: "Hàng hóa",
      items: [
        ["/xuong/san-pham", "Sản phẩm", Package],
        ["/xuong/lo-hang", "Lô hàng & truy xuất", Layers],
      ],
    },
    {
      title: "Xưởng của bạn",
      items: [
        ["/xuong/ho-so", "Hồ sơ xưởng", Store],
        ["/xuong/lich", "Lịch đón khách", CalendarClock],
        ["/xuong/chung-nhan", "Chứng nhận", BadgeCheck],
      ],
    },
  ],
  ADMIN: [
    { items: [["/quan-tri", "Tổng quan", LayoutDashboard]] },
    {
      title: "Xưởng & nội dung",
      items: [
        ["/quan-tri/ho-gia-dinh", "Quản lý xưởng", Store],
        ["/quan-tri/hau-kiem", "Hậu kiểm", ShieldCheck],
        ["/quan-tri/bao-cao", "Báo cáo vi phạm", Flag],
      ],
    },
    {
      title: "Trang công khai",
      items: [
        ["/quan-tri/tin-tuc", "Tin tức", Newspaper],
        ["/quan-tri/noi-bat", "Nội dung nổi bật", Sparkles],
        ["/quan-tri/the", "Tag sản phẩm", Tags],
      ],
    },
  ],
};
const accountPath = { BUYER: "/mua-si", ARTISAN: "/xuong", ADMIN: "/quan-tri" };
export const portalLinks = Object.fromEntries(
  Object.entries(portalNav).map(([role, groups]) => [
    role,
    [
      ...groups.flatMap((g) => g.items.map(([to, label]) => [to, label])),
      [accountPath[role] + "/tai-khoan", "Tài khoản"],
    ],
  ]),
);
const roleNames = {
  BUYER: "Người mua sỉ",
  ARTISAN: "Nghệ nhân",
  ADMIN: "Ban quản lý",
};
// Số yêu cầu báo giá xưởng chưa mở; tải lại khi đổi trang hoặc khi vừa đọc.
function useUnreadBadge(enabled) {
  const location = useLocation();
  const [count, setCount] = useState(0);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const refresh = () => setTick((n) => n + 1);
    const poll = () => !document.hidden && refresh();
    window.addEventListener("vcraft:badge", refresh);
    if (!enabled)
      return () => window.removeEventListener("vcraft:badge", refresh);
    const timer = setInterval(poll, LIVE);
    window.addEventListener("focus", poll);
    return () => {
      window.removeEventListener("vcraft:badge", refresh);
      window.removeEventListener("focus", poll);
      clearInterval(timer);
    };
  }, [enabled]);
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
// Cảnh báo trước khi rời trang khi một biểu mẫu trong khu vực tài khoản còn
// thay đổi chưa lưu. Biểu mẫu "bẩn" khi người dùng nhập/đổi giá trị, sạch lại
// khi gửi hoặc khi đổi trang. Không dùng useBlocker vì app chạy BrowserRouter.
const LEAVE_MESSAGE = "Bạn có thay đổi chưa lưu. Rời trang và bỏ các thay đổi?";
function useUnsavedGuard(ref) {
  const location = useLocation();
  const forms = useRef(new Set());
  useEffect(() => {
    forms.current.clear();
  }, [location.pathname]);
  useEffect(() => {
    const root = ref.current;
    // Form trong hộp thoại có thể bị đóng mà không gửi: chỉ tính form còn trong DOM.
    const isDirty = () => {
      for (const form of forms.current)
        if (!form.isConnected) forms.current.delete(form);
      return forms.current.size > 0;
    };
    const mark = (e) => {
      const form = e.target.form;
      if (form && !form.hasAttribute("data-no-guard")) forms.current.add(form);
    };
    const clear = (e) => forms.current.delete(e.target);
    const beforeUnload = (e) => {
      if (!isDirty()) return;
      e.preventDefault();
      e.returnValue = "";
    };
    const click = (e) => {
      const link = e.target.closest?.("a[href]");
      if (
        !link ||
        !isDirty() ||
        !link ||
        link.target === "_blank" ||
        link.hasAttribute("download") ||
        link.getAttribute("href").startsWith("#") ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey
      )
        return;
      if (window.confirm(LEAVE_MESSAGE)) forms.current.clear();
      else {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    root.addEventListener("input", mark);
    root.addEventListener("change", mark);
    root.addEventListener("submit", clear);
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", click, true);
    return () => {
      root.removeEventListener("input", mark);
      root.removeEventListener("change", mark);
      root.removeEventListener("submit", clear);
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", click, true);
    };
  }, [ref]);
}
function SidebarNav({ role, unread, onNavigate }) {
  const exact = ["/xuong", "/quan-tri", "/mua-si/yeu-cau"];
  return (
    <nav aria-label="Điều hướng khu vực tài khoản" className={s.nav}>
      {portalNav[role].map((group, i) => (
        <div className={s.navGroup} key={i}>
          {group.title && <p className={s.navTitle}>{group.title}</p>}
          {group.items.map(([to, label, Icon]) => (
            <NavLink
              to={to}
              key={to}
              end={exact.includes(to)}
              onClick={onNavigate}
            >
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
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
        </div>
      ))}
    </nav>
  );
}
function Identity({ actor, onLogout, onNavigate }) {
  const name = actor.displayName || actor.username || roleNames[actor.role];
  return (
    <div className={s.identity}>
      <Link
        to={accountPath[actor.role] + "/tai-khoan"}
        className={s.person}
        onClick={onNavigate}
      >
        <span className={s.avatar} aria-hidden="true">
          {(name || "?").trim().charAt(0).toUpperCase()}
        </span>
        <span className={s.personText}>
          <strong>{name}</strong>
          <small>{roleNames[actor.role]} · Tài khoản</small>
        </span>
        <UserRound size={18} aria-hidden="true" className={s.personIcon} />
      </Link>
      <div className={s.identityActions}>
        <Link to="/" className={s.ghost} onClick={onNavigate}>
          <ExternalLink size={16} aria-hidden="true" />
          Xem website
        </Link>
        <button type="button" className={s.ghost} onClick={onLogout}>
          <LogOut size={16} aria-hidden="true" />
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
export default function Portal() {
  const { actor, logout } = useAuth();
  const mutation = useMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const reduce = useReducedMotion();
  const [confirm, setConfirm] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const unread = useUnreadBadge(actor.role === "ARTISAN");
  const mainRef = useRef();
  useUnsavedGuard(mainRef);
  useEffect(() => setDrawer(false), [location.pathname]);
  useEffect(() => {
    if (!drawer) return;
    const key = (e) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [drawer]);
  const askLogout = () => {
    setDrawer(false);
    setConfirm(true);
  };
  const brand = (
    <Link className={s.brand} to={accountPath[actor.role]} translate="no">
      <span>
        vCraft
        <small>Khu vực {roleNames[actor.role].toLowerCase()}</small>
      </span>
    </Link>
  );
  return (
    <LazyMotion features={domAnimation} strict>
      <div className={`market account ${s.portal}`}>
        <a className="skip-link" href="#portal-main">
          Đến nội dung
        </a>
        <aside className={s.sidebar}>
          {brand}
          <SidebarNav role={actor.role} unread={unread} />
          <Identity actor={actor} onLogout={askLogout} />
        </aside>
        <header className={s.mobileBar}>
          {brand}
          <button
            type="button"
            className={s.menuButton}
            aria-expanded={drawer}
            aria-controls="portal-drawer"
            onClick={() => setDrawer(true)}
          >
            <Menu size={20} aria-hidden="true" />
            Menu
            {unread > 0 && <span className={s.menuDot} aria-hidden="true" />}
          </button>
        </header>
        <AnimatePresence>
          {drawer && (
            <>
              <m.div
                key="backdrop"
                className={s.backdrop}
                onClick={() => setDrawer(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.2 }}
              />
              <m.aside
                key="drawer"
                id="portal-drawer"
                className={s.drawer}
                role="dialog"
                aria-modal="true"
                aria-label="Menu khu vực tài khoản"
                initial={reduce ? { opacity: 0 } : { x: "-100%" }}
                animate={reduce ? { opacity: 1 } : { x: 0 }}
                exit={reduce ? { opacity: 0 } : { x: "-100%" }}
                transition={{
                  type: "tween",
                  duration: 0.28,
                  ease: [0.33, 0.7, 0.3, 1],
                }}
              >
                <div className={s.drawerHead}>
                  {brand}
                  <button
                    type="button"
                    className={s.closeButton}
                    onClick={() => setDrawer(false)}
                    aria-label="Đóng menu"
                    autoFocus
                  >
                    <X size={20} aria-hidden="true" />
                  </button>
                </div>
                <SidebarNav
                  role={actor.role}
                  unread={unread}
                  onNavigate={() => setDrawer(false)}
                />
                <Identity
                  actor={actor}
                  onLogout={askLogout}
                  onNavigate={() => setDrawer(false)}
                />
              </m.aside>
            </>
          )}
        </AnimatePresence>
        <main id="portal-main" ref={mainRef} className={s.main} tabIndex={-1}>
          <div className={s.mainInner}>
            <PageMotion id={location.pathname}>
              <Outlet />
            </PageMotion>
          </div>
        </main>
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
    </LazyMotion>
  );
}
export function PortalHeading({ title, description, eyebrow, back, children }) {
  useTitle(title);
  return (
    <div className={s.heading}>
      <div className={s.headingText}>
        {back && (
          <Link to={back[0]} className={s.back}>
            <ArrowLeft size={16} aria-hidden="true" />
            {back[1]}
          </Link>
        )}
        {eyebrow && <p className={s.eyebrow}>{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className={s.lead}>{description}</p>}
      </div>
      {children && <div className={s.headingActions}>{children}</div>}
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
  const name = actor.displayName || actor.username || "?";
  return (
    <>
      <PortalHeading
        title="Tài khoản"
        description="Thông tin đăng nhập và bảo mật của tài khoản đang sử dụng."
      />
      <div className={a.layout}>
        <section className={a.card} aria-labelledby="account-info">
          <div className={a.identity}>
            <span className={a.avatar} aria-hidden="true">
              {name.trim().charAt(0).toUpperCase()}
            </span>
            <div>
              <h2 id="account-info">{name}</h2>
              <StatusBadge tone="clay">{roleNames[actor.role]}</StatusBadge>
            </div>
          </div>
          <dl className={a.facts}>
            <div>
              <dt>Tên đăng nhập</dt>
              <dd>{actor.username || "—"}</dd>
            </div>
            {actor.email && (
              <div>
                <dt>Email</dt>
                <dd>
                  {actor.email}
                  {actor.emailVerified ? (
                    <StatusBadge tone="celadon">Đã xác thực</StatusBadge>
                  ) : (
                    <StatusBadge tone="ochre">Chưa xác thực</StatusBadge>
                  )}
                </dd>
              </div>
            )}
            {actor.phone && (
              <div>
                <dt>Điện thoại</dt>
                <dd>{actor.phone}</dd>
              </div>
            )}
          </dl>
          {actor.role === "BUYER" && !actor.emailVerified && (
            <div className={a.warn}>
              <MailWarning size={20} aria-hidden="true" />
              <p>
                Cần xác thực email trước khi gửi yêu cầu mua sỉ đến các xưởng.
              </p>
              <Button tone="brown" to="/xac-thuc-email">
                Xác thực email
              </Button>
            </div>
          )}
        </section>
        <section className={a.card} aria-labelledby="account-password">
          <header className={a.cardHead}>
            <span className={a.cardIcon} aria-hidden="true">
              <KeyRound size={22} />
            </span>
            <div>
              <h2 id="account-password">Đổi mật khẩu</h2>
              <p>
                Sau khi đổi, mọi phiên đăng nhập, kể cả phiên này, đều kết thúc.
              </p>
            </div>
          </header>
          <form className={a.form} onSubmit={change}>
            <Field
              label="Mật khẩu hiện tại"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              required
              error={fe("currentPassword")}
            />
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
            <Feedback mutation={mutation} />
            <Button type="submit" disabled={mutation.pending}>
              <KeyRound size={18} aria-hidden="true" />
              {mutation.pending ? "Đang đổi…" : "Đổi mật khẩu"}
            </Button>
          </form>
        </section>
      </div>
    </>
  );
}
export function ArtisanHome() {
  const workshop = useApi("/api/artisan/workshop");
  const products = useApi("/api/artisan/products");
  const batches = useApi("/api/artisan/batches");
  const inbox = useApi("/api/artisan/quote-requests?page=0&size=5", {
    every: LIVE,
  });
  const badge = useApi("/api/artisan/quote-requests/badge", {
    every: LIVE,
  });
  const w = workshop.data;
  const productCount = products.data ? items(products.data).length : null;
  const batchCount = batches.data ? items(batches.data).length : null;
  const checklist = w
    ? [
        {
          label: "Viết giới thiệu xưởng",
          done: !!w.description,
          to: "/xuong/ho-so",
        },
        {
          label: "Kể câu chuyện gia đình làm nghề",
          done: !!w.familyHistory,
          to: "/xuong/ho-so",
        },
        {
          label: "Chọn ảnh bìa cho xưởng",
          done: !!w.coverImage,
          to: "/xuong/ho-so",
        },
        {
          label: "Ghim vị trí xưởng trên bản đồ",
          done: w.latitude != null && w.longitude != null,
          to: "/xuong/ho-so",
        },
        {
          label: "Đặt lịch đón khách",
          done: (w.hours || []).length > 0,
          to: "/xuong/lich",
        },
        {
          label: "Thêm chứng nhận",
          done: (w.certificates || []).length > 0,
          to: "/xuong/chung-nhan",
        },
        {
          label: "Đăng sản phẩm đầu tiên",
          done: productCount > 0,
          to: "/xuong/san-pham/moi",
        },
        {
          label: "Tạo lô hàng có mã truy xuất",
          done: batchCount > 0,
          to: "/xuong/lo-hang/moi",
        },
      ]
    : [];
  const unread = badge.data?.count || 0;
  return (
    <>
      <ApiState resource={workshop}>
        {w && (
          <section className={s.welcome}>
            <div className={s.welcomeCopy}>
              <p className={`${s.eyebrow} ${s.welcomeEyebrow}`}>
                {w.lockedAt
                  ? "Xưởng đang bị khóa"
                  : w.approved
                    ? "Xưởng đã được duyệt"
                    : "Đang chờ Ban quản lý duyệt"}
              </p>
              <h2>{w.name}</h2>
              <p>
                {unread > 0
                  ? "Có " +
                    unread +
                    " yêu cầu mua sỉ mới đang chờ xưởng xem và báo giá."
                  : "Chưa có yêu cầu mới. Hồ sơ càng đầy đủ, người mua càng dễ tìm thấy xưởng."}
              </p>
              <div className={s.welcomeActions}>
                <Button to="/xuong/yeu-cau" className={s.onDark}>
                  <MessagesSquare size={18} aria-hidden="true" />
                  {unread > 0 ? "Xem yêu cầu mới" : "Hộp yêu cầu"}
                </Button>
                {w.slug && w.approved && (
                  <Button
                    to={"/nghe-nhan/" + w.slug}
                    tone="brown"
                    className={s.onDarkOutline}
                  >
                    <ExternalLink size={18} aria-hidden="true" />
                    Trang công khai
                  </Button>
                )}
              </div>
            </div>
            <Photo
              image={w.coverImage || "/images/market/workshop.jpg"}
              size="large"
              alt={"Hình ảnh " + w.name}
              className={s.welcomePhoto}
            />
          </section>
        )}
      </ApiState>
      <StatGrid>
        <StatTile
          icon={MessagesSquare}
          tone="ochre"
          label="Yêu cầu chưa đọc"
          value={badge.data ? unread : null}
          to="/xuong/yeu-cau"
        />
        <StatTile
          icon={ClipboardList}
          tone="celadon"
          label="Yêu cầu trong hộp"
          value={inbox.data?.totalElements}
          to="/xuong/yeu-cau"
        />
        <StatTile
          icon={Package}
          tone="terracotta"
          label="Sản phẩm"
          value={productCount}
          to="/xuong/san-pham"
        />
        <StatTile
          icon={Layers}
          tone="moss"
          label="Lô hàng"
          value={batchCount}
          to="/xuong/lo-hang"
        />
      </StatGrid>
      <div className={s.split}>
        <Section
          title="Yêu cầu gần đây"
          action={<Link to="/xuong/yeu-cau">Xem tất cả</Link>}
        >
          <ApiState resource={inbox}>
            {items(inbox.data).length === 0 ? (
              <EmptyState icon={MessagesSquare} title="Chưa có yêu cầu nào">
                Yêu cầu mua sỉ chỉ định xưởng hoặc khớp tag sản phẩm của xưởng
                sẽ hiện ở đây.
              </EmptyState>
            ) : (
              <ItemList label="Yêu cầu gần đây">
                {items(inbox.data).map((r) => (
                  <ListItem
                    key={r.id}
                    icon={ClipboardList}
                    to={"/xuong/yeu-cau/" + r.id}
                    title={r.title || "Yêu cầu chưa có tiêu đề"}
                    meta={[
                      r.quantity ? r.quantity + " " + (r.unit || "") : null,
                      ["SENT", "BIDDING"].includes(r.status)
                        ? deadlineText(r.biddingDeadline)
                        : "Cập nhật " + date(r.updatedAt),
                    ]}
                    status={<StatusBadge status={r.status} />}
                  />
                ))}
              </ItemList>
            )}
          </ApiState>
        </Section>
        <div>
          {w && (
            <Section title="Hoàn thiện hồ sơ">
              <Checklist items={checklist} />
            </Section>
          )}
          <Section title="Thao tác nhanh">
            <div className={s.quick}>
              <Link to="/xuong/san-pham/moi">
                <Package size={18} aria-hidden="true" />
                Thêm sản phẩm
              </Link>
              <Link to="/xuong/lo-hang/moi">
                <Layers size={18} aria-hidden="true" />
                Tạo lô hàng mới
              </Link>
              <Link to="/xuong/lich">
                <CalendarClock size={18} aria-hidden="true" />
                Cập nhật lịch đón khách
              </Link>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
