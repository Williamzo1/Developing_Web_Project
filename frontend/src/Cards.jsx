import React, { Children, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, MapPin, Pause, Play } from "lucide-react";
import { Photo, Reveal } from "./UI";
import { money, kinds, date, newsKinds } from "./format";
import s from "./Cards.module.css";

// Ảnh trong khung cắt: phóng nhẹ khi rê chuột vào thẻ.
function Frame({ image, alt, shape = "square", children }) {
  return (
    <div className={`${s.frame} ${s[shape]}`}>
      <Photo image={image} alt={alt} size="medium" className={s.image} />
      {children}
    </div>
  );
}
export function ProductCard({ item, showCategory = true }) {
  return (
    <Reveal className={s.cell}>
      <Link
        className={s.card}
        to={"/san-pham/" + encodeURIComponent(item.slug || item.id)}
      >
        <Frame image={item.coverImage || item.imageUrl} alt={item.name}>
          {showCategory && (item.categoryName || item.category) && (
            <span className={s.flag}>{item.categoryName || item.category}</span>
          )}
        </Frame>
        <div className={s.copy}>
          <small className={s.maker}>{item.workshopName || item.workshop}</small>
          <h3>{item.name}</h3>
          <p className={s.price}>
            {item.referencePrice != null ? (
              <>
                <span>Giá tham khảo</span> {money(item.referencePrice)}
              </>
            ) : (
              <span>Liên hệ báo giá</span>
            )}
          </p>
        </div>
      </Link>
    </Reveal>
  );
}
export const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toLocaleUpperCase("vi");
export function WorkshopCard({ item }) {
  return (
    <Reveal className={s.cell}>
      <Link
        className={`${s.card} ${s.brand}`}
        to={"/nghe-nhan/" + encodeURIComponent(item.slug)}
      >
        <Frame image={item.coverImage} alt={item.name} shape="wide" />
        <div className={s.brandBody}>
          <span className={s.avatar} aria-hidden="true">
            {initials(item.name)}
          </span>
          <h3>{item.name}</h3>
          <p className={s.clamp}>{item.description}</p>
          <div className={s.chips}>
            <span>
              <MapPin size={12} aria-hidden="true" /> Bát Tràng
            </span>
            {item.openNow && <span className={s.open}>Đang mở cửa</span>}
            {item.acceptsVisitors && <span>Đón khách tham quan</span>}
          </div>
        </div>
      </Link>
    </Reveal>
  );
}
export function BatchCard({ item }) {
  return (
    <Reveal className={s.cell}>
      <Link
        className={s.card}
        to={"/lo/" + encodeURIComponent(item.publicCode)}
      >
        <Frame image={item.coverImage} alt={item.name || item.code}>
          <span className={s.flag}>{kinds[item.kind] || item.kind}</span>
        </Frame>
        <div className={s.copy}>
          <small className={s.maker}>Mã lô {item.publicCode}</small>
          <h3>{item.name || item.code}</h3>
          <p className={s.meta}>
            {item.quantity
              ? item.quantity + " " + (item.unit || "")
              : "Số lượng theo thỏa thuận"}
            {" · "}
            {item.availableFrom
              ? "từ " + date(item.availableFrom)
              : "trao đổi với xưởng"}
          </p>
          <p className={s.price}>
            {item.referencePrice != null ? (
              <>
                <span>Giá tham khảo</span> {money(item.referencePrice)}
              </>
            ) : (
              <span>Liên hệ báo giá</span>
            )}
          </p>
        </div>
      </Link>
    </Reveal>
  );
}
export function NewsCard({ item }) {
  return (
    <Reveal className={s.cell}>
      <Link className={s.card} to={"/tin-tuc/" + encodeURIComponent(item.slug)}>
        <Frame image={item.coverImage} alt={item.title} shape="wide" />
        <div className={s.copy}>
          <small className={s.maker}>
            {newsKinds[item.kind]} · {date(item.publishedAt)}
          </small>
          <h3 className={s.headline}>{item.title}</h3>
          <span className={s.read}>Đọc bài</span>
        </div>
      </Link>
    </Reveal>
  );
}
export function CardGrid({ children, columns = 3 }) {
  return (
    <div className={s.grid} style={{ "--columns": columns }}>
      {children}
    </div>
  );
}
// Băng chuyền cuộn ngang có nút trước/sau; mỗi lần bấm cuộn gần trọn một khung nhìn.
export function Carousel({ children, label, columns = 4 }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);
  useEffect(() => {
    measure();
    const el = track.current;
    if (!el || !window.ResizeObserver) return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, children]);
  const move = (direction) => {
    const el = track.current;
    el?.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  };
  return (
    <div className={s.carousel}>
      <div
        ref={track}
        className={s.track}
        style={{ "--columns": columns }}
        onScroll={measure}
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        {children}
      </div>
      <button
        type="button"
        className={`${s.arrow} ${s.prev}`}
        onClick={() => move(-1)}
        disabled={edge.start}
        aria-label="Xem mục trước"
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={`${s.arrow} ${s.next}`}
        onClick={() => move(1)}
        disabled={edge.end}
        aria-label="Xem mục tiếp theo"
      >
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
// Dải thẻ tự lướt từng cái: mỗi nhịp dời một ô, thẻ sau nối theo thẻ trước, rồi nghỉ;
// nối vòng không có điểm cuối. Rê chuột thì nghỉ lâu hơn (không dừng hẳn, vì con trỏ hay
// nằm sẵn trên dải); chỉ dừng khi bấm nút, khi focus bằng bàn phím hoặc khi hệ điều hành
// bật giảm chuyển động.
const STEP = { duration: 0.85, stagger: 0.16, rest: 1.4, hoverRest: 2.6 }; // giây
const easeInOut = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
// Tiến một khung hình và đặt vị trí cho từng thẻ.
function stepCards(el, m, dt, count, columns, reduced) {
  const cards = [...el.children].flatMap((group) => [...group.children]);
  const width = el.firstElementChild.offsetWidth / count;
  if (!width) return;
  if (!m.dir) {
    if (m.auto) m.rest += dt;
    if (m.queue || (m.auto && m.rest >= (m.hovered ? STEP.hoverRest : STEP.rest))) {
      m.dir = Math.sign(m.queue || m.auto);
      m.queue -= m.queue ? m.dir : 0;
      m.elapsed = 0;
      // Lùi từ vị trí đầu thì đứng sang bản sao kế tiếp để bên trái luôn có thẻ.
      if (m.dir < 0 && m.base === 0) m.base = count;
    }
  } else m.elapsed += dt;
  if (m.dir && (reduced || m.elapsed >= STEP.duration + STEP.stagger * columns)) {
    m.base = (m.base + m.dir + count) % count;
    m.dir = 0;
    m.rest = 0;
  }
  el.style.transform = `translate3d(${-m.base * width}px, 0, 0)`;
  cards.forEach((card, i) => {
    let shift = 0;
    if (m.dir) {
      // Thẻ ở phía đang lướt tới đi trước.
      const place = m.dir > 0 ? i - m.base : m.base + columns - 1 - i;
      const order = Math.min(columns, Math.max(0, place));
      const at = (m.elapsed - order * STEP.stagger) / STEP.duration;
      shift = -m.dir * width * easeInOut(Math.min(1, Math.max(0, at)));
    }
    card.style.setProperty("transform", `translate3d(${shift}px, 0, 0)`, "important");
  });
}
export function Marquee({ children, label, columns = 4, direction = "left" }) {
  const root = useRef(null);
  const track = useRef(null);
  const motion = useRef({
    auto: 0, // chiều tự lướt: 1 sang trái, -1 sang phải, 0 đang dừng
    hovered: false,
    base: 0, // thẻ đang đứng ở mép trái
    dir: 0, // chiều của nhịp đang chạy, 0 là đang nghỉ
    elapsed: 0,
    rest: 0,
    queue: 0, // số nhịp chờ do bấm mũi tên
  });
  const [reduced] = useState(
    () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  const [playing, setPlaying] = useState(!reduced);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const items = Children.toArray(children);
  const moving = items.length >= 3;
  // Đủ bản sao để dải luôn lấp kín khung ở mọi vị trí trôi.
  const copies = moving ? 1 + Math.ceil(columns / items.length) : 1;
  const auto = playing && !focused ? (direction === "right" ? -1 : 1) : 0;
  useEffect(() => {
    motion.current.auto = auto;
    motion.current.hovered = hovered;
  }, [auto, hovered]);
  useEffect(() => {
    const el = track.current;
    if (!moving || !el) return undefined;
    // Bản sao chỉ để nhìn và bấm chuột; bàn phím chỉ đi qua bộ thẻ gốc.
    el.querySelectorAll("[aria-hidden] a").forEach((a) => {
      a.tabIndex = -1;
    });
    let frame = 0;
    let last = 0;
    const tick = (now) => {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      stepCards(el, motion.current, dt, items.length, columns, reduced);
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      last = 0;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    };
    if (!window.IntersectionObserver) start();
    const observer =
      window.IntersectionObserver &&
      new IntersectionObserver(([entry]) =>
        entry.isIntersecting ? start() : cancelAnimationFrame(frame),
      );
    observer?.observe(root.current);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [moving, reduced, items.length, columns]);
  const move = (step) => {
    motion.current.queue += step;
  };
  return (
    <div
      ref={root}
      className={s.carousel}
      role="region"
      aria-label={label}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => {
        if (!e.target.matches(":focus-visible")) return;
        setFocused(true);
        // Đưa thẻ đang được chọn bằng bàn phím vào khung nhìn.
        const group = track.current.firstElementChild;
        const card = [...group.children].find((c) => c.contains(e.target));
        if (moving && card) {
          motion.current.queue = 0;
          motion.current.dir = 0;
          motion.current.base = [...group.children].indexOf(card);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      <div className={s.marquee} style={{ "--columns": columns }}>
        <div ref={track} className={s.marqueeTrack}>
          {Array.from({ length: copies }, (_, i) => (
            <div key={i} className={s.marqueeGroup} aria-hidden={i > 0 || undefined}>
              {children}
            </div>
          ))}
        </div>
      </div>
      {moving && (
        <>
          <button
            type="button"
            className={`${s.arrow} ${s.prev}`}
            onClick={() => move(-1)}
            aria-label="Xem mục trước"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${s.arrow} ${s.next}`}
            onClick={() => move(1)}
            aria-label="Xem mục tiếp theo"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={s.autoToggle}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? (
              <Pause size={14} aria-hidden="true" />
            ) : (
              <Play size={14} aria-hidden="true" />
            )}
            {playing ? "Dừng tự lướt" : "Tự động lướt"}
          </button>
        </>
      )}
    </div>
  );
}
