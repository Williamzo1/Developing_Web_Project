import React, { useState } from "react";
import { ArrowUp, ArrowDown, Trash2, Plus, Save } from "lucide-react";
import { api } from "./api";
import { useMutation } from "./useApi";
import { assignNewIds } from "./sequence";
import { Button, Field, Feedback, Confirm } from "./UI";
import MediaPicker from "./MediaPicker";
import s from "./SequenceEditor.module.css";

// Khóa cho danh sách React. Không dùng crypto.randomUUID: trình duyệt tắt nó khi mở web
// qua http://<địa chỉ Wi-Fi>, chỉ còn trên https và localhost.
let lastKey = 0;
const newKey = () => "row-" + ++lastKey;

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
      key: newKey(),
      images: row.images || [],
    })),
  );
  const [remove, setRemove] = useState(null);
  const mutation = useMutation();
  const noun = milestones ? "mốc" : "công đoạn";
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
    // Gửi kèm id để backend giữ đúng công đoạn/mốc khi đổi thứ tự hoặc xóa ở giữa.
    const body = rows.map((r) =>
      milestones
        ? {
            id: r.id ?? null,
            title: r.title,
            note: r.note || null,
            happenedOn: r.happenedOn,
            processStepId: r.processStepId ? Number(r.processStepId) : null,
            mediaIds: r.images.map((i) => i.id),
          }
        : {
            id: r.id ?? null,
            name: r.name,
            description: r.description || null,
            mediaIds: r.images.map((i) => i.id),
          },
    );
    const result = await mutation.execute(
      () => api(endpoint, { method: "PUT", body }),
      "Đã lưu " + (milestones ? "mốc sản xuất." : "quy trình sản phẩm."),
    );
    if (!result.ok) return;
    if (rows.some((r) => !r.id)) {
      const saved = await api(endpoint.replace(/\/(steps|milestones)$/, ""))
        .then((detail) => (milestones ? detail.milestones : detail.steps) || [])
        .catch(() => []);
      const ids = assignNewIds(rows, saved);
      setRows((current) =>
        current.map((r) => (ids.has(r.key) ? { ...r, id: ids.get(r.key) } : r)),
      );
    }
    onSaved?.();
  }
  return (
    <form className={s.root} onSubmit={save}>
      <p className={s.hint}>
        {milestones
          ? "Các mốc thực tế của riêng lô hàng này."
          : "Công đoạn theo thứ tự dùng chung cho loại sản phẩm này."}{" "}
        Thay đổi chỉ được áp dụng khi nhấn lưu.
      </p>
      {rows.length === 0 ? (
        <p className={s.empty}>
          Chưa có {noun} nào. Thêm {noun} đầu tiên để người mua thấy hành trình
          làm ra sản phẩm.
        </p>
      ) : (
        <ol className={s.timeline}>
          {rows.map((row, i) => (
            <li key={row.key} className={s.item}>
              <span className={s.dot} aria-hidden="true">
                {i + 1}
              </span>
              <div className={s.card}>
                <header className={s.cardHead}>
                  <h3>
                    {(milestones ? row.title : row.name) ||
                      (milestones ? "Mốc " : "Công đoạn ") + (i + 1)}
                  </h3>
                  <div
                    className={s.tools}
                    role="group"
                    aria-label={"Sắp xếp " + noun + " " + (i + 1)}
                  >
                    <IconButton
                      label="Đưa lên trước"
                      disabled={i === 0 || mutation.pending}
                      onClick={() => move(i, -1)}
                    >
                      <ArrowUp size={16} />
                    </IconButton>
                    <IconButton
                      label="Đưa ra sau"
                      disabled={i === rows.length - 1 || mutation.pending}
                      onClick={() => move(i, 1)}
                    >
                      <ArrowDown size={16} />
                    </IconButton>
                    <IconButton
                      label="Bỏ mục này"
                      danger
                      disabled={mutation.pending}
                      onClick={() => setRemove(i)}
                    >
                      <Trash2 size={16} />
                    </IconButton>
                  </div>
                </header>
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
                    <div className={s.grid2}>
                      <Field
                        label="Ngày thực hiện"
                        type="date"
                        required
                        value={row.happenedOn || ""}
                        onChange={(e) =>
                          update(i, "happenedOn", e.target.value)
                        }
                      />
                      <Field
                        label="Công đoạn liên quan"
                        value={row.processStepId || ""}
                        onChange={(e) =>
                          update(i, "processStepId", e.target.value)
                        }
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
                    update(
                      i,
                      milestones ? "note" : "description",
                      e.target.value,
                    )
                  }
                />
                <MediaPicker
                  images={row.images}
                  onChange={(images) => update(i, "images", images)}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
      <button
        type="button"
        className={s.add}
        disabled={mutation.pending}
        onClick={() =>
          setRows([...rows, { key: newKey(), images: [] }])
        }
      >
        <Plus size={18} aria-hidden="true" />
        Thêm {milestones ? "mốc sản xuất" : "công đoạn"}
      </button>
      <Feedback mutation={mutation} />
      <div className={s.foot}>
        <Button type="submit" disabled={mutation.pending}>
          <Save size={18} aria-hidden="true" />
          {mutation.pending
            ? "Đang lưu…"
            : "Lưu " + (milestones ? "mốc sản xuất" : "quy trình")}
        </Button>
        <span>
          {rows.length} {noun}
        </span>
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

function IconButton({ label, danger, children, ...props }) {
  return (
    <button
      type="button"
      className={s.icon + (danger ? " " + s.danger : "")}
      aria-label={label}
      title={label}
      {...props}
    >
      {children}
    </button>
  );
}
