import React from "react";
import { Link } from "react-router-dom";
import { Photo, Reveal } from "./UI";
import { money, kinds, date, newsKinds } from "./format";
import s from "./Cards.module.css";
export function ProductCard({ item }) {
  return (
    <Reveal>
      <Link
        className={s.card}
        to={"/san-pham/" + encodeURIComponent(item.slug || item.id)}
      >
        <Photo
          image={item.coverImage || item.imageUrl}
          alt={item.name}
          size="thumb"
        />
        <div className={s.copy}>
          <h3>{item.name}</h3>
          <p>{item.workshopName || item.workshop}</p>
          <small>{item.categoryName || item.category}</small>
          <strong>{money(item.referencePrice)}</strong>
        </div>
      </Link>
    </Reveal>
  );
}
export function WorkshopCard({ item }) {
  return (
    <Reveal>
      <Link
        className={s.card}
        to={"/nghe-nhan/" + encodeURIComponent(item.slug)}
      >
        <Photo image={item.coverImage} alt={item.name} size="thumb" />
        <div className={s.copy}>
          <h3>{item.name}</h3>
          <p>{item.description}</p>
          <small>
            {item.acceptsVisitors
              ? "Có đón khách tham quan"
              : "Khám phá câu chuyện xưởng"}
          </small>
        </div>
      </Link>
    </Reveal>
  );
}
export function BatchCard({ item }) {
  return (
    <Reveal>
      <Link
        className={s.card}
        to={"/lo/" + encodeURIComponent(item.publicCode)}
      >
        <Photo
          image={item.coverImage}
          alt={item.name || item.code}
          size="thumb"
        />
        <div className={s.copy}>
          <span className="badge">{kinds[item.kind] || item.kind}</span>
          <h3>{item.name || item.code}</h3>
          <p>
            {item.quantity
              ? item.quantity + " " + (item.unit || "")
              : "Số lượng theo thỏa thuận"}{" "}
            · {item.publicCode}
          </p>
          <strong>{money(item.referencePrice)}</strong>
          <small>
            {item.availableFrom
              ? "Dự kiến từ " + date(item.availableFrom)
              : "Trao đổi trực tiếp với xưởng"}
          </small>
        </div>
      </Link>
    </Reveal>
  );
}
export function NewsCard({ item }) {
  return (
    <Reveal>
      <Link className={s.card} to={"/tin-tuc/" + encodeURIComponent(item.slug)}>
        <Photo image={item.coverImage} alt={item.title} size="thumb" />
        <div className={s.copy}>
          <small>
            {newsKinds[item.kind]} · {date(item.publishedAt)}
          </small>
          <h3>{item.title}</h3>
          <span className={s.read}>Đọc bài</span>
        </div>
      </Link>
    </Reveal>
  );
}
export function CardGrid({ children }) {
  return <div className={s.grid}>{children}</div>;
}
