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
        <div className={s.videoFrame}>
          <img
            className={s.heroImage}
            src="/design/8d812.png"
            alt="Đôi bàn tay người thợ đang tạo hình trên bàn xoay gốm"
            fetchPriority="high"
          />
          <small>Ảnh minh họa: Quino Al / Unsplash</small>
          <Button
            tone="brown"
            href="https://www.pexels.com/video/hands-working-with-clay-on-potters-wheel-5321931/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Xem video làm gốm
          </Button>
        </div>
        <div className={s.heroCopy}>
          <h1>
            Gốm thủ công,
            <br />
            chuyện từ những
            <br />
            bàn tay.
          </h1>
          <p className="eyebrow">Bát Tràng · Làng nghề Việt</p>
          <p>
            Gặp người làm nghề, tìm hiểu cách gốm được tạo nên hoặc trao đổi về
            một lô hàng mua sỉ.
          </p>
          <div className={s.heroActions}>
            <Button to="/nghe-nhan">Khám phá nghệ nhân</Button>
            <Button to="/lo-mua-si" tone="brown">
              Tìm lô mua sỉ
            </Button>
          </div>
        </div>
      </section>
      <section className={s.intro}>
        <div className={`shell ${s.introInner}`}>
          <Reveal>
            <h2>
              Chào bạn
              <br />
              ghé thăm
              <br />
              làng nghề Việt
            </h2>
          </Reveal>
          <Reveal>
            <p>
              Từ đất, men và đôi bàn tay, mỗi xưởng giữ lại một cách làm riêng.
              vCraft đưa bạn ghé thăm những người làm nghề, xem sản phẩm và hiểu
              câu chuyện phía sau từng dáng gốm.
            </p>
            <p>
              Khi bạn cần một nguồn cung, bạn có thể tìm đúng xưởng, từng lô
              hàng và bắt đầu một lời trao đổi mua sỉ.
            </p>
            <Button tone="brown" to="/cau-chuyen">
              Câu chuyện làng nghề
            </Button>
          </Reveal>
        </div>
      </section>
      <section className={s.discovery}>
        <div className={`shell ${s.discoveryGrid}`}>
          {[
            ["/san-pham", "62558.png", "Sản phẩm thủ công"],
            ["/nghe-nhan", "846af.png", "Những người giữ nghề"],
            ["/lo-mua-si", "717d6.png", "Kết nối mua sỉ"],
          ].map(([to, image, label]) => (
            <Reveal key={to}>
              <Link to={to} className={s.discoveryLink}>
                <img src={"/design/" + image} alt={label} loading="lazy" />
                <h3>{label}</h3>
              </Link>
            </Reveal>
          ))}
          <div className={s.discoveryCopy}>
            <h2>
              Khám phá
              <br />
              vCraft
            </h2>
            <p>
              Sản phẩm, câu chuyện và kết nối mua sỉ trong một không gian làng
              nghề.
            </p>
            <Button to="/san-pham">Xem sản phẩm</Button>
          </div>
        </div>
      </section>
      <section className="shell section">
        <Reveal className={s.center}>
          <h2>Lướt xem sản phẩm</h2>
          <p>Mỗi sản phẩm là một dáng gốm, một bàn tay và một câu chuyện.</p>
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
        <div className={s.centerAction}>
          <Button to="/san-pham">Khám phá tất cả sản phẩm</Button>
        </div>
      </section>
      <section className={`shell section ${s.artisan}`}>
        <Reveal>
          <Photo
            image={workshop?.coverImage || "/design/846af.png"}
            alt={workshop?.name || "Không gian làm gốm truyền thống"}
          />
        </Reveal>
        <Reveal>
          <h2>
            “Giữ nghề là giữ
            <br />
            một phần nếp nhà.”
          </h2>
          <p className="eyebrow">Những người làm nghề</p>
          {workshop ? (
            <>
              <h3>{workshop.name}</h3>
              <p className="prose">{workshop.description}</p>
            </>
          ) : (
            <p>
              Đi qua mỗi xưởng gốm, gặp một cách giữ lửa. Khám phá những con
              người tiếp nối câu chuyện của đất và men.
            </p>
          )}
          <Button to={workshop ? "/nghe-nhan/" + workshop.slug : "/nghe-nhan"}>
            Ghé thăm nghệ nhân
          </Button>
        </Reveal>
      </section>
      <section className={`shell section ${s.wholesale}`}>
        <Reveal>
          <h2>
            Nguồn cung có câu chuyện.
            <br />
            Đối tác có trách nhiệm.
          </h2>
          <p>
            Khám phá những lô hàng công khai, xem rõ nguồn gốc và trao đổi trực
            tiếp với người làm nghề.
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
                alt="Những dáng gốm đang chờ đến tay người trân trọng"
                loading="lazy"
              />
              <p className={s.note}>
                Tìm hiểu từng lô gốm qua mã truy xuất và câu chuyện sản xuất.
              </p>
            </Reveal>
          )}
        </div>
      </section>
      <section className="shell section">
        <Reveal>
          <h2>Tin từ làng nghề</h2>
        </Reveal>
        <ApiState resource={resource} empty={data?.latestNews?.length === 0}>
          <CardGrid>
            {data?.latestNews?.slice(0, 3).map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </CardGrid>
        </ApiState>
        <div className="actions">
          <Button to="/tin-tuc">Xem tất cả tin</Button>
        </div>
      </section>
    </>
  );
}
