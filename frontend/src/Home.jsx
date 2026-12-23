import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useApi } from "./useApi";
import { useAuth } from "./Auth";
import { ApiState, Button, Reveal } from "./UI";
import {
  ProductCard,
  WorkshopCard,
  BatchCard,
  NewsCard,
  CardGrid,
  Carousel,
} from "./Cards";
import { categoryImage, Promises } from "./Layout";
import s from "./Home.module.css";

function SectionHead({ title, to, label, children }) {
  return (
    <Reveal className={s.sectionHead}>
      <div>
        <h2>{title}</h2>
        {children && <p>{children}</p>}
      </div>
      {to && (
        <Link to={to} className={s.more}>
          {label} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </Reveal>
  );
}
function Hero({ signedIn }) {
  return (
    <section className={`shell ${s.hero}`}>
      <div className={s.heroPanel}>
        <p className={`eyebrow ${s.rise}`}>Làng gốm Bát Tràng · Hà Nội</p>
        <h1 className={s.rise} style={{ "--d": "80ms" }}>
          Gốm thủ công Bát Tràng, mua sỉ thẳng từ xưởng.
        </h1>
        <p className={`${s.heroLead} ${s.rise}`} style={{ "--d": "160ms" }}>
          Xem hồ sơ từng xưởng, truy xuất từng lô bằng mã QR. Gửi yêu cầu báo
          giá cho một xưởng, hoặc mở cho mọi xưởng làm đúng loại hàng bạn cần.
        </p>
        <div className={`${s.heroActions} ${s.rise}`} style={{ "--d": "240ms" }}>
          {signedIn ? (
            <Button to="/lo-mua-si">Tìm lô mua sỉ</Button>
          ) : (
            <Button to="/dang-ky">Đăng ký mua sỉ</Button>
          )}
          <Button to="/nghe-nhan" tone="brown">
            Xem các xưởng
          </Button>
        </div>
      </div>
      <div className={s.collage} aria-hidden="true">
        <img
          className={s.collageMain}
          src="/design/8d812.png"
          alt=""
          width={1600}
          height={1067}
          fetchPriority="high"
        />
        <img
          className={s.collageTop}
          src="/images/market/cat-binh.jpg"
          alt=""
          width={900}
          height={1600}
        />
        <img
          className={s.collageBottom}
          src="/images/market/cat-am-chen.jpg"
          alt=""
          width={900}
          height={506}
        />
      </div>
    </section>
  );
}
function Categories() {
  const resource = useApi("/api/quote-categories");
  const list = resource.data || [];
  return (
    <section className="shell section">
      <SectionHead title="Mua theo danh mục" to="/san-pham" label="Tất cả sản phẩm" />
      <ApiState resource={resource} empty={!list.length}>
        <div className={s.categories}>
          {list.map((c, i) => (
            <Reveal key={c.id}>
              <Link to={"/san-pham?danh-muc=" + c.id} className={s.category}>
                <span className={s.categoryImage}>
                  <img
                    src={categoryImage(c.slug, i)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className={s.categoryName}>
                  {c.name} <ArrowRight size={16} aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
          <Reveal>
            <Link to="/ban-do" className={s.category}>
              <span className={s.categoryImage}>
                <img
                  src="/images/market/cat-dat-nung.jpg"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className={s.categoryName}>
                Ghé xưởng trên bản đồ <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          </Reveal>
        </div>
      </ApiState>
    </section>
  );
}
export default function Home() {
  const { actor } = useAuth();
  const resource = useApi("/api/home");
  const data = resource.data;
  return (
    <>
      <Hero signedIn={!!actor} />
      <section className={s.promiseBand}>
        <div className="shell">
          <Promises />
        </div>
      </section>
      <Categories />
      <section className="shell section">
        <SectionHead
          title="Sản phẩm nổi bật"
          to="/san-pham"
          label="Xem tất cả"
        >
          Do Ban quản lý làng nghề chọn từ các xưởng đã được duyệt.
        </SectionHead>
        <ApiState resource={resource} empty={!data?.featuredProducts?.length}>
          <Carousel label="Sản phẩm nổi bật">
            {data?.featuredProducts?.map((item) => (
              <ProductCard item={item} key={item.id} />
            ))}
          </Carousel>
        </ApiState>
      </section>
      <section className={s.tinted}>
        <div className="shell section">
          <SectionHead
            title="Xưởng nổi bật"
            to="/nghe-nhan"
            label="Tất cả xưởng"
          >
            Hộ và xưởng giữ nghề, mỗi nơi một dòng men, một cách làm riêng.
          </SectionHead>
          <ApiState
            resource={resource}
            empty={!data?.featuredWorkshops?.length}
          >
            <CardGrid columns={3}>
              {data?.featuredWorkshops?.slice(0, 3).map((item) => (
                <WorkshopCard item={item} key={item.id} />
              ))}
            </CardGrid>
          </ApiState>
        </div>
      </section>
      <section className={`shell section ${s.split}`}>
        <Reveal className={s.splitImage}>
          <img
            src="/images/market/wholesale.jpg"
            alt="Gốm được bọc rơm, xếp sọt tre chờ giao cho người mua sỉ"
            loading="lazy"
            decoding="async"
            width={1600}
            height={1200}
          />
        </Reveal>
        <Reveal className={s.splitCopy}>
          <p className="eyebrow">Dành cho người mua sỉ</p>
          <h2>Mỗi lô gốm có mã truy xuất riêng.</h2>
          <p>
            Lô ghi rõ số lượng, thời điểm có hàng và các mốc sản xuất. Quét mã
            QR trên lô để xem lại hành trình từ đất tới lò.
          </p>
          <ol className={s.steps}>
            <li>
              <strong>Chọn lô hoặc mô tả nhu cầu</strong>
              <span>Số lượng, quy cách, thời gian cần hàng.</span>
            </li>
            <li>
              <strong>Nhận báo giá từ các xưởng</strong>
              <span>Mỗi xưởng chỉ thấy báo giá của chính mình.</span>
            </li>
            <li>
              <strong>Chọn xưởng phù hợp</strong>
              <span>Hai bên tự thương lượng giao hàng và thanh toán.</span>
            </li>
          </ol>
          <div className="actions">
            <Button to="/lo-mua-si">Xem lô mua sỉ</Button>
            {!actor && (
              <Button to="/dang-ky" tone="brown">
                Tạo tài khoản người mua
              </Button>
            )}
          </div>
        </Reveal>
      </section>
      <section className="shell section">
        <SectionHead title="Lô đang mở mua sỉ" to="/lo-mua-si" label="Tất cả lô" />
        <ApiState resource={resource} empty={!data?.featuredBatches?.length}>
          <Carousel label="Lô đang mở mua sỉ">
            {data?.featuredBatches?.map((item) => (
              <BatchCard item={item} key={item.id} />
            ))}
          </Carousel>
        </ApiState>
      </section>
      <section className={`shell ${s.story}`}>
        <Reveal className={s.storyCopy}>
          <p className="eyebrow">Câu chuyện làng nghề</p>
          <h2>Từ đất, men và lửa lò qua bàn tay người thợ.</h2>
          <p>
            Mỗi sản phẩm trên vCraft kèm các công đoạn do chính xưởng công bố:
            chuốt cốt, sửa hàng, vẽ men, nung lò.
          </p>
          <Button to="/cau-chuyen" tone="light">
            Đọc câu chuyện
          </Button>
        </Reveal>
        <Reveal className={s.storyImages}>
          <img
            src="/images/market/story.jpg"
            alt="Tay người thợ sửa cốt chén trên bàn xoay"
            loading="lazy"
            decoding="async"
          />
          <img
            src="/images/market/kiln.jpg"
            alt="Lò nung gốm đang đỏ lửa"
            loading="lazy"
            decoding="async"
          />
        </Reveal>
      </section>
      <section className="shell section">
        <SectionHead title="Tin từ làng nghề" to="/tin-tuc" label="Tất cả tin" />
        <ApiState resource={resource} empty={!data?.latestNews?.length}>
          <CardGrid columns={3}>
            {data?.latestNews?.slice(0, 3).map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </CardGrid>
        </ApiState>
      </section>
      {!actor && (
        <section className={`shell ${s.join}`}>
          <Reveal className={s.joinCard}>
            <h2>Bạn mua gốm số lượng lớn?</h2>
            <p>
              Tạo tài khoản người mua để gửi yêu cầu báo giá và theo dõi các
              lần trao đổi với xưởng.
            </p>
            <Button to="/dang-ky">Đăng ký người mua sỉ</Button>
          </Reveal>
          <Reveal className={`${s.joinCard} ${s.joinDark}`}>
            <h2>Bạn là hộ, xưởng gốm?</h2>
            <p>
              Mở gian trưng bày: đăng sản phẩm, công bố lô hàng và nhận yêu cầu
              báo giá từ người mua.
            </p>
            <Button to="/dang-ky?vai-tro=ARTISAN" tone="light">
              Đăng ký cho xưởng
            </Button>
          </Reveal>
        </section>
      )}
    </>
  );
}
