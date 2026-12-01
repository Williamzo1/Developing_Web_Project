import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "./api";
import { useApi, useMutation } from "./useApi";
import { items, kinds } from "./format";
import {
  ApiState,
  Field,
  Button,
  Check,
  Feedback,
  Confirm,
  Notice,
} from "./UI";
import { PortalHeading, Panel } from "./Portal";
import MediaPicker from "./MediaPicker";
import SequenceEditor from "./SequenceEditor";
export default function BatchEditor() {
  const { id } = useParams();
  const resource = useApi(id ? "/api/artisan/batches/" + id : null);
  const products = useApi("/api/artisan/products");
  return (
    <>
      <PortalHeading
        title={id ? "Chỉnh sửa lô hàng" : "Tạo lô hàng"}
        description="Một lô thuộc một sản phẩm. Mốc sản xuất, số lượng và quyền chia sẻ thuộc riêng lô này."
      />
      <ApiState resource={products}>
        {id ? (
          <ApiState resource={resource}>
            {resource.data && (
              <Editor
                key={id}
                initial={resource.data}
                products={items(products.data)}
              />
            )}
          </ApiState>
        ) : (
          <Editor products={items(products.data)} />
        )}
      </ApiState>
    </>
  );
}
function Editor({ initial, products }) {
  const navigate = useNavigate();
  const mutation = useMutation();
  const [images, setImages] = useState(initial?.images || []);
  const [visible, setVisible] = useState(initial?.priceVisible ?? false);
  const [visibility, setVisibility] = useState(
    initial?.visibility || "PRIVATE",
  );
  const [saved, setSaved] = useState(initial);
  const [kind, setKind] = useState(initial?.kind || "IN_STOCK");
  const [confirm, setConfirm] = useState(false);
  const product = products.find((p) => p.id === initial?.product?.id);
  async function save(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {
      productId: Number(f.get("productId")),
      code: f.get("code").trim(),
      name: f.get("name"),
      description: f.get("description"),
      kind,
      quantity: f.get("quantity") ? Number(f.get("quantity")) : null,
      unit: f.get("unit"),
      referencePrice: f.get("referencePrice")
        ? Number(f.get("referencePrice"))
        : null,
      priceVisible: visible,
      supplyCapacity: f.get("supplyCapacity"),
      availableFrom: f.get("availableFrom") || null,
      visibility,
      partnerNote: f.get("partnerNote"),
      mediaIds: images.map((i) => i.id),
    };
    const r = await mutation.execute(
      () =>
        api("/api/artisan/batches" + (saved ? "/" + saved.id : ""), {
          method: saved ? "PUT" : "POST",
          body,
        }),
      "Đã lưu lô hàng.",
    );
    if (r.ok) {
      setSaved({
        ...r.data,
        priceVisible: visible,
        partnerNote: body.partnerNote,
      });
      navigate(initial ? "/xuong/lo-hang" : "/xuong/lo-hang/" + r.data.id, { replace: true });
    }
  }
  const safeRead =
    !initial ||
    (typeof initial.priceVisible === "boolean" &&
      Object.hasOwn(initial, "partnerNote"));
  return (
    <>
      <form className="stack" onSubmit={save}>
        {!safeRead && (
          <Notice>
            Chưa đọc được đầy đủ thông tin giá và ghi chú của lô. Cần cập nhật
            máy chủ trước khi lưu để bảo toàn dữ liệu.
          </Notice>
        )}
        <div className="form-grid">
          <Field
            label="Sản phẩm của lô"
            name="productId"
            required
            defaultValue={product?.id || ""}
          >
            <select>
              <option value="">Chọn sản phẩm</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Mã nội bộ"
            name="code"
            required
            maxLength={120}
            defaultValue={initial?.code || ""}
          />
          <Field
            label="Tên lô"
            name="name"
            maxLength={200}
            defaultValue={initial?.name || ""}
          />
          <Field
            label="Loại lô"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <select>
              {Object.entries(kinds).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Số lượng"
            name="quantity"
            type="number"
            min="1"
            step="1"
            defaultValue={initial?.quantity ?? ""}
          />
          <Field
            label="Đơn vị"
            name="unit"
            maxLength={40}
            defaultValue={initial?.unit || ""}
          />
          <Field
            label="Giá tham khảo (₫)"
            name="referencePrice"
            type="number"
            min="0.01"
            step="0.01"
            defaultValue={initial?.referencePrice ?? ""}
          />
          <Check
            label="Công khai giá tham khảo"
            checked={visible}
            onChange={(e) => setVisible(e.target.checked)}
          />
          <Field
            label="Khả năng cung ứng"
            name="supplyCapacity"
            maxLength={200}
            defaultValue={initial?.supplyCapacity || ""}
          />
          <Field
            label="Có thể cung ứng từ"
            name="availableFrom"
            type="date"
            defaultValue={initial?.availableFrom || ""}
          />
          <Field
            label="Quyền xem lô"
            value={visibility}
            onChange={(e) =>
              e.target.value === "PUBLIC" && visibility !== "PUBLIC"
                ? setConfirm(true)
                : setVisibility(e.target.value)
            }
          >
            <select>
              <option value="PRIVATE">Riêng tư</option>
              <option value="PUBLIC">Công khai</option>
            </select>
          </Field>
        </div>
        <p className="muted">
          {visibility === "PRIVATE"
            ? "Lô riêng tư không xuất hiện trong danh mục công khai."
            : "Lô và các ảnh đính kèm sẽ xuất hiện trên website công khai."}
        </p>
        <Field
          label="Mô tả lô"
          name="description"
          multiline
          maxLength={5e3}
          defaultValue={initial?.description || ""}
        />
        <Field
          label="Ghi chú các hộ cùng tham gia"
          name="partnerNote"
          multiline
          maxLength={1e3}
          defaultValue={initial?.partnerNote || ""}
        />
        <MediaPicker
          images={images}
          onChange={setImages}
          label="Ảnh riêng của lô"
        />
        <Feedback mutation={mutation} />
        <div className="actions">
          <Button type="submit" disabled={mutation.pending || !safeRead}>
            {mutation.pending ? "Đang lưu…" : "Lưu lô hàng"}
          </Button>
          <Button tone="brown" to="/xuong/lo-hang">
            Về danh sách
          </Button>
        </div>
      </form>
      {saved && (
        <>
          <Panel title="Mốc sản xuất của lô">
            <SequenceEditor
              initial={initial?.milestones || []}
              endpoint={"/api/artisan/batches/" + saved.id + "/milestones"}
              milestones
              steps={initial?.productSteps || []}
            />
          </Panel>
          <BatchSharing batch={saved} />
        </>
      )}
      <Confirm
        open={confirm}
        title="Công khai lô hàng?"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setVisibility("PUBLIC");
          setConfirm(false);
        }}
      >
        Lô này sẽ xuất hiện trong danh mục công khai sau khi bạn lưu.
      </Confirm>
    </>
  );
}
function BatchSharing({ batch }) {
  const mutation = useMutation();
  const [share, setShare] = useState("");
  const [qr, setQr] = useState("");
  const [revoke, setRevoke] = useState(false);
  useEffect(() => {
    setShare("");
    setQr("");
  }, [batch.visibility]);
  useEffect(
    () => () => {
      if (qr) URL.revokeObjectURL(qr);
    },
    [qr],
  );
  async function downloadQr() {
    const r = await mutation.execute(() =>
      api("/api/artisan/batches/" + batch.id + "/qr.png", { blob: true }),
    );
    if (r.ok) setQr(URL.createObjectURL(r.data));
  }
  return (
    <Panel title="QR và chia sẻ lô">
      <p>
        Mã truy xuất: <strong>{batch.publicCode}</strong>
      </p>
      {batch.visibility === "PRIVATE" ? (
        <>
          <p>
            Chỉ gửi liên kết riêng cho người bạn muốn cho phép xem. Thu hồi làm
            vô hiệu liên kết và QR cũ.
          </p>
          <div className="actions">
            <Button
              onClick={async () => {
                const r = await mutation.execute(
                  () =>
                    api("/api/artisan/batches/" + batch.id + "/share-token", {
                      method: "POST",
                    }),
                  "Đã tạo liên kết riêng mới. Liên kết cũ đã hết hiệu lực.",
                );
                if (r.ok) {
                  setShare(r.data.shareUrl);
                  setQr("");
                }
              }}
              disabled={mutation.pending}
            >
              Tạo / đổi liên kết riêng
            </Button>
            <Button
              tone="brown"
              disabled={mutation.pending}
              onClick={() => setRevoke(true)}
            >
              Thu hồi liên kết
            </Button>
          </div>
          {share && (
            <Field
              label="Liên kết riêng (sao chép và tự gửi)"
              value={share}
              readOnly
              onFocus={(e) => e.target.select()}
            />
          )}
        </>
      ) : (
        <Button to={"/lo/" + batch.publicCode} tone="brown">
          Xem trang lô công khai
        </Button>
      )}
      <div className="actions">
        <Button onClick={downloadQr} disabled={mutation.pending}>
          Lấy mã QR
        </Button>
        {qr && (
          <a href={qr} download={"vcraft-" + batch.publicCode + ".png"}>
            Tải ảnh QR
          </a>
        )}
      </div>
      {qr && (
        <img
          src={qr}
          alt={"Mã QR lô " + batch.publicCode}
          width="200"
          height="200"
        />
      )}
      <Feedback mutation={mutation} />
      <Confirm
        open={revoke}
        title="Thu hồi liên kết riêng?"
        onClose={() => setRevoke(false)}
        pending={mutation.pending}
        onConfirm={async () => {
          const r = await mutation.execute(
            () =>
              api("/api/artisan/batches/" + batch.id + "/share-token", {
                method: "DELETE",
              }),
            "Đã thu hồi liên kết riêng.",
          );
          if (r.ok) {
            setShare("");
            setQr("");
            setRevoke(false);
          }
        }}
      >
        Người có liên kết hoặc QR cũ sẽ không xem được lô riêng tư nữa.
      </Confirm>
    </Panel>
  );
}
