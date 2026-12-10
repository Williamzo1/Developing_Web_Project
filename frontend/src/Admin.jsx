import React, { useState } from "react";
import { api } from "./api";
import { useApi, useMutation } from "./useApi";
import {
  ApiState,
  Button,
  Field,
  Feedback,
  Confirm,
  Check,
  Notice,
  Dialog,
  Gallery,
} from "./UI";
import { PortalHeading, Panel, PortalRow } from "./Portal";
import { items } from "./format";
import s from "./Admin.module.css";
export function AdminHome() {
  const resource = useApi("/api/admin/stats");
  const labels = {
    totalWorkshops: "Tổng số xưởng",
    approvedWorkshops: "Xưởng đã duyệt",
    totalProducts: "Sản phẩm",
    totalBatches: "Lô hàng",
    totalQuoteRequests: "Yêu cầu mua sỉ",
    totalBuyers: "Tài khoản Buyer",
  };
  return (
    <>
      <PortalHeading
        title="Tổng quan quản trị"
        description="Thống kê tổng hợp của nền tảng, không bao gồm nội dung giao dịch riêng tư."
      />
      <ApiState resource={resource}>
        <div className={s.stats}>
          {Object.entries(labels).map(([key, label]) => (
            <Panel key={key}>
              <p>{label}</p>
              <strong>{resource.data?.[key] ?? "—"}</strong>
            </Panel>
          ))}
        </div>
      </ApiState>
      <PortalRow
        title="Quản lý xưởng"
        description="Cấp tài khoản, phê duyệt và quản lý trạng thái xưởng"
        to="/quan-tri/ho-gia-dinh"
      />
      <PortalRow title="Tin tức cộng đồng" to="/quan-tri/tin-tuc" />
      <PortalRow
        title="Báo cáo vi phạm"
        description="Xử lý báo cáo về sản phẩm, lô hàng và tin tức"
        to="/quan-tri/bao-cao"
      />
      <MediaCleanup />
    </>
  );
}
function MediaCleanup() {
  const mutation = useMutation();
  return (
    <Panel title="Dọn tệp ảnh">
      <p className="muted">
        Thử xóa lại các tệp ảnh đã gỡ khỏi nội dung nhưng chưa xóa được khỏi
        bộ nhớ (tối đa 100 tệp mỗi lần).
      </p>
      <Feedback mutation={mutation} />
      <Button
        tone="brown"
        disabled={mutation.pending}
        onClick={() =>
          mutation.execute(async () => {
            const r = await api("/api/admin/media/cleanup", { method: "POST" });
            return r;
          }, "Đã chạy dọn tệp ảnh.")
        }
      >
        {mutation.pending ? "Đang dọn…" : "Chạy dọn tệp"}
      </Button>
    </Panel>
  );
}
export function AdminWorkshops() {
  const resource = useApi("/api/admin/workshops");
  const mutation = useMutation();
  const provision = useMutation();
  const [action, setAction] = useState(null);
  const [reason, setReason] = useState("");
  const [review, setReview] = useState(null);
  return (
    <>
      <PortalHeading
        title="Quản lý xưởng"
        description="Cấp tài khoản cho nghệ nhân, duyệt xưởng và quản lý trạng thái hoạt động."
      />
      <ApiState resource={resource} empty={resource.data?.length === 0}>
        {resource.data?.map((w) => (
          <Panel key={w.id} title={w.name}>
            <p>
              {w.username} ·{" "}
              {w.lockedAt
                ? "Đang khóa"
                : w.approved
                  ? "Đã duyệt"
                  : "Chờ phê duyệt"}
            </p>
            <div className="actions">
              <Button tone="brown" onClick={() => setReview(w)}>
                Xem hồ sơ
              </Button>
              {!w.approved && (
                <Button
                  onClick={() =>
                    setAction({ w, kind: "approve", title: "Phê duyệt xưởng?" })
                  }
                >
                  Phê duyệt
                </Button>
              )}
              {w.lockedAt ? (
                <Button
                  tone="brown"
                  onClick={() =>
                    setAction({ w, kind: "unlock", title: "Mở khóa xưởng?" })
                  }
                >
                  Mở khóa
                </Button>
              ) : (
                <Button
                  tone="brown"
                  onClick={() => {
                    setReason("");
                    setAction({ w, kind: "lock", title: "Khóa xưởng này?" });
                  }}
                >
                  Khóa xưởng
                </Button>
              )}
            </div>
          </Panel>
        ))}
      </ApiState>
      <Feedback mutation={mutation} />
      <ProfileReview workshop={review} onClose={() => setReview(null)} />
      <Panel title="Cấp tài khoản nghệ nhân">
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const f = new FormData(form);
            const r = await provision.execute(
              () =>
                api("/api/admin/workshops", {
                  method: "POST",
                  body: {
                    workshopName: f.get("workshopName").trim(),
                    username: f.get("username").trim(),
                    password: f.get("password"),
                  },
                }),
              "Đã cấp tài khoản. Xưởng cần được phê duyệt trước khi đăng nhập.",
            );
            if (r.ok) {
              form.reset();
              resource.reload();
            }
          }}
        >
          <Field
            label="Tên xưởng"
            name="workshopName"
            required
            maxLength={160}
          />
          <div className="form-grid">
            <Field
              label="Tên đăng nhập"
              name="username"
              pattern="[a-z0-9-]{3,60}"
              required
              autoComplete="off"
              hint="3–60 chữ thường, số và dấu gạch ngang."
            />
            <Field
              label="Mật khẩu ban đầu"
              name="password"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
              hint="Tối thiểu 10 ký tự, tối đa 72 byte."
            />
          </div>
          <Feedback mutation={provision} />
          <Button type="submit" disabled={provision.pending}>
            Cấp tài khoản
          </Button>
        </form>
      </Panel>
      <Confirm
        open={!!action}
        title={action?.title}
        onClose={() => setAction(null)}
        pending={mutation.pending}
        onConfirm={async () => {
          const r = await mutation.execute(
            () =>
              api("/api/admin/workshops/" + action.w.id + "/" + action.kind, {
                method: "POST",
                body: action.kind === "lock" ? { reason } : void 0,
              }),
            "Đã cập nhật trạng thái xưởng.",
          );
          if (r.ok) {
            setAction(null);
            resource.reload();
          }
        }}
      >
        {action?.w.name}
        {action?.kind === "lock" && (
          <Field
            label="Lý do khóa"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
            maxLength={500}
          />
        )}
      </Confirm>
    </>
  );
}
function ProfileReview({ workshop, onClose }) {
  const resource = useApi(
    workshop ? "/api/admin/workshops/" + workshop.id + "/profile" : null,
  );
  const p = resource.data;
  return (
    <Dialog
      open={!!workshop}
      onClose={onClose}
      title={"Hồ sơ · " + (workshop?.name || "")}
    >
      {workshop && (
        <ApiState resource={resource}>
          {p && (
            <div className="stack">
              <Gallery
                images={[p.coverImage, ...(p.images || [])].filter(Boolean)}
                title={p.name}
              />
              <p>
                {p.approved ? "Đã duyệt" : "Chờ phê duyệt"}
                {p.lockedAt ? " · Đang khóa" : ""}
                {" · "}
                {p.acceptsVisitors ? "Nhận khách tham quan" : "Không nhận khách"}
              </p>
              {p.address && <p>Địa chỉ: {p.address}</p>}
              {(p.phone || p.contactEmail) && (
                <p>
                  Liên hệ: {[p.phone, p.contactEmail].filter(Boolean).join(" · ")}
                </p>
              )}
              {p.description && <p className="prose">{p.description}</p>}
              {p.familyHistory && (
                <>
                  <h3>Câu chuyện gia đình</h3>
                  <p className="prose">{p.familyHistory}</p>
                </>
              )}
              <p className="muted">
                {p.products?.length || 0} sản phẩm ·{" "}
                {p.publicBatches?.length || 0} lô công khai ·{" "}
                {p.certificates?.length || 0} chứng nhận
              </p>
              {p.slug && p.approved && !p.lockedAt && (
                <Button tone="brown" to={"/nghe-nhan/" + p.slug} target="_blank">
                  Mở trang công khai
                </Button>
              )}
            </div>
          )}
        </ApiState>
      )}
    </Dialog>
  );
}
export function AdminTags() {
  const resource = useApi("/api/admin/tags");
  const mutation = useMutation();
  const [edit, setEdit] = useState(null);
  const [remove, setRemove] = useState(null);
  return (
    <>
      <PortalHeading
        title="Tag sản phẩm"
        description="Tag dùng để lọc sản phẩm và kết nối yêu cầu mở với xưởng phù hợp."
      />
      <ApiState resource={resource} empty={resource.data?.length === 0}>
        {resource.data?.map((tag) => (
          <Panel key={tag.id} title={tag.name}>
            <p className="muted">{tag.slug}</p>
            <div className="actions">
              <Button tone="brown" onClick={() => setEdit(tag)}>
                Chỉnh sửa
              </Button>
              <Button tone="brown" onClick={() => setRemove(tag)}>
                Xóa tag
              </Button>
            </div>
          </Panel>
        ))}
      </ApiState>
      <Panel title={edit ? "Chỉnh sửa tag" : "Thêm tag"}>
        <form
          key={edit?.id || "new"}
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const f = new FormData(form);
            const r = await mutation.execute(
              () =>
                api("/api/admin/tags" + (edit ? "/" + edit.id : ""), {
                  method: edit ? "PUT" : "POST",
                  body: {
                    name: f.get("name").trim(),
                    slug: f.get("slug").trim(),
                  },
                }),
              "Đã lưu tag.",
            );
            if (r.ok) {
              form.reset();
              setEdit(null);
              resource.reload();
            }
          }}
        >
          <div className="form-grid">
            <Field
              label="Tên tag"
              name="name"
              defaultValue={edit?.name || ""}
              required
              maxLength={120}
            />
            <Field
              label="Đường dẫn ngắn"
              name="slug"
              defaultValue={edit?.slug || ""}
              required
              pattern="[a-z0-9-]+"
              maxLength={120}
            />
          </div>
          <Feedback mutation={mutation} />
          <div className="actions">
            <Button type="submit" disabled={mutation.pending}>
              Lưu tag
            </Button>
            {edit && (
              <Button tone="brown" onClick={() => setEdit(null)}>
                Hủy chỉnh sửa
              </Button>
            )}
          </div>
        </form>
      </Panel>
      <Confirm
        open={!!remove}
        title="Xóa tag này?"
        onClose={() => setRemove(null)}
        pending={mutation.pending}
        onConfirm={async () => {
          const r = await mutation.execute(() =>
            api("/api/admin/tags/" + remove.id, { method: "DELETE" }),
          );
          if (r.ok) {
            setRemove(null);
            resource.reload();
          }
        }}
      >
        Tag đang được sử dụng sẽ không thể xóa. <strong>{remove?.name}</strong>
      </Confirm>
    </>
  );
}
export function AdminFeatured() {
  const home = useApi("/api/home");
  const workshops = useApi("/api/workshops", { all: true });
  const products = useApi("/api/products/page", { all: true });
  const batches = useApi("/api/batches", { all: true });
  return (
    <>
      <PortalHeading
        title="Nội dung nổi bật"
        description="Chọn các nội dung công khai xuất hiện trên trang chủ."
      />
      <ApiState resource={home}>
        <ApiState resource={workshops}>
          <ApiState resource={products}>
            <ApiState resource={batches}>
              {home.data && (
                <FeaturedForm
                  home={home.data}
                  workshops={items(workshops.data)}
                  products={items(products.data)}
                  batches={items(batches.data)}
                />
              )}
            </ApiState>
          </ApiState>
        </ApiState>
      </ApiState>
    </>
  );
}
function FeaturedForm({ home, workshops, products, batches }) {
  const mutation = useMutation();
  const [selection, setSelection] = useState({
    workshopIds: home.featuredWorkshops.map((i) => i.id),
    productIds: home.featuredProducts.map((i) => i.id),
    batchIds: home.featuredBatches.map((i) => i.id),
  });
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await mutation.execute(
          () => api("/api/admin/featured", { method: "PUT", body: selection }),
          "Đã cập nhật nội dung nổi bật.",
        );
      }}
    >
      {[
        ["workshopIds", "Nghệ nhân", workshops],
        ["productIds", "Sản phẩm", products],
        ["batchIds", "Lô công khai", batches],
      ].map(([key, label, values]) => (
        <Panel key={key} title={label}>
          {values.length ? (
            values.map((v) => (
              <Check
                key={v.id}
                label={v.name || v.code}
                checked={selection[key].includes(v.id)}
                onChange={(e) =>
                  setSelection({
                    ...selection,
                    [key]: e.target.checked
                      ? [...selection[key], v.id]
                      : selection[key].filter((id) => id !== v.id),
                  })
                }
              />
            ))
          ) : (
            <p>Chưa có nội dung công khai.</p>
          )}
        </Panel>
      ))}
      <Feedback mutation={mutation} />
      <Button type="submit" disabled={mutation.pending}>
        Lưu lựa chọn nổi bật
      </Button>
    </form>
  );
}
export function AdminModeration() {
  const mutation = useMutation();
  const products = useApi("/api/products/page", { all: true });
  const batches = useApi("/api/batches", { all: true });
  const [type, setType] = useState("products");
  const [selected, setSelected] = useState("");
  const [confirm, setConfirm] = useState(false);
  const resource = type === "products" ? products : batches;
  return (
    <>
      <PortalHeading
        title="Hậu kiểm nội dung"
        description="Ẩn sản phẩm hoặc lô công khai vi phạm. Khu vực này không hiển thị lô riêng tư hoặc nội dung báo giá."
      />
      <ApiState resource={resource}>
        <Panel>
          <Field
            label="Loại nội dung"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setSelected("");
            }}
          >
            <select>
              <option value="products">Sản phẩm</option>
              <option value="batches">Lô công khai</option>
            </select>
          </Field>
          <Field
            label="Nội dung cần kiểm tra"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <select>
              <option value="">Chọn nội dung</option>
              {items(resource.data).map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name || v.code}
                </option>
              ))}
            </select>
          </Field>
          <div className="actions">
            <Button
              tone="brown"
              disabled={!selected || mutation.pending}
              onClick={() => setConfirm(true)}
            >
              Ẩn nội dung
            </Button>
          </div>
          <Feedback mutation={mutation} />
        </Panel>
      </ApiState>
      <Confirm
        open={confirm}
        title="Ẩn nội dung công khai?"
        onClose={() => setConfirm(false)}
        pending={mutation.pending}
        onConfirm={async () => {
          const r = await mutation.execute(
            () =>
              api("/api/admin/" + type + "/" + selected + "/hide", {
                method: "POST",
              }),
            "Đã ẩn nội dung.",
          );
          if (r.ok) {
            setConfirm(false);
            setSelected("");
            resource.reload();
          }
        }}
      >
        Nội dung đã chọn sẽ không còn hiển thị trên website công khai.
      </Confirm>
    </>
  );
}
