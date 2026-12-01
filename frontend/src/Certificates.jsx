import React, { useState } from "react";
import { api } from "./api";
import { useApi, useMutation } from "./useApi";
import { ApiState, Button, Field, Feedback, Confirm, Gallery } from "./UI";
import { PortalHeading, Panel } from "./Portal";
import MediaPicker from "./MediaPicker";
import { date } from "./format";
export default function Certificates() {
  const resource = useApi("/api/artisan/workshop/certificates");
  const mutation = useMutation();
  const [images, setImages] = useState([]);
  const [remove, setRemove] = useState(null);
  return (
    <>
      <PortalHeading
        title="Chứng nhận của xưởng"
        description="Công bố thông tin và ảnh chứng nhận của xưởng."
      />
      <ApiState resource={resource} empty={resource.data?.length === 0}>
        {resource.data?.map((c) => (
          <Panel key={c.id} title={c.name}>
            <p>
              {c.issuer} · {date(c.issuedOn)}
            </p>
            {c.images?.length > 0 && (
              <Gallery images={c.images} title={c.name} />
            )}
            <div className="actions">
              <Button tone="brown" onClick={() => setRemove(c)}>
                Xóa chứng nhận
              </Button>
            </div>
          </Panel>
        ))}
      </ApiState>
      <Panel title="Thêm chứng nhận">
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const f = new FormData(form);
            const r = await mutation.execute(
              () =>
                api("/api/artisan/workshop/certificates", {
                  method: "POST",
                  body: {
                    name: f.get("name"),
                    issuer: f.get("issuer"),
                    issuedOn: f.get("issuedOn") || null,
                    mediaIds: images.map((i) => i.id),
                  },
                }),
              "Đã thêm chứng nhận.",
            );
            if (r.ok) {
              form.reset();
              setImages([]);
              resource.reload();
            }
          }}
        >
          <Field label="Tên chứng nhận" name="name" required maxLength={200} />
          <div className="form-grid">
            <Field label="Đơn vị cấp" name="issuer" maxLength={200} />
            <Field label="Ngày cấp" name="issuedOn" type="date" />
          </div>
          <MediaPicker
            images={images}
            onChange={setImages}
            label="Ảnh chứng nhận"
          />
          <Feedback mutation={mutation} />
          <Button type="submit" disabled={mutation.pending}>
            Thêm chứng nhận
          </Button>
        </form>
      </Panel>
      <Confirm
        open={!!remove}
        title="Xóa chứng nhận?"
        onClose={() => setRemove(null)}
        pending={mutation.pending}
        onConfirm={async () => {
          const r = await mutation.execute(() =>
            api("/api/artisan/workshop/certificates/" + remove.id, {
              method: "DELETE",
            }),
          );
          if (r.ok) {
            setRemove(null);
            resource.reload();
          }
        }}
      >
        {remove?.name} sẽ không còn xuất hiện trên hồ sơ xưởng.
      </Confirm>
    </>
  );
}
