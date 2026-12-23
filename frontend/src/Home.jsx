import React from "react";
import { Link } from "react-router-dom";
import { useApi } from "./useApi";
import { ApiState, Button, Reveal, Photo } from "./UI";
import { ProductCard, BatchCard, NewsCard, CardGrid } from "./Cards";
import s from "./Home.module.css";
export default function Home() {
  const resource = useApi("/api/home");
  const data = resource.data;
  const workshop = data?.featuredWorkshops?.[0];
  return (
    <>
      <section className={`shell ${s.hero}`}>
        <div className={s.heroCopy}>
          <p className="eyebrow">Làng gốm Bát Tràng · Hà Nội</p>
          <h1>Gốm Bát Tràng, từ xưởng đến từng lô hàng.</h1>
          <p className={s.heroLead}>
            Xem hồ sơ từng xưởng, cách một sản phẩm được làm ra và truy xuất
            từng lô bằng mã QR. Người mua sỉ gửi yêu cầu báo giá thẳng tới xưởng.
          </p>
          <div className={s.heroActions}>
            <Button to="/nghe-nhan">Xem các xưởng</Button>
            <Button to="/lo-mua-si" tone="brown">
              Tìm lô mua sỉ
            </Button>
          </div>
        </div>
        <figure className={s.heroFigure}>
          {/* Vân bàn xoay: vòng đồng tâm lệch tâm, quay chậm dần rồi dừng khi trang mở. */}
          <div className={s.wheel} aria-hidden="true" />
          <img
            className={s.heroImage}
            src="/design/8d812.png"
            alt="Đôi bàn tay người thợ đang tạo hình trên bàn xoay gốm"
            width={1600}
            height={1067}
            fetchPriority="high"
          />
          <figcaption>
            <span>Ảnh: Quino Al / Unsplash</span>
            <a
              href="https://www.pexels.com/video/hands-working-with-clay-on-potters-wheel-5321931/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Xem video làm gốm (Pexels)
            </a>
          </figcaption>
        </figure>
      </section>
      <section className={s.intro}>
        <div className={`shell ${s.introInner}`}>
          <Reveal>
            <h2>Ghé xưởng trước khi đặt hàng.</h2>
          </Reveal>
          <Reveal>
            <p>
              Mỗi xưởng có trang hồ sơ riêng: giới thiệu, chứng nhận, lịch đón
              khách và vị trí trên bản đồ. Bản đồ đánh dấu xưởng nào đang mở cửa
              ngay lúc bạn xem.
            </p>
            <div className="actions">
              <Button to="/ban-do" className={s.onDark}>
                Mở bản đồ xưởng
              </Button>
              <Button tone="brown" to="/cau-chuyen" className={s.onDarkOutline}>
                Câu chuyện làng nghề
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
      <section className={`shell ${s.discovery}`}>
        <div className={s.discoveryGrid}>
          <div className={s.discoveryCopy}>
            <h2>Khám phá</h2>
            <p>
              Sản phẩm của các xưởng, hồ sơ người làm nghề và những lô đang mở
              cho mua sỉ.
            </p>
          </div>
          {[
            ["/san-pham", "62558.png", "Sản phẩm", 1024, 1024],
            ["/nghe-nhan", "846af.png", "Nghệ nhân", 1536, 1024],
            ["/lo-mua-si", "717d6.png", "Lô mua sỉ", 1536, 1024],
          ].map(([to, image, label, width, height]) => (
            <Reveal key={to}>
              <Link to={to} className={s.discoveryLink}>
                <img
                  src={"/design/" + image}
                  alt=""
                  width={width}
                  height={height}
                  loading="lazy"
                  decoding="async"
                />
                <h3>{label}</h3>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="shell section">
        <Reveal className={s.sectionHead}>
          <h2>Sản phẩm nổi bật</h2>
          <Link to="/san-pham">Tất cả sản phẩm</Link>
        </Reveal>
        <ApiState
          resource={resource}
          empty={data?.featuredProducts?.length === 0}
        >
          <CardGrid>
            {data?.featuredProducts?.map((item) => (
              <ProductCard item={item} key={item.id} />
            ))}
          </CardGrid>
        </ApiState>
      </section>
      <section className={`shell section ${s.artisan}`}>
        <Reveal>
          <Photo
            image={workshop?.coverImage || "/design/846af.png"}
            alt={workshop?.name || "Không gian làm gốm trong một xưởng"}
          />
        </Reveal>
        <Reveal>
          <p className="eyebrow">Xưởng nổi bật</p>
          <h2>{workshop ? workshop.name : "Những người làm nghề"}</h2>
          {workshop ? (
            <p className="prose">{workshop.description}</p>
          ) : (
            <p>
              Hồ sơ mỗi xưởng gồm giới thiệu, sản phẩm, lịch đón khách và các
              chứng nhận đã được Ban quản lý duyệt.
            </p>
          )}
          <Button to={workshop ? "/nghe-nhan/" + workshop.slug : "/nghe-nhan"}>
            {workshop ? "Xem hồ sơ xưởng" : "Xem các xưởng"}
          </Button>
        </Reveal>
      </section>
      <section className={`shell section ${s.wholesale}`}>
        <Reveal>
          <p className="eyebrow">Mua sỉ</p>
          <h2>Lô mua sỉ có mã truy xuất.</h2>
          <p>
            Mỗi lô ghi rõ số lượng, thời điểm có hàng và các mốc sản xuất. Quét
            mã QR trên lô để xem lại các mốc đó.
          </p>
          <Button to="/lo-mua-si">Danh mục lô mua sỉ</Button>
          <p className={s.note}>
            Sản phẩm là thiết kế chung. Mỗi lô có số lượng, thời điểm và hành
            trình riêng.
          </p>
        </Reveal>
        <div>
          {data?.featuredBatches?.[0] ? (
            <BatchCard item={data.featuredBatches[0]} />
          ) : (
            <Reveal>
              <img
                className={s.wholesaleImage}
                src="/design/717d6.png"
                alt="Các sản phẩm gốm xếp chờ đóng lô"
                width={1536}
                height={1024}
                loading="lazy"
                decoding="async"
              />
            </Reveal>
          )}
        </div>
      </section>
      <section className="shell section">
        <Reveal className={s.sectionHead}>
          <h2>Tin từ làng nghề</h2>
          <Link to="/tin-tuc">Tất cả tin</Link>
        </Reveal>
        <ApiState resource={resource} empty={data?.latestNews?.length === 0}>
          <CardGrid>
            {data?.latestNews?.slice(0, 3).map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </CardGrid>
        </ApiState>
      </section>
    </>
  );
}
