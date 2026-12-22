import React, { useEffect, useRef, useState } from "react";
import {
  Save,
  ExternalLink,
  MapPin,
  CalendarClock,
  ImageOff,
  Clock,
  Lock,
  BadgeCheck,
  Info,
  Check as CheckIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useApi, useMutation } from "./useApi";
import { api } from "./api";
import { ApiState, Field, Button, Feedback, Photo } from "./UI";
import { PortalHeading } from "./Portal";
import MediaPicker from "./MediaPicker";
import { TileMap } from "./TileMap";
import f from "./QuoteEditor.module.css";
import b from "./BatchEditor.module.css";
import p from "./ProductEditor.module.css";
import s from "./WorkshopEditor.module.css";

export default function WorkshopEditor() {
  const resource = useApi("/api/artisan/workshop");
  return (
    <>
      <PortalHeading
        eyebrow="Xưởng của bạn"
        title="Hồ sơ xưởng"
        description="Người mua và khách tham quan đọc trang này trước khi liên hệ. Nội dung xuất hiện trên hồ sơ công khai khi xưởng được duyệt."
      />
      <ApiState resource={resource}>
        {resource.data && <Editor initial={resource.data} />}
      </ApiState>
    </>
  );
}

const filled = (v) => v != null && String(v).trim() !== "";

function Editor({ initial }) {
  const mutation = useMutation();
  const formRef = useRef();
  const [images, setImages] = useState(initial.images || []);
  const [visitors, setVisitors] = useState(initial.acceptsVisitors || false);
  const [coordinates, setCoordinates] = useState({
    latitude: initial.latitude ?? "",
    longitude: initial.longitude ?? "",
  });
  const [values, setValues] = useState({});
  // Đọc lại giá trị biểu mẫu sau mỗi lần nhập để cập nhật thẻ tóm tắt.
  const sync = () => {
    if (formRef.current)
      setValues(Object.fromEntries(new FormData(formRef.current)));
  };
  useEffect(sync, []);

  async function save(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {
      name: f.get("name").trim(),
      description: f.get("description"),
      familyHistory: f.get("familyHistory"),
      address: f.get("address"),
      contactEmail: f.get("contactEmail") || null,
      phone: f.get("phone") || null,
      facebookUrl: f.get("facebookUrl") || null,
      latitude:
        coordinates.latitude === "" ? null : Number(coordinates.latitude),
      longitude:
        coordinates.longitude === "" ? null : Number(coordinates.longitude),
      acceptsVisitors: visitors,
      coverMediaId: images[0]?.id || null,
      mediaIds: images.map((i) => i.id),
    };
    await mutation.execute(
      () => api("/api/artisan/workshop", { method: "PUT", body }),
      "Đã lưu hồ sơ xưởng.",
    );
  }

  const v = values;
  const pinned = coordinates.latitude !== "" && coordinates.longitude !== "";
  const checks = [
    ["Giới thiệu xưởng", filled(v.description)],
    ["Câu chuyện gia đình làm nghề", filled(v.familyHistory)],
    ["Địa chỉ công khai", filled(v.address)],
    ["Email hoặc số điện thoại", filled(v.contactEmail) || filled(v.phone)],
    ["Ghim vị trí trên bản đồ", pinned],
    ["Ảnh bìa", images.length > 0],
  ];
  const ready = checks.filter(([, ok]) => ok).length;
  const status = initial.lockedAt
    ? ["locked", Lock, "Tài khoản đang bị khóa"]
    : initial.approved
      ? ["approved", BadgeCheck, "Đã duyệt · đang hiển thị công khai"]
      : ["pending", Clock, "Chờ ban quản lý duyệt"];
  const StatusIcon = status[1];

  return (
    <form
      ref={formRef}
      className={f.layout}
      onSubmit={save}
      onInput={sync}
      onChange={sync}
    >
      <div className={f.steps}>
        <Step n={1} title="Giới thiệu xưởng">
          <Field
            label="Tên xưởng"
            name="name"
            required
            maxLength={160}
            defaultValue={initial.name}
          />
          <Field
            label="Giới thiệu xưởng"
            name="description"
            multiline
            maxLength={5e3}
            placeholder="Xưởng làm dòng gốm nào, men gì, nhận đơn kiểu nào, bao nhiêu thợ…"
            defaultValue={initial.description || ""}
          />
          <Field
            label="Câu chuyện gia đình / xưởng"
            name="familyHistory"
            multiline
            maxLength={5e3}
            placeholder="Mấy đời làm nghề, ai truyền nghề, kỷ niệm đáng nhớ…"
            defaultValue={initial.familyHistory || ""}
          />
        </Step>

        <Step n={2} title="Cách liên hệ">
          <div className={f.grid2}>
            <Field
              label="Email liên hệ"
              name="contactEmail"
              type="email"
              defaultValue={initial.contactEmail || ""}
            />
            <Field
              label="Số điện thoại"
              name="phone"
              type="tel"
              defaultValue={initial.phone || ""}
            />
          </div>
          <Field
              label="Facebook"
              name="facebookUrl"
              type="url"
              placeholder="https://facebook.com/…"
              defaultValue={initial.facebookUrl || ""}
            />
          <p className={f.note}>
            <Info size={16} aria-hidden="true" />
            Thông tin này hiện trên hồ sơ công khai. Liên hệ trong từng báo giá
            vẫn chỉ người mua đó thấy.
          </p>
        </Step>

        <Step n={3} title="Vị trí và đón khách">
          <Field
            label="Địa chỉ công khai"
            name="address"
            maxLength={500}
            placeholder="VD: Xóm 3, thôn Giang Cao, Bát Tràng, Gia Lâm, Hà Nội"
            defaultValue={initial.address || ""}
          />
          <div className={s.map}>
            <div className={s.mapHead}>
              <span>
                <MapPin size={16} aria-hidden="true" />
                {pinned
                  ? "Bấm vào bản đồ để dời ghim."
                  : "Bấm vào bản đồ để ghim vị trí xưởng."}
              </span>
              <div className={s.coords}>
                <Field
                  label="Vĩ độ"
                  type="number"
                  min="-90"
                  max="90"
                  step="any"
                  value={coordinates.latitude}
                  onChange={(e) =>
                    setCoordinates({ ...coordinates, latitude: e.target.value })
                  }
                />
                <Field
                  label="Kinh độ"
                  type="number"
                  min="-180"
                  max="180"
                  step="any"
                  value={coordinates.longitude}
                  onChange={(e) =>
                    setCoordinates({
                      ...coordinates,
                      longitude: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <TileMap
              onPick={setCoordinates}
              latitude={
                coordinates.latitude === "" ? 20.9764 : coordinates.latitude
              }
              longitude={
                coordinates.longitude === "" ? 105.9132 : coordinates.longitude
              }
            />
          </div>
          <label className={b.toggle}>
            <input
              type="checkbox"
              checked={visitors}
              onChange={(e) => setVisitors(e.target.checked)}
            />
            <span className={b.toggleTrack} aria-hidden="true" />
            <span className={b.toggleText}>
              <strong>Có đón khách tham quan</strong>
              <small>
                {visitors
                  ? "Khách xem được giờ mở cửa theo lịch đón khách của bạn."
                  : "Xưởng không nhận khách đến tham quan."}
              </small>
            </span>
          </label>
          {visitors && (
            <Link to="/xuong/lich" className={s.inline}>
              <CalendarClock size={16} aria-hidden="true" />
              Đặt giờ mở cửa ở trang Lịch đón khách
            </Link>
          )}
        </Step>

        <Step n={4} title="Hình ảnh xưởng">
          <MediaPicker
            images={images}
            onChange={setImages}
            label="Ảnh bìa và bộ ảnh xưởng"
          />
          <p className={f.note}>
            <Info size={16} aria-hidden="true" />
            Ảnh đầu tiên được dùng làm ảnh bìa của xưởng.
          </p>
        </Step>
      </div>

      <aside className={f.summary}>
        <div className={f.summaryCard}>
          <div className={p.cover}>
            {images[0] ? (
              <Photo image={images[0]} alt="" size="medium" />
            ) : (
              <span className={p.noCover}>
                <ImageOff size={28} aria-hidden="true" />
                Chưa có ảnh bìa
              </span>
            )}
          </div>
          <p className={s.status + " " + s[status[0]]}>
            <StatusIcon size={16} aria-hidden="true" />
            {status[2]}
          </p>
          <h2>{filled(v.name) ? v.name : "Xưởng chưa có tên"}</h2>
          {filled(v.address) && (
            <p className={s.address}>
              <MapPin size={14} aria-hidden="true" />
              {v.address}
            </p>
          )}
          <div className={f.ready}>
            <div className={f.readyHead}>
              <strong>Hồ sơ đã đủ</strong>
              <span>
                {ready}/{checks.length}
              </span>
            </div>
            <div className={f.meter} aria-hidden="true">
              <span style={{ width: (ready / checks.length) * 100 + "%" }} />
            </div>
            <ul>
              {checks.map(([label, ok]) => (
                <li key={label} className={ok ? f.ok : ""}>
                  <span className={f.tick} aria-hidden="true">
                    {ok && <CheckIcon size={12} strokeWidth={3} />}
                  </span>
                  {label}
                  <span className="sr-only">
                    {ok ? " (đã đủ)" : " (còn thiếu)"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <Feedback mutation={mutation} />
          <Button
            type="submit"
            disabled={mutation.pending}
            className={f.submit}
          >
            <Save size={18} aria-hidden="true" />
            {mutation.pending ? "Đang lưu…" : "Lưu hồ sơ"}
          </Button>
          {initial.approved && initial.slug ? (
            <div className={p.links}>
              <a
                href={"/nghe-nhan/" + initial.slug}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={16} aria-hidden="true" />
                Xem hồ sơ công khai
              </a>
            </div>
          ) : (
            <p className={f.flow}>
              Hồ sơ công khai mở sau khi ban quản lý duyệt xưởng.
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}

function Step({ n, title, children }) {
  return (
    <section className={f.step} aria-labelledby={"workshop-step-" + n}>
      <header className={f.stepHead}>
        <span className={f.stepNo} aria-hidden="true">
          {n}
        </span>
        <h2 id={"workshop-step-" + n}>{title}</h2>
      </header>
      <div className={f.stepBody}>{children}</div>
    </section>
  );
}
