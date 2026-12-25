import React, { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Pause, Play } from "lucide-react";
import { makeKiln, paintVase } from "./kiln";
import { Button } from "./UI";
import s from "./KilnJourney.module.css";

// Quy trình chung của nghề, không phải số liệu của một lô cụ thể.
// Nguồn: docs/04-plan/demo-content-sources.md
const raw = { morph: 1, wet: 0, paint: 0, coat: 0, gloss: 0, throwing: 0 };
const stages = [
  {
    name: "Ủ đất",
    big: "Đất",
    text: "Đất sét được lọc sạn, ngâm rồi ủ cho dẻo trước khi lên bàn xoay.",
    image: "/images/market/workshop.jpg",
    look: { ...raw, morph: 0.02, wet: 1, throwing: 1 },
  },
  {
    name: "Tạo hình",
    big: "Cốt",
    text: "Chuốt cốt trên bàn xoay hoặc đổ khuôn, rồi sửa miệng, cổ và chân bằng tay.",
    image: "/images/market/hero-trim.jpg",
    look: { ...raw, morph: 0.62, wet: 1, throwing: 1 },
  },
  {
    name: "Phơi mộc",
    big: "Mộc",
    text: "Cốt mộc được phơi cho khô đều. Dáng càng lớn càng phải phơi lâu để không nứt.",
    image: "/images/market/workshop.jpg",
    look: raw,
  },
  {
    name: "Vẽ lam",
    big: "Lam",
    text: "Hoa văn được vẽ bằng bút lông lên cốt mộc, dưới lớp men trong.",
    image: "/images/market/story.jpg",
    look: { ...raw, paint: 0.86 },
  },
  {
    name: "Tráng men",
    big: "Men",
    text: "Men sống trắng đục che gần hết nét vẽ, đến khi qua lửa mới hiện lại.",
    image: "/images/market/hero-glaze.jpg",
    look: { ...raw, paint: 1, coat: 0.85 },
  },
  {
    name: "Nung lò",
    big: "1.250°",
    text: "Lửa tăng dần tới khoảng 1.200–1.300°C rồi hạ thật chậm.",
    image: "/images/market/hero-kiln.jpg",
    look: { ...raw, paint: 1, coat: 1 },
  },
  {
    name: "Ra lò",
    big: "Gốm",
    text: "Mở lò mới biết mẻ gốm có đạt hay không. Men chín trong, nét lam hiện rõ.",
    image: "/images/market/cat-binh.jpg",
    look: { ...raw, paint: 1, gloss: 1 },
  },
];
const LAST = stages.length - 1;
const FIRE = 5;

// Màu nền và màu chữ lớn nội suy theo vị trí trên đường nung, nên phải là số chứ không phải biến CSS.
const grounds = [
  [0, "#b99f8a"],
  [1, "#c4ab95"],
  [2, "#eadfcb"],
  [3, "#dce5f4"],
  [4, "#ead9d3"],
  [4.22, "#6e1c10"],
  [4.5, "#a42c0f"],
  [4.76, "#d94f12"],
  [5, "#f27a1a"],
  [5.16, "#f5851e"],
  [5.4, "#bf3a13"],
  [5.66, "#6d2a20"],
  [5.88, "#dcd6d8"],
  [6, "#f3f5f9"],
];
const bigs = [
  [0, "#8b6d56"],
  [1, "#f0e4d6"],
  [2, "#c9ae83"],
  [3, "#21409a"],
  [4, "#c58875"],
  [4.22, "#b3341a"],
  [4.5, "#f2661d"],
  [4.76, "#ffa52c"],
  [5, "#ffbe3d"],
  [5.16, "#ffbe3d"],
  [5.4, "#f58a3a"],
  [5.66, "#cf6a4c"],
  [5.88, "#7f8fc4"],
  [6, "#21409a"],
];
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const css = (color) => `rgb(${color.map(Math.round).join(",")})`;
function colorAt(stops, p) {
  let i = 0;
  while (i < stops.length - 2 && stops[i + 1][0] < p) i++;
  const [x, a] = stops[i];
  const [y, b] = stops[i + 1];
  const to = rgb(b);
  const t = Math.min(1, Math.max(0, (p - x) / (y - x)));
  return rgb(a).map((v, k) => mix(v, to[k], t));
}
function luminance(color) {
  const [r, g, b] = color.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const heatAt = (p) =>
  p <= FIRE - 1 || p >= LAST
    ? 20
    : 20 + 1230 * (p < FIRE ? smooth(p - FIRE + 1) : 1 - smooth(p - FIRE));
const trackY = (p) =>
  92 -
  82 * ((heatAt(p) - 20) / 1230) -
  (p > 1.6 && p < 2.4 ? 5 * Math.cos(((p - 2) / 0.8) * Math.PI) : 0);
const curve = Array.from({ length: LAST * 40 + 1 }, (_, i) => {
  const p = i / 40;
  return `${50 + p * 100} ${trackY(p).toFixed(1)}`;
}).join("L");
function lookAt(p) {
  const i = Math.min(LAST - 1, Math.floor(p));
  const t = p - i;
  const look = {};
  for (const key in raw)
    look[key] = mix(stages[i].look[key], stages[i + 1].look[key], smooth(t));
  if (i === 2) look.paint = Math.min(0.86, t * 0.95);
  if (i === FIRE) {
    look.gloss = Math.min(1, t * 3);
    look.coat = 1 - look.gloss;
  }
  return { ...look, heat: heatAt(p) };
}
function bigText(p) {
  const heat = heatAt(p);
  if (heat <= 60) return stages[Math.round(p)].big;
  return (
    new Intl.NumberFormat("vi-VN").format(Math.round(heat / 10) * 10) + "°"
  );
}

// Bình gốm 3D đi từ đất ủ đến lúc ra lò; tự chạy một lượt, kéo tay để xem lại.
export default function KilnJourney({ enabled = true }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const big = useRef(null);
  const handle = useRef(null);
  const engine = useRef(null);
  const [p, setP] = useState(0);
  const [auto, setAuto] = useState(false);
  const [noGl, setNoGl] = useState(false);
  const index = Math.round(p);
  const stage = stages[index];

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const e = {
      p: 0,
      move: null,
      auto: false,
      wait: 0,
      spin: 0.5,
      visible: false,
      raf: 0,
      last: 0,
      enabled: true,
    };
    let kiln = null;
    try {
      kiln = makeKiln(canvas.current, paintVase(2048, 1792), {
        dpr: Math.min(2, window.devicePixelRatio || 1),
      });
    } catch {
      // Trình duyệt không dựng được cảnh 3D: hiện ảnh của từng công đoạn.
    }
    if (!kiln) setNoGl(true);

    e.draw = (dt = 0) => {
      const ground = colorAt(grounds, e.p);
      const heat = heatAt(e.p);
      const style = root.current.style;
      const blue = Math.abs(e.p - 3) < 0.7 || e.p > 5.8;
      style.setProperty("--ground", css(ground));
      style.setProperty("--big", css(colorAt(bigs, e.p)));
      style.setProperty(
        "--on",
        luminance(ground) > 0.19 ? (blue ? "#14235c" : "#2b0c05") : "#fff0e0",
      );
      style.setProperty("--glow", Math.max(0, (heat - 500) / 750).toFixed(3));
      big.current.textContent = bigText(e.p);
      handle.current.style.left = `${(50 + e.p * 100) / 7}%`;
      handle.current.style.top = `${trackY(e.p)}px`;
      if (!kiln) return;
      const look = lookAt(e.p);
      e.spin += (dt / 1000) * mix(0.22, 4.2, look.throwing);
      kiln.draw({
        ...look,
        spin: e.spin,
        time: performance.now() / 1000,
        bg: ground.map((v) => v / 255),
      });
    };
    const frame = (now) => {
      const dt = Math.min(50, now - e.last);
      e.last = now;
      e.raf = 0;
      if (e.move) {
        const { from, to, start, time } = e.move;
        const k = Math.min(1, (now - start) / time);
        e.p = mix(from, to, smooth(k));
        if (k >= 1) {
          e.move = null;
          e.wait = now + 1300;
        }
        const next = Math.round(e.p);
        setP((old) => (k >= 1 ? e.p : Math.round(old) === next ? old : next));
      } else if (e.auto && now > e.wait) {
        if (e.p >= LAST) e.stop();
        else e.go(Math.floor(e.p + 0.001) + 1, 1900);
      }
      e.draw(dt);
      e.run();
    };
    // Chỉ vẽ liên tục khi khối đang trên màn hình và có gì đó đang chuyển động.
    e.run = () => {
      if (e.raf || !e.visible || (!e.move && !e.auto && !e.enabled)) return;
      e.raf = requestAnimationFrame(frame);
    };
    e.go = (to, time) => {
      if (still) {
        e.p = to;
        e.wait = performance.now() + 2500;
        setP(to);
        e.draw();
        return;
      }
      e.move = {
        from: e.p,
        to,
        start: performance.now(),
        time: time || 500 + 420 * Math.abs(to - e.p),
      };
      e.run();
    };
    e.stop = () => {
      e.auto = false;
      setAuto(false);
    };
    e.play = () => {
      if (e.p >= LAST) {
        e.p = 0;
        setP(0);
      }
      e.auto = true;
      e.wait = performance.now() + 700;
      setAuto(true);
      e.last = performance.now();
      e.run();
    };
    e.still = still;
    engine.current = e;
    e.draw();
    let started = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        e.visible = entry.isIntersecting;
        e.last = performance.now();
        if (entry.intersectionRatio >= 0.5 && !started) {
          started = true;
          if (!still && e.enabled) e.play();
        }
        e.run();
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(root.current);
    const resize = () => e.draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(e.raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      kiln?.gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  // Công tắc chuyển động chung của trang (nếu có).
  useEffect(() => {
    const e = engine.current;
    e.enabled = enabled && !e.still;
    if (!enabled) e.stop();
    e.run();
  }, [enabled]);

  const pick = (to) => {
    engine.current.stop();
    engine.current.go(to);
  };
  const drag = (event) => {
    const e = engine.current;
    e.stop();
    e.move = null;
    e.p = Number(event.target.value);
    setP(e.p);
    e.draw();
  };
  const keys = (event) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    pick(Math.min(LAST, Math.max(0, index + step)));
  };
  const PlayIcon = auto ? Pause : Play;
  const label = `Bình gốm ở công đoạn ${stage.name.toLocaleLowerCase("vi")}`;
  return (
    <section
      className={s.scene}
      ref={root}
      aria-label="Một chiếc bình đi qua lửa"
    >
      <div className={s.big} ref={big} aria-hidden="true" />
      <canvas
        className={s.vase}
        ref={canvas}
        role="img"
        aria-label={label}
        hidden={noGl}
      />
      {noGl && <img className={s.still} src={stage.image} alt={label} />}
      <div className={`shell ${s.copy}`}>
        <div className={s.intro}>
          <h2>Xem một chiếc bình đi qua lửa.</h2>
          <p>Kéo mốc trên đường nhiệt để xem lại từng công đoạn.</p>
          <button
            type="button"
            className={s.play}
            onClick={() =>
              auto ? engine.current.stop() : engine.current.play()
            }
          >
            <PlayIcon size={16} aria-hidden="true" />
            {auto ? "Dừng" : index === LAST ? "Xem lại từ đầu" : "Chạy tiếp"}
          </button>
        </div>
        <div className={s.stage} aria-live={auto ? "off" : "polite"}>
          <p>
            Công đoạn {index + 1}/{stages.length}
          </p>
          <h3>{stage.name}</h3>
          <p className={s.text}>{stage.text}</p>
          <Button to="/lo-mua-si" tone="light">
            Xem các lô có truy xuất
          </Button>
        </div>
      </div>
      <div className={s.track}>
        <svg
          viewBox="0 0 700 104"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={`M50 104L${curve}L650 104Z`} className={s.fill} />
          <path
            d={`M${curve}`}
            className={s.line}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <input
          type="range"
          min="0"
          max={LAST}
          step="0.01"
          value={p}
          onChange={drag}
          onKeyDown={keys}
          aria-label="Kéo để đưa chiếc bình qua từng công đoạn"
          aria-valuetext={stage.name}
        />
        <span className={s.handle} ref={handle} aria-hidden="true">
          <ArrowLeftRight size={20} />
        </span>
        <div className={s.stops}>
          {stages.map((item, i) => (
            <button
              key={item.name}
              type="button"
              aria-current={i === index ? "step" : undefined}
              onClick={() => pick(i)}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
