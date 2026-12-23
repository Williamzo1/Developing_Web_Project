import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api, query } from "./api";
import { useApi, useMutation } from "./useApi";
import {
  ApiState,
  Button,
  Gallery,
  Photo,
  Reveal,
  Notice,
  Dialog,
  Field,
  Feedback,
} from "./UI";
import { dayNames, ranges } from "./WorkshopHours";
import {
  ProductCard,
  BatchCard,
  CardGrid,
  Carousel,
  initials,
} from "./Cards";
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  MessagesSquare,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { money, date, kinds, newsKinds, mediaUrl } from "./format";
import s from "./Detail.module.css";
export function Process({ steps = [], milestones = false }) {
  return (
    <div className={s.timeline}>
      {steps.length ? (
        steps.map((step, i) => (
          <Reveal key={step.id || i}>
            <article className={s.step}>
              <p className="eyebrow">
                {milestones ? date(step.happenedOn) : "Công đoạn " + (i + 1)}
              </p>
              <h3>{step.title || step.name}</h3>
              <p className="prose">{step.note || step.description}</p>
              {step.processStepName && (
                <small>Thuộc công đoạn: {step.processStepName}</small>
              )}
              {step.images?.length > 0 && (
                <Gallery images={step.images} title={step.title || step.name} />
              )}
            </article>
          </Reveal>
        ))
      ) : (
        <Notice>
          {milestones
            ? "Xưởng chưa công bố mốc sản xuất cho lô này."
            : "Xưởng chưa công bố các công đoạn sản xuất."}
        </Notice>
      )}
    </div>
  );
}
function Breadcrumb({ to, label, name }) {
  return (
    <nav className={s.breadcrumb} aria-label="Đường dẫn">
      <Link to="/">Trang chủ</Link>
      <span>/</span>
      <Link to={to}>{label}</Link>
      <span>/</span>
      <span>{name}</span>
    </nav>
  );
}
// Ai cũng gửi được báo cáo, kể cả khách chưa đăng nhập; Admin xử lý ở khu quản trị.
function ReportButton({ targetType, targetId, label }) {
  const [open, setOpen] = useState(false);
  const mutation = useMutation();
  const [sent, setSent] = useState(false);
  return (
    <>
      <button className={s.reportLink} onClick={() => setOpen(true)}>
        Báo cáo nội dung vi phạm
      </button>
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
          setSent(false);
          mutation.clear();
        }}
        title="Báo cáo nội dung vi phạm"
      >
        {sent ? (
          <p role="status">
            Cảm ơn bạn. Ban quản lý làng nghề sẽ xem xét báo cáo này.
          </p>
        ) : (
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const reason = new FormData(e.currentTarget).get("reason").trim();
              const r = await mutation.execute(() =>
                api("/api/reports", {
                  method: "POST",
                  body: { targetType, targetId, reason },
                }),
              );
              if (r.ok) setSent(true);
            }}
          >
            <p className="muted">{label}</p>
            <Field
              label="Lý do báo cáo"
              name="reason"
              multiline
              required
              maxLength={2000}
              placeholder="Ví dụ: ảnh không đúng sản phẩm, thông tin sai lệch, nội dung phản cảm…"
              error={mutation.error?.fieldErrors?.reason}
            />
            <Feedback mutation={mutation} />
            <Button type="submit" disabled={mutation.pending}>
              {mutation.pending ? "Đang gửi…" : "Gửi báo cáo"}
            </Button>
          </form>
        )}
      </Dialog>
    </>
  );
}
function PublicSchedule({ slug }) {
  const resource = useApi(
    "/api/workshops/" + encodeURIComponent(slug) + "/schedule",
  );
  const data = resource.data;
  const upcoming = (data?.exceptions || []).filter((x) => x.date >= data.today);
  return (
    <div>
      <h3>Lịch đón khách</h3>
      <ApiState resource={resource}>
        {data && (
          <>
            <p className={data.openNow ? s.openNow : s.closedNow}>
              {data.openNow
                ? "Đang mở cửa đón khách"
                : data.acceptsVisitors
                  ? "Hiện đang đóng cửa"
                  : "Xưởng tạm không nhận khách tham quan"}
            </p>
            {data.weeklyHours?.length ? (
              <dl className={s.hours}>
                {dayNames.map((name, day) => (
                  <div key={day}>
                    <dt>{name}</dt>
                    <dd>
                      {ranges(data.weeklyHours.filter((h) => h.dayOfWeek === day))}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p>Chưa có lịch mở cửa được công bố.</p>
            )}
            {upcoming.length > 0 && (
              <>
                <h4>Lịch đặc biệt sắp tới</h4>
                <ul>
                  {upcoming.slice(0, 5).map((x) => (
                    <li key={x.date}>
                      {date(x.date)}:{" "}
                      {x.mode === "CLOSED" ? "nghỉ" : "mở " + ranges(x.hours)}
                      {x.reason ? " (" + x.reason + ")" : ""}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </ApiState>
    </div>
  );
}
function Contact({ workshop }) {
  return (
    <div className={s.contact}>
      <h3>Ghé thăm và kết nối</h3>
      <p>{workshop.address || "Xưởng chưa công bố địa chỉ."}</p>
      <dl>
        {workshop.contactEmail && (
          <>
            <dt>Email</dt>
            <dd>
              <a href={"mailto:" + workshop.contactEmail}>
                {workshop.contactEmail}
              </a>
            </dd>
          </>
        )}
        {workshop.phone && (
          <>
            <dt>Điện thoại</dt>
            <dd>
              <a href={"tel:" + workshop.phone}>{workshop.phone}</a>
            </dd>
          </>
        )}
      </dl>
      <p>
        {workshop.acceptsVisitors
          ? "Có đón khách tham quan. Hãy liên hệ trước khi ghé."
          : "Vui lòng liên hệ xưởng trước khi ghé thăm."}
      </p>
      <Button tone="brown" to={"/ban-do?xuong=" + workshop.slug}>
        Xem xưởng trên bản đồ
      </Button>
    </div>
  );
}
// Các cam kết nhỏ dưới nút hành động chính.
function Assurances() {
  return (
    <ul className={s.assurances}>
      <li>
        <MessagesSquare size={18} strokeWidth={1.5} aria-hidden="true" />
        Xưởng trả lời và báo giá trực tiếp
      </li>
      <li>
        <QrCode size={18} strokeWidth={1.5} aria-hidden="true" />
        Mỗi lô có mã QR truy xuất nguồn gốc
      </li>
      <li>
        <ShieldCheck size={18} strokeWidth={1.5} aria-hidden="true" />
        Hồ sơ xưởng do Ban quản lý duyệt
      </li>
    </ul>
  );
}
function Accordion({ title, open = false, children }) {
  return (
    <details className={s.details} open={open}>
      <summary>
        {title}
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <div className={s.detailsBody}>{children}</div>
    </details>
  );
}
// "Thêm từ xưởng này": lấy sản phẩm khác của cùng xưởng.
function MoreFromWorkshop({ slug, name, exclude }) {
  const resource = useApi(slug ? "/api/workshops/" + encodeURIComponent(slug) : null);
  const others = (resource.data?.products || []).filter((x) => x.id !== exclude);
  if (resource.error)
    return (
      <section className="shell section">
        <Notice error={resource.error} retry={resource.reload} title={"Thêm từ " + name} />
      </section>
    );
  if (!others.length) return null;
  return (
    <section className="shell section">
      <div className={s.sectionHead}>
        <h2>Thêm từ {name}</h2>
        <Link to={"/nghe-nhan/" + encodeURIComponent(slug)} className={s.more}>
          Xem gian của xưởng <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <Carousel label={"Sản phẩm khác của " + name}>
        {others.map((item) => (
          <ProductCard key={item.id} item={item} />
        ))}
      </Carousel>
    </section>
  );
}
const quoteLink = (workshopSlug, title) =>
  "/mua-si/yeu-cau/moi?xuong=" +
  encodeURIComponent(workshopSlug || "") +
  (title ? "&tieu-de=" + encodeURIComponent(title) : "");
export function ProductDetail() {
  const { slug } = useParams();
  const resource = useApi("/api/products/" + encodeURIComponent(slug));
  const p = resource.data;
  const batchCount = p?.publicBatches?.length || 0;
  return (
    <>
      <section className="shell section">
        <ApiState resource={resource}>
          {p && (
            <>
              <Breadcrumb to="/san-pham" label="Sản phẩm" name={p.name} />
              <div className={s.product}>
                <Gallery
                  images={p.images}
                  fallback={p.imageUrl}
                  title={p.name}
                  vertical
                />
                <div className={s.panel}>
                  <Link
                    to={"/nghe-nhan/" + encodeURIComponent(p.workshopSlug)}
                    className={s.maker}
                  >
                    {p.workshopName} <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <h1>{p.name}</h1>
                  <div className={s.priceBox}>
                    <span>Giá tham khảo</span>
                    <strong>{money(p.referencePrice)}</strong>
                    <small>
                      Đây là thiết kế sản phẩm. Giá sỉ, số lượng và thời gian
                      có hàng thuộc từng lô, xưởng báo giá theo yêu cầu.
                    </small>
                  </div>
                  <div className={s.ctaStack}>
                    <Button to={quoteLink(p.workshopSlug, p.name)}>
                      Gửi yêu cầu báo giá
                    </Button>
                    <Button tone="brown" to="#lo-cua-san-pham">
                      {batchCount
                        ? "Xem " + batchCount + " lô hàng đang mở"
                        : "Xem lô hàng của sản phẩm"}
                    </Button>
                  </div>
                  <Assurances />
                  <Accordion title="Mô tả" open>
                    <p className="prose">
                      {p.description || "Xưởng chưa viết mô tả cho sản phẩm này."}
                    </p>
                  </Accordion>
                  <Accordion title="Thông tin sản phẩm">
                    <dl className={s.spec}>
                      <dt>Danh mục</dt>
                      <dd>{p.categoryName || "Chưa phân loại"}</dd>
                      <dt>Đặc trưng</dt>
                      <dd>
                        {p.tags?.length ? (
                          <span className={s.tags}>
                            {p.tags.map((tag) => (
                              <span className="badge" key={tag}>
                                {tag}
                              </span>
                            ))}
                          </span>
                        ) : (
                          "Chưa gắn đặc trưng"
                        )}
                      </dd>
                      <dt>Công đoạn công bố</dt>
                      <dd>{p.steps?.length || 0} công đoạn</dd>
                    </dl>
                  </Accordion>
                  <Accordion title="Về xưởng">
                    <p>
                      {p.workshopName} là một xưởng trong làng gốm Bát Tràng.
                    </p>
                    <Link to={"/nghe-nhan/" + encodeURIComponent(p.workshopSlug)}>
                      Xem hồ sơ, lịch đón khách và chứng nhận
                    </Link>
                  </Accordion>
                  <ReportButton
                    targetType="PRODUCT"
                    targetId={p.id}
                    label={"Sản phẩm: " + p.name}
                  />
                </div>
              </div>
            </>
          )}
        </ApiState>
      </section>
      {p && (
        <>
          <section className={s.surface}>
            <div className="shell section">
              <div className={s.sectionHead}>
                <div>
                  <h2>Một hành trình qua bàn tay và lửa.</h2>
                  <p>Quy trình được xưởng công bố cho loại sản phẩm này.</p>
                </div>
              </div>
              <Process steps={p.steps} />
            </div>
          </section>
          <section className="shell section" id="lo-cua-san-pham">
            <div className={s.sectionHead}>
              <div>
                <h2>Lô hàng của sản phẩm</h2>
                <p>
                  Giá, số lượng và thời gian dự kiến thuộc từng lô, do xưởng
                  công bố.
                </p>
              </div>
              <Button tone="brown" to={quoteLink(p.workshopSlug, p.name)}>
                Gửi yêu cầu báo giá
              </Button>
            </div>
            {batchCount ? (
              <CardGrid columns={4}>
                {p.publicBatches.map((item) => (
                  <BatchCard key={item.id} item={item} />
                ))}
              </CardGrid>
            ) : (
              <Notice>Chưa có lô công khai cho sản phẩm này.</Notice>
            )}
          </section>
          <MoreFromWorkshop
            slug={p.workshopSlug}
            name={p.workshopName}
            exclude={p.id}
          />
        </>
      )}
    </>
  );
}
// Đánh dấu mục đang xem trên thanh mục khi cuộn trang.
function useScrollSpy(ids, enabled) {
  const [current, setCurrent] = useState(ids[0]);
  useEffect(() => {
    if (!enabled || !window.IntersectionObserver) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setCurrent(visible[0].target.id);
      },
      { rootMargin: "-200px 0px -55% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [enabled, ids.join(",")]);
  return current;
}
const workshopTabs = [
  ["san-pham-cua-xuong", "Sản phẩm"],
  ["lo-hang-cua-xuong", "Lô hàng"],
  ["cau-chuyen-xuong", "Câu chuyện"],
  ["ghe-tham", "Ghé thăm"],
];
export function WorkshopDetail() {
  const { slug } = useParams();
  const resource = useApi("/api/workshops/" + encodeURIComponent(slug));
  const w = resource.data;
  const current = useScrollSpy(
    workshopTabs.map(([id]) => id),
    !!w,
  );
  return (
    <>
      <section className="shell section">
        <ApiState resource={resource}>
          {w && (
            <>
              <Breadcrumb to="/nghe-nhan" label="Xưởng gốm" name={w.name} />
              <div className={s.cover}>
                <Photo
                  image={w.coverImage || w.images?.[0]}
                  alt={w.name}
                  size="large"
                  eager
                />
              </div>
              <div className={s.brandHead}>
                <span className={s.brandAvatar} aria-hidden="true">
                  {initials(w.name)}
                </span>
                <div className={s.brandTitle}>
                  <p className="eyebrow">Xưởng gốm · Bát Tràng</p>
                  <h1>{w.name}</h1>
                  <ul className={s.brandMeta}>
                    <li>
                      <MapPin size={15} aria-hidden="true" />
                      {w.address || "Làng gốm Bát Tràng"}
                    </li>
                    <li className={w.openNow ? s.openNow : s.closedNow}>
                      {w.openNow
                        ? "Đang mở cửa"
                        : w.acceptsVisitors
                          ? "Hiện đang đóng cửa"
                          : "Tạm không đón khách"}
                    </li>
                    <li>
                      {w.products?.length || 0} sản phẩm ·{" "}
                      {w.publicBatches?.length || 0} lô hàng
                    </li>
                  </ul>
                </div>
                <div className={s.brandActions}>
                  <Button to={quoteLink(w.slug)}>Gửi yêu cầu mua sỉ</Button>
                  <Button tone="brown" to={"/ban-do?xuong=" + w.slug}>
                    Xem trên bản đồ
                  </Button>
                </div>
              </div>
              {w.description && <p className={s.brandIntro}>{w.description}</p>}
            </>
          )}
        </ApiState>
      </section>
      {w && (
        <>
          <nav className={s.tabs} aria-label="Mục trong trang xưởng">
            <div className="shell">
              {workshopTabs.map(([id, label]) => (
                <a
                  key={id}
                  href={"#" + id}
                  aria-current={current === id ? "true" : undefined}
                >
                  {label}
                </a>
              ))}
            </div>
          </nav>
          <section className="shell section" id="san-pham-cua-xuong">
            <div className={s.sectionHead}>
              <h2>Sản phẩm từ xưởng</h2>
            </div>
            {w.products?.length ? (
              <CardGrid columns={4}>
                {w.products.map((item) => (
                  <ProductCard key={item.id} item={item} />
                ))}
              </CardGrid>
            ) : (
              <Notice>Xưởng chưa công bố sản phẩm.</Notice>
            )}
          </section>
          <section className={s.surface} id="lo-hang-cua-xuong">
            <div className="shell section">
              <div className={s.sectionHead}>
                <h2>Những lô hàng đang kết nối</h2>
              </div>
              {w.publicBatches?.length ? (
                <CardGrid columns={4}>
                  {w.publicBatches.map((item) => (
                    <BatchCard key={item.id} item={item} />
                  ))}
                </CardGrid>
              ) : (
                <Notice>Xưởng chưa có lô hàng công khai.</Notice>
              )}
            </div>
          </section>
          <section className="shell section" id="cau-chuyen-xuong">
            <div className={s.storyGrid}>
              <div>
                <h2>Giữ nghề qua những câu chuyện.</h2>
                <p className="prose lead">
                  {w.familyHistory || "Xưởng chưa chia sẻ câu chuyện gia đình."}
                </p>
              </div>
              {w.images?.length > 0 && (
                <Gallery images={w.images} title={w.name} />
              )}
            </div>
            {w.certificates?.length > 0 && (
              <>
                <h3 className={s.subhead}>Chứng nhận của xưởng</h3>
                <div className={s.certificates}>
                  {w.certificates.map((c) => (
                    <article key={c.id}>
                      <h3>{c.name}</h3>
                      <p>
                        {c.issuer} · {date(c.issuedOn)}
                      </p>
                      {c.images?.length > 0 && (
                        <Gallery title={c.name} images={c.images} />
                      )}
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
          <section
            className={`shell section ${s.twoColumns}`}
            id="ghe-tham"
          >
            <Contact workshop={w} />
            <PublicSchedule slug={w.slug} />
          </section>
        </>
      )}
    </>
  );
}
export function BatchDetail() {
  const { code } = useParams();
  const [params] = useSearchParams();
  const resource = useApi(
    query("/api/batches/" + encodeURIComponent(code), {
      token: params.get("token"),
    }),
  );
  const b = resource.data;
  return (
    <>
      <section className="shell section">
        <ApiState resource={resource}>
          {b && (
            <>
              <Breadcrumb
                to="/lo-mua-si"
                label="Lô mua sỉ"
                name={b.name || b.code}
              />
              {b.visibility === "PRIVATE" && (
                <Notice>
                  Liên kết riêng của lô hàng. Chỉ chia sẻ với người bạn muốn cho
                  phép xem.
                </Notice>
              )}
              <div className={s.product}>
                <Gallery images={b.images} title={b.name || b.code} vertical />
                <div className={s.panel}>
                  <Link
                    to={"/nghe-nhan/" + encodeURIComponent(b.workshop?.slug || "")}
                    className={s.maker}
                  >
                    {b.workshop?.name} <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <h1>{b.name || b.code}</h1>
                  <p className={s.panelCode}>
                    <span className="badge">{kinds[b.kind] || b.kind}</span>
                    Mã lô {b.publicCode}
                  </p>
                  <div className={s.priceBox}>
                    <span>Giá tham khảo</span>
                    <strong>{money(b.referencePrice)}</strong>
                    <small>Giá cuối cùng do xưởng báo theo yêu cầu của bạn.</small>
                  </div>
                  <dl className={s.spec}>
                    <dt>Sản phẩm</dt>
                    <dd>
                      <Link to={"/san-pham/" + b.product?.slug}>
                        {b.product?.name}
                      </Link>
                    </dd>
                    <dt>Số lượng</dt>
                    <dd>
                      {b.quantity
                        ? b.quantity + " " + (b.unit || "")
                        : "Trao đổi với xưởng"}
                    </dd>
                    <dt>Khả năng cung ứng</dt>
                    <dd>{b.supplyCapacity || "Liên hệ xưởng"}</dd>
                    <dt>Thời gian dự kiến</dt>
                    <dd>{date(b.availableFrom)}</dd>
                  </dl>
                  <div className={s.ctaStack}>
                    <Button to={quoteLink(b.workshop?.slug, b.name || b.code)}>
                      Gửi yêu cầu mua sỉ
                    </Button>
                    <Button tone="brown" to="#truy-xuat">
                      Xem hành trình của lô
                    </Button>
                  </div>
                  <Assurances />
                  {b.description && (
                    <Accordion title="Mô tả lô hàng" open>
                      <p className="prose">{b.description}</p>
                    </Accordion>
                  )}
                  <ReportButton
                    targetType="BATCH"
                    targetId={b.id}
                    label={"Lô hàng: " + (b.name || b.code)}
                  />
                </div>
              </div>
            </>
          )}
        </ApiState>
      </section>
      {b && (
        <>
          <section className={s.surface} id="truy-xuat">
            <div className="shell section">
              <div className={s.sectionHead}>
                <div>
                  <h2>Hành trình của lô gốm</h2>
                  <p>Những mốc thực tế được xưởng cập nhật cho riêng lô này.</p>
                </div>
              </div>
              <Process steps={b.milestones} milestones />
            </div>
          </section>
          <section className="shell section">
            <div className={s.sectionHead}>
              <h2>Quy trình của sản phẩm</h2>
            </div>
            <Process steps={b.productSteps} />
          </section>
          <section className="shell section">
            <div className={s.traceGrid}>
              <div className={s.makerCard}>
                <span className={s.brandAvatar} aria-hidden="true">
                  {initials(b.workshop?.name)}
                </span>
                <p className="eyebrow">Từ bàn tay người làm nghề</p>
                <h2>{b.workshop?.name}</h2>
                <p>{b.workshop?.description}</p>
                {b.workshopFamilyHistory && (
                  <p className="prose">{b.workshopFamilyHistory}</p>
                )}
                <Button tone="brown" to={"/nghe-nhan/" + b.workshop?.slug}>
                  Câu chuyện của xưởng
                </Button>
              </div>
              <div className={s.qrCard}>
                <p className="eyebrow">Truy xuất nguồn gốc</p>
                <h2>Mã lô {b.publicCode}</h2>
                {b.visibility === "PUBLIC" ? (
                  <>
                    <img
                      className={s.qr}
                      width="200"
                      height="200"
                      src={
                        "/api/batches/" + encodeURIComponent(code) + "/qr.png"
                      }
                      alt={"Mã QR truy xuất lô " + b.publicCode}
                    />
                    <Button
                      tone="brown"
                      href={
                        "/api/batches/" + encodeURIComponent(code) + "/qr.png"
                      }
                      download={"vcraft-" + code + ".png"}
                    >
                      Tải mã QR
                    </Button>
                  </>
                ) : (
                  <p>
                    Lô riêng tư chỉ được truy cập qua liên kết chủ xưởng cung
                    cấp.
                  </p>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </>
  );
}
export function NewsDetail() {
  const { slug } = useParams();
  const resource = useApi("/api/news/" + encodeURIComponent(slug));
  const n = resource.data;
  return (
    <article className={`shell section ${s.article}`}>
      <ApiState resource={resource}>
        {n && (
          <>
            <Breadcrumb to="/tin-tuc" label="Tin tức" name={n.title} />
            <p className="eyebrow">
              {newsKinds[n.kind]} · {date(n.publishedAt)}
            </p>
            <h1>{n.title}</h1>
            {n.coverImage && (
              <Photo image={n.coverImage} size="large" alt={n.title} />
            )}
            <p className="prose lead">{n.body}</p>
            {n.kind === "EVENT" && (
              <aside className={s.contact}>
                <h3>Thông tin sự kiện</h3>
                <p>
                  {date(n.eventStart)} – {date(n.eventEnd)}
                </p>
                <p>{n.eventPlace}</p>
              </aside>
            )}
            <div className="actions">
              <Button tone="brown" to="/tin-tuc">
                Về tin làng nghề
              </Button>
              <ReportButton
                targetType="NEWS"
                targetId={n.id}
                label={"Tin tức: " + n.title}
              />
            </div>
          </>
        )}
      </ApiState>
    </article>
  );
}
export function Story() {
  return (
    <>
      <section className={`shell section ${s.hero}`}>
        <Photo
          image="/design/846af.png"
          alt="Không gian xưởng gốm truyền thống"
        />
        <div>
          <p className="eyebrow">Câu chuyện vCraft</p>
          <h1>
            Từ đất, men
            <br />
            và đôi bàn tay.
          </h1>
          <p className="lead">
            Mỗi xưởng giữ lại một cách làm riêng. Mỗi dáng gốm mang một câu
            chuyện về người đã tạo nên nó.
          </p>
          <p>
            vCraft mở một cánh cửa để bạn ghé thăm làng nghề: gặp nghệ nhân,
            hiểu quy trình, theo dấu từng lô gốm và bắt đầu một kết nối mua sỉ
            có trách nhiệm.
          </p>
          <Button to="/nghe-nhan">Gặp những người giữ nghề</Button>
        </div>
      </section>
      <section className={s.surface}>
        <div className="shell section">
          <h2>Một hành trình qua bàn tay và lửa.</h2>
          <div className={s.twoColumns}>
            <Photo
              image="/design/ae747.png"
              alt="Đôi bàn tay nhào đất trước khi tạo hình"
            />
            <Photo
              image="/design/717d6.png"
              alt="Những dáng gốm được sắp trong xưởng"
            />
          </div>
          <div className="actions">
            <Button to="/san-pham">Khám phá sản phẩm</Button>
            <Button tone="brown" to="/ban-do">
              Ghé thăm làng nghề
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
export function NotFound() {
  return (
    <section className="shell section">
      <p className="eyebrow">vCraft</p>
      <h1>Chưa tìm thấy trang này.</h1>
      <p>Nội dung không tồn tại hoặc không còn khả dụng.</p>
      <Button to="/">Về trang chủ</Button>
    </section>
  );
}
