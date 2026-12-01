import React, { useState } from "react";
import { api } from "./api";
import { useMutation } from "./useApi";
import { Button, Field, Feedback, Confirm } from "./UI";
import { Panel } from "./Portal";
import MediaPicker from "./MediaPicker";
export default function SequenceEditor({
  initial = [],
  endpoint,
  milestones = false,
  steps = [],
  onSaved,
}) {
  const [rows, setRows] = useState(
    initial.map((row) => ({
      ...row,
      key: crypto.randomUUID(),
      images: row.images || [],
    })),
  );
  const [remove, setRemove] = useState(null);
  const mutation = useMutation();
  const update = (index, key, value) =>
    setRows((current) =>
      current.map((r, i) => (i === index ? { ...r, [key]: value } : r)),
    );
  function move(i, delta) {
    setRows((current) => {
      const next = [...current];
      [next[i], next[i + delta]] = [next[i + delta], next[i]];
      return next;
    });
  }
  async function save(e) {
    e.preventDefault();
    const body = rows.map((r) =>
      milestones
        ? {
            title: r.title,
            note: r.note || null,
            happenedOn: r.happenedOn,
            processStepId: r.processStepId ? Number(r.processStepId) : null,
            mediaIds: r.images.map((i) => i.id),
          }
        : {
            name: r.name,
            description: r.description || null,
            mediaIds: r.images.map((i) => i.id),
          },
    );
    const result = await mutation.execute(
      () => api(endpoint, { method: "PUT", body }),
      "Đã lưu " + (milestones ? "mốc sản xuất." : "quy trình sản phẩm."),
    );
    if (result.ok) onSaved?.();
  }
  return (
    <form className="stack" onSubmit={save}>
      <p className="muted">
        {milestones
          ? "Các mốc thực tế của riêng lô hàng này."
          : "Công đoạn theo thứ tự dùng chung cho loại sản phẩm này."}{" "}
        Thay đổi được áp dụng khi nhấn lưu.
      </p>
      {rows.map((row, i) => (
        <Panel
          key={row.key}
          title={(milestones ? "Mốc " : "Công đoạn ") + (i + 1)}
        >
          <div className="stack">
            <Field
              label={milestones ? "Tên mốc" : "Tên công đoạn"}
              value={milestones ? row.title || "" : row.name || ""}
              required
              maxLength={200}
              onChange={(e) =>
                update(i, milestones ? "title" : "name", e.target.value)
              }
            />
            {milestones && (
              <div className="form-grid">
                <Field
                  label="Ngày thực hiện"
                  type="date"
                  required
                  value={row.happenedOn || ""}
                  onChange={(e) => update(i, "happenedOn", e.target.value)}
                />
                <Field
                  label="Công đoạn liên quan"
                  value={row.processStepId || ""}
                  onChange={(e) => update(i, "processStepId", e.target.value)}
                >
                  <select>
                    <option value="">Không gắn công đoạn</option>
                    {steps.map((step) => (
                      <option key={step.id} value={step.id}>
                        {step.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            )}
            <Field
              label={milestones ? "Ghi chú" : "Mô tả"}
              multiline
              maxLength={2e3}
              value={milestones ? row.note || "" : row.description || ""}
              onChange={(e) =>
                update(i, milestones ? "note" : "description", e.target.value)
              }
            />
            <MediaPicker
              images={row.images}
              onChange={(images) => update(i, "images", images)}
            />
            <div className="actions">
              <Button
                tone="brown"
                disabled={i === 0 || mutation.pending}
                onClick={() => move(i, -1)}
              >
                Đưa lên trước
              </Button>
              <Button
                tone="brown"
                disabled={i === rows.length - 1 || mutation.pending}
                onClick={() => move(i, 1)}
              >
                Đưa ra sau
              </Button>
              <Button
                tone="brown"
                disabled={mutation.pending}
                onClick={() => setRemove(i)}
              >
                Bỏ mục này
              </Button>
            </div>
          </div>
        </Panel>
      ))}
      <Feedback mutation={mutation} />
      <div className="actions">
        <Button
          tone="brown"
          disabled={mutation.pending}
          onClick={() =>
            setRows([...rows, { key: crypto.randomUUID(), images: [] }])
          }
        >
          Thêm {milestones ? "mốc sản xuất" : "công đoạn"}
        </Button>
        <Button type="submit" disabled={mutation.pending}>
          {mutation.pending
            ? "Đang lưu…"
            : "Lưu " + (milestones ? "mốc sản xuất" : "quy trình")}
        </Button>
      </div>
      <Confirm
        open={remove !== null}
        onClose={() => setRemove(null)}
        title="Bỏ mục khỏi danh sách?"
        onConfirm={() => {
          setRows(rows.filter((_, i) => i !== remove));
          setRemove(null);
        }}
      >
        Nhấn lưu để áp dụng thay đổi này.
      </Confirm>
    </form>
  );
}
