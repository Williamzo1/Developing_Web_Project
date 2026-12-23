import React, { useState } from "react";
import { Award, Plus, Trash2, Building2, CalendarDays } from "lucide-react";
import { api } from "./api";
import { useApi, useMutation } from "./useApi";
import { ApiState, Button, Field, Feedback, Confirm, Gallery } from "./UI";
import { PortalHeading } from "./Portal";
import { EmptyState } from "./PortalKit";
import MediaPicker from "./MediaPicker";
import { date } from "./format";
import h from "./WorkshopHours.module.css";
import s from "./Certificates.module.css";

export default function Certificates() {
  const resource = useApi("/api/artisan/workshop/certificates");
  const mutation = useMutation();
  const remover = useMutation();
  const [images, setImages] = useState([]);
  const [remove, setRemove] = useState(null);
  const list = resource.data || [];
  return (
    <>
      <PortalHeading
        eyebrow="Xưởng của bạn"
        title="Chứng nhận của xưởng"
        description="Giải thưởng, danh hiệu nghệ nhân, chứng nhận OCOP hay chất lượng. Mỗi chứng nhận hiện trên hồ sơ công khai kèm ảnh để người mua tự kiểm tra."
      />
      <div className={h.twoCol}>
        <div>
          <ApiState resource={resource}>
            {list.length === 0 ? (
              <EmptyState icon={Award} title="Chưa có chứng nhận nào">
                Thêm chứng nhận đầu tiên ở khung bên phải. Ảnh chụp rõ giấy
                chứng nhận giúp người mua tin tưởng hơn.
              </EmptyState>
            ) : (
              <>
                <p className={s.count}>
                  {list.length} chứng nhận đang hiện trên hồ sơ
                </p>
                <ul className={s.grid}>
                  {list.map((c) => (
                    <li key={c.id} className={s.cert}>
                      <div className={s.certHead}>
                        <span className={s.seal} aria-hidden="true">
                          <Award size={22} />
                        </span>
                        <h2>{c.name}</h2>
                        <button
                          type="button"
                          className={h.iconBtn + " " + h.danger}
                          aria-label={"Xóa chứng nhận " + c.name}
                          title="Xóa chứng nhận"
                          onClick={() => setRemove(c)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <dl className={s.meta}>
                        <div>
                          <dt>
                            <Building2 size={14} aria-hidden="true" />
                            <span className="sr-only">Đơn vị cấp</span>
                          </dt>
                          <dd>{c.issuer || "Chưa ghi đơn vị cấp"}</dd>
                        </div>
                        <div>
                          <dt>
                            <CalendarDays size={14} aria-hidden="true" />
                            <span className="sr-only">Ngày cấp</span>
                          </dt>
                          <dd>
                            {c.issuedOn ? date(c.issuedOn) : "Chưa ghi ngày cấp"}
                          </dd>
                        </div>
                      </dl>
                      {c.images?.length > 0 ? (
                        <Gallery images={c.images} title={c.name} />
                      ) : (
                        <p className={s.noImage}>Chưa có ảnh chứng nhận.</p>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </ApiState>
          <Feedback mutation={remover} />
        </div>

        <aside className={h.card + " " + s.form}>
          <header className={h.head}>
            <h2>Thêm chứng nhận</h2>
            <p>Thêm xong sẽ hiện ngay trên hồ sơ xưởng.</p>
          </header>
          <form
            className={h.exForm}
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
            <Field
              label="Tên chứng nhận"
              name="name"
              required
              maxLength={200}
              placeholder="VD: Sản phẩm OCOP 4 sao"
            />
            <Field
              label="Đơn vị cấp"
              name="issuer"
              maxLength={200}
              placeholder="VD: UBND TP Hà Nội"
            />
            <Field label="Ngày cấp" name="issuedOn" type="date" />
            <MediaPicker
              images={images}
              onChange={setImages}
              label="Ảnh chứng nhận"
            />
            <Feedback mutation={mutation} />
            <Button type="submit" disabled={mutation.pending}>
              <Plus size={18} aria-hidden="true" />
              {mutation.pending ? "Đang thêm…" : "Thêm chứng nhận"}
            </Button>
          </form>
        </aside>
      </div>
      <Confirm
        open={!!remove}
        title="Xóa chứng nhận?"
        onClose={() => setRemove(null)}
        pending={remover.pending}
        onConfirm={async () => {
          const r = await remover.execute(
            () =>
              api("/api/artisan/workshop/certificates/" + remove.id, {
                method: "DELETE",
              }),
            "Đã xóa chứng nhận.",
          );
          setRemove(null);
          if (r.ok) resource.reload();
        }}
      >
        {remove?.name} sẽ không còn xuất hiện trên hồ sơ xưởng.
      </Confirm>
    </>
  );
}
