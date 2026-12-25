import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { api } from "./api";
import { useApi } from "./useApi";
import { date } from "./format";
import { ApiState, Button, Photo } from "./UI";
import { PinPopup, TileMap } from "./TileMap";
import { useBeat, useSwap } from "./Showcase";
import TileQr from "./TileQr";
import swap from "./Showcase.module.css";
import s from "./HomeSections.module.css";

const listOf = (data) => (Array.isArray(data) ? data : data?.items || []);
// Tải nhiều chi tiết cùng lúc; mục nào lỗi thì bỏ qua, không làm hỏng trang chủ.
function useDetails(paths) {
  const key = paths.join("|");
  const [list, setList] = useState([]);
  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    Promise.all(
      key
        .split("|")
        .map((p) => api(p, { signal: controller.signal }).catch(() => null)),
    ).then((all) => {
      if (!controller.signal.aborted) setList(all.filter(Boolean));
    });
    return () => controller.abort();
  }, [key]);
  return list;
}
// Dừng tự chuyển khi người dùng đang thao tác bằng bàn phím trong khối.
function useKeyboardHold() {
  const [held, setHeld] = useState(false);
  return [
    held,
    {
      onFocus: (e) => e.target.matches(":focus-visible") && setHeld(true),
      onBlur: (e) =>
        !e.currentTarget.contains(e.relatedTarget) && setHeld(false),
    },
  ];
}

export function Stats() {
  const workshops = useApi("/api/workshops");
  const products = useApi("/api/products/page?page=0&size=1");
  const batches = useApi("/api/batches");
  const count = (r) => r.data?.totalElements ?? listOf(r.data).length;
  const items = [
    [count(workshops), "xưởng đã được duyệt", "/nghe-nhan"],
    [count(products), "sản phẩm đang trưng bày", "/san-pham"],
    [count(batches), "lô đang mở mua sỉ", "/lo-mua-si"],
  ].filter(([n]) => n > 0);
  if (!items.length) return null;
  return (
    <section className={s.statsBand} aria-label="vCraft hiện có">
      <ul className={`shell ${s.stats}`}>
        {items.map(([n, label, to]) => (
          <li key={to}>
            <Link to={to}>
              <strong>{n}</strong> {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Nội dung và nguồn: docs/04-plan/demo-content-sources.md
const glazes = [
  ["lam", "Men lam", "Hoa văn vẽ bút lông dưới lớp men trong, từ xanh chì đến đen sẫm."],
  ["nau", "Men nâu", "Nâu bóng, thường gặp ở ấm chén và đồ gia dụng."],
  ["nga", "Men trắng ngà", "Mỏng, vàng ngà, phổ biến từ thế kỷ 17 đến 19."],
  ["reu", "Men xanh rêu", "Hay phối cùng trắng ngà và nâu thành một dòng rất riêng."],
  ["ran", "Men rạn", "Vân nứt nhỏ phủ khắp mặt gốm, mỗi chiếc một khác."],
];
const heritage = [
  ["2023", "Nghề gốm Bát Tràng vào danh mục Di sản văn hóa phi vật thể quốc gia."],
  ["14/2/2025", "Làng gia nhập Mạng lưới các thành phố thủ công sáng tạo thế giới."],
  ["12/3/2025", "Công bố lễ hội làng Bát Tràng là Di sản văn hóa phi vật thể quốc gia."],
];
export function Heritage() {
  return (
    <section className="shell section">
      <div className={s.heritageHead}>
        <h2>Năm dòng men làm nên gốm Bát Tràng</h2>
        <p>
          Công thức men xưa chủ yếu truyền bằng kinh nghiệm, ít khi ghi chép.
          Nhiều nghệ nhân mất hàng năm trời để tìm lại những dòng men từng thất
          truyền.
        </p>
      </div>
      <ul className={s.glazes}>
        {glazes.map(([key, name, text]) => (
          <li key={key} data-glaze={key}>
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
      <dl className={s.heritage}>
        {heritage.map(([when, what]) => (
          <div key={when}>
            <dt>{when}</dt>
            <dd>{what}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function BatchJourney({ batches, motion }) {
  const details = useDetails(
    (batches || [])
      .slice(0, 3)
      .map((b) => "/api/batches/" + encodeURIComponent(b.publicCode)),
  );
  const pictured = (b) => (b.milestones || []).filter((m) => m.images?.length);
  const batch = [...details].sort(
    (a, b) => pictured(b).length - pictured(a).length,
  )[0];
  const steps = batch ? pictured(batch).slice(0, 5) : [];
  const [held, hold] = useKeyboardHold();
  const { ref, step, setStep } = useBeat(
    3800,
    motion.playing && !held && steps.length > 1,
  );
  const current = steps.length ? step % steps.length : 0;
  const state = useSwap(current);
  const code = batch && encodeURIComponent(batch.publicCode);
  return (
    <div ref={ref} {...hold}>
      {steps.length > 1 && (
        <section className={s.journeyBand}>
          <div className={`shell section ${s.journey}`}>
            <div className={s.journeyPhotos}>
              {steps.map((m, i) => (
                <Photo
                  key={m.id}
                  image={m.images[0]}
                  size="large"
                  alt={m.title}
                  className={`${s.journeyPhoto} ${state(i) === "in" ? s.shown : ""}`}
                />
              ))}
            </div>
            <div>
              <h2>Theo dấu một lô gốm, từ đất tới lúc đóng hộp</h2>
              <p className={s.journeyLot}>
                {batch.name} · {batch.workshop?.name}
              </p>
              <ol className={s.steps}>
                {steps.map((m, i) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      aria-pressed={i === current}
                      onClick={() => setStep(i)}
                    >
                      <time dateTime={m.happenedOn}>{date(m.happenedOn)}</time>
                      <span>
                        <strong>{m.title}</strong>
                        {m.note && <small>{m.note}</small>}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className={s.qr}>
                <TileQr
                  className={s.qrWall}
                  src={"/api/batches/" + code + "/qr.png"}
                  picture={batch.images?.[0]}
                  alt={"Mã QR truy xuất lô " + batch.publicCode}
                />
                <p>
                  Quét mã trên lô để xem đúng những mốc này.
                  <br />
                  <Link to={"/lo/" + code}>Mở trang của lô</Link>
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export function WorkshopStories({ motion }) {
  const resource = useApi("/api/workshops");
  const stories = useDetails(
    listOf(resource.data)
      .slice(0, 6)
      .map((w) => "/api/workshops/" + encodeURIComponent(w.slug)),
  ).filter((w) => w.familyHistory);
  const [held, hold] = useKeyboardHold();
  const { ref, step, setStep } = useBeat(
    6500,
    motion.playing && !held && stories.length > 1,
  );
  const current = stories.length ? step % stories.length : 0;
  const state = useSwap(current);
  return (
    <div ref={ref} {...hold}>
      {stories.length > 0 && (
        <section className={`shell section ${s.noTop}`}>
          <h2 className={swap.title}>Chuyện nhà, chuyện nghề</h2>
          <div className={swap.tabBar}>
            <div className={swap.tabs} role="group" aria-label="Chọn xưởng">
              {stories.map((w, i) => (
                <button
                  key={w.id}
                  type="button"
                  aria-pressed={i === current}
                  onClick={() => setStep(i)}
                >
                  {w.name}
                </button>
              ))}
            </div>
          </div>
          <div className={swap.stage}>
            {stories.map((w, i) => (
              <article
                key={w.id}
                className={`${s.storyPanel} ${swap.swap}`}
                data-state={state(i)}
              >
                <Photo
                  image={w.images?.[1] || w.coverImage}
                  size="large"
                  alt={"Hình ảnh từ " + w.name}
                  className={s.storyPhoto}
                />
                <div>
                  <p className={s.storyText}>{w.familyHistory.trim()}</p>
                  <Button to={"/nghe-nhan/" + w.slug} tone="brown">
                    Ghé {w.name}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function VisitMap() {
  const resource = useApi("/api/workshops/map");
  const pins = resource.data || [];
  const [selected, setSelected] = useState(null);
  return (
    <section className={`shell section ${s.noTop}`}>
      <div className={s.visit}>
        <div className={s.visitCopy}>
          <h2>Ghé tận xưởng, xem tận tay</h2>
          <p>
            Các xưởng nằm gần nhau trong làng. Chọn một xưởng để thấy vị trí,
            rồi xem giờ đón khách trước khi đi.
          </p>
          <ApiState resource={resource} empty={!pins.length}>
            <ul className={s.places}>
              {pins.slice(0, 7).map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={selected === p.id}
                    onClick={() => setSelected(p.id)}
                  >
                    {p.name}
                    <span data-open={p.openNow === true}>
                      {p.openNow
                        ? "Đang mở cửa"
                        : p.acceptsVisitors
                          ? "Có đón khách"
                          : "Không đón khách"}
                    </span>
                  </button>
                  <Link to={"/nghe-nhan/" + p.slug} aria-label={"Hồ sơ " + p.name}>
                    Hồ sơ
                  </Link>
                </li>
              ))}
            </ul>
          </ApiState>
          <Button to="/ban-do">Mở bản đồ làng nghề</Button>
        </div>
        <div className={s.mapFrame}>
          <TileMap
            pins={pins}
            selected={selected}
            onSelect={setSelected}
            renderPopup={(pin) => <PinPopup key={pin.id} pin={pin} />}
          />
        </div>
      </div>
    </section>
  );
}

export function TagRow() {
  const { data } = useApi("/api/quote-tags");
  if (!data?.length) return null;
  return (
    <div className={s.tags}>
      <span>Tìm theo đặc trưng</span>
      {data.map((t) => (
        <Link key={t.id} to={"/san-pham?the=" + encodeURIComponent(t.slug)}>
          {t.name}
        </Link>
      ))}
    </div>
  );
}

const questions = [
  [
    "Tôi có cần tài khoản để xem hàng không?",
    "Không. Sản phẩm, xưởng, lô công khai và bản đồ đều xem tự do. Bạn chỉ cần tài khoản người mua khi muốn gửi yêu cầu báo giá.",
  ],
  [
    "Một yêu cầu gửi được cho nhiều xưởng không?",
    "Bạn có thể gửi riêng cho một xưởng, hoặc để yêu cầu mở. Yêu cầu mở sẽ đến các xưởng có sản phẩm trùng ít nhất một đặc trưng bạn chọn.",
  ],
  [
    "Các xưởng có thấy giá của nhau không?",
    "Không. Mỗi xưởng chỉ thấy báo giá của chính mình. Chỉ bạn thấy và so sánh được tất cả báo giá gửi cho yêu cầu của mình.",
  ],
  [
    "Giá trên trang có phải giá cuối cùng?",
    "Đó là giá tham khảo. Đơn giá, tổng tiền và thời gian hoàn thành nằm trong báo giá xưởng gửi riêng cho bạn.",
  ],
  [
    "Thanh toán và giao hàng thế nào?",
    "vCraft không thu tiền và không giao hàng. Khi đã có báo giá, hai bên thấy thông tin liên hệ của nhau để tự thỏa thuận.",
  ],
  [
    "Chọn báo giá xong thì sao?",
    "Mỗi yêu cầu chọn được một báo giá, các báo giá còn lại tự đóng. Xưởng sau đó cập nhật khi bắt đầu sản xuất và khi đã giao.",
  ],
];
export function Faq() {
  return (
    <section className={`shell section ${s.faq} ${s.noTop}`}>
      <h2>Người mua sỉ hay hỏi</h2>
      <div>
        {questions.map(([q, answer]) => (
          <details key={q}>
            <summary>
              {q}
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
