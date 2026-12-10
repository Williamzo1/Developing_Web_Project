import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useAuth } from "./Auth";
import { api } from "./api";
import { useApi, useMutation } from "./useApi";
import {
  ApiState,
  Button,
  Field,
  Confirm,
  Feedback,
  Notice,
  Gallery,
} from "./UI";
import { PortalHeading, Panel } from "./Portal";
import { statuses, money, date, dateTime } from "./format";
import s from "./QuoteDetail.module.css";
const flow = [
  "DRAFT",
  "SENT",
  "BIDDING",
  "ACCEPTED",
  "IN_PRODUCTION",
  "DELIVERED",
];
export default function QuoteDetail({ artisan = false }) {
  const { id } = useParams();
  const { actor } = useAuth();
  const navigate = useNavigate();
  const prefix =
    "/api/" +
    (artisan ? "artisan" : "buyer") +
    "/quote-requests/" +
    encodeURIComponent(id);
  const base = artisan ? "/xuong/yeu-cau" : "/mua-si/yeu-cau";
  const resource = useApi(prefix);
  const history = useApi(prefix + "/events");
  const mutation = useMutation();
  const [action, setAction] = useState(null);
  const [sort, setSort] = useState("price");
  const r = resource.data;
  // Nghệ nhân mở yêu cầu thì đánh dấu đã đọc để badge ở thanh bên giảm.
  useEffect(() => {
    if (!artisan || !r?.id) return;
    api("/api/artisan/quote-requests/" + r.id + "/read", { method: "POST" })
      .then(() => window.dispatchEvent(new Event("vcraft:badge")))
      .catch(() => {});
  }, [artisan, r?.id]);
  const quotes = (r?.quotes || []).filter(
    (q) => !artisan || q.workshopId === actor.workshop,
  );
  const mine = quotes[0];
  const accepted = quotes.find((q) => q.status === "ACCEPTED");
  async function act() {
    const selected = action;
    const result = await mutation.execute(
      () =>
        api(selected.path, {
          method: selected.method || "POST",
          body: selected.body,
        }),
      selected.success || "Đã cập nhật.",
    );
    if (result.ok) {
      setAction(null);
      if (selected.method === "DELETE") navigate(base);
      else {
        resource.reload();
        history.reload();
      }
    } else setAction(null);
  }
  const requestAction = (suffix, title, description, method) =>
    setAction({
      path: prefix + suffix,
      title,
      description,
      method,
      body: { version: r.version },
    });
  const sorted = [...quotes].sort(
    (a, b) =>
      Number(sort === "lead" ? a.leadTimeDays : a.unitPrice) -
      Number(sort === "lead" ? b.leadTimeDays : b.unitPrice),
  );
  return (
    <>
      <PortalHeading
        title={r?.title || "Chi tiết yêu cầu mua sỉ"}
        description="Theo dõi nội dung yêu cầu, báo giá và hành trình hợp tác."
      />
      <ApiState resource={resource}>
        {r && (
          <>
            <div className={s.progress} aria-label="Tiến trình yêu cầu">
              {flow.map((state, i) => (
                <span
                  key={state}
                  className={flow.indexOf(r.status) >= i ? s.done : ""}
                  aria-current={r.status === state ? "step" : void 0}
                >
                  {statuses[state]}
                </span>
              ))}
            </div>
            {r.status === "CANCELLED" && <Notice>Yêu cầu đã hủy.</Notice>}
            <Panel title="Thông tin yêu cầu">
              <dl className={s.spec}>
                <div>
                  <dt>Trạng thái</dt>
                  <dd>{statuses[r.status]}</dd>
                </div>
                <div>
                  <dt>Số lượng</dt>
                  <dd>
                    {r.quantity
                      ? r.quantity + " " + (r.unit || "")
                      : "Chưa nhập"}
                  </dd>
                </div>
                <div>
                  <dt>Thời điểm cần</dt>
                  <dd>{date(r.desiredBy)}</dd>
                </div>
                <div>
                  <dt>Hạn nhận báo giá</dt>
                  <dd>
                    {r.biddingDeadline
                      ? dateTime(r.biddingDeadline)
                      : "Không đặt hạn"}
                  </dd>
                </div>
                <div>
                  <dt>Hình thức</dt>
                  <dd>
                    {r.mode === "TARGETED"
                      ? "Chỉ định một xưởng"
                      : "Mở theo tag"}
                  </dd>
                </div>
              </dl>
              <h3>Yêu cầu kỹ thuật</h3>
              <p className="prose">{r.spec || "Chưa nhập"}</p>
              {r.note && (
                <>
                  <h3>Ghi chú</h3>
                  <p className="prose">{r.note}</p>
                </>
              )}
              {r.referenceImages?.length > 0 && (
                <>
                  <h3>Ảnh tham khảo</h3>
                  <Gallery
                    images={r.referenceImages}
                    title={"Ảnh tham khảo · " + (r.title || "yêu cầu")}
                  />
                </>
              )}
              {r.buyerContact && (
                <div className={s.contact}>
                  <h3>Thông tin liên hệ Buyer</h3>
                  <p>{r.buyerContact.name}</p>
                  {r.buyerContact.email && (
                    <p>
                      <a href={"mailto:" + r.buyerContact.email}>
                        {r.buyerContact.email}
                      </a>
                    </p>
                  )}
                  {r.buyerContact.phone && (
                    <p>
                      <a href={"tel:" + r.buyerContact.phone}>
                        {r.buyerContact.phone}
                      </a>
                    </p>
                  )}
                </div>
              )}
              {!artisan && r.status === "DRAFT" && (
                <div className="actions">
                  <Button to={base + "/" + r.id + "/sua"}>Sửa bản nháp</Button>
                  <Button
                    onClick={() =>
                      requestAction(
                        "/send",
                        "Gửi yêu cầu mua sỉ?",
                        "Sau khi gửi, nội dung yêu cầu không thể sửa. Kiểm tra lại nhu cầu và thông tin liên hệ.",
                      )
                    }
                    disabled={mutation.pending}
                  >
                    Gửi yêu cầu
                  </Button>
                  <Button
                    tone="brown"
                    onClick={() =>
                      requestAction(
                        "",
                        "Xóa bản nháp?",
                        "Bản nháp này sẽ bị xóa.",
                        "DELETE",
                      )
                    }
                  >
                    Xóa nháp
                  </Button>
                </div>
              )}
              {!artisan && ["SENT", "BIDDING"].includes(r.status) && (
                <Button
                  tone="brown"
                  onClick={() =>
                    requestAction(
                      "/cancel",
                      "Hủy yêu cầu?",
                      "Yêu cầu sẽ ngừng nhận báo giá. Bạn không thể hoàn tác thao tác này.",
                    )
                  }
                >
                  Hủy yêu cầu
                </Button>
              )}
              {artisan && accepted && r.status === "ACCEPTED" && (
                <Button
                  onClick={() =>
                    requestAction(
                      "/start-production",
                      "Bắt đầu sản xuất?",
                      "Thông báo tiến độ bắt đầu sản xuất cho Buyer.",
                    )
                  }
                >
                  Bắt đầu sản xuất
                </Button>
              )}
              {artisan && accepted && r.status === "IN_PRODUCTION" && (
                <Button
                  onClick={() =>
                    requestAction(
                      "/deliver",
                      "Xác nhận đã giao?",
                      "Cập nhật mốc đã giao hàng cho Buyer.",
                    )
                  }
                >
                  Xác nhận đã giao
                </Button>
              )}
            </Panel>
            <Feedback mutation={mutation} />
            {mutation.error?.status === 409 && (
              <Button
                tone="brown"
                onClick={() => {
                  resource.reload();
                  history.reload();
                }}
              >
                Tải lại dữ liệu mới nhất
              </Button>
            )}
            {mutation.error?.status === 403 && !artisan && (
              <Button to="/xac-thuc-email">Xác thực email</Button>
            )}
            {!artisan && r.status !== "DRAFT" && (
              <>
                <div className={s.compareHeading}>
                  <h2>Các báo giá dành cho bạn</h2>
                  <Field
                    label="So sánh theo"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <select>
                      <option value="price">Đơn giá thấp trước</option>
                      <option value="lead">
                        Thời gian hoàn thành ngắn trước
                      </option>
                    </select>
                  </Field>
                </div>
                {!quotes.length && (
                  <Notice>Chưa có báo giá từ các xưởng.</Notice>
                )}
                <div className={s.quoteGrid}>
                  {sorted.map((q) => (
                    <Panel key={q.id} title={q.workshopContact?.name || "Xưởng tham gia báo giá"}>
                      <p className="badge">
                        {statuses[q.status] || "Không được chọn"}
                      </p>
                      <dl>
                        <dt>Đơn giá</dt>
                        <dd>{money(q.unitPrice)}</dd>
                        <dt>Tổng giá</dt>
                        <dd>{money(q.totalPrice)}</dd>
                        <dt>Thời gian hoàn thành</dt>
                        <dd>{q.leadTimeDays} ngày</dd>
                      </dl>
                      <p className="prose">{q.note}</p>
                      {q.workshopContact && (
                        <>
                          <p>{q.workshopContact.name}</p>
                          {q.workshopContact.email && (
                            <p>
                              <a href={"mailto:" + q.workshopContact.email}>
                                {q.workshopContact.email}
                              </a>
                            </p>
                          )}
                          {q.workshopContact.phone && (
                            <p>
                              <a href={"tel:" + q.workshopContact.phone}>
                                {q.workshopContact.phone}
                              </a>
                            </p>
                          )}
                        </>
                      )}
                      {q.status === "SUBMITTED" &&
                        ["SENT", "BIDDING"].includes(r.status) && (
                          <Button
                            disabled={mutation.pending}
                            onClick={() =>
                              setAction({
                                path: prefix + "/quotes/" + q.id + "/accept",
                                title: "Chấp nhận báo giá này?",
                                description:
                                  "Chọn báo giá " +
                                  money(q.totalPrice) +
                                  " của " +
                                  (q.workshopContact?.name || "xưởng gửi báo giá") +
                                  ". Chỉ một báo giá được chọn; yêu cầu sẽ ngừng nhận báo giá.",
                                body: { version: q.version },
                              })
                            }
                          >
                            Chọn báo giá
                          </Button>
                        )}
                    </Panel>
                  ))}
                </div>
              </>
            )}
            {artisan && (
              <>
                <h2>Báo giá của xưởng</h2>
                {mine && (
                  <Panel>
                    <p className="badge">
                      {statuses[mine.status] || "Không được chọn"}
                    </p>
                    <p>
                      Đơn giá: <strong>{money(mine.unitPrice)}</strong> · Tổng
                      giá: <strong>{money(mine.totalPrice)}</strong>
                    </p>
                    <p>Hoàn thành trong {mine.leadTimeDays} ngày</p>
                    <p className="prose">{mine.note}</p>
                    {mine.status === "SUBMITTED" &&
                      ["SENT", "BIDDING"].includes(r.status) && (
                        <Button
                          tone="brown"
                          onClick={() =>
                            setAction({
                              path:
                                "/api/artisan/quotes/" + mine.id + "/withdraw",
                              title: "Rút báo giá?",
                              description:
                                "Buyer sẽ không thể chọn báo giá đã rút.",
                              body: { version: mine.version },
                            })
                          }
                        >
                          Rút báo giá
                        </Button>
                      )}
                  </Panel>
                )}
                {["SENT", "BIDDING"].includes(r.status) &&
                  (!mine ||
                    ["SUBMITTED", "WITHDRAWN"].includes(mine.status)) && (
                    <QuoteForm
                      key={mine?.id + "-" + mine?.version}
                      request={r}
                      quote={mine}
                      onSaved={() => {
                        resource.reload();
                        history.reload();
                      }}
                    />
                  )}
                {!mine && !["SENT", "BIDDING"].includes(r.status) && (
                  <Notice>Yêu cầu không còn nhận báo giá.</Notice>
                )}
                <p className="muted">
                  <small>
                    Bạn chỉ xem được báo giá của chính xưởng. Thông tin liên hệ
                    Buyer được hiển thị sau khi xưởng gửi báo giá.
                  </small>
                </p>
              </>
            )}
            <Panel title="Lịch sử yêu cầu">
              <ApiState resource={history} empty={history.data?.length === 0}>
                <ol className={s.history}>
                  {history.data?.map((event) => (
                    <li key={event.id}>
                      <strong>
                        {statuses[event.toStatus] || event.toStatus}
                      </strong>
                      <small>{dateTime(event.createdAt)}</small>
                      {event.note && <p>{event.note}</p>}
                    </li>
                  ))}
                </ol>
              </ApiState>
            </Panel>
            <Button tone="brown" to={base}>
              Về danh sách yêu cầu
            </Button>
          </>
        )}
      </ApiState>
      <Confirm
        open={!!action}
        title={action?.title}
        pending={mutation.pending}
        onClose={() => setAction(null)}
        onConfirm={act}
      >
        {action?.description}
      </Confirm>
    </>
  );
}
function QuoteForm({ request, quote, onSaved }) {
  const mutation = useMutation();
  const edit = quote?.status === "SUBMITTED";
  const expired =
    request.biddingDeadline &&
    new Date(request.biddingDeadline) <= /* @__PURE__ */ new Date();
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const r = await mutation.execute(
      () =>
        api(
          edit
            ? "/api/artisan/quotes/" + quote.id
            : "/api/artisan/quote-requests/" + request.id + "/quotes",
          {
            method: edit ? "PUT" : "POST",
            body: {
              version: quote?.version,
              unitPrice: Number(f.get("unitPrice")),
              leadTimeDays: Number(f.get("leadTimeDays")),
              note: f.get("note"),
            },
          },
        ),
      edit ? "Đã cập nhật báo giá." : "Đã gửi báo giá.",
    );
    if (r.ok) onSaved();
  }
  return !edit && expired ? (
    <Notice>Đã qua hạn nhận báo giá mới.</Notice>
  ) : (
    <Panel title={edit ? "Chỉnh sửa báo giá" : "Gửi báo giá"}>
      <form className="stack" onSubmit={submit}>
        <div className="form-grid">
          <Field
            label="Đơn giá (₫)"
            name="unitPrice"
            type="number"
            min="0.01"
            max="9999999999999.99"
            step="0.01"
            required
            defaultValue={quote?.unitPrice || ""}
            error={mutation.error?.fieldErrors?.unitPrice}
          />
          <Field
            label="Số ngày hoàn thành"
            name="leadTimeDays"
            type="number"
            min="1"
            max="3650"
            step="1"
            required
            defaultValue={quote?.leadTimeDays || ""}
            error={mutation.error?.fieldErrors?.leadTimeDays}
          />
        </div>
        <Field
          label="Ghi chú báo giá"
          name="note"
          multiline
          maxLength={2e3}
          defaultValue={quote?.note || ""}
        />
        <p className="muted">
          Tổng giá được tính từ đơn giá và số lượng yêu cầu.
        </p>
        <Feedback mutation={mutation} />
        {mutation.error?.status === 409 && (
          <Button tone="brown" onClick={onSaved}>
            Tải lại phiên bản mới
          </Button>
        )}
        <Button type="submit" disabled={mutation.pending}>
          {mutation.pending
            ? "Đang lưu…"
            : edit
              ? "Lưu báo giá"
              : "Gửi báo giá"}
        </Button>
      </form>
    </Panel>
  );
}
