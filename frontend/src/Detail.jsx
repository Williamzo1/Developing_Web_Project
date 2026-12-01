import React from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { query } from "./api";
import { useApi } from "./useApi";
import { ApiState, Button, Gallery, Photo, Reveal, Notice } from "./UI";
import { ProductCard, BatchCard, CardGrid } from "./Cards";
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
export function ProductDetail() {
  const { slug } = useParams();
  const resource = useApi("/api/products/" + encodeURIComponent(slug));
  const p = resource.data;
  return (
    <>
      <section className="shell section">
        <ApiState resource={resource}>
          {p && (
            <>
              <Breadcrumb to="/san-pham" label="Sản phẩm" name={p.name} />
              <div className={s.hero}>
                <Gallery
                  images={p.images}
                  fallback={p.imageUrl}
                  title={p.name}
                />
                <div>
                  <h1>{p.name}</h1>
                  <Link to={"/nghe-nhan/" + p.workshopSlug}>
                    {p.workshopName}
                  </Link>
                  <p className={s.description}>{p.description}</p>
                  <dl>
                    <dt>Danh mục</dt>
                    <dd>{p.categoryName || "Chưa phân loại"}</dd>
                    <dt>Giá tham khảo</dt>
                    <dd>{money(p.referencePrice)}</dd>
                  </dl>
                  <div className={s.tags}>
                    {p.tags?.map((tag) => (
                      <span className="badge" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="muted">
                    Đây là thiết kế sản phẩm. Mỗi lô có số lượng và hành trình
                    sản xuất riêng.
                  </p>
                  <Button
                    to="#lo-cua-san-pham"
                    onClick={() =>
                      document
                        .getElementById("lo-cua-san-pham")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    Xem lô hàng của sản phẩm
                  </Button>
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
              <h2>Một hành trình qua bàn tay và lửa.</h2>
              <p className="muted">
                Quy trình được xưởng công bố cho loại sản phẩm này.
              </p>
              <Process steps={p.steps} />
            </div>
          </section>
          <section className="shell section" id="lo-cua-san-pham">
            <h2>Tìm nguồn cung phù hợp.</h2>
            <p>
              Giá, số lượng và thời gian dự kiến thuộc từng lô, do xưởng công
              bố.
            </p>
            {p.publicBatches?.length ? (
              <CardGrid>
                {p.publicBatches.map((item) => (
                  <BatchCard key={item.id} item={item} />
                ))}
              </CardGrid>
            ) : (
              <Notice>Chưa có lô công khai cho sản phẩm này.</Notice>
            )}
            <div className="actions">
              <Button
                tone="brown"
                to={
                  "/mua-si/yeu-cau/moi?xuong=" +
                  encodeURIComponent(p.workshopSlug) +
                  "&tieu-de=" +
                  encodeURIComponent(p.name)
                }
              >
                Gửi yêu cầu báo giá
              </Button>
            </div>
          </section>
        </>
      )}
    </>
  );
}
export function WorkshopDetail() {
  const { slug } = useParams();
  const resource = useApi("/api/workshops/" + encodeURIComponent(slug));
  const w = resource.data;
  return (
    <>
      <section className="shell section">
        <ApiState resource={resource}>
          {w && (
            <>
              <Breadcrumb to="/nghe-nhan" label="Nghệ nhân" name={w.name} />
              <div className={s.hero}>
                <Gallery
                  images={w.images}
                  fallback={w.coverImage}
                  title={w.name}
                />
                <div>
                  <p className="eyebrow">Những người giữ nghề · Bát Tràng</p>
                  <h1>{w.name}</h1>
                  <p className="prose lead">{w.description}</p>
                  <div className="actions">
                    <Button to={"/mua-si/yeu-cau/moi?xuong=" + w.slug}>
                      Trao đổi nhu cầu mua sỉ
                    </Button>
                    <Button tone="brown" to={"/ban-do?xuong=" + w.slug}>
                      Ghé thăm xưởng
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </ApiState>
      </section>
      {w && (
        <>
          <section className={s.surface}>
            <div className="shell section">
              <h2>Giữ nghề qua những câu chuyện.</h2>
              <p className="prose lead">
                {w.familyHistory || "Xưởng chưa chia sẻ câu chuyện gia đình."}
              </p>
              {w.certificates?.length > 0 && (
                <>
                  <h3>Chứng nhận của xưởng</h3>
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
            </div>
          </section>
          <section className="shell section">
            <h2>Sản phẩm từ xưởng</h2>
            {w.products?.length ? (
              <CardGrid>
                {w.products.map((item) => (
                  <ProductCard key={item.id} item={item} />
                ))}
              </CardGrid>
            ) : (
              <Notice>Xưởng chưa công bố sản phẩm.</Notice>
            )}
          </section>
          <section className={s.soft}>
            <div className="shell section">
              <h2>Những lô hàng đang kết nối</h2>
              {w.publicBatches?.length ? (
                <CardGrid>
                  {w.publicBatches.map((item) => (
                    <BatchCard key={item.id} item={item} />
                  ))}
                </CardGrid>
              ) : (
                <Notice>Xưởng chưa có lô hàng công khai.</Notice>
              )}
            </div>
          </section>
          <section className={`shell section ${s.twoColumns}`}>
            <Contact workshop={w} />
            <div>
              <h3>Lịch đón khách</h3>
              {w.hours?.length ? (
                <dl>
                  {w.hours.map((h, i) => (
                    <div key={i}>
                      <dt>
                        {
                          [
                            "Chủ nhật",
                            "Thứ hai",
                            "Thứ ba",
                            "Thứ tư",
                            "Thứ năm",
                            "Thứ sáu",
                            "Thứ bảy",
                          ][h.dayOfWeek]
                        }
                      </dt>
                      <dd>
                        {h.openTime} – {h.closeTime}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p>Chưa có lịch mở cửa được công bố.</p>
              )}
              <p className="muted">
                {w.openNow === true
                  ? "Đang mở cửa đón khách"
                  : w.openNow === false
                    ? "Hiện chưa mở cửa đón khách"
                    : "Chưa xác định giờ mở cửa"}
              </p>
            </div>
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
              <div className={s.hero}>
                <Gallery images={b.images} title={b.name || b.code} />
                <div>
                  <p className="eyebrow">
                    {kinds[b.kind]} · {b.publicCode}
                  </p>
                  <h1>{b.name || b.code}</h1>
                  <Link to={"/nghe-nhan/" + b.workshop?.slug}>
                    {b.workshop?.name}
                  </Link>
                  <p className={s.description}>{b.description}</p>
                  <dl>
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
                    <dt>Giá tham khảo</dt>
                    <dd>{money(b.referencePrice)}</dd>
                    <dt>Khả năng cung ứng</dt>
                    <dd>{b.supplyCapacity || "Liên hệ xưởng"}</dd>
                    <dt>Thời gian dự kiến</dt>
                    <dd>{date(b.availableFrom)}</dd>
                  </dl>
                  <Button
                    to={
                      "/mua-si/yeu-cau/moi?xuong=" +
                      b.workshop?.slug +
                      "&tieu-de=" +
                      encodeURIComponent(b.name || b.code)
                    }
                  >
                    Gửi yêu cầu mua sỉ
                  </Button>
                </div>
              </div>
            </>
          )}
        </ApiState>
      </section>
      {b && (
        <>
          <section className={s.surface}>
            <div className="shell section">
              <h2>Hành trình của lô gốm</h2>
              <p>Những mốc thực tế được xưởng cập nhật cho riêng lô này.</p>
              <Process steps={b.milestones} milestones />
            </div>
          </section>
          <section className="shell section">
            <h2>Quy trình của sản phẩm</h2>
            <Process steps={b.productSteps} />
          </section>
          <section className={s.soft}>
            <div className={`shell section ${s.twoColumns}`}>
              <div>
                <h2>Từ bàn tay người làm nghề</h2>
                <h3>{b.workshop?.name}</h3>
                <p>{b.workshop?.description}</p>
                <Button to={"/nghe-nhan/" + b.workshop?.slug}>
                  Câu chuyện của xưởng
                </Button>
              </div>
              <div>
                <h3>Truy xuất nguồn gốc</h3>
                <p>
                  Mã lô: <strong>{b.publicCode}</strong>
                </p>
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
                    <a
                      href={
                        "/api/batches/" + encodeURIComponent(code) + "/qr.png"
                      }
                      download={"vcraft-" + code + ".png"}
                    >
                      Tải mã QR
                    </a>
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
            <Button tone="brown" to="/tin-tuc">
              Về tin làng nghề
            </Button>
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
