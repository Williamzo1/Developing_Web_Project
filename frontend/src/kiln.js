// Bút lông men lam: vẽ "lượng màu" (alpha) lên một canvas, rồi đổi lượng màu thành sắc lam.
// Nét dày thì sẫm gần đen, nét loãng thì xanh nhạt, mép nét đọng màu — như men lam thật.
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
function spline(pts, step) {
  // Catmull-Rom, lấy mẫu đều theo bước px
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)],
      b = pts[i],
      c = pts[i + 1],
      d = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(
      1,
      Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step),
    );
    for (let k = 0; k < n; k++) {
      const t = k / n,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        [0, 1, 2].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3),
        ),
      );
    }
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}
// pts: [x, y, nửa bề rộng]; a: đậm nhạt 0..1
function ink(g, pts, a, rnd, step = 3) {
  const p = spline(pts, step),
    L = [],
    R = [];
  if (p.length < 2) {
    g.globalAlpha = a;
    g.beginPath();
    g.arc(pts[0][0], pts[0][1], pts[0][2], 0, 7);
    g.fill();
    return;
  }
  const wob = rnd() * 9;
  for (let i = 0; i < p.length; i++) {
    const q = p[Math.min(p.length - 1, i + 1)],
      o = p[Math.max(0, i - 1)];
    let dx = q[0] - o[0],
      dy = q[1] - o[1];
    const l = Math.hypot(dx, dy) || 1;
    dx /= l;
    dy /= l;
    const w = Math.max(
      0.25,
      p[i][2] *
        (1 +
          0.07 * Math.sin(i * 0.31 + wob) +
          0.05 * Math.sin(i * 0.83 + wob * 2)),
    );
    L.push([p[i][0] - dy * w, p[i][1] + dx * w]);
    R.push([p[i][0] + dy * w, p[i][1] - dx * w]);
  }
  const path = new Path2D();
  L.forEach((q, i) => (i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1])));
  for (let i = R.length - 1; i >= 0; i--) path.lineTo(R[i][0], R[i][1]);
  path.closePath();
  g.globalAlpha = a;
  g.fill(path);
  g.globalAlpha = a * 0.42;
  g.lineWidth = Math.max(0.5, Math.min(1.6, p[p.length >> 1][2] * 0.22));
  g.stroke(path); // mép đọng màu
  const wide = p[p.length >> 1][2];
  if (wide > 2.6) {
    // vệt lông bút dọc theo nét
    const m = Math.min(5, Math.round(wide / 1.8));
    for (let k = 0; k < m; k++) {
      const off = rnd() * 1.6 - 0.8,
        s = (rnd() * 0.3 * p.length) | 0,
        e = p.length - ((rnd() * 0.3 * p.length) | 0);
      g.globalAlpha = a * (0.1 + rnd() * 0.22);
      g.lineWidth = wide * (0.1 + rnd() * 0.16);
      g.beginPath();
      for (let i = s; i < e; i++) {
        const x = p[i][0] + (L[i][0] - p[i][0]) * off,
          y = p[i][1] + (L[i][1] - p[i][1]) * off;
        i === s ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
  }
}
// Mảng nhạt (nước lam loãng) tô bên trong một đường kín
function wash(g, pts, a, rnd) {
  const p = spline(
      pts.map((q) => [q[0], q[1], 0]),
      4,
    ),
    path = new Path2D();
  p.forEach((q, i) => (i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1])));
  path.closePath();
  g.globalAlpha = a;
  g.fill(path);
  g.save();
  g.clip(path);
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  p.forEach((q) => {
    x0 = Math.min(x0, q[0]);
    y0 = Math.min(y0, q[1]);
    x1 = Math.max(x1, q[0]);
    y1 = Math.max(y1, q[1]);
  });
  for (let k = 0; k < 5; k++) {
    g.globalAlpha = a * (0.12 + rnd() * 0.25);
    g.beginPath();
    g.ellipse(
      x0 + rnd() * (x1 - x0),
      y0 + rnd() * (y1 - y0),
      (x1 - x0) * (0.15 + rnd() * 0.3),
      (y1 - y0) * (0.12 + rnd() * 0.25),
      rnd() * 3,
      0,
      7,
    );
    g.fill();
  }
  g.restore();
  g.globalAlpha = a * 0.7;
  g.lineWidth = 1;
  g.stroke(path);
}
const LAM = [
  [0, 214, 226, 247],
  [0.18, 158, 184, 232],
  [0.38, 84, 121, 206],
  [0.6, 38, 74, 172],
  [0.8, 24, 46, 128],
  [1, 14, 24, 78],
];
const LUT = (() => {
  const t = new Uint8ClampedArray(1024);
  for (let i = 0; i < 256; i++) {
    const d = i / 255;
    let k = 1;
    while (k < LAM.length - 1 && LAM[k][0] < d) k++;
    const a = LAM[k - 1],
      b = LAM[k],
      u = Math.min(1, Math.max(0, (d - a[0]) / (b[0] - a[0])));
    for (let c = 0; c < 3; c++)
      t[i * 4 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * u;
    t[i * 4 + 3] = Math.min(255, d * 1500);
  }
  return t;
})();
function develop(src, dst) {
  // lượng màu -> sắc lam
  const w = src.width,
    h = src.height,
    im = src.getContext("2d").getImageData(0, 0, w, h),
    d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const k = d[i + 3] * 4;
    d[i] = LUT[k];
    d[i + 1] = LUT[k + 1];
    d[i + 2] = LUT[k + 2];
    d[i + 3] = LUT[k + 3];
  }
  dst.getContext("2d").putImageData(im, 0, 0);
}

// Vẽ hoa văn trải phẳng quanh bình: x = một vòng quanh thân, y = từ miệng (trên) xuống chân (dưới).
export function paintVase(W, H, seed) {
  const D = document.createElement("canvas");
  D.width = W;
  D.height = H;
  const g = D.getContext("2d", { willReadFrequently: true }),
    rnd = rng(seed || 7);
  const wrap = (f) => {
    [-W, 0, W].forEach((dx) => {
      g.save();
      g.translate(dx, 0);
      f();
      g.restore();
    });
  };
  // Nối vòng: vẽ mỗi nét ba lần lệch W với cùng một hạt ngẫu nhiên
  const S = (pts, a) => {
    const s = (rnd() * 1e9) | 0;
    wrap(() => ink(g, pts, a, rng(s)));
  };
  const F = (pts, a) => {
    const s = (rnd() * 1e9) | 0;
    wrap(() => wash(g, pts, a, rng(s)));
  };
  const line = (y, w, a) => {
    const q = [];
    for (let i = -1; i <= 41; i++)
      q.push([
        (i / 40) * W,
        y + 1.2 * Math.sin(i * 0.9),
        w * (0.85 + 0.25 * Math.sin(i * 0.7 + y)),
      ]);
    ink(g, q, a, rng(y | 0));
  };
  const rot = (pts, x, y, r, k) =>
    pts.map((p) => [
      x + (p[0] * Math.cos(r) - p[1] * Math.sin(r)) * k,
      y + (p[0] * Math.sin(r) + p[1] * Math.cos(r)) * k,
      (p[2] || 0) * k,
    ]);
  const V = (v) => v * H;
  // --- miệng
  line(V(0.012), 7, 0.9);
  line(V(0.03), 2, 0.6);
  // --- cổ: lá chuối vươn lên
  const nl = 14,
    lw = W / nl;
  for (let i = 0; i < nl; i++) {
    const x = (i + 0.5) * lw,
      y0 = V(0.235),
      y1 = V(0.062),
      h = y0 - y1;
    F(
      [
        [x - lw * 0.42, y0],
        [x - lw * 0.33, y0 - h * 0.45],
        [x - lw * 0.12, y0 - h * 0.84],
        [x, y1],
        [x + lw * 0.12, y0 - h * 0.84],
        [x + lw * 0.33, y0 - h * 0.45],
        [x + lw * 0.42, y0],
      ],
      0.14,
    );
    [1, -1].forEach((s) =>
      S(
        [
          [x + s * lw * 0.44, y0, 2],
          [x + s * lw * 0.35, y0 - h * 0.45, 4.4],
          [x + s * lw * 0.14, y0 - h * 0.84, 4],
          [x, y1, 1],
        ],
        0.86,
      ),
    );
    S(
      [
        [x, y0 - 4, 2.4],
        [x + 2, y0 - h * 0.5, 3.4],
        [x, y1 + h * 0.13, 0.6],
      ],
      0.8,
    );
    for (let k = 0; k < 5; k++)
      [1, -1].forEach((s) =>
        S(
          [
            [x, y0 - h * (0.1 + k * 0.145), 0.8],
            [x + s * lw * (0.2 - k * 0.026), y0 - h * (0.2 + k * 0.145), 2.2],
            [x + s * lw * (0.29 - k * 0.042), y0 - h * (0.24 + k * 0.147), 0.5],
          ],
          0.5,
        ),
      );
  }
  line(V(0.246), 6, 0.9);
  line(V(0.258), 2, 0.6);
  // --- vai: cánh sen úp
  const np = 16,
    pw = W / np;
  for (let i = 0; i < np; i++) {
    const x = (i + 0.5) * pw,
      y0 = V(0.268),
      h = V(0.105),
      o = (k, dy) => (s) => [
        [x + s * pw * 0.47 * k, y0 + dy, 2.4 * k],
        [x + s * pw * 0.485 * k, y0 + h * 0.42, 5 * k],
        [x + s * pw * 0.36 * k, y0 + h * 0.76, 6 * k],
        [x + s * pw * 0.14 * k, y0 + h * (0.93 - (1 - k) * 0.2), 5 * k],
        [x, y0 + h * (1 - (1 - k) * 0.34), 1.4],
      ];
    F(
      [
        [x - pw * 0.46, y0],
        [x - pw * 0.48, y0 + h * 0.42],
        [x - pw * 0.36, y0 + h * 0.76],
        [x - pw * 0.14, y0 + h * 0.93],
        [x, y0 + h],
        [x + pw * 0.14, y0 + h * 0.93],
        [x + pw * 0.36, y0 + h * 0.76],
        [x + pw * 0.48, y0 + h * 0.42],
        [x + pw * 0.46, y0],
      ],
      0.15,
    );
    [1, -1].forEach((s) => {
      S(o(1, 0)(s), 0.9);
      S(o(0.7, 4)(s), 0.5);
    });
    S(
      [
        [x, y0 + h * 0.14, 2],
        [x + 3, y0 + h * 0.34, 11],
        [x - 1, y0 + h * 0.56, 5],
        [x, y0 + h * 0.7, 1],
      ],
      0.86,
    );
  }
  line(V(0.385), 2, 0.55);
  line(V(0.397), 5, 0.88);
  // --- thân: sen dây, dây uốn vòng ôm lấy từng bông
  const n = 4,
    uw = W / n,
    yc = V(0.576),
    amp = V(0.128);
  const cut = (pts) =>
    wrap(() => {
      const p = new Path2D();
      spline(
        pts.map((q) => [q[0], q[1], 0]),
        4,
      ).forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
      p.closePath();
      g.globalCompositeOperation = "destination-out";
      g.globalAlpha = 1;
      g.fill(p);
      g.globalCompositeOperation = "source-over";
    });
  const vy = (x) => yc - amp * Math.sin((x / uw) * Math.PI * 2);
  const dir = (x) => Math.atan2(vy(x + 2) - vy(x - 2), 4);
  {
    const q = [];
    for (let i = -2; i <= n * 20 + 2; i++) {
      const x = (i / 20) * uw;
      q.push([x, vy(x), 5.6 + 1.6 * Math.sin(i * 1.3)]);
    }
    ink(g, q, 0.84, rng(5));
  }
  // lá ba thùy mọc từ dây; r là hướng so với phương ngang của dây
  const leaf = (u, r, k, tone) => {
    const x = u * uw,
      y = vy(x),
      a = dir(x) + r;
    [
      [-0.78, 0.7],
      [0.78, 0.7],
      [0, 1],
    ].forEach(([d, m]) =>
      S(
        rot(
          [
            [0, -6, 1.4],
            [9 * m, -30 * m, 15 * m],
            [5 * m, -62 * m, 10 * m],
            [-3 * m, -92 * m, 0.8],
          ],
          x,
          y,
          a + d,
          k,
        ),
        tone,
      ),
    );
    S(
      rot(
        [
          [0, 0, 2],
          [2, -34, 2],
          [0, -72, 0.4],
        ],
        x,
        y,
        a,
        k,
      ),
      0.95,
    );
  };
  const curl = (u, r, k, s) => {
    // tua cuốn tách khỏi dây
    const x = u * uw,
      y = vy(x),
      a = dir(x) + r,
      q = [
        [0, 0, 2.2],
        [s * 6, -34, 4.4],
        [s * 4, -66, 4.6],
      ];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16,
        b = Math.PI * (s > 0 ? 1 : 0) + s * t * 6.4,
        R = 31 * (1 - t * 0.78);
      q.push([
        s * 34 + R * Math.cos(b),
        -84 + R * Math.sin(b) * (s > 0 ? 1 : 1) * -1 * s * s,
        4.4 * (1 - t * 0.55),
      ]);
    }
    S(rot(q, x, y, a, k), 0.78);
  };
  const petal = (x, y, k, r, L, B, tone) => {
    // một cánh, che các cánh vẽ trước nó
    const t = [
      [0, 0],
      [B * 0.72, -L * 0.26],
      [B, -L * 0.56],
      [B * 0.56, -L * 0.86],
      [0, -L],
      [-B * 0.56, -L * 0.86],
      [-B, -L * 0.56],
      [-B * 0.72, -L * 0.26],
      [0, 0],
    ];
    cut(rot(t, x, y, r, k));
    F(rot(t, x, y, r, k), tone);
    [1, -1].forEach((s) =>
      S(
        rot(
          [
            [0, 0, 1.4],
            [s * B * 0.72, -L * 0.26, 2.4],
            [s * B, -L * 0.56, 3.3],
            [s * B * 0.56, -L * 0.86, 3.4],
            [0, -L, 0.9],
          ],
          x,
          y,
          r,
          k,
        ),
        0.92,
      ),
    );
    S(
      rot(
        [
          [0, -L * 0.98, 2.4],
          [0, -L * 0.82, 5],
          [0, -L * 0.6, 0.6],
        ],
        x,
        y,
        r,
        k,
      ),
      0.6,
    ); // mũi cánh nhấn đậm
    [-0.45, 0, 0.45].forEach((o) =>
      S(
        rot(
          [
            [B * o * 0.6, -L * 0.2, 0.5],
            [B * o, -L * 0.45, 1.3],
            [B * o * 0.9, -L * 0.66, 0.4],
          ],
          x,
          y,
          r,
          k,
        ),
        0.5,
      ),
    );
  };
  const lotus = (x, y, k, r) => {
    [
      [-1.72, 62, 17, 0.36],
      [1.72, 62, 17, 0.36],
      [-1.36, 86, 22, 0.3],
      [1.36, 86, 22, 0.3],
      [-0.96, 102, 25, 0.24],
      [0.96, 102, 25, 0.24],
      [-0.5, 112, 27, 0.18],
      [0.5, 112, 27, 0.18],
      [0, 116, 30, 0.12],
      [-0.78, 72, 23, 0.2],
      [0.78, 72, 23, 0.2],
      [-0.3, 78, 24, 0.14],
      [0.3, 78, 24, 0.14],
      [0, 62, 24, 0.1],
    ].forEach(([a, L, B, t]) => petal(x, y, k, r + a, L, B, t));
    S(
      rot(
        [
          [-40, 2, 1],
          [-17, 15, 8],
          [17, 15, 8],
          [40, 2, 1],
        ],
        x,
        y,
        r,
        k,
      ),
      0.92,
    );
    [-26, 0, 26].forEach((d) =>
      S(
        rot(
          [
            [d, 14, 1.2],
            [d * 1.5, 30, 4.6],
            [d * 2.1, 40, 0.8],
          ],
          x,
          y,
          r,
          k,
        ),
        0.7,
      ),
    );
  };
  const mum = (x, y, k) => {
    // bông cúc tròn nhìn thẳng
    [
      [0.35, 18, 104, 17, 0.12],
      [0, 15, 80, 16, 0.2],
      [0.3, 11, 55, 13, 0.1],
    ].forEach(([o, m, L, B, t]) => {
      for (let i = 0; i < m; i++)
        petal(x, y, k, o + (i / m) * Math.PI * 2, L, B, t);
    });
    const c = Array.from({ length: 13 }, (_, i) => [
      x + 25 * k * Math.cos((i / 12) * 6.283),
      y + 25 * k * Math.sin((i / 12) * 6.283),
      2.6,
    ]);
    cut(c);
    F(c, 0.3);
    S(c, 0.9);
    [
      [-9, -9],
      [9, -9],
      [0, 0],
      [-9, 9],
      [9, 9],
    ].forEach(([a, b]) =>
      S(
        [
          [x + a * k, y + b * k, 3.4 * k],
          [x + a * k + 3, y + b * k, 3.4 * k],
        ],
        0.9,
      ),
    );
  };
  for (let i = 0; i < n; i++) {
    [
      [0.0, -1.2, 0.98, 0.6],
      [0.0, 1.5, 0.92, 0.5],
      [0.1, -0.5, 1.02, 0.66],
      [0.4, 0.5, 1.02, 0.62],
      [0.25, 0, 0.92, 0.5],
      [0.5, 1.2, 0.98, 0.6],
      [0.5, -1.5, 0.92, 0.5],
      [0.6, 2.6, 1.02, 0.66],
      [0.9, -2.6, 1.02, 0.62],
      [0.75, Math.PI, 0.92, 0.5],
    ].forEach(([u, r, k, t]) => leaf(i + u, r, k, t));
    curl(i + 0.17, 0.2, 0.92, -1);
    curl(i + 0.33, -0.2, 0.92, 1);
    curl(i + 0.67, Math.PI - 0.2, 0.92, 1);
    curl(i + 0.83, Math.PI + 0.2, 0.92, -1);
    S(
      [
        [(i + 0.02) * uw, vy((i + 0.02) * uw), 4],
        [(i + 0.12) * uw, yc + V(0.05), 5],
        [(i + 0.25) * uw, yc + V(0.034), 4],
      ],
      0.85,
    );
    lotus((i + 0.25) * uw, yc + V(0.014), 1.62, 0);
    S(
      [
        [(i + 0.52) * uw, vy((i + 0.52) * uw), 4],
        [(i + 0.6) * uw, yc - V(0.03), 5],
        [(i + 0.72) * uw, yc + V(0.02), 4],
      ],
      0.85,
    );
    mum((i + 0.75) * uw, yc + V(0.022), 1.3);
  }
  line(V(0.752), 5, 0.88);
  line(V(0.764), 2, 0.55);
  // --- chân: cánh sen ngửa và sóng nước
  const nf = 18,
    fw = W / nf;
  for (let i = 0; i < nf; i++) {
    const x = (i + 0.5) * fw,
      y0 = V(0.905),
      h = V(0.128);
    F(
      [
        [x - fw * 0.44, y0],
        [x - fw * 0.45, y0 - h * 0.5],
        [x - fw * 0.26, y0 - h * 0.85],
        [x, y0 - h],
        [x + fw * 0.26, y0 - h * 0.85],
        [x + fw * 0.45, y0 - h * 0.5],
        [x + fw * 0.44, y0],
      ],
      0.15,
    );
    [1, -1].forEach((s) => {
      S(
        [
          [x + s * fw * 0.46, y0, 2.4],
          [x + s * fw * 0.47, y0 - h * 0.5, 5],
          [x + s * fw * 0.27, y0 - h * 0.85, 5],
          [x, y0 - h, 1.2],
        ],
        0.9,
      );
      S(
        [
          [x + s * fw * 0.27, y0, 1.4],
          [x + s * fw * 0.27, y0 - h * 0.45, 2.4],
          [x, y0 - h * 0.74, 0.8],
        ],
        0.5,
      );
    });
    S(
      [
        [x, y0 - h * 0.08, 2],
        [x + 2, y0 - h * 0.28, 8],
        [x, y0 - h * 0.56, 1],
      ],
      0.84,
    );
  }
  line(V(0.915), 2, 0.55);
  line(V(0.93), 6, 0.9);
  for (let i = 0; i < 36; i++) {
    const x = (i / 36) * W,
      w = W / 36;
    S(
      [
        [x, V(0.965), 1],
        [x + w * 0.3, V(0.946), 4],
        [x + w * 0.62, V(0.958), 3],
        [x + w * 0.5, V(0.968), 1],
      ],
      0.72,
    );
  }
  line(V(0.982), 5, 0.88);
  return D;
}

// Bình gốm 3D trong lò: WebGL thuần, không thư viện.
// Trạng thái: morph (đất -> dáng bình), wet, paint, coat (men sống), heat (°C), gloss (men chín), glaze (loại men)
const PROFILES = {
  // [cao, bán kính] từ chân lên miệng
  cuc: [
    [0, 0.5],
    [0.05, 0.62],
    [0.2, 0.66],
    [0.4, 0.6],
    [0.56, 0.46],
    [0.66, 0.3],
    [0.7, 0.16],
    [0.71, 0.05],
    [0.71, 0.01],
  ],
  ong: [
    [0, 0.42],
    [0.06, 0.44],
    [0.3, 0.41],
    [0.7, 0.4],
    [1.0, 0.41],
    [1.22, 0.43],
    [1.3, 0.45],
    [1.32, 0.43],
    [1.3, 0.4],
  ],
  binh: [
    [0, 0.3],
    [0.025, 0.318],
    [0.09, 0.3],
    [0.2, 0.305],
    [0.42, 0.395],
    [0.7, 0.53],
    [0.96, 0.6],
    [1.14, 0.585],
    [1.3, 0.47],
    [1.42, 0.315],
    [1.54, 0.225],
    [1.7, 0.195],
    [1.84, 0.21],
    [1.95, 0.27],
    [2.0, 0.315],
    [2.012, 0.3],
    [1.985, 0.272],
  ],
  cuTo: [
    [0, 0.3],
    [0.03, 0.32],
    [0.12, 0.34],
    [0.3, 0.52],
    [0.55, 0.66],
    [0.8, 0.66],
    [1.0, 0.52],
    [1.14, 0.32],
    [1.26, 0.2],
    [1.42, 0.15],
    [1.6, 0.15],
    [1.7, 0.21],
    [1.8, 0.25],
    [1.9, 0.2],
    [1.96, 0.15],
    [1.97, 0.13],
  ],
  chum: [
    [0, 0.42],
    [0.04, 0.44],
    [0.2, 0.54],
    [0.5, 0.7],
    [0.82, 0.76],
    [1.05, 0.7],
    [1.22, 0.54],
    [1.28, 0.44],
    [1.33, 0.44],
    [1.39, 0.49],
    [1.42, 0.48],
    [1.4, 0.44],
  ],
  tru: [
    [0, 0.36],
    [0.03, 0.375],
    [0.08, 0.36],
    [0.4, 0.4],
    [0.9, 0.47],
    [1.3, 0.53],
    [1.5, 0.52],
    [1.62, 0.42],
    [1.68, 0.32],
    [1.76, 0.3],
    [1.86, 0.36],
    [1.9, 0.385],
    [1.9, 0.36],
  ],
  qua: [
    [0, 0.3],
    [0.03, 0.31],
    [0.08, 0.29],
    [0.2, 0.42],
    [0.45, 0.64],
    [0.75, 0.74],
    [1.0, 0.68],
    [1.2, 0.5],
    [1.32, 0.36],
    [1.4, 0.3],
    [1.5, 0.29],
    [1.6, 0.33],
    [1.66, 0.38],
    [1.66, 0.35],
  ],
};
const NV = 170,
  NU = 120;
function sampleProfile(name) {
  // lấy mẫu đều theo độ dài đường sinh, kèm pháp tuyến
  const c = PROFILES[name],
    raw = [];
  for (let i = 0; i < c.length - 1; i++)
    for (let k = 0; k < 24; k++) {
      const t = k / 24,
        a = c[Math.max(0, i - 1)],
        b = c[i],
        d = c[i + 1],
        e = c[Math.min(c.length - 1, i + 2)];
      raw.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (d[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t +
              (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t),
        ),
      );
    }
  raw.push(c[c.length - 1]);
  const L = [0];
  for (let i = 1; i < raw.length; i++)
    L.push(
      L[i - 1] +
        Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]),
    );
  const out = [];
  let k = 0;
  for (let i = 0; i <= NV; i++) {
    const s = (i / NV) * L[L.length - 1];
    while (k < L.length - 2 && L[k + 1] < s) k++;
    const u = (s - L[k]) / (L[k + 1] - L[k] || 1);
    out.push([
      raw[k][0] + (raw[k + 1][0] - raw[k][0]) * u,
      raw[k][1] + (raw[k + 1][1] - raw[k][1]) * u,
    ]);
  }
  return out;
}
const VS = `attribute vec4 aA;attribute vec4 aB;attribute vec2 aU;uniform mat4 uVP;uniform float uMorph,uSpin,uThrow,uTime;varying vec3 vP,vN;varying vec2 vUV;
void main(){float th=aU.x*6.2831853;vec4 q=mix(aA,aB,uMorph);float r=q.x*(1.0+uThrow*0.012*sin(q.y*46.0-uTime*3.0)+uThrow*0.02*sin(th+uTime*2.0));
vec2 n=normalize(q.zw);float a=th+uSpin;vec3 p=vec3(r*sin(a),q.y,r*cos(a));vN=vec3(n.x*sin(a),n.y,n.x*cos(a));vP=p;vUV=vec2(aU.x,aU.y);gl_Position=uVP*vec4(p,1.0);}`;
const FS = `precision highp float;varying vec3 vP,vN;varying vec2 vUV;uniform vec3 uEye,uBg;uniform float uWet,uPaint,uCoat,uHeat,uGloss,uGlaze,uAmb,uTime;uniform sampler2D uTex;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.0,a=0.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+7.1;a*=0.5;}return s;}
vec2 h2(vec2 p){return vec2(h(p),h(p+19.7));}
float crack(vec2 p,float px){vec2 g=floor(p),f=fract(p),mr=vec2(0.0);float md=9.0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),c=g+o;c.x=mod(c.x,px);vec2 r=o+0.12+0.76*h2(c)-f;float d=dot(r,r);if(d<md){md=d;mr=r;}}
float e=9.0;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 o=vec2(float(i),float(j)),c=g+o;c.x=mod(c.x,px);vec2 r=o+0.12+0.76*h2(c)-f,q=r-mr;if(dot(q,q)>0.0004)e=min(e,dot(0.5*(mr+r),normalize(q)));}return e;}
float win(vec2 a,vec4 b,float s){vec2 d=smoothstep(b.xy-s,b.xy+s,a)*(1.0-smoothstep(b.zw-s,b.zw+s,a));return d.x*d.y;}
vec3 env(vec3 d,float s){vec2 a=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.0,1.0)));float up=0.5+0.5*d.y;
vec3 c=mix(uBg*0.55,vec3(0.86,0.9,0.96),smoothstep(0.25,0.95,up))*0.75;
float w=win(a,vec4(-1.32,-0.12,-0.62,0.92),s)*(1.0-0.55*win(a,vec4(-0.985,-0.2,-0.955,1.0),s*0.6+0.004))*(1.0-0.55*win(a,vec4(-1.4,0.385,-0.55,0.415),s*0.6+0.004));
c+=vec3(1.0,0.99,0.97)*w*9.0;c+=vec3(0.92,0.96,1.0)*win(a,vec4(1.18,-0.3,1.46,1.0),s)*4.2;c+=vec3(1.0)*win(a,vec4(-0.4,1.02,0.9,1.4),s)*3.0;return c;}
vec3 lam(float d){vec3 c=mix(vec3(0.945,0.96,0.985),vec3(0.6,0.71,0.89),smoothstep(0.0,0.2,d));c=mix(c,vec3(0.29,0.42,0.74),smoothstep(0.18,0.45,d));c=mix(c,vec3(0.15,0.24,0.55),smoothstep(0.42,0.72,d));return mix(c,vec3(0.085,0.12,0.32),smoothstep(0.7,1.0,d));}
vec3 body(float t){float k=clamp((t-480.0)/800.0,0.0,1.0);vec3 c=mix(vec3(0.0),vec3(0.13,0.003,0.0),smoothstep(0.0,0.25,k));c=mix(c,vec3(0.6,0.03,0.001),smoothstep(0.2,0.52,k));c=mix(c,vec3(1.5,0.17,0.006),smoothstep(0.48,0.76,k));return mix(c,vec3(3.3,0.86,0.1),smoothstep(0.72,1.0,k));}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);if(!gl_FrontFacing)N=-N;float inside=gl_FrontFacing?0.0:1.0;
vec2 uv=vUV;float nz=fbm(vec2(uv.x*40.0,uv.y*34.0)),fine=n2(vec2(uv.x*900.0,uv.y*760.0));
float ridge=sin(uv.y*230.0+nz*2.0);N=normalize(N+vec3(0.0,1.0,0.0)*ridge*0.05*uWet+(fine-0.5)*0.05*(1.0-uGloss));
float den=texture2D(uTex,vec2(uv.x,1.0-uv.y)).a;float tex=den;
vec3 wet=mix(vec3(0.5,0.415,0.35),vec3(0.6,0.51,0.435),nz),dry=mix(vec3(0.83,0.785,0.735),vec3(0.9,0.86,0.815),nz);
vec3 alb=mix(dry,wet,uWet);float g0=0.0,px=0.0;
vec3 raw=vec3(0.37,0.365,0.4);alb=mix(alb,mix(alb,raw,smoothstep(0.02,0.5,den)*0.92),step(uv.y,uPaint*1.02)*(1.0-uGloss));
float line=uCoat*1.12-0.06+0.02*sin(uv.x*18.85)+0.012*sin(uv.x*50.0);float co=(1.0-smoothstep(line-0.004,line+0.004,uv.y))*step(0.001,uCoat);
alb=mix(alb,vec3(0.955,0.9,0.885)-0.03*nz,co*(1.0-uGloss));
if(uGloss>0.0){vec3 fin;if(uGlaze<0.5){fin=lam(tex);fin*=mix(vec3(1.0),vec3(0.965,0.985,1.0),nz);}
else if(uGlaze<1.5){float thin=smoothstep(0.945,0.985,uv.y)+0.45*smoothstep(0.42,0.8,nz)+0.25*pow(1.0-abs(dot(N,V)),2.0);fin=mix(vec3(0.27,0.115,0.05),vec3(0.63,0.34,0.13),clamp(thin,0.0,1.0));}
else if(uGlaze<2.5){fin=mix(vec3(0.9,0.84,0.7),vec3(0.94,0.89,0.775),smoothstep(0.3,0.7,nz));fin*=1.0-0.045*smoothstep(0.6,0.75,n2(uv*vec2(210.0,180.0)));float c2=crack(vec2(uv.x*30.0,uv.y*27.0),30.0);fin=mix(fin,vec3(0.72,0.6,0.42),(1.0-smoothstep(0.0,0.03,c2))*0.28);}
else if(uGlaze<3.5){float dr=fbm(vec2(uv.x*34.0,uv.y*6.0));float t=smoothstep(0.1,1.0,dr*0.75+0.5*(1.0-uv.y)+0.12*nz);fin=mix(vec3(0.5,0.54,0.27),vec3(0.24,0.31,0.13),t);fin=mix(fin,vec3(0.45,0.3,0.14),smoothstep(0.968,0.995,uv.y)*0.8);}
else if(uGlaze<4.5){float wx=fbm(uv*vec2(24.0,20.0))*0.35;float c1=crack(vec2(uv.x*13.0,uv.y*11.0)+vec2(0.0,wx),13.0),c2=crack(vec2(uv.x*39.0,uv.y*34.0)+vec2(0.0,wx*2.0),39.0);fin=mix(vec3(0.8,0.79,0.71),vec3(0.87,0.865,0.8),nz);fin=mix(fin,vec3(0.55,0.4,0.25),(1.0-smoothstep(0.004,0.045,c2))*0.55);fin=mix(fin,vec3(0.17,0.12,0.09),1.0-smoothstep(0.006,0.026,c1));}
else{fin=mix(vec3(0.62,0.26,0.13),vec3(0.74,0.36,0.2),nz);}
alb=mix(alb,fin,uGloss);}
float foot=1.0-smoothstep(0.012,0.017,uv.y);alb=mix(alb,vec3(0.78,0.66,0.55),foot*step(0.01,uGloss)*step(uGlaze,4.6));
vec3 L1=normalize(vec3(-0.78,0.5,0.62)),L2=normalize(vec3(0.95,0.25,0.28));float d1=dot(N,L1),d2=dot(N,L2);
float wrap=0.32;float dif=max(0.0,(d1+wrap)/(1.0+wrap));dif=pow(dif,1.25);vec3 irr=vec3(1.0,0.985,0.955)*dif*1.12+vec3(0.84,0.91,1.0)*pow(max(0.0,d2),1.5)*0.42+mix(uBg*uBg*0.42,vec3(0.72,0.79,0.9),0.5+0.5*N.y)*0.3;
float ao=mix(0.42,1.0,smoothstep(0.0,0.24,vP.y));alb=pow(max(alb,0.0),vec3(2.2));ao*=mix(1.0,0.4,inside);irr*=ao;
vec3 col=alb*irr*uAmb;float nv=max(0.0,dot(N,V));vec3 R=reflect(-V,N);float F=0.045+0.955*pow(1.0-nv,5.0);
float earth=step(4.6,uGlaze);float sg=uGloss*(1.0-foot)*(1.0-0.93*earth);col=col*(1.0-F*sg)+env(R,0.028)*F*sg*(1.0-0.8*inside)*uAmb*1.05;
col+=env(R,0.35)*F*0.5*uWet*uAmb;
float hk=smoothstep(430.0,780.0,uHeat);vec3 em=body(uHeat)*(1.12-0.62*pow(1.0-nv,1.5)+0.22*max(0.0,d1)-0.16*(uv.y-0.5)+0.08*nz);
em*=mix(vec3(1.0),vec3(0.62,0.4,0.3),smoothstep(0.08,0.6,tex)*0.8);col=col*mix(vec3(1.0),vec3(1.0,0.48,0.24),smoothstep(260.0,560.0,uHeat))*(1.0-0.985*hk)+em;
col*=0.98;col=clamp((col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14),0.0,1.0);col=pow(col,vec3(0.4545));gl_FragColor=vec4(col,1.0);}`;
export function makeKiln(canvas, paint, o) {
  const opt = Object.assign(
    { from: "cuc", mid: "ong", to: "binh", dpr: 2 },
    o || {},
  );
  const gl = canvas.getContext("webgl", {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer: !!opt.keep,
  });
  if (!gl) return null;
  const sh = (t, s) => {
    const x = gl.createShader(t);
    gl.shaderSource(x, s);
    gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(x));
    return x;
  };
  const P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(P);
  gl.useProgram(P);
  const U = {};
  [
    "uVP",
    "uMorph",
    "uSpin",
    "uThrow",
    "uTime",
    "uEye",
    "uBg",
    "uWet",
    "uPaint",
    "uCoat",
    "uHeat",
    "uGloss",
    "uGlaze",
    "uAmb",
    "uTex",
  ].forEach((k) => (U[k] = gl.getUniformLocation(P, k)));
  const prof = {};
  const pack = (name) =>
    prof[name] ||
    (prof[name] = (() => {
      const p = sampleProfile(name);
      return p.map((q, i) => {
        const a = p[Math.max(0, i - 1)],
          b = p[Math.min(NV, i + 1)];
        let dy = b[0] - a[0],
          dr = b[1] - a[1];
        const l = Math.hypot(dy, dr) || 1;
        return [q[1], q[0], dy / l, -dr / l];
      });
    })());
  const buf = (loc, size, data) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    return b;
  };
  const grid = (name) => {
    const p = pack(name),
      f = new Float32Array((NV + 1) * (NU + 1) * 4);
    let k = 0;
    for (let i = 0; i <= NV; i++)
      for (let j = 0; j <= NU; j++) {
        f.set(p[i], k);
        k += 4;
      }
    return f;
  };
  const uv = new Float32Array((NV + 1) * (NU + 1) * 2);
  {
    let k = 0;
    for (let i = 0; i <= NV; i++)
      for (let j = 0; j <= NU; j++) {
        uv[k++] = j / NU;
        uv[k++] = i / NV;
      }
  }
  const ix = new Uint16Array(NV * NU * 6);
  {
    let k = 0;
    const w = NU + 1;
    for (let i = 0; i < NV; i++)
      for (let j = 0; j < NU; j++) {
        const a = i * w + j;
        ix.set([a, a + 1, a + w, a + 1, a + w + 1, a + w], k);
        k += 6;
      }
  }
  const A = gl.getAttribLocation(P, "aA"),
    B = gl.getAttribLocation(P, "aB"),
    bA = buf(A, 4, grid(opt.from)),
    bB = buf(B, 4, grid(opt.to));
  buf(gl.getAttribLocation(P, "aU"), 2, uv);
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  let pair = opt.from + opt.to;
  const shape = (a, b) => {
    if (pair === a + b) return;
    pair = a + b;
    [
      [bA, A, a],
      [bB, B, b],
    ].forEach(([q, l, n]) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, q);
      gl.bufferData(gl.ARRAY_BUFFER, grid(n), gl.DYNAMIC_DRAW);
    });
  };
  const tx = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const setPaint = (cv) => {
    gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const e = gl.getExtension("EXT_texture_filter_anisotropic");
    const pot = !(cv.width & (cv.width - 1)) && !(cv.height & (cv.height - 1));
    if (pot) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR,
      );
      if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  };
  if (paint) setPaint(paint);
  else {
    const c = document.createElement("canvas");
    c.width = c.height = 2;
    setPaint(c);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);
  const mul = (a, b) => {
    const r = new Float32Array(16);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 4; k++) r[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j];
    return r;
  };
  const S = Object.assign(
    {
      morph: 1,
      spin: 0,
      throwing: 0,
      time: 0,
      wet: 0,
      paint: 1,
      coat: 0,
      heat: 20,
      gloss: 1,
      glaze: 0,
      amb: 1,
      bg: [0.95, 0.95, 0.95],
      look: 0.95,
      dist: 5.2,
      eye: 1.55,
      fov: 0.42,
    },
    opt.state || {},
  );
  const draw = (o2) => {
    Object.assign(S, o2 || {});
    const w = Math.round(canvas.clientWidth * opt.dpr) || canvas.width,
      hh = Math.round(canvas.clientHeight * opt.dpr) || canvas.height;
    if (canvas.width !== w || canvas.height !== hh) {
      canvas.width = w;
      canvas.height = hh;
    }
    gl.viewport(0, 0, w, hh);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (S.morph < 0.5) {
      shape(opt.from, opt.mid);
      gl.uniform1f(U.uMorph, S.morph * 2);
    } else {
      shape(opt.mid, opt.to);
      gl.uniform1f(U.uMorph, S.morph * 2 - 1);
    }
    const e = [0, S.eye, S.dist],
      c = [0, S.look, 0],
      z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]],
      zl = Math.hypot(...z),
      Z = z.map((v) => v / zl),
      X = [Z[2], 0, -Z[0]],
      xl = Math.hypot(...X);
    X[0] /= xl;
    X[2] /= xl;
    const Y = [
        Z[1] * X[2] - Z[2] * X[1],
        Z[2] * X[0] - Z[0] * X[2],
        Z[0] * X[1] - Z[1] * X[0],
      ],
      dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const view = [
        X[0],
        Y[0],
        Z[0],
        0,
        X[1],
        Y[1],
        Z[1],
        0,
        X[2],
        Y[2],
        Z[2],
        0,
        -dt(X, e),
        -dt(Y, e),
        -dt(Z, e),
        1,
      ],
      f = 1 / Math.tan(S.fov / 2),
      asp = w / hh,
      n = 0.5,
      fa = 20,
      proj = [
        f / asp,
        0,
        0,
        0,
        0,
        f,
        0,
        0,
        0,
        0,
        (fa + n) / (n - fa),
        -1,
        0,
        0,
        (2 * fa * n) / (n - fa),
        0,
      ];
    gl.uniformMatrix4fv(U.uVP, false, mul(proj, view));
    gl.uniform3fv(U.uEye, e);
    gl.uniform3fv(U.uBg, S.bg);
    [
      ["uSpin", S.spin],
      ["uThrow", S.throwing],
      ["uTime", S.time],
      ["uWet", S.wet],
      ["uPaint", S.paint],
      ["uCoat", S.coat],
      ["uHeat", S.heat],
      ["uGloss", S.gloss],
      ["uGlaze", S.glaze],
      ["uAmb", S.amb],
    ].forEach(([k, v]) => gl.uniform1f(U[k], v));
    gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
  };
  return { draw, setPaint, state: S, gl };
}
