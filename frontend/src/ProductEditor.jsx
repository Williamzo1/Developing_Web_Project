import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useApi, useMutation } from "./useApi";
import { api } from "./api";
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
export default function ProductEditor() {
  const { id } = useParams();
  const resource = useApi(id ? "/api/artisan/products/" + id : null);
  const categories = useApi("/api/quote-categories");
  const tags = useApi("/api/quote-tags");
  return (
    <>
      <PortalHeading
        title={id ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm"}
        description="Giá tham khảo sản phẩm không thay thế giá và điều kiện riêng của một lô."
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
function Editor({ initial, categories = [], tags = [] }) {
  const navigate = useNavigate();
  const mutation = useMutation();
  const hide = useMutation();
  const [images, setImages] = useState(initial?.images || []);
  const [tagIds, setTagIds] = useState(
    tags.filter((t) => initial?.tags?.includes(t.name)).map((t) => t.id),
  );
  const [confirm, setConfirm] = useState(false);
  const [showPrice, setShowPrice] = useState(initial?.priceVisible ?? false);
  const category = categories.find((c) => c.name === initial?.categoryName);
  const missingTags = (initial?.tags || []).some(
    (name) => !tags.some((t) => t.name === name),
  );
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
    if (r.ok) navigate(initial ? "/xuong/san-pham" : "/xuong/san-pham/" + r.data.id, { replace: true });
  }
  return (
    <>
      <form className="stack" onSubmit={save}>
        <div className="form-grid">
          <Field
            name="name"
            label="Tên sản phẩm"
            required
            maxLength={160}
            defaultValue={initial?.name || ""}
          />
          <Field
            name="categoryId"
            label="Phân loại"
            required
            defaultValue={category?.id || ""}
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
          <Field
            name="referencePrice"
            label="Giá tham khảo (₫)"
            type="number"
            min="0.01"
            step="0.01"
            defaultValue={initial?.referencePrice ?? ""}
          />
          <Check
            label="Công khai giá tham khảo"
            checked={showPrice}
            onChange={(e) => setShowPrice(e.target.checked)}
          />
        </div>
        <Field
          label="Mô tả"
          name="description"
          multiline
          maxLength={5e3}
          defaultValue={initial?.description || ""}
        />
        <fieldset>
          <legend>Đặc trưng sản phẩm</legend>
          {tags.map((t) => (
            <Check
              key={t.id}
              label={t.name}
              checked={tagIds.includes(t.id)}
              onChange={(e) =>
                setTagIds(
                  e.target.checked
                    ? [...tagIds, t.id]
                    : tagIds.filter((id) => id !== t.id),
                )
              }
            />
          ))}
        </fieldset>
        {missingTags && (
          <Notice>
            Chưa tải đủ các tag đang gắn với sản phẩm. Vui lòng kiểm tra lại
            danh sách trước khi lưu.
          </Notice>
        )}
        <MediaPicker
          images={images}
          onChange={setImages}
          label="Ảnh sản phẩm"
        />
        <Feedback mutation={mutation} />
        <div className="actions">
          <Button type="submit" disabled={mutation.pending || missingTags}>
            {mutation.pending ? "Đang lưu…" : "Lưu sản phẩm"}
          </Button>
          <Button tone="brown" to="/xuong/san-pham">
            Về danh sách
          </Button>
          {initial && (
            <Button tone="brown" onClick={() => setConfirm(true)}>
              Ẩn sản phẩm
            </Button>
          )}
        </div>
      </form>
      {initial && (
        <Panel title="Công đoạn chế tác">
          <SequenceEditor
            initial={initial.steps}
            endpoint={"/api/artisan/products/" + initial.id + "/steps"}
          />
        </Panel>
      )}
      <Feedback mutation={hide} />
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
