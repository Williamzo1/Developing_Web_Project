import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Target,
  Radio,
  Check as CheckIcon,
  Save,
  Lock,
  Info,
  Store,
  Tag,
} from "lucide-react";
import { useApi, useMutation } from "./useApi";
import { api } from "./api";
import { items, nullable, date } from "./format";
import { useAuth } from "./Auth";
import { ApiState, Field, Button, Feedback } from "./UI";
import { PortalHeading } from "./Portal";
import { EmptyState } from "./PortalKit";
import MediaPicker from "./MediaPicker";
import s from "./QuoteEditor.module.css";

export default function QuoteEditor() {
  const { id } = useParams();
  const resource = useApi(id ? "/api/buyer/quote-requests/" + id : null);
  const categories = useApi("/api/quote-categories");
  const tags = useApi("/api/quote-tags");
  const workshops = useApi("/api/workshops", { all: true });
  const back = id ? "/mua-si/yeu-cau/" + id : "/mua-si/yeu-cau";
  return (
    <>
      <PortalHeading
        back={[back, id ? "Chi tiết yêu cầu" : "Yêu cầu của bạn"]}
        eyebrow={id ? "Bản nháp #" + id : "Yêu cầu mới"}
        title={id ? "Sửa yêu cầu mua sỉ" : "Tạo yêu cầu mua sỉ"}
        description="Mô tả nhu cầu một lần, các xưởng phù hợp sẽ gửi báo giá riêng cho bạn. Có thể lưu nháp khi chưa đủ thông tin."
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

const units = ["chiếc", "bộ", "đôi", "hộp"];
const toLocalInput = (iso) =>
  iso
    ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 6e4)
        .toISOString()
        .slice(0, 16)
    : "";
const filled = (v) => v != null && String(v).trim() !== "";

function Editor({ initial, categories = [], tags = [], workshops = [] }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { actor } = useAuth();
  const mutation = useMutation();
  const formRef = useRef();
  const [mode, setMode] = useState(
    initial?.mode || (params.get("xuong") ? "TARGETED" : "OPEN"),
  );
  const [tagIds, setTagIds] = useState(initial?.tagIds || []);
  const [references, setReferences] = useState(initial?.referenceImages || []);
  const [values, setValues] = useState({});
  const matched = workshops.find((w) => w.slug === params.get("xuong"));
  const locked = initial && initial.status !== "DRAFT";
  // Liên hệ: bản nháp dùng dữ liệu đã lưu; yêu cầu mới điền sẵn từ tài khoản.
  const contact = initial
    ? initial.buyerContact || {}
    : {
        name: actor.displayName || "",
        email: actor.email || "",
        phone: actor.phone || "",
      };
  // Đọc lại giá trị biểu mẫu sau mỗi lần nhập để cập nhật tóm tắt.
  const sync = () => {
    if (formRef.current)
      setValues(Object.fromEntries(new FormData(formRef.current)));
  };
  useEffect(sync, [mode]);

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

  if (locked)
    return (
      <EmptyState
        icon={Lock}
        title="Yêu cầu đã gửi không sửa được"
        action={
          <Button to={"/mua-si/yeu-cau/" + initial.id}>
            Xem chi tiết và báo giá
          </Button>
        }
      >
        Sau khi gửi, nội dung được giữ nguyên để các xưởng báo giá trên cùng một
        yêu cầu.
      </EmptyState>
    );

  // Điều kiện gửi lấy theo QuoteRequestService.send ở backend.
  const today = new Date().toISOString().slice(0, 10);
  const v = values;
  const checks = [
    ["Tiêu đề", filled(v.title)],
    ["Phân loại", filled(v.categoryId)],
    ["Số lượng và đơn vị", filled(v.quantity) && filled(v.unit)],
    ["Yêu cầu kỹ thuật", filled(v.spec)],
    [
      "Ngày cần hàng, từ hôm nay trở đi",
      filled(v.desiredBy) && v.desiredBy >= today,
    ],
    [
      mode === "TARGETED" ? "Chọn một xưởng" : "Chọn ít nhất một tag",
      mode === "TARGETED" ? filled(v.targetWorkshopId) : tagIds.length > 0,
    ],
    [
      "Tên liên hệ và email hoặc điện thoại",
      filled(v.buyerContactName) &&
        (filled(v.buyerContactEmail) || filled(v.buyerContactPhone)),
    ],
  ];
  if (filled(v.biddingDeadline))
    checks.push([
      "Hạn nhận báo giá ở tương lai",
      new Date(v.biddingDeadline) > new Date(),
    ]);
  const ready = checks.filter(([, ok]) => ok).length;
  const category = categories.find(
    (c) => String(c.id) === String(v.categoryId),
  );
  const target = workshops.find(
    (w) => String(w.id) === String(v.targetWorkshopId),
  );

  return (
    <form
      ref={formRef}
      onSubmit={save}
      onInput={sync}
      onChange={sync}
      className={s.layout}
    >
      <div className={s.steps}>
        <Step n={1} title="Gửi cho ai?">
          <div className={s.modes} role="radiogroup" aria-label="Hình thức gửi">
            {[
              [
                "TARGETED",
                Target,
                "Chỉ định một xưởng",
                "Bạn đã biết xưởng muốn làm. Chỉ xưởng đó nhận và báo giá.",
              ],
              [
                "OPEN",
                Radio,
                "Mở cho các xưởng phù hợp",
                "Mọi xưởng có sản phẩm cùng tag đều có thể báo giá để bạn so sánh.",
              ],
            ].map(([key, Icon, title, text]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={mode === key}
                className={s.mode}
                onClick={() => setMode(key)}
              >
                <span className={s.modeIcon} aria-hidden="true">
                  <Icon size={22} strokeWidth={1.8} />
                </span>
                <span className={s.modeText}>
                  <strong>{title}</strong>
                  <small>{text}</small>
                </span>
                <span className={s.radio} aria-hidden="true">
                  {mode === key && <CheckIcon size={14} strokeWidth={3} />}
                </span>
              </button>
            ))}
          </div>
          {mode === "TARGETED" ? (
            <Field
              label="Xưởng nhận yêu cầu"
              name="targetWorkshopId"
              defaultValue={val("targetWorkshopId", matched?.id || "")}
              error={fe("targetWorkshopId")}
              hint="Chỉ các xưởng đã được Ban quản lý duyệt."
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
          ) : (
            <fieldset className={s.tagSet}>
              <legend>
                Loại sản phẩm (tag) <span>· chọn một hoặc nhiều</span>
              </legend>
              <div className={s.chips}>
                {tags.map((t) => {
                  const on = tagIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={on}
                      className={s.chip}
                      onClick={() =>
                        setTagIds(
                          on
                            ? tagIds.filter((id) => id !== t.id)
                            : [...tagIds, t.id],
                        )
                      }
                    >
                      {on && (
                        <CheckIcon
                          size={14}
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                      )}
                      {t.name}
                    </button>
                  );
                })}
              </div>
              {fe("tagIds") && (
                <small className={s.error}>{fe("tagIds")}</small>
              )}
            </fieldset>
          )}
        </Step>

        <Step n={2} title="Bạn cần gì?">
          <Field
            label="Tiêu đề yêu cầu"
            name="title"
            defaultValue={val("title", params.get("tieu-de") || "")}
            maxLength={160}
            placeholder="Ví dụ: Bộ ấm chén men rạn cho chuỗi trà quán"
            error={fe("title")}
          />
          <div className={s.grid3}>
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
            <div>
              <Field
                label="Đơn vị"
                name="unit"
                defaultValue={val("unit")}
                maxLength={40}
                list="quote-units"
                error={fe("unit")}
              />
              <datalist id="quote-units">
                {units.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </div>
          </div>
          <Field
            label="Yêu cầu kỹ thuật"
            name="spec"
            multiline
            rows={5}
            defaultValue={val("spec")}
            maxLength={4e3}
            placeholder="Chất liệu, kích thước, màu men, hoa văn, in logo, cách đóng gói…"
            error={fe("spec")}
          />
          <MediaPicker
            label="Ảnh tham khảo (tùy chọn)"
            images={references}
            onChange={(next) => setReferences(next.slice(0, 10))}
          />
          <p className={s.note}>
            <Lock size={14} aria-hidden="true" />
            Ảnh tham khảo chỉ hiển thị cho xưởng nhận yêu cầu, không công khai
            trên website.
          </p>
        </Step>

        <Step n={3} title="Thời hạn">
          <div className={s.grid2}>
            <Field
              label="Cần hàng trước ngày"
              name="desiredBy"
              type="date"
              defaultValue={val("desiredBy")}
              error={fe("desiredBy")}
            />
            <Field
              label="Hạn nhận báo giá (tùy chọn)"
              name="biddingDeadline"
              type="datetime-local"
              defaultValue={toLocalInput(initial?.biddingDeadline)}
              hint="Để trống nếu muốn nhận báo giá tới khi bạn chọn."
              error={fe("biddingDeadline")}
            />
          </div>
        </Step>

        <Step n={4} title="Liên hệ và ghi chú">
          <div className={s.gridContact}>
            <Field
              label="Người liên hệ"
              name="buyerContactName"
              defaultValue={contact.name || ""}
              maxLength={160}
              error={fe("buyerContactName")}
            />
            <Field
              label="Email"
              name="buyerContactEmail"
              type="email"
              defaultValue={contact.email || ""}
              maxLength={254}
              error={fe("buyerContactEmail")}
            />
            <Field
              label="Điện thoại"
              name="buyerContactPhone"
              type="tel"
              defaultValue={contact.phone || ""}
              error={fe("buyerContactPhone")}
            />
          </div>
          <p className={s.note}>
            <Info size={14} aria-hidden="true" />
            Xưởng chỉ thấy thông tin liên hệ sau khi đã gửi báo giá cho bạn.
          </p>
          <Field
            label="Ghi chú thêm (tùy chọn)"
            name="note"
            multiline
            rows={3}
            defaultValue={val("note")}
            maxLength={2e3}
            placeholder="Địa điểm giao, yêu cầu hóa đơn, mẫu thử…"
            error={fe("note")}
          />
        </Step>
      </div>

      <aside className={s.summary}>
        <div className={s.summaryCard}>
          <p className={s.summaryEyebrow}>Tóm tắt</p>
          <h2>{filled(v.title) ? v.title : "Yêu cầu chưa có tiêu đề"}</h2>
          <dl className={s.summaryFacts}>
            <div>
              <dt>Gửi tới</dt>
              <dd>
                {mode === "TARGETED" ? (
                  <>
                    <Store size={14} aria-hidden="true" />
                    {target ? target.name : "Chưa chọn xưởng"}
                  </>
                ) : (
                  <>
                    <Tag size={14} aria-hidden="true" />
                    {tagIds.length ? tagIds.length + " tag" : "Chưa chọn tag"}
                  </>
                )}
              </dd>
            </div>
            <div>
              <dt>Số lượng</dt>
              <dd>
                {filled(v.quantity) ? v.quantity + " " + (v.unit || "") : "—"}
              </dd>
            </div>
            <div>
              <dt>Phân loại</dt>
              <dd>{category ? category.name : "—"}</dd>
            </div>
            <div>
              <dt>Cần trước</dt>
              <dd>{filled(v.desiredBy) ? date(v.desiredBy) : "—"}</dd>
            </div>
            <div>
              <dt>Ảnh tham khảo</dt>
              <dd>{references.length || "Không có"}</dd>
            </div>
          </dl>
          <div className={s.ready}>
            <div className={s.readyHead}>
              <strong>Đủ điều kiện để gửi</strong>
              <span>
                {ready}/{checks.length}
              </span>
            </div>
            <div className={s.meter} aria-hidden="true">
              <span style={{ width: (ready / checks.length) * 100 + "%" }} />
            </div>
            <ul>
              {checks.map(([label, ok]) => (
                <li key={label} className={ok ? s.ok : ""}>
                  <span className={s.tick} aria-hidden="true">
                    {ok && <CheckIcon size={12} strokeWidth={3} />}
                  </span>
                  {label}
                  <span className="sr-only">
                    {ok ? " (đã đủ)" : " (còn thiếu)"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <Feedback mutation={mutation} />
          {mutation.error?.status === 403 && (
            <Button tone="brown" to="/xac-thuc-email">
              Xác thực email
            </Button>
          )}
          <Button
            type="submit"
            disabled={mutation.pending}
            className={s.submit}
          >
            <Save size={18} aria-hidden="true" />
            {mutation.pending ? "Đang lưu…" : "Lưu nháp"}
          </Button>
          <p className={s.flow}>
            {ready === checks.length
              ? "Đã đủ thông tin. Lưu nháp rồi bấm Gửi yêu cầu ở trang chi tiết."
              : "Có thể lưu nháp khi chưa đủ. Khi đủ, bấm Gửi yêu cầu ở trang chi tiết."}
          </p>
        </div>
      </aside>
    </form>
  );
}

function Step({ n, title, children }) {
  return (
    <section className={s.step} aria-labelledby={"step-" + n}>
      <header className={s.stepHead}>
        <span className={s.stepNo} aria-hidden="true">
          {n}
        </span>
        <h2 id={"step-" + n}>{title}</h2>
      </header>
      <div className={s.stepBody}>{children}</div>
    </section>
  );
}
