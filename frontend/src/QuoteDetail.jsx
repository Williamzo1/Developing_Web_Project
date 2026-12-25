import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Package,
  CalendarDays,
  Hourglass,
  Target,
  Radio,
  Mail,
  Phone,
  UserRound,
  Store,
  Send,
  PencilLine,
  Trash2,
  XCircle,
  Hammer,
  Truck,
  Trophy,
  Zap,
  BadgeDollarSign,
  CheckCircle2,
  Lock,
  RotateCcw,
  Undo2,
  Inbox,
} from "lucide-react";
import { useAuth } from "./Auth";
import { api } from "./api";
import { LIVE, useApi, useMutation } from "./useApi";
import { ApiState, Button, Field, Confirm, Feedback, Gallery } from "./UI";
import { PortalHeading } from "./Portal";
import {
  StatusBadge,
  QuoteProgress,
  EmptyState,
  deadlineText,
} from "./PortalKit";
import { statuses, money, date, dateTime } from "./format";
import s from "./QuoteDetail.module.css";

const OPEN = ["SENT", "BIDDING"];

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
  // Báo giá/trạng thái mới tự hiện. Khi xưởng đang nhập dở báo giá thì tạm ngừng để
  // không mất chữ; nếu yêu cầu đã đổi, lúc gửi backend trả 409 kèm nút tải lại.
  const typing = useRef(false);
  const live = { every: LIVE, paused: () => typing.current };
  const resource = useApi(prefix, live);
  const history = useApi(prefix + "/events", live);
  const mutation = useMutation();
  const [action, setAction] = useState(null);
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
  useEffect(() => {
    typing.current = false;
  }, [prefix]);
  const reload = () => {
    typing.current = false;
    resource.reload();
    history.reload();
  };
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
    setAction(null);
    if (result.ok) {
      if (selected.method === "DELETE") navigate(base);
      else reload();
    }
  }
  const requestAction = (suffix, title, description, method) =>
    setAction({
      path: prefix + suffix,
      title,
      description,
      method,
      body: { version: r.version },
    });

  // Nút thao tác trên yêu cầu, đặt ở đầu trang.
  const actions = r && (
    <>
      {!artisan && r.status === "DRAFT" && (
        <>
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
            <Trash2 size={18} aria-hidden="true" />
            Xóa nháp
          </Button>
          <Button tone="brown" to={base + "/" + r.id + "/sua"}>
            <PencilLine size={18} aria-hidden="true" />
            Sửa bản nháp
          </Button>
          <Button
            disabled={mutation.pending}
            onClick={() =>
              requestAction(
                "/send",
                "Gửi yêu cầu mua sỉ?",
                "Sau khi gửi, nội dung yêu cầu không thể sửa. Kiểm tra lại nhu cầu và thông tin liên hệ.",
              )
            }
          >
            <Send size={18} aria-hidden="true" />
            Gửi yêu cầu
          </Button>
        </>
      )}
      {!artisan && OPEN.includes(r.status) && (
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
          <XCircle size={18} aria-hidden="true" />
          Hủy yêu cầu
        </Button>
      )}
      {artisan && accepted && r.status === "ACCEPTED" && (
        <Button
          onClick={() =>
            requestAction(
              "/start-production",
              "Bắt đầu sản xuất?",
              "Người mua sẽ thấy yêu cầu chuyển sang Đang sản xuất.",
            )
          }
        >
          <Hammer size={18} aria-hidden="true" />
          Bắt đầu sản xuất
        </Button>
      )}
      {artisan && accepted && r.status === "IN_PRODUCTION" && (
        <Button
          onClick={() =>
            requestAction(
              "/deliver",
              "Xác nhận đã giao?",
              "Người mua sẽ thấy yêu cầu chuyển sang Đã giao.",
            )
          }
        >
          <Truck size={18} aria-hidden="true" />
          Xác nhận đã giao
        </Button>
      )}
    </>
  );

  return (
    <>
      <PortalHeading
        back={[base, artisan ? "Yêu cầu & báo giá" : "Yêu cầu của bạn"]}
        eyebrow={
          r
            ? "Yêu cầu #" +
              r.id +
              " · " +
              (r.mode === "TARGETED" ? "Gửi riêng xưởng" : "Gửi theo tag")
            : "Yêu cầu mua sỉ"
        }
        title={r?.title || "Chi tiết yêu cầu mua sỉ"}
      >
        {actions}
      </PortalHeading>
      <ApiState resource={resource}>
        {r && (
          <>
            <section className={s.statusCard}>
              <div className={s.statusTop}>
                <StatusBadge status={r.status} />
                {OPEN.includes(r.status) && r.biddingDeadline && (
                  <span className={s.deadline}>
                    <Hourglass size={16} aria-hidden="true" />
                    {deadlineText(r.biddingDeadline)} · hạn{" "}
                    {dateTime(r.biddingDeadline)}
                  </span>
                )}
                <span className={s.updated}>
                  Cập nhật {dateTime(r.updatedAt)}
                </span>
              </div>
              <QuoteProgress status={r.status} />
              <p className={s.next}>{nextStep(r, artisan, quotes, mine)}</p>
            </section>
            <Feedback mutation={mutation} />
            {mutation.error?.status === 409 && (
              <Button tone="brown" onClick={reload}>
                <RotateCcw size={18} aria-hidden="true" />
                Tải lại dữ liệu mới nhất
              </Button>
            )}
            {mutation.error?.status === 403 && !artisan && (
              <Button to="/xac-thuc-email">Xác thực email</Button>
            )}
            <div className={s.layout}>
              <div className={s.mainCol}>
                {artisan ? (
                  <ArtisanQuote
                    request={r}
                    mine={mine}
                    onSaved={reload}
                    onTyping={() => {
                      typing.current = true;
                    }}
                    onWithdraw={() =>
                      setAction({
                        path: "/api/artisan/quotes/" + mine.id + "/withdraw",
                        title: "Rút báo giá?",
                        description:
                          "Người mua sẽ không chọn được báo giá đã rút. Bạn có thể gửi lại khi yêu cầu còn mở.",
                        body: { version: mine.version },
                      })
                    }
                  />
                ) : (
                  <BuyerQuotes
                    request={r}
                    quotes={quotes}
                    pending={mutation.pending}
                    onAccept={(q) =>
                      setAction({
                        path: prefix + "/quotes/" + q.id + "/accept",
                        title: "Chọn báo giá này?",
                        description:
                          "Chọn báo giá " +
                          money(q.totalPrice) +
                          " của " +
                          (q.workshopContact?.name || "xưởng gửi báo giá") +
                          ". Chỉ một báo giá được chọn; các báo giá khác sẽ chuyển sang Không được chọn và yêu cầu ngừng nhận báo giá.",
                        body: { version: q.version },
                      })
                    }
                  />
                )}
                <Timeline resource={history} />
              </div>
              <aside className={s.sideCol}>
                <RequestFacts request={r} />
                {artisan && r.buyerContact && (
                  <section className={s.card}>
                    <h2 className={s.cardTitle}>Liên hệ người mua</h2>
                    <Contact contact={r.buyerContact} icon={UserRound} />
                  </section>
                )}
                <p className={s.privacy}>
                  <Lock size={16} aria-hidden="true" />
                  {artisan
                    ? "Bạn chỉ xem được báo giá của chính xưởng. Liên hệ người mua hiện sau khi xưởng gửi báo giá."
                    : "Chỉ bạn xem được các báo giá này. Các xưởng không thấy giá của nhau."}
                </p>
              </aside>
            </div>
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

// Một câu nói rõ bước tiếp theo cho người đang xem.
function nextStep(r, artisan, quotes, mine) {
  const n = quotes.filter((q) => q.status === "SUBMITTED").length;
  if (artisan) {
    if (OPEN.includes(r.status))
      return mine?.status === "SUBMITTED"
        ? "Đã gửi báo giá. Bạn vẫn sửa hoặc rút được cho tới khi người mua chọn."
        : "Yêu cầu đang mở. Gửi báo giá để người mua so sánh.";
    if (r.status === "ACCEPTED")
      return mine?.status === "ACCEPTED"
        ? "Người mua đã chọn báo giá của xưởng. Bấm Bắt đầu sản xuất khi vào việc."
        : "Người mua đã chọn báo giá khác.";
    if (r.status === "IN_PRODUCTION")
      return "Đang sản xuất. Bấm Xác nhận đã giao khi đã giao hàng.";
    if (r.status === "DELIVERED") return "Đã giao hàng. Yêu cầu hoàn tất.";
    return "Yêu cầu đã hủy.";
  }
  switch (r.status) {
    case "DRAFT":
      return "Đây là bản nháp, các xưởng chưa thấy. Kiểm tra rồi bấm Gửi yêu cầu.";
    case "SENT":
      return "Đã gửi tới các xưởng phù hợp. Đang chờ báo giá đầu tiên.";
    case "BIDDING":
      return "Đã có " + n + " báo giá. So sánh bên dưới rồi chọn một xưởng.";
    case "ACCEPTED":
      return "Bạn đã chọn một báo giá. Chờ xưởng bắt đầu sản xuất.";
    case "IN_PRODUCTION":
      return "Xưởng đang sản xuất đơn của bạn.";
    case "DELIVERED":
      return "Xưởng đã xác nhận giao hàng. Yêu cầu hoàn tất.";
    default:
      return "Yêu cầu đã hủy, không nhận thêm báo giá.";
  }
}

function RequestFacts({ request: r }) {
  const facts = [
    [
      Package,
      "Số lượng",
      r.quantity ? r.quantity + " " + (r.unit || "") : "Chưa nhập",
    ],
    [
      CalendarDays,
      "Cần trước ngày",
      r.desiredBy ? date(r.desiredBy) : "Không đặt",
    ],
    [
      Hourglass,
      "Hạn nhận báo giá",
      r.biddingDeadline ? dateTime(r.biddingDeadline) : "Không đặt hạn",
    ],
    [
      r.mode === "TARGETED" ? Target : Radio,
      "Hình thức",
      r.mode === "TARGETED" ? "Chỉ định một xưởng" : "Mở cho xưởng cùng tag",
    ],
  ];
  return (
    <section className={s.card}>
      <h2 className={s.cardTitle}>Thông tin yêu cầu</h2>
      <dl className={s.facts}>
        {facts.map(([Icon, label, value]) => (
          <div key={label}>
            <span className={s.factIcon} aria-hidden="true">
              <Icon size={18} strokeWidth={1.8} />
            </span>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className={s.subTitle}>Yêu cầu kỹ thuật</h3>
      <p className={`prose ${s.text}`}>{r.spec || "Chưa nhập"}</p>
      {r.note && (
        <>
          <h3 className={s.subTitle}>Ghi chú</h3>
          <p className={`prose ${s.text}`}>{r.note}</p>
        </>
      )}
      {r.referenceImages?.length > 0 && (
        <>
          <h3 className={s.subTitle}>
            Ảnh tham khảo ({r.referenceImages.length})
          </h3>
          <Gallery
            images={r.referenceImages}
            title={"Ảnh tham khảo · " + (r.title || "yêu cầu")}
          />
        </>
      )}
    </section>
  );
}

function Contact({ contact, icon: Icon }) {
  return (
    <ul className={s.contact}>
      <li>
        <Icon size={16} aria-hidden="true" />
        <strong>{contact.name || "—"}</strong>
      </li>
      {contact.email && (
        <li>
          <Mail size={16} aria-hidden="true" />
          <a href={"mailto:" + contact.email}>{contact.email}</a>
        </li>
      )}
      {contact.phone && (
        <li>
          <Phone size={16} aria-hidden="true" />
          <a href={"tel:" + contact.phone}>{contact.phone}</a>
        </li>
      )}
    </ul>
  );
}

const sortModes = [
  ["price", "Đơn giá thấp"],
  ["lead", "Làm nhanh"],
];

// Câu tóm tắt số báo giá: đã chọn, đang chờ chọn, đã rút.
function summaryText(quotes) {
  if (!quotes.length) return "Chưa có xưởng nào gửi báo giá.";
  if (quotes.some((q) => q.status === "ACCEPTED"))
    return "Bạn đã chọn 1 trong " + quotes.length + " báo giá.";
  const waiting = quotes.filter((q) => q.status === "SUBMITTED").length;
  const withdrawn = quotes.filter((q) => q.status === "WITHDRAWN").length;
  return (
    waiting +
    " báo giá đang chờ bạn chọn" +
    (withdrawn ? ", " + withdrawn + " báo giá đã rút." : ".")
  );
}

function BuyerQuotes({ request: r, quotes, pending, onAccept }) {
  const [sort, setSort] = useState("price");
  if (r.status === "DRAFT")
    return (
      <EmptyState icon={Send} title="Chưa gửi yêu cầu">
        Báo giá từ các xưởng sẽ hiện ở đây sau khi bạn gửi yêu cầu.
      </EmptyState>
    );
  const live = quotes.filter((q) => q.status !== "WITHDRAWN");
  const key = (q, mode) =>
    Number(mode === "lead" ? q.leadTimeDays : q.unitPrice);
  const best = (mode) =>
    live.length > 1
      ? live.reduce((a, b) => (key(b, mode) < key(a, mode) ? b : a)).id
      : null;
  const cheapest = best("price");
  const fastest = best("lead");
  const sorted = [...quotes].sort((a, b) => {
    // Báo giá được chọn luôn đứng đầu; báo giá đã rút xuống cuối.
    const rank = (q) =>
      q.status === "ACCEPTED" ? 0 : q.status === "WITHDRAWN" ? 2 : 1;
    return rank(a) - rank(b) || key(a, sort) - key(b, sort);
  });
  const canAccept = OPEN.includes(r.status);
  return (
    <section>
      <div className={s.sectionHead}>
        <div>
          <h2>Báo giá nhận được</h2>
          <p className={s.sectionLead}>{summaryText(quotes)}</p>
        </div>
        {quotes.length > 1 && (
          <div
            className={s.segmented}
            role="group"
            aria-label="Sắp xếp báo giá"
          >
            <span>Sắp xếp</span>
            {sortModes.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={sort === value}
                onClick={() => setSort(value)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {quotes.length === 0 ? (
        <EmptyState icon={Inbox} title="Đang chờ báo giá">
          {r.biddingDeadline
            ? deadlineText(r.biddingDeadline) +
              ". Các xưởng phù hợp sẽ gửi báo giá trước hạn."
            : "Các xưởng phù hợp sẽ gửi báo giá trong thời gian tới."}
        </EmptyState>
      ) : (
        <ol className={s.quotes}>
          {sorted.map((q) => {
            const chosen = q.status === "ACCEPTED";
            const out = ["WITHDRAWN", "NOT_SELECTED", "REJECTED"].includes(
              q.status,
            );
            return (
              <li
                key={q.id}
                className={`${s.quote} ${chosen ? s.quoteChosen : ""} ${out ? s.quoteOut : ""}`}
              >
                <div className={s.quoteHead}>
                  <span className={s.workshopMark} aria-hidden="true">
                    <Store size={20} strokeWidth={1.8} />
                  </span>
                  <div className={s.quoteWho}>
                    <h3>
                      {q.workshopContact?.name || "Xưởng tham gia báo giá"}
                    </h3>
                    <p>Gửi {dateTime(q.createdAt)}</p>
                  </div>
                  <div className={s.tags}>
                    {chosen && (
                      <span className={`${s.tag} ${s.tagChosen}`}>
                        <CheckCircle2 size={14} aria-hidden="true" />
                        Bạn đã chọn
                      </span>
                    )}
                    {!out && !chosen && q.id === cheapest && (
                      <span className={s.tag}>
                        <Trophy size={14} aria-hidden="true" />
                        Giá tốt nhất
                      </span>
                    )}
                    {!out && !chosen && q.id === fastest && (
                      <span className={s.tag}>
                        <Zap size={14} aria-hidden="true" />
                        Nhanh nhất
                      </span>
                    )}
                    {!chosen && <StatusBadge status={q.status} />}
                  </div>
                </div>
                <dl className={s.numbers}>
                  <div>
                    <dt>Đơn giá</dt>
                    <dd>{money(q.unitPrice)}</dd>
                  </div>
                  <div>
                    <dt>Tổng tiền</dt>
                    <dd className={s.total}>{money(q.totalPrice)}</dd>
                  </div>
                  <div>
                    <dt>Hoàn thành trong</dt>
                    <dd>{q.leadTimeDays} ngày</dd>
                  </div>
                </dl>
                {q.note && <p className={s.quoteNote}>“{q.note}”</p>}
                {(q.workshopContact?.email ||
                  q.workshopContact?.phone ||
                  (canAccept && q.status === "SUBMITTED")) && (
                  <div className={s.quoteFoot}>
                    {q.workshopContact &&
                    (q.workshopContact.email || q.workshopContact.phone) ? (
                      <Contact contact={q.workshopContact} icon={Store} />
                    ) : (
                      <span />
                    )}
                    {canAccept && q.status === "SUBMITTED" && (
                      <Button disabled={pending} onClick={() => onAccept(q)}>
                        <CheckCircle2 size={18} aria-hidden="true" />
                        Chọn báo giá này
                      </Button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function ArtisanQuote({ request: r, mine, onSaved, onTyping, onWithdraw }) {
  const open = OPEN.includes(r.status);
  const canEdit =
    open && (!mine || ["SUBMITTED", "WITHDRAWN"].includes(mine.status));
  return (
    <section>
      <div className={s.sectionHead}>
        <div>
          <h2>Báo giá của xưởng</h2>
          <p className={s.sectionLead}>
            Người mua so sánh đơn giá, tổng tiền và thời gian hoàn thành giữa
            các xưởng.
          </p>
        </div>
      </div>
      {mine && (
        <div
          className={`${s.quote} ${mine.status === "ACCEPTED" ? s.quoteChosen : ""}`}
        >
          <div className={s.quoteHead}>
            <span className={s.workshopMark} aria-hidden="true">
              <BadgeDollarSign size={20} strokeWidth={1.8} />
            </span>
            <div className={s.quoteWho}>
              <h3>Báo giá đã gửi</h3>
              <p>Cập nhật {dateTime(mine.updatedAt || mine.createdAt)}</p>
            </div>
            <div className={s.tags}>
              {mine.status === "ACCEPTED" ? (
                <span className={`${s.tag} ${s.tagChosen}`}>
                  <CheckCircle2 size={14} aria-hidden="true" />
                  Được người mua chọn
                </span>
              ) : (
                <StatusBadge status={mine.status} />
              )}
            </div>
          </div>
          <dl className={s.numbers}>
            <div>
              <dt>Đơn giá</dt>
              <dd>{money(mine.unitPrice)}</dd>
            </div>
            <div>
              <dt>Tổng tiền</dt>
              <dd className={s.total}>{money(mine.totalPrice)}</dd>
            </div>
            <div>
              <dt>Hoàn thành trong</dt>
              <dd>{mine.leadTimeDays} ngày</dd>
            </div>
          </dl>
          {mine.note && <p className={s.quoteNote}>“{mine.note}”</p>}
          {mine.status === "SUBMITTED" && open && (
            <div className={s.quoteFoot}>
              <span />
              <Button tone="brown" onClick={onWithdraw}>
                <Undo2 size={18} aria-hidden="true" />
                Rút báo giá
              </Button>
            </div>
          )}
        </div>
      )}
      {canEdit && (
        <QuoteForm
          key={mine?.id + "-" + mine?.version}
          request={r}
          quote={mine}
          onSaved={onSaved}
          onTyping={onTyping}
        />
      )}
      {!mine && !open && (
        <EmptyState icon={Lock} title="Yêu cầu không còn nhận báo giá">
          Yêu cầu đã {r.status === "CANCELLED" ? "bị hủy" : "chọn được xưởng"}{" "}
          trước khi xưởng gửi báo giá.
        </EmptyState>
      )}
    </section>
  );
}

function Timeline({ resource }) {
  return (
    <section className={s.timelineWrap}>
      <h2 className={s.timelineTitle}>Lịch sử</h2>
      <ApiState resource={resource} empty={resource.data?.length === 0}>
        <ol className={s.timeline}>
          {[...(resource.data || [])].reverse().map((event, i) => (
            <li key={event.id} className={i === 0 ? s.latest : ""}>
              <span className={s.dot} aria-hidden="true" />
              <div>
                <strong>
                  {event.fromStatus
                    ? (statuses[event.fromStatus] || event.fromStatus) + " → "
                    : ""}
                  {statuses[event.toStatus] || event.toStatus}
                </strong>
                <time dateTime={event.createdAt}>
                  {dateTime(event.createdAt)}
                </time>
                {event.note && (
                  <p>{event.note.replace(/^Buyer /, "Người mua ")}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </ApiState>
    </section>
  );
}

function QuoteForm({ request, quote, onSaved, onTyping }) {
  const mutation = useMutation();
  const edit = quote?.status === "SUBMITTED";
  const [unitPrice, setUnitPrice] = useState(quote?.unitPrice ?? "");
  const expired =
    request.biddingDeadline && new Date(request.biddingDeadline) <= new Date();
  const preview =
    unitPrice !== "" && request.quantity
      ? Number(unitPrice) * request.quantity
      : null;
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
  if (!edit && expired)
    return (
      <EmptyState icon={Hourglass} title="Đã qua hạn nhận báo giá">
        Yêu cầu này không nhận báo giá mới nữa.
      </EmptyState>
    );
  return (
    <section className={s.formCard}>
      <h3>
        {edit ? "Sửa báo giá" : quote ? "Gửi lại báo giá" : "Gửi báo giá"}
      </h3>
      <form className="stack" onSubmit={submit} onInput={onTyping}>
        <div className={s.formGrid}>
          <Field
            label="Đơn giá (₫)"
            name="unitPrice"
            type="number"
            min="0.01"
            max="9999999999999.99"
            step="0.01"
            required
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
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
          <div className={s.preview} aria-live="polite">
            <span>Tổng tiền tạm tính</span>
            <strong>{preview != null ? money(preview) : "—"}</strong>
            <small>
              {request.quantity
                ? "Đơn giá × " + request.quantity + " " + (request.unit || "")
                : "Yêu cầu chưa có số lượng"}
            </small>
          </div>
        </div>
        <Field
          label="Ghi chú cho người mua"
          name="note"
          multiline
          maxLength={2e3}
          defaultValue={quote?.note || ""}
          hint="Men, kích thước, đóng gói, điều kiện giao hàng…"
        />
        <Feedback mutation={mutation} />
        <div className={s.formActions}>
          {mutation.error?.status === 409 && (
            <Button tone="brown" onClick={onSaved}>
              <RotateCcw size={18} aria-hidden="true" />
              Tải lại phiên bản mới
            </Button>
          )}
          <Button type="submit" disabled={mutation.pending}>
            <Send size={18} aria-hidden="true" />
            {mutation.pending
              ? "Đang lưu…"
              : edit
                ? "Lưu báo giá"
                : "Gửi báo giá"}
          </Button>
        </div>
      </form>
    </section>
  );
}
