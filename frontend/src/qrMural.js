// Tường gạch men: canvas vẽ lưới gạch, lật từng viên theo làn sóng giữa mã QR và tranh ghép.
const MEN = {
  // men đậm (ô đen của mã) và men nhạt (ô trắng)
  dam: ["#1f3b8f", "#2a4fae", "#182a69", "#8a2f18", "#5f2b16", "#34451f"],
  nhat: ["#fbfaf6", "#f4eddb", "#e6edf9", "#fae3a6"],
  tranh: [
    "#fbfaf5",
    "#f1e7cf",
    "#d8e2f3",
    "#a9bfe4",
    "#6d8fd0",
    "#3c62b9",
    "#1f3b8f",
    "#141f4c",
    "#e2a336",
    "#d9822b",
    "#c4522a",
    "#8a2f18",
    "#4d2213",
    "#9fb48a",
    "#5f7434",
    "#34451f",
    "#cfc3a8",
    "#8d8371",
    "#4a4440",
    "#23201f",
  ],
};
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16),
    f = (v) =>
      Math.max(
        0,
        Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))),
      );
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
function makeTile(hex, px, seed, motif) {
  // một viên gạch men: mặt men loang nhẹ, gờ sáng trên, gờ tối dưới, họa tiết bút lông
  const c = document.createElement("canvas");
  c.width = c.height = px;
  const g = c.getContext("2d");
  let s = seed * 7919 + 13;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const m = Math.max(0.5, px * 0.028),
    R = px * 0.07,
    box = () => {
      g.beginPath();
      g.roundRect(m, m, px - 2 * m, px - 2 * m, R);
    };
  const l = g.createLinearGradient(0, 0, px, px);
  const v0 = (r() - 0.5) * 0.1;
  l.addColorStop(0, shade(hex, v0 + 0.05));
  l.addColorStop(1, shade(hex, v0 - 0.06));
  g.fillStyle = l;
  box();
  g.fill();
  g.save();
  box();
  g.clip();
  for (let i = 0; i < (px < 26 ? 0 : 3); i++) {
    const x = r() * px,
      y = r() * px,
      q = g.createRadialGradient(x, y, 0, x, y, px * (0.2 + r() * 0.3));
    q.addColorStop(0, shade(hex, (r() - 0.45) * 0.14));
    q.addColorStop(
      1,
      shade(hex, 0).replace("rgb(", "rgba(").replace(")", ",0)"),
    );
    g.globalAlpha = 0.5;
    g.fillStyle = q;
    g.fillRect(0, 0, px, px);
  }
  if (motif) {
    const n = parseInt(hex.slice(1), 16),
      dark = (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 128;
    g.globalAlpha = dark ? 0.14 : 0.16;
    g.fillStyle = g.strokeStyle = dark ? "#ffffff" : "#2a4fae";
    g.lineWidth = px * 0.05;
    g.lineCap = "round";
    const k = px / 2;
    if (motif === 1)
      for (let i = 0; i < 4; i++) {
        g.save();
        g.translate(k, k);
        g.rotate((i * Math.PI) / 2 + Math.PI / 4);
        g.beginPath();
        g.ellipse(0, -px * 0.2, px * 0.075, px * 0.16, 0, 0, 7);
        g.fill();
        g.restore();
      }
    if (motif === 2) {
      [
        [0, 0],
        [px, 0],
        [0, px],
        [px, px],
      ].forEach(([x, y]) => {
        g.beginPath();
        g.arc(x, y, px * 0.34, 0, 7);
        g.stroke();
      });
    }
    if (motif === 3) {
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(px * 0.12, px * (0.3 + i * 0.2));
        g.bezierCurveTo(
          px * 0.35,
          px * (0.16 + i * 0.2),
          px * 0.6,
          px * (0.46 + i * 0.2),
          px * 0.88,
          px * (0.28 + i * 0.2),
        );
        g.stroke();
      }
    }
    if (motif === 4) {
      g.beginPath();
      g.arc(k, k, px * 0.26, 0, 7);
      g.stroke();
      if (!dark) {
        g.beginPath();
        g.arc(k, k, px * 0.06, 0, 7);
        g.fill();
      }
    }
  }
  if (px < 26) {
    g.restore();
    return c;
  }
  g.globalAlpha = 0.38;
  g.strokeStyle = shade(hex, 0.6);
  g.lineWidth = Math.max(0.6, px * 0.04);
  g.beginPath();
  g.moveTo(m + R, m + g.lineWidth / 2);
  g.lineTo(px - m - R, m + g.lineWidth / 2);
  g.stroke();
  g.globalAlpha = 0.28;
  g.strokeStyle = shade(hex, -0.5);
  g.beginPath();
  g.moveTo(m + R, px - m - g.lineWidth / 2);
  g.lineTo(px - m - R, px - m - g.lineWidth / 2);
  g.stroke();
  g.restore();
  return c;
}
export function makeMural(canvas, rows, o) {
  const Q = 4,
    N = rows.length + Q * 2,
    opt = Object.assign({ dpr: 2, grout: "#ddd7cb" }, o || {});
  let px = 0,
    cache = {},
    from = "qr",
    to = "qr",
    t0 = 0,
    src = [N / 2, N / 2],
    pic = null,
    raf = 0;
  const h = (i, j, k) => {
    const v = Math.sin(i * 127.1 + j * 311.7 + (k || 0) * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const on = (i, j) =>
    i >= Q && j >= Q && i < N - Q && j < N - Q && rows[j - Q][i - Q] === "1";
  const tile = (hex, half, v, mo) => {
    const k = hex + half + v + mo;
    return (
      cache[k] ||
      (cache[k] = makeTile(hex, Math.round(px / (half ? 2 : 1)), v + 1, mo))
    );
  };
  const face = (mode, i, j) => {
    if (mode === "qr") {
      const d = on(i, j),
        L = d ? MEN.dam : MEN.nhat,
        w = d ? [0.38, 0.64, 0.82, 0.92, 0.965, 1] : [0.62, 0.83, 0.965, 1],
        x = h(i, j);
      let k = 0;
      while (w[k] < x) k++;
      const eye = (a, b) => i >= a && i < a + 7 && j >= b && j < b + 7;
      const inEye = eye(Q, Q) || eye(N - Q - 7, Q) || eye(Q, N - Q - 7);
      return tile(
        inEye ? (d ? "#182a69" : "#fbfaf6") : L[k],
        0,
        (h(i, j, 1) * 4) | 0,
        h(i, j, 2) < 0.26 && !inEye ? 1 + ((h(i, j, 3) * 4) | 0) : 0,
      );
    }
    return null;
  };
  const near = (r, g, b) => {
    let m = 1e9,
      z = MEN.tranh[0];
    for (const c of MEN.tranh) {
      const n = parseInt(c.slice(1), 16),
        a = (n >> 16) - r,
        e = ((n >> 8) & 255) - g,
        f = (n & 255) - b,
        q = a * a * 0.9 + e * e * 1.4 + f * f * 0.8;
      if (q < m) {
        m = q;
        z = c;
      }
    }
    return z;
  };
  const setPicture = (img, crop) => {
    const M = N * 2,
      c = document.createElement("canvas");
    c.width = c.height = M;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingQuality = "high";
    const s = crop || [0, 0, img.width, img.height];
    g.drawImage(img, s[0], s[1], s[2], s[3], 0, 0, M, M);
    const d = g.getImageData(0, 0, M, M).data;
    pic = [];
    for (let j = 0; j < M; j++)
      for (let i = 0; i < M; i++) {
        const k = (j * M + i) * 4,
          n = (h(i, j, 5) - 0.5) * 26;
        pic.push(near(d[k] + n, d[k + 1] + n, d[k + 2] + n));
      }
  };
  const g = canvas.getContext("2d");
  const put = (mode, i, j, sx) => {
    const x = i * px,
      y = j * px;
    g.save();
    g.translate(x + px / 2, y);
    g.scale(sx, 1);
    if (mode === "qr" || !pic) {
      if (on(i, j)) {
        g.fillStyle = "#2b3a78";
        g.fillRect(-px / 2, 0, px, px);
      }
      g.drawImage(face("qr", i, j), -px / 2, 0);
    } else
      for (let b = 0; b < 2; b++)
        for (let a = 0; a < 2; a++) {
          const u = i * 2 + a,
            v = j * 2 + b;
          g.drawImage(
            tile(pic[v * N * 2 + u], 1, (h(u, v, 1) * 4) | 0, 0),
            (a - 1) * (px / 2),
            b * (px / 2),
          );
        }
    g.restore();
  };
  const frame = (now) => {
    const w = Math.round(canvas.clientWidth * opt.dpr);
    if (!w) return;
    const p = Math.max(2, Math.floor(w / N));
    if (p !== px) {
      px = p;
      cache = {};
      canvas.width = canvas.height = p * N;
    }
    g.fillStyle = opt.grout;
    g.fillRect(0, 0, canvas.width, canvas.height);
    let busy = false;
    const el = now - t0;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const d = Math.hypot(i - src[0], j - src[1]) * 26 + h(i, j, 9) * 130,
          k = Math.min(1, Math.max(0, (el - d) / 420));
        if (k < 1 && from !== to) busy = true;
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2,
          c = Math.cos(e * Math.PI);
        put(e < 0.5 ? from : to, i, j, Math.max(0.03, Math.abs(c)));
      }
    if (busy) raf = requestAnimationFrame(frame);
    else {
      from = to;
      raf = 0;
    }
  };
  const show = (mode, at, instant) => {
    if (raf) {
      cancelAnimationFrame(raf);
      from = to;
    }
    to = mode;
    if (at) src = at;
    t0 = instant ? -1e6 : performance.now();
    frame(performance.now());
  };
  return {
    show,
    setPicture,
    N,
    mode: () => to,
    stop: () => cancelAnimationFrame(raf),
  };
}

// Đọc lưới ô từ ảnh QR backend trả về (ZXing vẽ thẳng, ô vuông đều, chỉ đen và trắng).
// Trả về mảng chuỗi "0"/"1" không gồm lề trắng, hoặc null khi ảnh không phải dạng đó.
export function readQrRows({ data, width, height }) {
  const dark = (x, y) => data[(y * width + x) * 4] < 128;
  let left = width,
    top = height,
    right = -1,
    bottom = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (dark(x, y)) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
  let eye = 0; // cạnh trên của ô định vị góc trái dài đúng 7 ô
  while (left + eye <= right && dark(left + eye, top)) eye++;
  const cell = eye / 7;
  const size = Math.round((right - left + 1) / cell);
  if (
    !(cell >= 1) ||
    size < 21 ||
    size % 4 !== 1 ||
    right - left !== bottom - top
  )
    return null;
  return Array.from({ length: size }, (_, j) =>
    Array.from({ length: size }, (_, i) =>
      dark(
        Math.floor(left + (i + 0.5) * cell),
        Math.floor(top + (j + 0.5) * cell),
      )
        ? "1"
        : "0",
    ).join(""),
  );
}
