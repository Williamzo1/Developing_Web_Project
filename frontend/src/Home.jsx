import React from "react";
import { Link } from "react-router-dom";
import { useApi } from "./useApi";
import { useAuth } from "./Auth";
import { ApiState, Button, Reveal } from "./UI";
import {
  ProductCard,
  WorkshopCard,
  BatchCard,
  NewsCard,
  CardGrid,
  Marquee,
} from "./Cards";
import { HeroSlider } from "./HeroSlider";
import KilnSection from "./KilnSection";
import {
  AlternatingBand,
  CategoryTabs,
  CategoryTiles,
  ClosingBand,
  MotionToggle,
  useCategoryProducts,
  usePlaying,
} from "./Showcase";
import {
  BatchJourney,
  Faq,
  Heritage,
  Stats,
  TagRow,
  VisitMap,
  WorkshopStories,
} from "./HomeSections";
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
          {label}
        </Link>
      )}
    </Reveal>
  );
}
function Hero({ signedIn, motion }) {
  return (
    <section className={s.hero}>
      <HeroSlider playing={motion.playing} />
      <div className={`shell ${s.heroCopy}`}>
        <h1 className={s.rise}>
          Gốm thủ công Bát Tràng, mua sỉ thẳng từ xưởng.
        </h1>
        <p className={s.rise} style={{ "--d": "120ms" }}>
          Xem hồ sơ từng xưởng, truy xuất từng lô bằng mã QR.
        </p>
        <div className={s.rise} style={{ "--d": "240ms" }}>
          {signedIn ? (
            <Button to="/lo-mua-si" tone="light">
              Tìm lô mua sỉ
            </Button>
          ) : (
            <Button to="/dang-ky" tone="light">
              Đăng ký mua sỉ
            </Button>
          )}
          <small>
            {signedIn ? (
              <Link to="/nghe-nhan">Xem các xưởng</Link>
            ) : (
              <>
                Bạn là xưởng gốm?{" "}
                <Link to="/dang-ky?vai-tro=ARTISAN">Mở gian trưng bày</Link>
              </>
            )}
          </small>
        </div>
      </div>
      <MotionToggle motion={motion} className={s.heroToggle} />
    </section>
  );
}
// Ảnh cho mảng đổi cảnh: ưu tiên ảnh thật từ API, thiếu thì dùng ảnh tĩnh.
const covers = (list, fallback) => {
  const images = (list || []).map((i) => i.coverImage).filter(Boolean);
  return images.length > 1 ? images : fallback;
};
export default function Home() {
  const { actor } = useAuth();
  const motion = usePlaying();
  const resource = useApi("/api/home");
  const categories = useApi("/api/quote-categories");
  const groups = useCategoryProducts(categories.data);
  const data = resource.data;
  return (
    <div className={s.page}>
      <Hero signedIn={!!actor} motion={motion} />
      <Stats />
      <CategoryTabs resource={categories} groups={groups} motion={motion} />
      <section className={s.story}>
        <div className="shell">
          <div className={s.storyHead}>
            <h2>
              Đất, men và lửa.
              <span>Qua bàn tay người Bát Tràng.</span>
            </h2>
            <div>
              <p>
                Mỗi sản phẩm trên vCraft kèm các công đoạn do chính xưởng công
                bố: chuốt cốt, sửa hàng, vẽ men, nung lò.
              </p>
              <Link to="/cau-chuyen">Đọc câu chuyện làng nghề</Link>
            </div>
          </div>
          <Reveal className={s.storyPhoto}>
            <img
              src="/images/market/workshop.jpg"
              alt="Trong một xưởng gốm Bát Tràng, chén mộc xếp thành hàng trên ván"
              loading="lazy"
              decoding="async"
            />
          </Reveal>
        </div>
      </section>
      <KilnSection enabled={motion.playing} />
      <Heritage />
      <section className={`shell section ${s.tight}`}>
        <SectionHead title="Sản phẩm nổi bật" to="/san-pham" label="Xem tất cả">
          Do Ban quản lý làng nghề chọn từ các xưởng đã được duyệt.
        </SectionHead>
        <ApiState resource={resource} empty={!data?.featuredProducts?.length}>
          <Marquee label="Sản phẩm nổi bật">
            {data?.featuredProducts?.map((item) => (
              <ProductCard item={item} key={item.id} />
            ))}
          </Marquee>
        </ApiState>
      </section>
      <AlternatingBand
        motion={motion}
        left={covers(data?.featuredBatches, [
          "/images/market/hero-trim.jpg",
          "/images/market/hero-glaze.jpg",
          "/images/market/hero-kiln.jpg",
        ])}
        right={covers(data?.featuredProducts, [
          "/images/market/cat-binh.jpg",
          "/images/market/cat-am-chen.jpg",
          "/images/market/cat-tuong.jpg",
        ])}
      >
        <h2>Mỗi xưởng một tay nghề, một dòng men.</h2>
        <p>
          Từ men lam, men rạn đến đất nung và sơn mài. Tìm xưởng làm đúng thứ
          cửa hàng bạn cần.
        </p>
        <Button to="/nghe-nhan" tone="light">
          Xem các xưởng
        </Button>
      </AlternatingBand>
      {!!categories.data?.length && (
        <section className="shell section">
          <SectionHead title="Khám phá danh mục" to="/san-pham" label="Tất cả sản phẩm" />
          <CategoryTiles categories={categories.data} />
          <TagRow />
        </section>
      )}
      <BatchJourney batches={data?.featuredBatches} motion={motion} />
      <section className="shell section">
        <SectionHead title="Xưởng nổi bật" to="/ban-do" label="Xem trên bản đồ" />
        <ApiState resource={resource} empty={!data?.featuredWorkshops?.length}>
          <CardGrid columns={3}>
            {data?.featuredWorkshops?.slice(0, 3).map((item) => (
              <WorkshopCard item={item} key={item.id} />
            ))}
          </CardGrid>
        </ApiState>
      </section>
      <WorkshopStories motion={motion} />
      <section className={s.splitBand}>
        <div className={`shell ${s.split}`}>
          <div className={s.splitCopy}>
            <h2>Mỗi lô gốm có mã truy xuất riêng.</h2>
            <dl>
              <dt>Chọn lô hoặc mô tả nhu cầu</dt>
              <dd>Số lượng, quy cách, thời gian cần hàng.</dd>
              <dt>Nhận báo giá từ các xưởng</dt>
              <dd>Mỗi xưởng chỉ thấy báo giá của chính mình.</dd>
              <dt>Chọn xưởng phù hợp</dt>
              <dd>Hai bên tự thương lượng giao hàng và thanh toán.</dd>
            </dl>
            <Button to="/lo-mua-si">Xem lô mua sỉ</Button>
          </div>
          <Reveal className={s.splitImage}>
            <img
              src="/images/market/wholesale.jpg"
              alt="Gốm được bọc giấy, xếp sọt tre lót rơm chờ giao cho người mua sỉ"
              loading="lazy"
              decoding="async"
            />
          </Reveal>
        </div>
      </section>
      <section className="shell section">
        <SectionHead title="Lô đang mở mua sỉ" to="/lo-mua-si" label="Tất cả lô" />
        <ApiState resource={resource} empty={!data?.featuredBatches?.length}>
          <Marquee label="Lô đang mở mua sỉ" direction="right">
            {data?.featuredBatches?.map((item) => (
              <BatchCard item={item} key={item.id} />
            ))}
          </Marquee>
        </ApiState>
      </section>
      <VisitMap />
      <section className={`shell section ${s.tight}`}>
        <SectionHead title="Tin từ làng nghề" to="/tin-tuc" label="Tất cả tin" />
        <ApiState resource={resource} empty={!data?.latestNews?.length}>
          <CardGrid columns={4}>
            {data?.latestNews?.slice(0, 4).map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </CardGrid>
        </ApiState>
      </section>
      <Faq />
      <ClosingBand groups={groups} motion={motion} signedIn={!!actor} />
    </div>
  );
}
