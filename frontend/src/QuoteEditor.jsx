import React, { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useApi, useMutation } from "./useApi";
import { api, ApiError } from "./api";
import { items, nullable } from "./format";
import { ApiState, Field, Button, Check, Feedback, Notice } from "./UI";
import { PortalHeading, Panel } from "./Portal";
import MediaPicker from "./MediaPicker";
export default function QuoteEditor() {
  const { id } = useParams();
  const resource = useApi(id ? "/api/buyer/quote-requests/" + id : null);
  const categories = useApi("/api/quote-categories");
  const tags = useApi("/api/quote-tags");
  const workshops = useApi("/api/workshops", { all: true });
  return (
    <>
      <PortalHeading
        title={id ? "Chỉnh sửa yêu cầu" : "Tạo yêu cầu mua sỉ"}
        description="Có thể lưu nháp chưa đầy đủ. Khi gửi cần tiêu đề, phân loại, số lượng, đơn vị, yêu cầu kỹ thuật, thời điểm cần hàng và thông tin liên hệ."
      />
      <ApiState resource={categories}>
        <ApiState resource={tags}>
          <ApiState resource={workshops}>
            {id ? (
              <ApiState resource={resource}>
                {resource.data && (
                  <Editor
                    key={id + "-" + resource.data.version}
                    initial={resource.data}
                    categories={categories.data}
                    tags={tags.data}
                    workshops={items(workshops.data)}
                  />
                )}
              </ApiState>
            ) : (
              <Editor
                categories={categories.data}
                tags={tags.data}
                workshops={items(workshops.data)}
              />
            )}
          </ApiState>
        </ApiState>
      </ApiState>
    </>
  );
}
function Editor({ initial, categories = [], tags = [], workshops = [] }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const mutation = useMutation();
  const [mode, setMode] = useState(
    initial?.mode || (params.get("xuong") ? "TARGETED" : "OPEN"),
  );
  const [tagIds, setTagIds] = useState(initial?.tagIds || []);
  const [references, setReferences] = useState(initial?.referenceImages || []);
  const matched = workshops.find((w) => w.slug === params.get("xuong"));
  const locked = initial && initial.status !== "DRAFT";
  async function save(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const number = (k) => (f.get(k) ? Number(f.get(k)) : null);
    const body = {
      version: initial?.version,
      mode,
      title: nullable(f.get("title")?.trim()),
      categoryId: number("categoryId"),
      quantity: number("quantity"),
      unit: nullable(f.get("unit")?.trim()),
      spec: nullable(f.get("spec")?.trim()),
      note: nullable(f.get("note")?.trim()),
      desiredBy: nullable(f.get("desiredBy")),
      biddingDeadline: f.get("biddingDeadline")
        ? new Date(f.get("biddingDeadline")).toISOString()
        : null,
      targetWorkshopId: mode === "TARGETED" ? number("targetWorkshopId") : null,
      tagIds: mode === "OPEN" ? tagIds : [],
      buyerContactName: nullable(f.get("buyerContactName")?.trim()),
      buyerContactEmail: nullable(f.get("buyerContactEmail")?.trim()),
      buyerContactPhone: nullable(f.get("buyerContactPhone")?.trim()),
      mediaIds: references.map((image) => image.id),
    };
    const r = await mutation.execute(() =>
      api("/api/buyer/quote-requests" + (initial ? "/" + initial.id : ""), {
        method: initial ? "PUT" : "POST",
        body,
      }),
    );
    if (r.ok) navigate("/mua-si/yeu-cau/" + r.data.id);
  }
  const fe = (name) => mutation.error?.fieldErrors?.[name];
  const val = (key, fallback = "") => initial?.[key] ?? fallback;
  return locked ? (
    <Notice>
      Yêu cầu đã gửi không thể sửa. Hãy quay về trang chi tiết để xem báo giá.
    </Notice>
  ) : (
    <form onSubmit={save} className="stack">
      <div className="actions">
        <Button
          tone={mode === "TARGETED" ? "navy" : "brown"}
          onClick={() => setMode("TARGETED")}
          aria-pressed={mode === "TARGETED"}
        >
          Chỉ định một xưởng
        </Button>
        <Button
          tone={mode === "OPEN" ? "navy" : "brown"}
          onClick={() => setMode("OPEN")}
          aria-pressed={mode === "OPEN"}
        >
          Mở theo tag
        </Button>
      </div>
      <Panel
        title={mode === "TARGETED" ? "Chỉ định một xưởng" : "Tìm xưởng phù hợp"}
      >
        <p>
          {mode === "TARGETED"
            ? "Chỉ gửi đến một xưởng đã được duyệt."
            : "Xưởng có sản phẩm trùng ít nhất một tag được phép phản hồi."}
        </p>
      </Panel>
      <div className="form-grid">
        <Field
          label="Tiêu đề yêu cầu"
          name="title"
          defaultValue={val("title", params.get("tieu-de") || "")}
          maxLength={160}
          error={fe("title")}
        />
        <Field
          label="Phân loại"
          name="categoryId"
          defaultValue={val("categoryId")}
          error={fe("categoryId")}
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
          label="Số lượng"
          name="quantity"
          type="number"
          min="1"
          step="1"
          defaultValue={val("quantity")}
          error={fe("quantity")}
        />
        <Field
          label="Đơn vị"
          name="unit"
          defaultValue={val("unit")}
          maxLength={40}
          error={fe("unit")}
        />
        <Field
          label="Thời điểm cần hàng"
          name="desiredBy"
          type="date"
          defaultValue={val("desiredBy")}
          error={fe("desiredBy")}
        />
        <Field
          label="Hạn nhận báo giá"
          name="biddingDeadline"
          type="datetime-local"
          defaultValue={
            initial?.biddingDeadline
              ? new Date(
                  new Date(initial.biddingDeadline).getTime() -
                    /* @__PURE__ */ new Date().getTimezoneOffset() * 6e4,
                )
                  .toISOString()
                  .slice(0, 16)
              : ""
          }
          error={fe("biddingDeadline")}
        />
        {mode === "TARGETED" && (
          <Field
            label="Xưởng được chỉ định"
            name="targetWorkshopId"
            defaultValue={val("targetWorkshopId", matched?.id || "")}
            error={fe("targetWorkshopId")}
          >
            <select>
              <option value="">Chọn một xưởng</option>
              {workshops.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field
          label="Tên người liên hệ"
          name="buyerContactName"
          defaultValue={initial?.buyerContact?.name || ""}
          maxLength={160}
          error={fe("buyerContactName")}
        />
        <Field
          label="Email liên hệ"
          name="buyerContactEmail"
          type="email"
          defaultValue={initial?.buyerContact?.email || ""}
          maxLength={254}
          error={fe("buyerContactEmail")}
        />
        <Field
          label="Điện thoại liên hệ"
          name="buyerContactPhone"
          type="tel"
          defaultValue={initial?.buyerContact?.phone || ""}
          error={fe("buyerContactPhone")}
        />
      </div>
      {mode === "OPEN" && (
        <fieldset>
          <legend>Tag phù hợp</legend>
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
      )}
      <Field
        label="Yêu cầu kỹ thuật"
        name="spec"
        multiline
        defaultValue={val("spec")}
        maxLength={4e3}
        placeholder="Chất liệu, kích thước, màu men, đóng gói…"
        error={fe("spec")}
      />
      <Field
        label="Ghi chú"
        name="note"
        multiline
        defaultValue={val("note")}
        maxLength={2e3}
        error={fe("note")}
      />
      <MediaPicker
        label="Ảnh tham khảo (tùy chọn)"
        images={references}
        onChange={(next) => setReferences(next.slice(0, 10))}
      />
      <p className="muted">
        <small>
          Ảnh tham khảo chỉ hiển thị cho xưởng nhận yêu cầu, không công khai
          trên website.
        </small>
      </p>
      <Feedback mutation={mutation} />
      {mutation.error?.status === 403 && (
        <Button tone="brown" to="/xac-thuc-email">
          Xác thực email Buyer
        </Button>
      )}
      <div className="actions">
        <Button type="submit" disabled={mutation.pending}>
          {mutation.pending ? "Đang lưu…" : "Lưu nháp"}
        </Button>
        <Button
          tone="brown"
          to={initial ? "/mua-si/yeu-cau/" + initial.id : "/mua-si/yeu-cau"}
        >
          Quay lại
        </Button>
      </div>
    </form>
  );
}
