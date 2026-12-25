import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import { useApi } from "./useApi";
import { useTitle } from "./useTitle";
import { planCatalog, sorts } from "./catalogQuery";
import { query } from "./api";
import { normalize, items, kinds, newsKinds } from "./format";
import { ApiState, Pagination, Notice } from "./UI";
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
      "Thiết kế và quy trình làm gốm do các xưởng công bố. Số lượng và giá sỉ nằm ở từng lô.",
    endpoint: "/api/products/page",
    Card: ProductCard,
    columns: 4,
    placeholder: "Tìm trong sản phẩm…",
  },
  workshops: {
    title: "Các xưởng gốm",
    label: "Xưởng gốm",
    description:
      "Hồ sơ mỗi xưởng gồm giới thiệu, sản phẩm, lịch đón khách và chứng nhận.",
    endpoint: "/api/workshops",
    Card: WorkshopCard,
    columns: 3,
    placeholder: "Tên xưởng, nghệ nhân…",
  },
  batches: {
    title: "Lô mua sỉ",
    label: "Lô mua sỉ",
    description:
      "Mỗi lô có số lượng, thời điểm và hành trình riêng. Trao đổi trực tiếp với xưởng về nhu cầu của bạn.",
    endpoint: "/api/batches",
    Card: BatchCard,
    columns: 4,
    placeholder: "Tên lô, mã lô…",
  },
  news: {
    title: "Tin từ làng nghề",
    label: "Tin tức",
    description:
      "Giá nguyên liệu, lịch cúp điện, chính sách và sự kiện trong làng nghề.",
    endpoint: "/api/news",
    Card: NewsCard,
    columns: 3,
    placeholder: "Tìm bài viết…",
  },
};
// Chờ người dùng ngừng gõ một nhịp rồi mới gọi API.
function useSettled(value, delay = 250) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    if (!value) {
      setSettled(value);
      return undefined;
    }
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
// Một nhóm lọc dạng danh sách chọn một (radio) trong cột bên trái.
function FilterGroup({ title, name, value, options, onChange, resource }) {
  return (
    <fieldset className={s.group}>
      <legend>{title}</legend>
      {resource?.loading && <p className={s.groupNote}>Đang tải…</p>}
      {resource?.error && (
        <Notice
          error={resource.error}
          retry={resource.reload}
          title="Chưa tải được tùy chọn lọc"
        />
      )}
      <div className={s.options}>
        {[["", "Tất cả"], ...options].map(([key, label]) => (
          <label key={key || "all"} className={s.option}>
            <input
              type="radio"
              name={name}
              value={key}
              checked={String(value || "") === String(key)}
              onChange={() => onChange(key)}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export default function Catalog({ type = "products" }) {
  const [params, setParams] = useSearchParams();
  const c = config[type];
  const page = Math.max(0, Number(params.get("trang")) || 0);
  const term = params.get("tim") || "";
  const plan = planCatalog(type, useSettled(term), params.get("sap-xep") || "");
  const { sort } = plan;
  // Chỉ tải hết danh sách khi phải lọc/sắp xếp ở trình duyệt.
  const all = plan.filterHere || plan.sortHere;
  useTitle(c.label);
  const filters = {
    page: all ? void 0 : page,
    size: 12,
    workshopId: params.get("xuong"),
    categoryId: params.get("danh-muc"),
    tagSlug: params.get("the"),
    kind: params.get("loai"),
    productId: type === "batches" ? params.get("san-pham") : void 0,
    ...plan.params,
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
    if (plan.filterHere)
      list = list.filter((item) =>
        normalize(item.name || item.title || item.code).includes(
          normalize(plan.term),
        ),
      );
    if (plan.sortHere)
      list = [...list].sort((a, b) =>
        (a.name || a.title || "").localeCompare(b.name || b.title || "", "vi"),
      );
  }
  const total = all ? list.length : resource.data?.totalElements;
  const pages = all ? Math.ceil(list.length / 12) : resource.data?.totalPages;
  const visible = all ? list.slice(page * 12, (page + 1) * 12) : list;
  const Card = c.Card;

  const categoryOptions = (categories.data || []).map((x) => [String(x.id), x.name]);
  const tagOptions = (tags.data || []).map((x) => [x.slug, x.name]);
  const workshopOptions = items(workshops.data).map((w) => [String(w.id), w.name]);
  const productOptions = items(products.data).map((p) => [String(p.id), p.name]);
  const kindOptions = Object.entries(type === "news" ? newsKinds : kinds);
  // Nhãn của các bộ lọc đang bật, để hiện thành "chip" có nút xóa.
  const lookup = (options, key) =>
    options.find(([k]) => String(k) === String(key))?.[1] || key;
  const active = [
    ["tim", term && "“" + term + "”"],
    ["danh-muc", params.get("danh-muc") && lookup(categoryOptions, params.get("danh-muc"))],
    ["the", params.get("the") && lookup(tagOptions, params.get("the"))],
    ["xuong", params.get("xuong") && lookup(workshopOptions, params.get("xuong"))],
    ["loai", params.get("loai") && lookup(kindOptions, params.get("loai"))],
    ["san-pham", params.get("san-pham") && lookup(productOptions, params.get("san-pham"))],
  ].filter(([, label]) => label);

  return (
    <section className="shell section">
      <nav className={s.breadcrumb} aria-label="Đường dẫn">
        <Link to="/">Trang chủ</Link>
        <span aria-hidden="true">/</span>
        <span>{c.label}</span>
      </nav>
      <header className={s.heading}>
        <h1>{c.title}</h1>
        <p>{c.description}</p>
      </header>
      <div className={s.layout}>
        <aside className={s.sidebar} aria-label="Bộ lọc">
          <div className={s.searchField}>
            <label htmlFor="catalog-search" className="sr-only">
              Tìm kiếm
            </label>
            <input
              id="catalog-search"
              type="search"
              enterKeyHint="search"
              value={term}
              placeholder={c.placeholder}
              onChange={(e) => update("tim", e.target.value)}
            />
          </div>
          {type === "products" && (
            <>
              <FilterGroup
                title="Danh mục"
                name="danh-muc"
                value={params.get("danh-muc")}
                options={categoryOptions}
                resource={categories}
                onChange={(v) => update("danh-muc", v)}
              />
              <FilterGroup
                title="Đặc trưng"
                name="the"
                value={params.get("the")}
                options={tagOptions}
                resource={tags}
                onChange={(v) => update("the", v)}
              />
            </>
          )}
          {type === "batches" && (
            <>
              <FilterGroup
                title="Loại lô"
                name="loai"
                value={params.get("loai")}
                options={kindOptions}
                onChange={(v) => update("loai", v)}
              />
              <FilterGroup
                title="Sản phẩm"
                name="san-pham"
                value={params.get("san-pham")}
                options={productOptions}
                resource={products}
                onChange={(v) => update("san-pham", v)}
              />
            </>
          )}
          {["products", "batches"].includes(type) && (
            <FilterGroup
              title="Xưởng"
              name="xuong"
              value={params.get("xuong")}
              options={workshopOptions}
              resource={workshops}
              onChange={(v) => update("xuong", v)}
            />
          )}
          {type === "news" && (
            <FilterGroup
              title="Loại tin"
              name="loai"
              value={params.get("loai")}
              options={kindOptions}
              onChange={(v) => update("loai", v)}
            />
          )}
        </aside>
        <div className={s.results}>
          <div className={s.toolbar}>
            <p role="status" className={s.count}>
              {resource.loading
                ? "Đang tìm nội dung phù hợp…"
                : total != null
                  ? total + " kết quả"
                  : ""}
            </p>
            <label className={s.sort}>
              <span>Sắp xếp</span>
              <select
                value={sort}
                onChange={(e) => update("sap-xep", e.target.value)}
              >
                <option value="">Mặc định</option>
                {sorts[type].map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {active.length > 0 && (
            <div className={s.chips}>
              {active.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={s.chip}
                  onClick={() => update(key, "")}
                  aria-label={"Bỏ lọc " + label}
                >
                  {label}
                  <X size={14} aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                className={s.clear}
                onClick={() => setParams({})}
              >
                Xóa tất cả
              </button>
            </div>
          )}
          <ApiState resource={resource} empty={!visible.length}>
            <CardGrid columns={c.columns}>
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
        </div>
      </div>
    </section>
  );
}
