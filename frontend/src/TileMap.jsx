import React, { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApi } from "./useApi";
import { ApiState, Photo, Button, Check } from "./UI";
import s from "./TileMap.module.css";
const TILE = 256;
export function project(lat, lng, zoom) {
  const n = TILE * 2 ** zoom;
  const rad = (Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI) / 180;
  return {
    x: ((lng + 180) / 360) * n,
    y: ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n,
  };
}
export function unproject(x, y, zoom) {
  const n = TILE * 2 ** zoom;
  return {
    longitude: (x / n) * 360 - 180,
    latitude:
      (180 / Math.PI) * Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))),
  };
}
export function TileMap({
  pins = [],
  selected,
  onSelect,
  onPick,
  latitude = 20.9764,
  longitude = 105.9132,
}) {
  const ref = useRef();
  const drag = useRef();
  const [size, setSize] = useState({ width: 600, height: 480 });
  const [view, setView] = useState({
    latitude: Number(latitude),
    longitude: Number(longitude),
    zoom: 15,
  });
  const [tileError, setTileError] = useState(false);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude)))
      setView((v) => ({
        ...v,
        latitude: Number(latitude),
        longitude: Number(longitude),
      }));
  }, [latitude, longitude]);
  useEffect(() => {
    const pin = pins.find((p) => p.id === selected);
    if (pin)
      setView((v) => ({
        ...v,
        latitude: Number(pin.latitude),
        longitude: Number(pin.longitude),
      }));
  }, [selected]);
  const center = project(view.latitude, view.longitude, view.zoom);
  const left = center.x - size.width / 2,
    top = center.y - size.height / 2;
  const tiles = [];
  const max = 2 ** view.zoom;
  for (
    let x = Math.floor(left / TILE);
    x <= Math.floor((left + size.width) / TILE);
    x++
  )
    for (
      let y = Math.floor(top / TILE);
      y <= Math.floor((top + size.height) / TILE);
      y++
    )
      if (y >= 0 && y < max)
        tiles.push({ x, y, wrapX: ((x % max) + max) % max });
  const move = (dx, dy) =>
    setView((v) => {
      const p = project(v.latitude, v.longitude, v.zoom);
      return { ...v, ...unproject(p.x + dx, p.y + dy, v.zoom) };
    });
  return (
    <div>
      <div
        className={s.map}
        ref={ref}
        role="region"
        aria-label={
          onPick ? "Bản đồ chọn vị trí xưởng" : "Bản đồ các xưởng gốm"
        }
        tabIndex={0}
        onKeyDown={(e) => {
          const step = 80;
          if (e.key === "ArrowLeft") move(-step, 0);
          else if (e.key === "ArrowRight") move(step, 0);
          else if (e.key === "ArrowUp") move(0, -step);
          else if (e.key === "ArrowDown") move(0, step);
          else return;
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          if (e.target.closest("button,a")) return;
          drag.current = { x: e.clientX, y: e.clientY, center, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x,
            dy = e.clientY - drag.current.y;
          if (Math.abs(dx) + Math.abs(dy) > 6) drag.current.moved = true;
          if (drag.current.moved)
            setView((v) => ({
              ...v,
              ...unproject(
                drag.current.center.x - dx,
                drag.current.center.y - dy,
                v.zoom,
              ),
            }));
        }}
        onPointerUp={(e) => {
          if (drag.current && !drag.current.moved && onPick) {
            const rect = ref.current.getBoundingClientRect();
            onPick(
              unproject(
                left + e.clientX - rect.left,
                top + e.clientY - rect.top,
                view.zoom,
              ),
            );
          }
          drag.current = null;
        }}
        onPointerCancel={() => (drag.current = null)}
      >
        <div className={s.tiles} aria-hidden="true">
          {tiles.map((t) => (
            <img
              key={`${view.zoom}-${t.x}-${t.y}`}
              src={`https://tile.openstreetmap.org/${view.zoom}/${t.wrapX}/${t.y}.png`}
              width="256"
              height="256"
              alt=""
              draggable="false"
              style={{ left: t.x * TILE - left, top: t.y * TILE - top }}
              onError={() => setTileError(true)}
            />
          ))}
        </div>
        {pins
          .filter((p) => p.latitude != null && p.longitude != null)
          .map((pin) => {
            const pos = project(
              Number(pin.latitude),
              Number(pin.longitude),
              view.zoom,
            );
            return (
              <button
                key={pin.id}
                className={`${s.pin} ${pin.openNow === true ? s.open : ""} ${selected === pin.id ? s.selected : ""}`}
                style={{ left: pos.x - left, top: pos.y - top }}
                onClick={() => onSelect?.(pin.id)}
                aria-label={
                  pin.name + (pin.openNow === true ? " — đang mở cửa" : "")
                }
                aria-pressed={selected === pin.id}
              >
                <span aria-hidden="true">●</span>
              </button>
            );
          })}
        {onPick && (
          <span className={s.crosshair} aria-hidden="true">
            +
          </span>
        )}
        <div className={s.controls}>
          <button
            aria-label="Phóng to bản đồ"
            disabled={view.zoom >= 18}
            onClick={() => setView((v) => ({ ...v, zoom: v.zoom + 1 }))}
          >
            +
          </button>
          <button
            aria-label="Thu nhỏ bản đồ"
            disabled={view.zoom <= 10}
            onClick={() => setView((v) => ({ ...v, zoom: v.zoom - 1 }))}
          >
            −
          </button>
        </div>
        <a
          className={s.attribution}
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
        >
          © OpenStreetMap contributors
        </a>
      </div>
      {tileError && (
        <p className="muted">
          <small>
            Chưa tải được nền bản đồ. Bạn vẫn có thể dùng danh sách xưởng và
            liên kết hồ sơ.
          </small>
        </p>
      )}
      <small className="muted">
        Kéo để di chuyển, dùng nút +/− để đổi mức thu phóng. Có thể dùng phím
        mũi tên khi chọn bản đồ.{onPick ? " Bấm lên bản đồ để đặt tọa độ." : ""}
      </small>
    </div>
  );
}
export default function WorkshopMap() {
  const resource = useApi("/api/workshops/map");
  const [params] = useSearchParams();
  const [selected, setSelected] = useState(null);
  const [openOnly, setOpenOnly] = useState(false);
  const pins = (resource.data || []).filter(
    (p) => !openOnly || p.openNow === true,
  );
  const current =
    pins.find((p) => p.id === selected) ||
    pins.find((p) => p.slug === params.get("xuong"));
  const detail = useApi(
    current ? "/api/workshops/" + encodeURIComponent(current.slug) : null,
  );
  return (
    <section className="shell section">
      <p className="eyebrow">Ghé thăm làng nghề</p>
      <h1>Bản đồ các xưởng gốm</h1>
      <p className="muted">
        Chọn một ghim để xem xưởng, lịch đón khách và câu chuyện của người làm
        nghề.
      </p>
      <Check
        label="Chỉ xem xưởng đang mở cửa đón khách"
        checked={openOnly}
        onChange={(e) => setOpenOnly(e.target.checked)}
      />
      <ApiState resource={resource}>
        <div className={s.layout}>
          <div>
            <TileMap
              pins={pins}
              selected={current?.id}
              onSelect={setSelected}
            />
            <div className={s.legend}>
              <span className={s.legendOpen} />
              Đang mở cửa
              <span className={s.legendClosed} />
              Đóng / chưa rõ giờ
            </div>
          </div>
          <aside className={s.sidebar}>
            {current ? (
              <>
                <Photo image={current.thumbnail} alt={current.name} />
                <h2>{current.name}</h2>
                <p>{current.address}</p>
                <p>
                  {current.openNow === true
                    ? "Đang mở cửa đón khách"
                    : current.openNow === false
                      ? "Hiện chưa mở cửa đón khách"
                      : "Chưa xác định giờ mở cửa"}
                </p>
                <ApiState resource={detail}>
                  {detail.data && (
                    <>
                      <p>{detail.data.description}</p>
                      {detail.data.hours?.map((h, i) => (
                        <p className="muted" key={i}>
                          {
                            [
                              "Chủ nhật",
                              "Thứ hai",
                              "Thứ ba",
                              "Thứ tư",
                              "Thứ năm",
                              "Thứ sáu",
                              "Thứ bảy",
                            ][h.dayOfWeek]
                          }
                          : {h.openTime} – {h.closeTime}
                        </p>
                      ))}
                    </>
                  )}
                </ApiState>
                <Button to={"/nghe-nhan/" + current.slug}>
                  Ghé trang nghệ nhân
                </Button>
              </>
            ) : (
              <p>Chọn xưởng trên bản đồ hoặc danh sách bên dưới.</p>
            )}
          </aside>
        </div>
        {pins.length === 0 ? (
          <p className="muted">Chưa có xưởng phù hợp với bộ lọc.</p>
        ) : (
          <ul className={s.list}>
            {pins.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => setSelected(p.id)}
                  aria-pressed={current?.id === p.id}
                >
                  {p.name}
                </button>
                <Link to={"/nghe-nhan/" + p.slug}>Xem hồ sơ</Link>
              </li>
            ))}
          </ul>
        )}
      </ApiState>
    </section>
  );
}
