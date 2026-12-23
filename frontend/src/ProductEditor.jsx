import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Save,
  EyeOff,
  Eye,
  ExternalLink,
  Layers,
  Plus,
  Info,
  Check as CheckIcon,
  ImageOff,
} from "lucide-react";
import { useApi, useMutation } from "./useApi";
import { api } from "./api";
import { money } from "./format";
import { ApiState, Field, Button, Feedback, Confirm, Notice, Photo } from "./UI";
import { PortalHeading } from "./Portal";
import MediaPicker from "./MediaPicker";
import SequenceEditor from "./SequenceEditor";
import f from "./QuoteEditor.module.css";
import b from "./BatchEditor.module.css";
import s from "./ProductEditor.module.css";

export default function ProductEditor() {
  const { id } = useParams();
  const resource = useApi(id ? "/api/artisan/products/" + id : null);
  const categories = useApi("/api/quote-categories");
  const tags = useApi("/api/quote-tags");
  return (
    <>
      <PortalHeading
        back={["/xuong/san-pham", "Sản phẩm"]}
        eyebrow={id ? "Sản phẩm #" + id : "Sản phẩm mới"}
        title={id ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm"}
        description="Sản phẩm là mẫu hàng của xưởng: tên, đặc trưng, ảnh và quy trình chế tác dùng chung. Số lượng, giá theo đợt và mốc thực tế nằm ở từng lô."
      />
      <ApiState resource={categories}>
        <ApiState resource={tags}>
          {id ? (
            <ApiState resource={resource}>
              {resource.data && (
                <Editor
                  key={id + "-" + resource.data.updatedAt}
                  initial={resource.data}
                  categories={categories.data}
                  tags={tags.data}
                />
              )}
            </ApiState>
          ) : (
            <Editor categories={categories.data} tags={tags.data} />
          )}
        </ApiState>
      </ApiState>
    </>
  );
}

const filled = (v) => v != null && String(v).trim() !== "";

function Editor({ initial, categories = [], tags = [] }) {
  const navigate = useNavigate();
  const mutation = useMutation();
  const hide = useMutation();
  const formRef = useRef();
  const [images, setImages] = useState(initial?.images || []);
  const [tagIds, setTagIds] = useState(
    tags.filter((t) => initial?.tags?.includes(t.name)).map((t) => t.id),
  );
  const [confirm, setConfirm] = useState(false);
  const [showPrice, setShowPrice] = useState(initial?.priceVisible ?? false);
  const [values, setValues] = useState({});
  const category = categories.find((c) => c.name === initial?.categoryName);
  const missingTags = (initial?.tags || []).some(
    (name) => !tags.some((t) => t.name === name),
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
      name: f.get("name").trim(),
      categoryId: Number(f.get("categoryId")),
      description: f.get("description"),
      referencePrice: f.get("referencePrice")
        ? Number(f.get("referencePrice"))
        : null,
      priceVisible: showPrice,
      tagIds,
      mediaIds: images.map((i) => i.id),
    };
    const r = await mutation.execute(() =>
      api("/api/artisan/products" + (initial ? "/" + initial.id : ""), {
        method: initial ? "PUT" : "POST",
        body,
      }),
    );
    if (r.ok)
      navigate(initial ? "/xuong/san-pham" : "/xuong/san-pham/" + r.data.id, {
        replace: true,
      });
  }
  const toggleTag = (id) =>
    setTagIds((current) =>
      current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id],
    );

  const v = values;
  const chosen = categories.find((c) => String(c.id) === String(v.categoryId));
  const chosenTags = tags.filter((t) => tagIds.includes(t.id));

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
          <Step n={1} title="Đây là sản phẩm gì?">
            <div className={f.grid2}>
              <Field
                name="name"
                label="Tên sản phẩm"
                required
                maxLength={160}
                placeholder="VD: Bình hút lộc men lam"
                defaultValue={initial?.name || ""}
              />
              <Field
                name="categoryId"
                label="Phân loại"
                required
                defaultValue={category?.id || initial?.categoryId || ""}
              >
                <select>
                  <option value="">Chọn phân loại</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field
              label="Mô tả"
              name="description"
              multiline
              maxLength={5e3}
              placeholder="Dáng, men, kích thước, công dụng, câu chuyện của mẫu…"
              defaultValue={initial?.description || ""}
            />
          </Step>

          <Step n={2} title="Đặc trưng để người mua tìm thấy">
            <fieldset className={f.tagSet}>
              <legend>
                Tag đặc trưng{" "}
                <span>· yêu cầu mua sỉ “gửi theo tag” sẽ tới các xưởng có tag khớp</span>
              </legend>
              <div className={f.chips}>
                {tags.map((t) => {
                  const on = tagIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={f.chip}
                      aria-pressed={on}
                      onClick={() => toggleTag(t.id)}
                    >
                      {on && <CheckIcon size={14} aria-hidden="true" />}
                      {t.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            {missingTags && (
              <Notice>
                Chưa tải đủ các tag đang gắn với sản phẩm. Vui lòng kiểm tra lại
                danh sách trước khi lưu.
              </Notice>
            )}
          </Step>

          <Step n={3} title="Giá tham khảo">
            <div className={s.price}>
              <Field
                name="referencePrice"
                label="Giá tham khảo (₫)"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Trống = Liên hệ báo giá"
                defaultValue={initial?.referencePrice ?? ""}
              />
              <p className={f.note}>
                <Info size={16} aria-hidden="true" />
                Mỗi lô có thể đặt giá riêng. Báo giá thật luôn gửi riêng theo
                từng yêu cầu.
              </p>
            </div>
            <label className={b.toggle}>
              <input
                type="checkbox"
                checked={showPrice}
                onChange={(e) => setShowPrice(e.target.checked)}
              />
              <span className={b.toggleTrack} aria-hidden="true" />
              <span className={b.toggleText}>
                <strong>Công khai giá tham khảo</strong>
                <small>
                  {showPrice
                    ? "Trang sản phẩm hiển thị giá này cho mọi người."
                    : "Giá chỉ lưu cho bạn. Trang sản phẩm hiển thị “Liên hệ báo giá”."}
                </small>
              </span>
            </label>
          </Step>

          <Step n={4} title="Hình ảnh">
            <MediaPicker
              images={images}
              onChange={setImages}
              label="Ảnh sản phẩm"
            />
          </Step>
        </div>

        <aside className={f.summary}>
          <div className={f.summaryCard}>
            <div className={s.cover}>
              {images[0] ? (
                <Photo image={images[0]} alt="" size="medium" />
              ) : (
                <span className={s.noCover}>
                  <ImageOff size={28} aria-hidden="true" />
                  Chưa có ảnh bìa
                </span>
              )}
            </div>
            <p className={f.summaryEyebrow}>
              {chosen ? chosen.name : "Chưa chọn phân loại"}
            </p>
            <h2>{filled(v.name) ? v.name : "Sản phẩm chưa có tên"}</h2>
            <dl className={f.summaryFacts}>
              <div>
                <dt>Giá tham khảo</dt>
                <dd>
                  {filled(v.referencePrice) ? (
                    <>
                      {showPrice ? (
                        <Eye size={14} aria-hidden="true" />
                      ) : (
                        <EyeOff size={14} aria-hidden="true" />
                      )}
                      {money(Number(v.referencePrice))}
                      <span className="sr-only">
                        {showPrice ? " (công khai)" : " (đang ẩn)"}
                      </span>
                    </>
                  ) : (
                    "Liên hệ báo giá"
                  )}
                </dd>
              </div>
              <div>
                <dt>Ảnh</dt>
                <dd>{images.length || "Chưa có"}</dd>
              </div>
              <div>
                <dt>Công đoạn</dt>
                <dd>{initial ? initial.steps?.length || "Chưa có" : "—"}</dd>
              </div>
            </dl>
            <div className={s.tagLine}>
              {chosenTags.length ? (
                chosenTags.map((t) => <span key={t.id}>{t.name}</span>)
              ) : (
                <em>Chưa gắn tag nào: sản phẩm sẽ không khớp yêu cầu gửi theo tag.</em>
              )}
            </div>
            {initial?.hidden && (
              <p className={b.hidden}>
                <EyeOff size={16} aria-hidden="true" />
                Sản phẩm đang ẩn khỏi trang công khai.
              </p>
            )}
            <Feedback mutation={mutation} />
            <Button
              type="submit"
              disabled={mutation.pending || missingTags}
              className={f.submit}
            >
              <Save size={18} aria-hidden="true" />
              {mutation.pending ? "Đang lưu…" : "Lưu sản phẩm"}
            </Button>
            {initial && (
              <div className={s.links}>
                {initial.slug && !initial.hidden && (
                  <a
                    href={"/san-pham/" + initial.slug}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={16} aria-hidden="true" />
                    Xem trang công khai
                  </a>
                )}
                {!initial.hidden && (
                  <button
                    type="button"
                    className={s.hide}
                    onClick={() => setConfirm(true)}
                  >
                    <EyeOff size={16} aria-hidden="true" />
                    Ẩn sản phẩm
                  </button>
                )}
              </div>
            )}
            <Feedback mutation={hide} />
            {!initial && (
              <p className={f.flow}>
                Sau khi lưu, bạn thêm các công đoạn chế tác cho sản phẩm.
              </p>
            )}
          </div>
        </aside>
      </form>

      {initial ? (
        <div className={f.layout + " " + b.after}>
          <section className={f.step} aria-labelledby="product-steps">
            <header className={b.sectionHead}>
              <h2 id="product-steps">Công đoạn chế tác</h2>
              <p>
                Quy trình làm ra mẫu này, theo thứ tự. Mọi lô của sản phẩm dùng
                chung; khi ghi mốc sản xuất của lô, bạn gắn mốc vào công đoạn
                tương ứng.
              </p>
            </header>
            <SequenceEditor
              initial={initial.steps}
              endpoint={"/api/artisan/products/" + initial.id + "/steps"}
            />
          </section>
          <aside className={s.batchCard}>
            <span className={b.shareIcon} aria-hidden="true">
              <Layers size={22} />
            </span>
            <h2>Lô của sản phẩm này</h2>
            <p>
              Mỗi đợt sản xuất là một lô: có số lượng, ngày cung ứng, mốc thực
              tế và mã QR riêng để người mua truy xuất.
            </p>
            {initial.publicBatches?.length > 0 && (
              <p className={s.count}>
                <strong>{initial.publicBatches.length}</strong> lô đang công
                khai
              </p>
            )}
            <Button to="/xuong/lo-hang/moi">
              <Plus size={18} aria-hidden="true" />
              Tạo lô mới
            </Button>
            <Button tone="brown" to="/xuong/lo-hang">
              Xem tất cả lô
            </Button>
          </aside>
        </div>
      ) : (
        <p className={b.later}>
          <Layers size={20} aria-hidden="true" />
          Công đoạn chế tác sẽ mở ra ngay sau khi sản phẩm được lưu lần đầu.
        </p>
      )}
      <Confirm
        open={confirm}
        title="Ẩn sản phẩm này?"
        onClose={() => setConfirm(false)}
        pending={hide.pending}
        onConfirm={async () => {
          const r = await hide.execute(() =>
            api("/api/artisan/products/" + initial.id, { method: "DELETE" }),
          );
          if (r.ok) navigate("/xuong/san-pham");
        }}
      >
        Sản phẩm sẽ không còn xuất hiện trong danh mục công khai.
      </Confirm>
    </>
  );
}

function Step({ n, title, children }) {
  return (
    <section className={f.step} aria-labelledby={"product-step-" + n}>
      <header className={f.stepHead}>
        <span className={f.stepNo} aria-hidden="true">
          {n}
        </span>
        <h2 id={"product-step-" + n}>{title}</h2>
      </header>
      <div className={f.stepBody}>{children}</div>
    </section>
  );
}
