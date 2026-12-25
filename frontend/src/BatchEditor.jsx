import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Package,
  Hammer,
  Lock,
  Globe,
  Save,
  QrCode,
  Link2,
  Download,
  RefreshCw,
  Unlink,
  ExternalLink,
  Info,
  EyeOff,
  Eye,
  Copy,
  Check as CheckIcon,
} from "lucide-react";
import { api } from "./api";
import { useApi, useMutation } from "./useApi";
import { items, kinds, money, date } from "./format";
import { ApiState, Field, Button, Feedback, Confirm, Notice } from "./UI";
import { PortalHeading } from "./Portal";
import MediaPicker from "./MediaPicker";
import SequenceEditor from "./SequenceEditor";
import TileQr from "./TileQr";
import f from "./QuoteEditor.module.css";
import s from "./BatchEditor.module.css";

export default function BatchEditor() {
  const { id } = useParams();
  const resource = useApi(id ? "/api/artisan/batches/" + id : null);
  const products = useApi("/api/artisan/products");
  const code = resource.data?.publicCode;
  return (
    <>
      <PortalHeading
        back={["/xuong/lo-hang", "Lô hàng & truy xuất"]}
        eyebrow={id ? (code ? "Lô " + code : "Lô #" + id) : "Lô mới"}
        title={id ? "Chỉnh sửa lô hàng" : "Tạo lô hàng"}
        description="Một lô thuộc một sản phẩm. Số lượng, mốc sản xuất và quyền chia sẻ là của riêng lô này; người mua quét QR sẽ thấy đúng những gì bạn ghi ở đây."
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

const units = ["chiếc", "bộ", "đôi", "hộp"];
const filled = (v) => v != null && String(v).trim() !== "";

function Editor({ initial, products }) {
  const navigate = useNavigate();
  const mutation = useMutation();
  const formRef = useRef();
  const [images, setImages] = useState(initial?.images || []);
  const [visible, setVisible] = useState(initial?.priceVisible ?? false);
  const [visibility, setVisibility] = useState(
    initial?.visibility || "PRIVATE",
  );
  const [saved, setSaved] = useState(initial);
  const [kind, setKind] = useState(initial?.kind || "IN_STOCK");
  const [confirm, setConfirm] = useState(false);
  const [values, setValues] = useState({});
  const product = products.find(
    (p) => p.id === (initial?.product?.id ?? initial?.productId),
  );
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
      navigate(initial ? "/xuong/lo-hang" : "/xuong/lo-hang/" + r.data.id, {
        replace: true,
      });
    }
  }
  const safeRead =
    !initial ||
    (typeof initial.priceVisible === "boolean" &&
      Object.hasOwn(initial, "partnerNote"));

  const v = values;
  const chosen = products.find((p) => String(p.id) === String(v.productId));
  const title = filled(v.name)
    ? v.name
    : filled(v.code)
      ? "Lô " + v.code
      : "Lô chưa đặt tên";

  return (
    <>
      <form
        ref={formRef}
        className={f.layout}
        onSubmit={save}
        onInput={sync}
        onChange={sync}
      >
        <div className={f.steps}>
          {!safeRead && (
            <Notice>
              Chưa đọc được đầy đủ thông tin giá và ghi chú của lô. Cần cập nhật
              máy chủ trước khi lưu để bảo toàn dữ liệu.
            </Notice>
          )}
          <Step n={1} title="Lô này thuộc sản phẩm nào?">
            <div className={f.grid2}>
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
                placeholder="VD: ML-12/2026"
                defaultValue={initial?.code || ""}
              />
            </div>
            <Field
              label="Tên lô"
              name="name"
              maxLength={200}
              placeholder="Không bắt buộc. VD: Lô bình men lam tháng 12"
              defaultValue={initial?.name || ""}
            />
            {products.length === 0 && (
              <p className={f.note}>
                <Info size={16} aria-hidden="true" />
                Bạn chưa có sản phẩm nào. Hãy tạo sản phẩm trước rồi quay lại
                tạo lô.
              </p>
            )}
            <Cards
              label="Loại lô"
              value={kind}
              onChange={setKind}
              options={[
                [
                  "IN_STOCK",
                  Package,
                  kinds.IN_STOCK,
                  "Hàng đã làm xong, đang có trong xưởng và giao được ngay.",
                ],
                [
                  "MADE_TO_ORDER",
                  Hammer,
                  kinds.MADE_TO_ORDER,
                  "Chỉ sản xuất khi có đơn. Ghi rõ năng lực và ngày bắt đầu cung ứng.",
                ],
              ]}
            />
          </Step>

          <Step n={2} title="Số lượng, giá và cung ứng">
            <div className={f.grid3}>
              <Field
                label="Giá tham khảo (₫)"
                name="referencePrice"
                type="number"
                min="0.01"
                step="0.01"
                defaultValue={initial?.referencePrice ?? ""}
              />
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
                list="batch-units"
                defaultValue={initial?.unit || ""}
              />
              <datalist id="batch-units">
                {units.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </div>
            <label className={s.toggle}>
              <input
                type="checkbox"
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
              />
              <span className={s.toggleTrack} aria-hidden="true" />
              <span className={s.toggleText}>
                <strong>Công khai giá tham khảo</strong>
                <small>
                  {visible
                    ? "Người xem trang lô thấy giá này. Báo giá thật vẫn gửi riêng theo từng yêu cầu."
                    : "Giá chỉ lưu cho bạn. Trang lô hiển thị “Liên hệ báo giá”."}
                </small>
              </span>
            </label>
            <div className={f.grid2}>
              <Field
                label="Khả năng cung ứng"
                name="supplyCapacity"
                maxLength={200}
                placeholder="VD: 500 chiếc mỗi tháng"
                defaultValue={initial?.supplyCapacity || ""}
              />
              <Field
                label="Có thể cung ứng từ"
                name="availableFrom"
                type="date"
                defaultValue={initial?.availableFrom || ""}
              />
            </div>
          </Step>

          <Step n={3} title="Ai được xem lô này?">
            <Cards
              label="Quyền xem lô"
              value={visibility}
              onChange={(next) =>
                next === "PUBLIC" && visibility !== "PUBLIC"
                  ? setConfirm(true)
                  : setVisibility(next)
              }
              options={[
                [
                  "PRIVATE",
                  Lock,
                  "Riêng tư",
                  "Không có trong danh mục công khai. Chỉ người có liên kết riêng hoặc QR bạn gửi mới xem được.",
                ],
                [
                  "PUBLIC",
                  Globe,
                  "Công khai",
                  "Lô và ảnh đính kèm xuất hiện trên website; ai quét QR cũng xem được.",
                ],
              ]}
            />
          </Step>

          <Step n={4} title="Câu chuyện và hình ảnh">
            <Field
              label="Mô tả lô"
              name="description"
              multiline
              maxLength={5e3}
              placeholder="Đất, men, lò nung, điều gì làm lô này khác các lô khác…"
              defaultValue={initial?.description || ""}
            />
            <Field
              label="Ghi chú các hộ cùng tham gia"
              name="partnerNote"
              multiline
              maxLength={1e3}
              placeholder="VD: Phần vẽ men do hộ ông Tuấn đảm nhận."
              defaultValue={initial?.partnerNote || ""}
            />
            <MediaPicker
              images={images}
              onChange={setImages}
              label="Ảnh riêng của lô"
            />
          </Step>
        </div>

        <aside className={f.summary}>
          <div className={f.summaryCard}>
            <p className={f.summaryEyebrow}>Mã truy xuất</p>
            <p className={s.code}>
              <QrCode size={20} aria-hidden="true" />
              {saved?.publicCode || "Cấp sau khi lưu lần đầu"}
            </p>
            <h2>{title}</h2>
            <dl className={f.summaryFacts}>
              <div>
                <dt>Sản phẩm</dt>
                <dd>{chosen ? chosen.name : "Chưa chọn"}</dd>
              </div>
              <div>
                <dt>Loại lô</dt>
                <dd>{kinds[kind]}</dd>
              </div>
              <div>
                <dt>Số lượng</dt>
                <dd>
                  {filled(v.quantity)
                    ? v.quantity + " " + (v.unit || "")
                    : "—"}
                </dd>
              </div>
              <div>
                <dt>Giá tham khảo</dt>
                <dd>
                  {filled(v.referencePrice) ? (
                    <>
                      {visible ? (
                        <Eye size={14} aria-hidden="true" />
                      ) : (
                        <EyeOff size={14} aria-hidden="true" />
                      )}
                      {money(Number(v.referencePrice))}
                      <span className="sr-only">
                        {visible ? " (công khai)" : " (đang ẩn)"}
                      </span>
                    </>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div>
                <dt>Cung ứng từ</dt>
                <dd>{filled(v.availableFrom) ? date(v.availableFrom) : "—"}</dd>
              </div>
              <div>
                <dt>Ảnh</dt>
                <dd>{images.length || "Chưa có"}</dd>
              </div>
            </dl>
            <p
              className={
                s.visibility +
                " " +
                (visibility === "PUBLIC" ? s.visPublic : s.visPrivate)
              }
            >
              {visibility === "PUBLIC" ? (
                <Globe size={18} aria-hidden="true" />
              ) : (
                <Lock size={18} aria-hidden="true" />
              )}
              <span>
                <strong>
                  {visibility === "PUBLIC" ? "Công khai" : "Riêng tư"}
                </strong>
                {visibility === "PUBLIC"
                  ? "Hiện trên website sau khi lưu."
                  : "Chỉ người có liên kết riêng."}
              </span>
            </p>
            {initial?.hidden && (
              <p className={s.hidden}>
                <EyeOff size={16} aria-hidden="true" />
                Ban quản lý đang tạm ẩn lô này khỏi trang công khai.
              </p>
            )}
            <Feedback mutation={mutation} />
            <Button
              type="submit"
              disabled={mutation.pending || !safeRead}
              className={f.submit}
            >
              <Save size={18} aria-hidden="true" />
              {mutation.pending ? "Đang lưu…" : "Lưu lô hàng"}
            </Button>
            <p className={f.flow}>
              {saved
                ? "Lưu xong sẽ quay về danh sách lô. Mốc sản xuất và QR lưu riêng ở phía dưới."
                : "Sau khi lưu, bạn thêm mốc sản xuất và lấy mã QR cho lô."}
            </p>
          </div>
        </aside>
      </form>

      {saved ? (
        <div className={f.layout + " " + s.after}>
          <section className={f.step} aria-labelledby="batch-milestones">
            <header className={s.sectionHead}>
              <div>
                <h2 id="batch-milestones">Mốc sản xuất của lô</h2>
                <p>
                  Ghi lại từng bước thực tế: ngày nào nặn, phơi, tráng men, nung.
                  Người mua thấy các mốc này theo thứ tự trên trang truy xuất.
                </p>
              </div>
            </header>
            <SequenceEditor
              initial={initial?.milestones || []}
              endpoint={"/api/artisan/batches/" + saved.id + "/milestones"}
              milestones
              steps={initial?.productSteps || []}
            />
          </section>
          <BatchSharing batch={saved} />
        </div>
      ) : (
        <p className={s.later}>
          <QrCode size={20} aria-hidden="true" />
          Mốc sản xuất, liên kết riêng và mã QR sẽ mở ra ngay sau khi lô được
          lưu lần đầu.
        </p>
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

function Step({ n, title, children }) {
  return (
    <section className={f.step} aria-labelledby={"batch-step-" + n}>
      <header className={f.stepHead}>
        <span className={f.stepNo} aria-hidden="true">
          {n}
        </span>
        <h2 id={"batch-step-" + n}>{title}</h2>
      </header>
      <div className={f.stepBody}>{children}</div>
    </section>
  );
}

function Cards({ label, value, onChange, options }) {
  return (
    <div className={f.modes} role="radiogroup" aria-label={label}>
      {options.map(([key, Icon, title, text]) => (
        <button
          key={key}
          type="button"
          role="radio"
          aria-checked={value === key}
          className={f.mode}
          onClick={() => onChange(key)}
        >
          <span className={f.modeIcon} aria-hidden="true">
            <Icon size={22} />
          </span>
          <span className={f.modeText}>
            <strong>{title}</strong>
            <small>{text}</small>
          </span>
          <span className={f.radio} aria-hidden="true">
            {value === key && <CheckIcon size={14} strokeWidth={3} />}
          </span>
        </button>
      ))}
    </div>
  );
}

function BatchSharing({ batch }) {
  const mutation = useMutation();
  const [share, setShare] = useState("");
  const [qr, setQr] = useState("");
  const [revoke, setRevoke] = useState(false);
  const [copied, setCopied] = useState(false);
  const linkRow = useRef(null);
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
  async function copy() {
    try {
      await navigator.clipboard.writeText(share);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Không có clipboard khi mở qua http://<địa chỉ Wi-Fi>: chọn sẵn chữ để sao chép tay.
      linkRow.current?.querySelector("input")?.focus();
    }
  }
  const priv = batch.visibility === "PRIVATE";
  return (
    <aside className={s.share} aria-labelledby="batch-share">
      <header className={s.shareHead}>
        <span className={s.shareIcon} aria-hidden="true">
          <QrCode size={22} />
        </span>
        <div>
          <h2 id="batch-share">QR và chia sẻ</h2>
          <p>
            Mã truy xuất <strong>{batch.publicCode}</strong>
          </p>
        </div>
      </header>

      <div className={s.qrBox}>
        {qr ? (
          <TileQr
            src={qr}
            picture={batch.images?.[0]}
            alt={"Mã QR lô " + batch.publicCode}
          />
        ) : (
          <div className={s.qrEmpty}>
            <QrCode size={48} aria-hidden="true" />
            <span>
              {priv
                ? "Lô riêng tư: tạo liên kết riêng trước, QR sẽ trỏ tới liên kết đó."
                : "QR trỏ tới trang lô công khai."}
            </span>
          </div>
        )}
      </div>
      <div className={s.shareActions}>
        <Button onClick={downloadQr} disabled={mutation.pending}>
          <QrCode size={18} aria-hidden="true" />
          {qr ? "Tạo lại mã QR" : "Lấy mã QR"}
        </Button>
        {qr && (
          <Button
            tone="brown"
            href={qr}
            download={"vcraft-" + batch.publicCode + ".png"}
          >
            <Download size={18} aria-hidden="true" />
            Tải ảnh QR
          </Button>
        )}
      </div>

      {priv ? (
        <div className={s.private}>
          <h3>
            <Link2 size={16} aria-hidden="true" />
            Liên kết riêng
          </h3>
          <p>
            Chỉ gửi cho người bạn muốn cho xem. Tạo liên kết mới hoặc thu hồi sẽ
            làm liên kết và QR cũ hết hiệu lực.
          </p>
          {share && (
            <div className={s.linkRow} ref={linkRow}>
              <Field
                label="Liên kết riêng (sao chép và tự gửi)"
                value={share}
                readOnly
                onFocus={(e) => e.target.select()}
              />
              <button
                type="button"
                className={s.copy}
                onClick={copy}
                aria-label="Sao chép liên kết"
              >
                {copied ? (
                  <CheckIcon size={18} aria-hidden="true" />
                ) : (
                  <Copy size={18} aria-hidden="true" />
                )}
              </button>
              <span className="sr-only" role="status">
                {copied ? "Đã sao chép liên kết" : ""}
              </span>
            </div>
          )}
          <div className={s.shareActions}>
            <Button
              tone="brown"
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
              <RefreshCw size={18} aria-hidden="true" />
              Tạo / đổi liên kết
            </Button>
            <button
              type="button"
              className={s.revoke}
              disabled={mutation.pending}
              onClick={() => setRevoke(true)}
            >
              <Unlink size={16} aria-hidden="true" />
              Thu hồi liên kết
            </button>
          </div>
        </div>
      ) : (
        <Button to={"/lo/" + batch.publicCode} tone="brown">
          <ExternalLink size={18} aria-hidden="true" />
          Xem trang lô công khai
        </Button>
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
    </aside>
  );
}
