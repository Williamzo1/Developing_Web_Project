import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useSearchParams } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import { useTitle } from "./useTitle";
import { useApi } from "./useApi";
import { ApiState, Photo, Button, Check } from "./UI";
import s from "./TileMap.module.css";

const VILLAGE = [20.9764, 105.9132];
const DAYS = [
  "Chủ nhật",
  "Thứ hai",
  "Thứ ba",
  "Thứ tư",
  "Thứ năm",
  "Thứ sáu",
  "Thứ bảy",
];
const statusText = (openNow) =>
  openNow === true
    ? "Đang mở cửa đón khách"
    : openNow === false
      ? "Hiện chưa mở cửa đón khách"
      : "Chưa xác định giờ mở cửa";

// Ô tọa độ trong biểu mẫu có thể rỗng hoặc đang gõ dở: chỉ nhận cặp hợp lệ.
function toPoint(latitude, longitude) {
  if (latitude == null || latitude === "" || longitude == null || longitude === "")
    return null;
  const lat = Number(latitude),
    lng = Number(longitude);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
}

function pinIcon(L, { open = false, selected = false } = {}) {
  return L.divIcon({
    className: `${s.pin} ${open ? s.open : ""} ${selected ? s.selected : ""}`,
    html: "<span></span>",
    iconSize: [44, 48],
    iconAnchor: [22, 46],
  });
}

/**
 * Bản đồ Leaflet + OpenStreetMap. Hai cách dùng:
 * - Xem: truyền `pins`, `selected`, `onSelect`; `renderPopup(pin)` là nội dung popup.
 * - Chọn vị trí: truyền `onPick`, `latitude`, `longitude` (để rỗng nếu chưa chọn).
 */
export function TileMap({
  pins = [],
  selected,
  onSelect,
  renderPopup,
  onPick,
  latitude,
  longitude,
}) {
  const box = useRef(null);
  const markers = useRef(new Map());
  const popup = useRef(null);
  // Đóng popup do mã gọi thì không báo ngược ra ngoài như khi người dùng đóng.
  const closingByCode = useRef(false);
  const fitted = useRef(false);
  const handlers = useRef({});
  handlers.current = { onSelect, onPick };
  const [ready, setReady] = useState(null);
  const [popupBox, setPopupBox] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [tileError, setTileError] = useState(false);
  const picking = !!onPick;

  useEffect(() => {
    let map, observer;
    let cancelled = false;
    // Tải Leaflet khi cần để các trang không có bản đồ không phải tải thư viện.
    import("leaflet").then(
      ({ default: L }) => {
        if (cancelled) return;
        const calm = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        map = L.map(box.current, {
          center: VILLAGE,
          zoom: 15,
          minZoom: 10,
          maxZoom: 19,
          zoomControl: false,
          scrollWheelZoom: false,
          zoomAnimation: !calm,
          fadeAnimation: !calm,
          markerZoomAnimation: !calm,
          inertia: !calm,
        });
        L.control
          .zoom({ zoomInTitle: "Phóng to bản đồ", zoomOutTitle: "Thu nhỏ bản đồ" })
          .addTo(map);
        map.attributionControl.setPrefix(
          '<a href="https://leafletjs.com" target="_blank" rel="noopener noreferrer">Leaflet</a>',
        );
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          // Nginx đặt no-referrer cho cả trang; máy chủ OSM yêu cầu có Referer.
          // Chỉ gửi tên miền, không gửi đường dẫn (có thể chứa mã chia sẻ).
          referrerPolicy: "strict-origin-when-cross-origin",
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',
        })
          .on("tileerror", () => setTileError(true))
          .addTo(map);
        // Con lăn chỉ thu phóng khi đang dùng bản đồ, tránh giữ mất thao tác cuộn trang.
        map.on("focus", () => map.scrollWheelZoom.enable());
        map.on("blur", () => map.scrollWheelZoom.disable());
        const place = (point) => {
          const p = point.wrap();
          handlers.current.onPick?.({
            latitude: Number(p.lat.toFixed(6)),
            longitude: Number(p.lng.toFixed(6)),
          });
        };
        map.on("click", (e) => {
          if (handlers.current.onPick) place(e.latlng);
          else handlers.current.onSelect?.(null);
        });
        map.on("keypress", (e) => {
          if (
            handlers.current.onPick &&
            e.originalEvent.key === "Enter" &&
            e.originalEvent.target === map.getContainer()
          ) {
            e.originalEvent.preventDefault();
            place(map.getCenter());
          }
        });
        const content = document.createElement("div");
        popup.current = L.popup({
          minWidth: 250,
          maxWidth: 250,
          autoClose: false,
          closeOnClick: false,
          offset: [0, -38],
          // Chừa chỗ cho nút thu phóng (trái) và chính cái ghim (dưới).
          autoPanPaddingTopLeft: [72, 16],
          autoPanPaddingBottomRight: [16, 60],
          className: s.popup,
        }).setContent(content);
        popup.current.on("remove", () => {
          if (!closingByCode.current) handlers.current.onSelect?.(null);
        });
        observer = new ResizeObserver(() => map.invalidateSize());
        observer.observe(box.current);
        setPopupBox(content);
        setReady({ L, map, place });
      },
      () => !cancelled && setLoadError(true),
    );
    return () => {
      cancelled = true;
      observer?.disconnect();
      closingByCode.current = true;
      map?.remove();
      closingByCode.current = false;
      markers.current.clear();
      fitted.current = false;
      setReady(null);
    };
  }, []);

  const located = pins.flatMap((pin) => {
    const point = toPoint(pin.latitude, pin.longitude);
    return point ? [{ pin, point }] : [];
  });
  const current = located.find(({ pin }) => pin.id === selected);

  // Ghim các xưởng.
  useEffect(() => {
    if (!ready || picking) return;
    const { L, map } = ready;
    const kept = new Set();
    for (const { pin, point } of located) {
      kept.add(pin.id);
      const open = pin.openNow === true;
      const icon = pinIcon(L, { open, selected: pin.id === selected });
      let marker = markers.current.get(pin.id);
      if (!marker) {
        marker = L.marker(point, { icon, riseOnHover: true }).addTo(map);
        const choose = () => handlers.current.onSelect?.(pin.id);
        marker.on("click", choose);
        marker.on("keypress", (e) => {
          if (e.originalEvent.key === "Enter") choose();
        });
        markers.current.set(pin.id, marker);
      } else marker.setLatLng(point).setIcon(icon);
      const el = marker.getElement();
      el.setAttribute("aria-label", pin.name + " — " + statusText(pin.openNow));
      el.setAttribute("aria-expanded", String(pin.id === selected));
    }
    for (const [id, marker] of markers.current)
      if (!kept.has(id)) {
        marker.remove();
        markers.current.delete(id);
      }
    if (!fitted.current && located.length) {
      fitted.current = true;
      map.fitBounds(
        located.map(({ point }) => point),
        { padding: [56, 56], maxZoom: 16, animate: false },
      );
    }
  }, [ready, picking, pins, selected]);

  // Popup của ghim đang chọn.
  useEffect(() => {
    if (!ready || picking) return;
    if (current) {
      popup.current.setLatLng(current.point);
      if (popup.current.isOpen()) popup.current.update();
      else popup.current.openOn(ready.map);
    } else if (popup.current.isOpen()) {
      closingByCode.current = true;
      popup.current.close();
      closingByCode.current = false;
    }
  }, [ready, picking, current?.pin.id, current?.point.join()]);

  // Nội dung popup tải thêm (giờ mở cửa) làm đổi chiều cao: đặt lại vị trí.
  useEffect(() => {
    if (!popupBox) return;
    const observer = new ResizeObserver(() => {
      if (popup.current?.isOpen()) popup.current.update();
    });
    observer.observe(popupBox);
    return () => observer.disconnect();
  }, [popupBox]);

  // Ghim kéo được ở chế độ chọn vị trí.
  const picked = picking ? toPoint(latitude, longitude) : null;
  useEffect(() => {
    if (!ready || !picking) return;
    const { L, map, place } = ready;
    let marker = markers.current.get("pick");
    if (!picked) {
      marker?.remove();
      markers.current.delete("pick");
      return;
    }
    if (!marker) {
      marker = L.marker(picked, {
        icon: pinIcon(L, { selected: true }),
        draggable: true,
        autoPan: true,
        keyboard: false,
      }).addTo(map);
      marker.on("dragend", () => place(marker.getLatLng()));
      marker.getElement().setAttribute("aria-label", "Vị trí xưởng");
      markers.current.set("pick", marker);
      map.setView(picked, map.getZoom(), { animate: false });
    } else {
      marker.setLatLng(picked);
      if (!map.getBounds().contains(picked)) map.panTo(picked);
    }
  }, [ready, picking, picked?.join()]);

  const close = useCallback(() => {
    const el = markers.current.get(selected)?.getElement();
    handlers.current.onSelect?.(null);
    el?.focus();
  }, [selected]);

  return (
    <div>
      <div
        className={`${s.map} ${picking ? s.picking : ""}`}
        ref={box}
        role="region"
        aria-label={picking ? "Bản đồ chọn vị trí xưởng" : "Bản đồ các xưởng gốm"}
      />
      {popupBox &&
        current &&
        renderPopup &&
        createPortal(
          <div onKeyDown={(e) => e.key === "Escape" && close()}>
            {renderPopup(current.pin)}
          </div>,
          popupBox,
        )}
      {(tileError || loadError) && (
        <p className="muted" role="status">
          <small>
            Chưa tải được {loadError ? "bản đồ" : "nền bản đồ"}.{" "}
            {picking
              ? "Bạn vẫn có thể nhập vĩ độ, kinh độ."
              : "Bạn vẫn có thể dùng danh sách xưởng và liên kết hồ sơ."}
          </small>
        </p>
      )}
      <small className="muted">
        {picking
          ? "Bấm lên bản đồ hoặc kéo ghim để đặt vị trí. Dùng bàn phím: phím mũi tên để di chuyển, Enter để đặt ghim tại dấu + ở tâm."
          : "Kéo để di chuyển, dùng nút +/− để thu phóng. Bấm vào bản đồ rồi lăn chuột để thu phóng nhanh."}
      </small>
    </div>
  );
}

export function PinPopup({ pin }) {
  const detail = useApi("/api/workshops/" + encodeURIComponent(pin.slug));
  // Thứ trong tuần theo giờ Việt Nam, không theo múi giờ của máy người xem.
  const today = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" }),
  ).getDay();
  const hours = (detail.data?.hours || []).filter((h) => h.dayOfWeek === today);
  return (
    <article className={s.card}>
      <Photo image={pin.thumbnail} alt={pin.name} size="thumb" />
      <h2>{pin.name}</h2>
      <p className={s.status}>
        <span
          className={pin.openNow === true ? s.legendOpen : s.legendClosed}
          aria-hidden="true"
        />
        {statusText(pin.openNow)}
      </p>
      {hours.length > 0 && (
        <p>
          Lịch thường {DAYS[today].toLowerCase()}:{" "}
          {hours
            .map((h) => h.openTime.slice(0, 5) + "–" + h.closeTime.slice(0, 5))
            .join(", ")}
        </p>
      )}
      {detail.data?.description && (
        <p className={s.summary}>{detail.data.description}</p>
      )}
      {pin.address && <p className={s.address}>{pin.address}</p>}
      <Button to={"/nghe-nhan/" + pin.slug}>Ghé trang nghệ nhân</Button>
    </article>
  );
}

export default function WorkshopMap() {
  useTitle("Bản đồ làng nghề");
  const mapBox = useRef(null);
  const resource = useApi("/api/workshops/map");
  // Xưởng đang chọn và bộ lọc nằm trong URL để chia sẻ/tải lại vẫn giữ trạng thái.
  const [params, setParams] = useSearchParams();
  const openOnly = params.get("dang-mo") === "1";
  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const all = resource.data || [];
  const pins = all.filter((p) => !openOnly || p.openNow === true);
  const current = pins.find((p) => p.slug === params.get("xuong"));
  const setSelected = (id) =>
    update("xuong", all.find((p) => p.id === id)?.slug);
  const setOpenOnly = (value) => update("dang-mo", value ? "1" : "");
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
          <div ref={mapBox}>
            <TileMap
              pins={pins}
              selected={current?.id}
              onSelect={setSelected}
              renderPopup={(pin) => <PinPopup key={pin.id} pin={pin} />}
            />
            <div className={s.legend}>
              <span className={s.legendOpen} aria-hidden="true" />
              Đang mở cửa
              <span className={s.legendClosed} aria-hidden="true" />
              Đóng / chưa rõ giờ
            </div>
          </div>
          <aside aria-label="Danh sách xưởng trên bản đồ">
            {pins.length === 0 ? (
              <p className="muted">Chưa có xưởng phù hợp với bộ lọc.</p>
            ) : (
              <ul className={s.list}>
                {pins.map((p) => (
                  <li key={p.id}>
                    <button
                      onClick={() => {
                        setSelected(p.id);
                        // Màn hẹp: danh sách nằm dưới, đưa bản đồ về tầm nhìn.
                        mapBox.current?.scrollIntoView({ block: "nearest" });
                      }}
                      aria-pressed={current?.id === p.id}
                    >
                      {p.name}
                    </button>
                    <span className={s.status}>
                      <span
                        className={
                          p.openNow === true ? s.legendOpen : s.legendClosed
                        }
                        aria-hidden="true"
                      />
                      {p.openNow === true ? "Đang mở cửa" : "Đóng / chưa rõ giờ"}
                    </span>
                    <Link to={"/nghe-nhan/" + p.slug}>Xem hồ sơ</Link>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </ApiState>
    </section>
  );
}
