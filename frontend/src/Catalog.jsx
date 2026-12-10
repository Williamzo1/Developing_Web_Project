import React from "react";
import { useSearchParams } from "react-router-dom";
import { useApi } from "./useApi";
import { query } from "./api";
import { normalize, items, kinds, newsKinds } from "./format";
import { ApiState, Field, Pagination, Button, Notice } from "./UI";
import {
  ProductCard,
  WorkshopCard,
  BatchCard,
  NewsCard,
  CardGrid,
} from "./Cards";
import s from "./Catalog.module.css";
const config = {
  products: {
    title: "Sản phẩm của các xưởng",
    label: "Sản phẩm",
    description:
      "Khám phá thiết kế và quy trình làm gốm từ các xưởng. Tìm lô cụ thể trong mục Lô mua sỉ.",
    endpoint: "/api/products/page",
    Card: ProductCard,
  },
  workshops: {
    title: "Các xưởng gốm",
    label: "Nghệ nhân",
    description:
      "Hồ sơ mỗi xưởng gồm giới thiệu, sản phẩm, lịch đón khách và chứng nhận.",
    endpoint: "/api/workshops",
    Card: WorkshopCard,
  },
  batches: {
    title: "Lô mua sỉ",
    label: "Mua sỉ",
    description:
      "Mỗi lô có số lượng, thời điểm và hành trình riêng. Trao đổi trực tiếp với xưởng về nhu cầu của bạn.",
    endpoint: "/api/batches",
    Card: BatchCard,
  },
  news: {
    title: "Tin từ làng nghề",
    label: "Tin tức",
    description:
      "Giá nguyên liệu, lịch cúp điện, chính sách và sự kiện trong làng nghề.",
    endpoint: "/api/news",
    Card: NewsCard,
  },
};
export default function Catalog({ type = "products" }) {
  const [params, setParams] = useSearchParams();
  const c = config[type];
  const page = Math.max(0, Number(params.get("trang")) || 0);
  const term = params.get("tim") || "";
  const sort = params.get("sap-xep") || "";
  const all = !!term || !!sort;
  const filters = {
    page: all ? void 0 : page,
    size: 12,
    workshopId: params.get("xuong"),
    categoryId: params.get("danh-muc"),
    tagSlug: params.get("the"),
    kind: params.get("loai"),
    productId: type === "batches" ? params.get("san-pham") : void 0,
  };
  const resource = useApi(query(c.endpoint, filters), { all });
  const categories = useApi(
    type === "products" ? "/api/quote-categories" : null,
  );
  const tags = useApi(type === "products" ? "/api/quote-tags" : null);
  const workshops = useApi(
    ["products", "batches"].includes(type) ? "/api/workshops" : null,
    { all: true },
  );
  const products = useApi(type === "batches" ? "/api/products" : null);
  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "trang") next.delete("trang");
    setParams(next, { replace: key === "tim" });
  };
  let list = items(resource.data);
  if (all) {
    list = list.filter((item) =>
      normalize(item.name || item.title || item.code).includes(normalize(term)),
    );
    if (sort === "ten")
      list = [...list].sort((a, b) =>
        (a.name || a.title || "").localeCompare(b.name || b.title || "", "vi"),
      );
  }
  const total = all ? list.length : resource.data?.totalElements;
  const pages = all ? Math.ceil(list.length / 12) : resource.data?.totalPages;
  const visible = all ? list.slice(page * 12, (page + 1) * 12) : list;
  const Card = c.Card;
  return (
    <section className="shell section">
      <div className={s.heading}>
        <p className="eyebrow">{c.label}</p>
        <h1>{c.title}</h1>
        <p className="lead muted">{c.description}</p>
      </div>
      <div className={s.filters}>
        <Field
          label="Tìm kiếm"
          name="tim"
          type="search"
          enterKeyHint="search"
          value={term}
          placeholder={
            type === "workshops"
              ? "Tên nghệ nhân, xưởng…"
              : type === "news"
                ? "Tìm bài viết…"
                : "Tên sản phẩm, lô…"
          }
          onChange={(e) => update("tim", e.target.value)}
        />
        {["products", "batches"].includes(type) && (
          <Field
            label="Nghệ nhân / xưởng"
            value={params.get("xuong") || ""}
            onChange={(e) => update("xuong", e.target.value)}
          >
            <select>
              <option value="">Tất cả xưởng</option>
              {items(workshops.data).map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        {type === "products" && (
          <>
            <Field
              label="Danh mục"
              value={params.get("danh-muc") || ""}
              onChange={(e) => update("danh-muc", e.target.value)}
            >
              <select>
                <option value="">Tất cả danh mục</option>
                {categories.data?.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Đặc trưng"
              value={params.get("the") || ""}
              onChange={(e) => update("the", e.target.value)}
            >
              <select>
                <option value="">Tất cả đặc trưng</option>
                {tags.data?.map((x) => (
                  <option key={x.id} value={x.slug}>
                    {x.name}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}
        {type === "batches" && (
          <>
            <Field
              label="Loại lô"
              value={params.get("loai") || ""}
              onChange={(e) => update("loai", e.target.value)}
            >
              <select>
                <option value="">Tất cả lô</option>
                {Object.entries(kinds).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Sản phẩm"
              value={params.get("san-pham") || ""}
              onChange={(e) => update("san-pham", e.target.value)}
            >
              <select>
                <option value="">Tất cả sản phẩm</option>
                {items(products.data).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}
        {type === "news" && (
          <Field
            label="Loại tin"
            value={params.get("loai") || ""}
            onChange={(e) => update("loai", e.target.value)}
          >
            <select>
              <option value="">Tất cả tin</option>
              {Object.entries(newsKinds).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field
          label="Sắp xếp"
          value={sort}
          onChange={(e) => update("sap-xep", e.target.value)}
        >
          <select>
            <option value="">Mặc định</option>
            <option value="ten">Tên từ A đến Z</option>
          </select>
        </Field>
      </div>
      {[categories, tags, workshops, products]
        .filter((x) => x.error)
        .map((x, i) => (
          <Notice
            key={i}
            error={x.error}
            retry={x.reload}
            title="Chưa tải được tùy chọn lọc"
          />
        ))}
      {params.size > 0 && (
        <div className="actions">
          <Button tone="brown" onClick={() => setParams({})}>
            Xóa bộ lọc
          </Button>
        </div>
      )}
      <p className={s.result} role="status">
        {resource.loading
          ? "Đang tìm nội dung phù hợp…"
          : total != null
            ? total + " kết quả"
            : ""}
      </p>
      <ApiState resource={resource} empty={!visible.length}>
        <CardGrid>
          {visible.map((item) => (
            <Card key={item.id} item={item} />
          ))}
        </CardGrid>
      </ApiState>
      <Pagination
        page={page}
        pages={pages}
        total={total}
        onChange={(n) => update("trang", n)}
      />
    </section>
  );
}
