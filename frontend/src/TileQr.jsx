import React, { useEffect, useRef, useState } from "react";
import { mediaUrl } from "./format";
import { makeMural, readQrRows } from "./qrMural";
import s from "./TileQr.module.css";

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous"; // ảnh lô có thể nằm trên Cloudinary
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
async function qrRows(src) {
  const image = await loadImage(src);
  const { naturalWidth: width, naturalHeight: height } = image;
  const board = document.createElement("canvas");
  board.width = width;
  board.height = height;
  const g = board.getContext("2d");
  g.drawImage(image, 0, 0);
  return readQrRows(g.getImageData(0, 0, width, height));
}

// Mã QR ghép bằng gạch men: đọc lại từ PNG của backend nên luôn mã hóa đúng địa chỉ đó.
// Có ảnh lô thì tường gạch mở đầu bằng tranh ghép rồi lật thành mã QR.
export default function TileQr({ src, picture, alt, className = "" }) {
  const canvas = useRef(null);
  const mural = useRef(null);
  const timer = useRef(0);
  const [state, setState] = useState({ src: "", mode: "qr", picture: false });
  const pictureUrl = mediaUrl(picture, "medium");
  useEffect(() => {
    let live = true;
    const observers = [];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      const [rows, image] = await Promise.all([
        qrRows(src).catch(() => null),
        pictureUrl ? loadImage(pictureUrl).catch(() => null) : null,
      ]);
      if (!live || !rows) return; // giữ ảnh PNG gốc bên dưới
      const wall = makeMural(canvas.current, rows, {
        dpr: Math.max(2, window.devicePixelRatio || 1),
      });
      let hasPicture = false;
      if (image)
        try {
          const side = Math.min(image.naturalWidth, image.naturalHeight);
          wall.setPicture(image, [
            (image.naturalWidth - side) / 2,
            (image.naturalHeight - side) / 2,
            side,
            side,
          ]);
          hasPicture = true;
        } catch {
          // Ảnh khác nguồn không cho đọc điểm ảnh: chỉ hiện mã QR.
        }
      mural.current = wall;
      const intro = hasPicture && !still;
      wall.show(intro ? "picture" : "qr", null, true);
      setState({ src, mode: intro ? "picture" : "qr", picture: hasPicture });
      let width = canvas.current.clientWidth;
      const resize = new ResizeObserver(() => {
        const next = canvas.current?.clientWidth;
        if (!next || next === width) return;
        width = next;
        wall.show(wall.mode(), null, true);
      });
      resize.observe(canvas.current);
      observers.push(resize);
      if (intro) {
        const seen = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return;
            seen.disconnect();
            timer.current = setTimeout(() => flip("qr"), 900);
          },
          { threshold: 0.6 },
        );
        seen.observe(canvas.current);
        observers.push(seen);
      }
    })();
    return () => {
      live = false;
      clearTimeout(timer.current);
      observers.forEach((o) => o.disconnect());
      mural.current?.stop();
      mural.current = null;
    };
  }, [src, pictureUrl]);

  function flip(mode, event) {
    const wall = mural.current;
    if (!wall) return;
    clearTimeout(timer.current);
    const box = canvas.current.getBoundingClientRect();
    const from = event
      ? [
          ((event.clientX - box.left) / box.width) * wall.N,
          ((event.clientY - box.top) / box.height) * wall.N,
        ]
      : [wall.N / 2, wall.N];
    wall.show(
      mode,
      from,
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    setState((old) => ({ ...old, mode }));
  }
  const ready = state.src === src;
  const canFlip = ready && state.picture;
  const other = state.mode === "qr" ? "picture" : "qr";
  return (
    <div className={`${s.wall} ${className}`}>
      <div className={s.face}>
        <img
          src={src}
          alt={ready ? "" : alt}
          className={ready ? s.hidden : ""}
        />
        <canvas
          ref={canvas}
          role="img"
          aria-label={
            state.mode === "qr" ? alt : "Tranh ghép gạch men từ ảnh của lô"
          }
          aria-hidden={!ready}
          className={canFlip ? s.flips : ""}
          onClick={canFlip ? (event) => flip(other, event) : undefined}
        />
      </div>
      {canFlip && (
        <button type="button" className={s.toggle} onClick={() => flip(other)}>
          {state.mode === "qr" ? "Lật xem tranh gạch" : "Lật về mã QR"}
        </button>
      )}
    </div>
  );
}
