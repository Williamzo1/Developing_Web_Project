import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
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
export function ProductCard({ item }) {
  return (
    <Reveal className={s.cell}>
      <Link
        className={s.card}
        to={"/san-pham/" + encodeURIComponent(item.slug || item.id)}
      >
        <Frame image={item.coverImage || item.imageUrl} alt={item.name}>
          {(item.categoryName || item.category) && (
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
