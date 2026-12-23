import React, { useEffect, useState } from "react";
import s from "./HeroSlider.module.css";

const INTERVAL = 3800;
// Theo trình tự làm gốm; thêm/bớt ảnh chỉ cần sửa danh sách này.
const slides = [
  {
    src: "/images/market/hero-trim.jpg",
    alt: "Người thợ sửa cốt gốm trên bàn xoay",
    position: "50% 45%",
  },
  {
    src: "/images/market/story.jpg",
    alt: "Cận cảnh tay người thợ tiện chân chén",
    position: "50% 55%",
  },
  {
    src: "/images/market/hero-glaze.jpg",
    alt: "Nhúng men cho từng chiếc chén",
    position: "50% 40%",
  },
  {
    src: "/images/market/hero-kiln.jpg",
    alt: "Lò nung gốm đang đỏ lửa",
    position: "50% 60%",
  },
  {
    src: "/images/market/wholesale.jpg",
    alt: "Gốm được bọc giấy, xếp sọt tre lót rơm chờ giao",
    position: "50% 35%",
  },
];

// Ảnh phủ kín đầu trang: tan vào nhau, mỗi cảnh trôi chậm như máy quay đang lia.
export function HeroSlider({ playing, className = "" }) {
  const [view, setView] = useState({ current: 0, previous: null });
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setView((v) => ({
        current: (v.current + 1) % slides.length,
        previous: v.current,
      }));
    }, INTERVAL);
    return () => clearInterval(timer);
  }, [playing]);
  return (
    <div className={`${s.slider} ${className}`} data-playing={playing}>
      {slides.map((slide, i) => (
        <img
          key={slide.src}
          className={s.slide}
          data-state={
            i === view.current
              ? "current"
              : i === view.previous
                ? "previous"
                : "idle"
          }
          src={slide.src}
          alt={slide.alt}
          aria-hidden={i !== view.current}
          style={{ objectPosition: slide.position }}
          decoding="async"
          fetchPriority={i === 0 ? "high" : "low"}
        />
      ))}
    </div>
  );
}
