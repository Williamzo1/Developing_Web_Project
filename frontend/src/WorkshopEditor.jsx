import React, { useState } from "react";
import { useApi, useMutation } from "./useApi";
import { api } from "./api";
import { ApiState, Field, Button, Check, Feedback } from "./UI";
import { PortalHeading } from "./Portal";
import MediaPicker from "./MediaPicker";
import { TileMap } from "./TileMap";
export default function WorkshopEditor() {
  const resource = useApi("/api/artisan/workshop");
  return (
    <>
      <PortalHeading
        title="Hồ sơ xưởng"
        description="Nội dung xuất hiện trên hồ sơ công khai khi xưởng được duyệt."
      />
      <ApiState resource={resource}>
        {resource.data && <Editor initial={resource.data} />}
      </ApiState>
    </>
  );
}
function Editor({ initial }) {
  const mutation = useMutation();
  const [images, setImages] = useState(initial.images || []);
  const [visitors, setVisitors] = useState(initial.acceptsVisitors || false);
  const [coordinates, setCoordinates] = useState({
    latitude: initial.latitude ?? "",
    longitude: initial.longitude ?? "",
  });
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
  return (
    <form className="stack" onSubmit={save}>
      <h2>Giới thiệu và liên hệ</h2>
      <div className="form-grid">
        <Field
          label="Tên xưởng"
          name="name"
          required
          maxLength={160}
          defaultValue={initial.name}
        />
        <Field
          label="Địa chỉ công khai"
          name="address"
          maxLength={500}
          defaultValue={initial.address || ""}
        />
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
        <Field
          label="Facebook"
          name="facebookUrl"
          type="url"
          defaultValue={initial.facebookUrl || ""}
        />
        <Check
          label="Có đón khách tham quan"
          checked={visitors}
          onChange={(e) => setVisitors(e.target.checked)}
        />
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
            setCoordinates({ ...coordinates, longitude: e.target.value })
          }
        />
      </div>
      <TileMap
        onPick={setCoordinates}
        latitude={coordinates.latitude === "" ? 20.9764 : coordinates.latitude}
        longitude={
          coordinates.longitude === "" ? 105.9132 : coordinates.longitude
        }
      />
      <Field
        label="Giới thiệu xưởng"
        name="description"
        multiline
        maxLength={5e3}
        defaultValue={initial.description || ""}
      />
      <Field
        label="Lịch sử gia đình / xưởng"
        name="familyHistory"
        multiline
        maxLength={5e3}
        defaultValue={initial.familyHistory || ""}
      />
      <MediaPicker
        images={images}
        onChange={setImages}
        label="Ảnh bìa và bộ ảnh xưởng"
      />
      <Feedback mutation={mutation} />
      <div className="actions">
        <Button type="submit" disabled={mutation.pending}>
          {mutation.pending ? "Đang lưu…" : "Lưu hồ sơ"}
        </Button>
        <Button tone="brown" to={"/nghe-nhan/" + initial.slug}>
          Xem hồ sơ công khai
        </Button>
      </div>
    </form>
  );
}
