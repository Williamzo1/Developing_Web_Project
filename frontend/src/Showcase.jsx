import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play } from "lucide-react";
import { api, query } from "./api";
import { ApiState, Button, Photo } from "./UI";
import { ProductCard } from "./Cards";
import { categoryImage } from "./Layout";
import s from "./Showcase.module.css";

const reducedMotion = () =>
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Một công tắc chung cho mọi chuyển động tự chạy trên trang chủ.
export function usePlaying() {
  const [playing, setPlaying] = useState(() => !reducedMotion());
  return { playing, toggle: () => setPlaying((p) => !p) };
}
export function MotionToggle({ motion, className = "" }) {
  const Icon = motion.playing ? Pause : Play;
  return (
    <button
      type="button"
      className={`${s.toggle} ${className}`}
      onClick={motion.toggle}
      aria-label={motion.playing ? "Dừng chuyển động" : "Chạy chuyển động"}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}

// Tăng bước theo nhịp khi phần tử đang hiện trên màn hình.
export function useBeat(interval, active) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const running = active && onScreen;
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => {
      if (!document.hidden) setStep((n) => n + 1);
    }, interval);
    return () => clearInterval(timer);
    // Chọn bằng tay thì đếm lại nhịp từ đầu.
  }, [running, interval, step]);
  return { ref, step, setStep };
}
// Bộ cũ tan đi rồi bộ mới hiện lên: "in" / "out" / "idle" cho từng mục.
export function useSwap(current) {
  const [pair, setPair] = useState({ current, previous: null });
  if (pair.current !== current)
    setPair({ current, previous: pair.current });
  return (i) =>
    i === current ? "in" : i === pair.previous ? "out" : "idle";
}

// Nhóm hàng kèm sản phẩm thật, dùng chung cho hàng tab và khối kết trang.
export function useCategoryProducts(categories) {
  const [groups, setGroups] = useState([]);
  useEffect(() => {
    if (!categories?.length) return undefined;
    const controller = new AbortController();
    Promise.all(
      categories.map((category) =>
        api(
          query("/api/products/page", { page: 0, size: 12, categoryId: category.id }),
          { signal: controller.signal },
        ).then(
          (data) => ({ category, products: data.items || [] }),
          () => ({ category, products: [] }),
        ),
      ),
    ).then((list) => {
      if (!controller.signal.aborted)
        setGroups(list.filter((g) => g.products.length));
    });
    return () => controller.abort();
  }, [categories]);
  return groups;
}

export function CategoryTabs({ resource, groups, motion }) {
  const [focused, setFocused] = useState(false);
  const { ref, step, setStep } = useBeat(
    5500,
    motion.playing && !focused && groups.length > 1,
  );
  const current = groups.length ? step % groups.length : 0;
  const state = useSwap(current);
  const active = groups[current]?.category;
  return (
    <section
      ref={ref}
      className="shell section"
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      <h2 className={s.title}>Mua theo loại gốm</h2>
      <ApiState resource={resource} empty={!resource.data?.length}>
        <div className={s.tabBar}>
          <div className={s.tabs} role="group" aria-label="Loại gốm">
            {groups.map(({ category }, i) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={i === current}
                onClick={() => setStep(i)}
              >
                {category.name}
              </button>
            ))}
          </div>
          {active && (
            <Link to={"/san-pham?danh-muc=" + active.id} className={s.underlined}>
              Xem tất cả {active.name.toLocaleLowerCase("vi")}
            </Link>
          )}
        </div>
        <div className={s.stage}>
          {groups.map(({ category, products }, i) => (
            <div
              key={category.id}
              className={`${s.panel} ${s.swap}`}
              data-state={state(i)}
            >
              {products.slice(0, 5).map((item) => (
                <ProductCard item={item} key={item.id} showCategory={false} />
              ))}
            </div>
          ))}
        </div>
      </ApiState>
    </section>
  );
}

// Hai khung ảnh đổi cảnh so le: trái, phải, trái, phải…
export function AlternatingBand({ left, right, motion, children }) {
  const { ref, step } = useBeat(1100, motion.playing);
  const frame = (images, turn) => (
    <div className={s.cutFrame} aria-hidden="true">
      {images.map((image, i) => (
        <Photo
          key={i}
          image={image}
          alt=""
          className={`${s.cut} ${i === turn % images.length ? s.cutOn : ""}`}
        />
      ))}
    </div>
  );
  return (
    <section ref={ref} className={s.pairBand}>
      <div className={`shell ${s.pair}`}>
        {frame(left, Math.ceil(step / 2))}
        <div className={s.pairCopy}>{children}</div>
        {frame(right, Math.floor(step / 2))}
      </div>
      <MotionToggle motion={motion} className={s.bandToggle} />
    </section>
  );
}

const shortNames = {
  "coc-gom": "ấm chén",
  "binh-gom": "bình gốm",
  "tuong-trang-tri": "tượng gốm",
};
// Khối kết: tên loại hàng và bốn ảnh rải ở mép cùng tan ra rồi hiện bộ mới.
export function ClosingBand({ groups, motion, signedIn }) {
  const { ref, step } = useBeat(2800, motion.playing && groups.length > 1);
  const current = groups.length ? step % groups.length : 0;
  const state = useSwap(current);
  return (
    <section ref={ref} className={s.closing}>
      {groups.map(({ category, products }, i) => {
        // Lấy ảnh từ cuối danh sách để ít trùng với hàng tab phía trên.
        const photos = products.filter((p) => p.coverImage).slice(-4);
        return (
          <div
            key={category.id}
            className={`${s.scatter} ${s.swap}`}
            data-state={state(i)}
            aria-hidden="true"
          >
            {photos.map((p) => (
              <Photo key={p.id} image={p.coverImage} alt="" className={s.scatterPhoto} />
            ))}
          </div>
        );
      })}
      <div className={s.closingCopy}>
        <h2>
          <span className={s.words}>
            {groups.length ? (
              groups.map(({ category }, i) => (
                <span key={category.id} className={s.swap} data-state={state(i)}>
                  Tìm{" "}
                  <Link to={"/san-pham?danh-muc=" + category.id}>
                    {shortNames[category.slug] ||
                      category.name.toLocaleLowerCase("vi")}
                  </Link>
                </span>
              ))
            ) : (
              <span>
                Tìm <Link to="/san-pham">đồ gốm</Link>
              </span>
            )}
          </span>
          cho cửa hàng của bạn.
        </h2>
        {signedIn ? (
          <Button to="/lo-mua-si">Tìm lô mua sỉ</Button>
        ) : (
          <>
            <Button to="/dang-ky">Đăng ký mua sỉ</Button>
            <p>
              Bạn là hộ, xưởng gốm?{" "}
              <Link to="/dang-ky?vai-tro=ARTISAN">Mở gian trưng bày</Link>
            </p>
          </>
        )}
      </div>
      <MotionToggle motion={motion} className={s.bandToggle} />
    </section>
  );
}

export function CategoryTiles({ categories }) {
  return (
    <div className={s.tiles}>
      {categories.map((c, i) => (
        <Link key={c.id} to={"/san-pham?danh-muc=" + c.id} className={s.tile}>
          <span>
            <img
              src={categoryImage(c.slug, i)}
              alt=""
              loading="lazy"
              decoding="async"
            />
          </span>
          {c.name}
        </Link>
      ))}
    </div>
  );
}
