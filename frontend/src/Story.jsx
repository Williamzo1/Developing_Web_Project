import React from "react";
import { useApi } from "./useApi";
import { useTitle } from "./useTitle";
import { items } from "./format";
import { ApiState, Button, Photo } from "./UI";
import { CardGrid, WorkshopCard } from "./Cards";
import { Heritage } from "./HomeSections";
import KilnSection from "./KilnSection";
import s from "./Story.module.css";

// Nội dung và nguồn: docs/04-plan/demo-content-sources.md
const craft = [
  [
    "Tạo hình",
    "Chuốt cốt trên bàn xoay hoặc đổ khuôn, rồi sửa miệng, cổ và chân bằng tay.",
    "/images/market/hero-trim.jpg",
    "Thợ sửa cốt gốm trên bàn xoay",
  ],
  [
    "Phơi cốt",
    "Cốt mộc được xếp lên ván cho khô đều. Dáng càng lớn càng phải phơi lâu để không nứt.",
    "/images/market/workshop.jpg",
    "Cốt gốm xếp trên ván trong xưởng",
  ],
  [
    "Tráng men",
    "Nhúng hoặc dội men lên cốt đã khô. Mỗi nhà có công thức riêng, thường truyền lại bằng kinh nghiệm.",
    "/images/market/hero-glaze.jpg",
    "Nhúng men cho chén gốm",
  ],
  [
    "Nung lò",
    "Lửa tăng dần tới khoảng 1.200–1.300°C rồi hạ thật chậm. Mở lò mới biết mẻ gốm có đạt hay không.",
    "/images/market/hero-kiln.jpg",
    "Lửa cháy trong lò nung gốm",
  ],
];

export default function Story() {
  useTitle("Câu chuyện làng gốm");
  const workshops = useApi("/api/workshops?page=0&size=6");
  const list = items(workshops.data);
  return (
    <>
      <section className={`shell section ${s.hero}`}>
        <div>
          <p className="eyebrow">Câu chuyện làng gốm</p>
          <h1>Từ đất, men và đôi bàn tay.</h1>
          <p className="lead">
            Mỗi xưởng ở Bát Tràng giữ một cách làm riêng. Mỗi dáng gốm mang câu
            chuyện của người đã tạo nên nó.
          </p>
          <p>
            vCraft mở cửa để bạn gặp nghệ nhân, hiểu quy trình và theo dấu từng
            lô gốm trước khi đặt mua sỉ.
          </p>
          <Button to="/nghe-nhan">Gặp những người giữ nghề</Button>
        </div>
        <Photo
          image="/images/market/story.jpg"
          alt="Đôi bàn tay sửa cốt chén trên bàn xoay"
          eager
        />
      </section>
      <KilnSection />
      <section className={s.band}>
        <div className="shell section">
          <h2>Bốn chặng làm nên một món gốm</h2>
          <ol className={s.craft}>
            {craft.map(([name, text, image, alt]) => (
              <li key={name}>
                <Photo image={image} alt={alt} />
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Heritage />
      <section className={s.band}>
        <div className="shell section">
          <h2>Những xưởng đang giữ nghề</h2>
          <p className={s.lead}>
            Mở hồ sơ từng xưởng để đọc chuyện gia đình, xem công đoạn và lịch
            đón khách.
          </p>
          <ApiState resource={workshops} empty={!list.length}>
            <CardGrid columns={3}>
              {list.map((item) => (
                <WorkshopCard key={item.id} item={item} />
              ))}
            </CardGrid>
          </ApiState>
          <div className="actions">
            <Button to="/ban-do">Ghé thăm làng nghề</Button>
            <Button tone="brown" to="/san-pham">
              Khám phá sản phẩm
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
