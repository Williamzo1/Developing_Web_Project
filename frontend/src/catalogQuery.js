import { normalize } from "./format.js";

export const sorts = {
  products: [
    ["moi", "Mới nhất"],
    ["gia-tang", "Giá thấp đến cao"],
    ["gia-giam", "Giá cao đến thấp"],
    ["ten", "Tên từ A đến Z"],
  ],
  workshops: [
    ["moi", "Mới nhất"],
    ["ten", "Tên từ A đến Z"],
  ],
  batches: [["ten", "Tên từ A đến Z"]],
  news: [["ten", "Tên từ A đến Z"]],
};
const serverSorts = {
  moi: { sort: "createdAt", direction: "desc" },
  "gia-tang": { sort: "price", direction: "asc" },
  "gia-giam": { sort: "price", direction: "desc" },
};
const hasMarks = (text) => normalize(text) !== text.toLocaleLowerCase("vi");

// Quyết định phần nào để backend tìm/sắp xếp, phần nào làm ở trình duyệt:
// - Backend tìm có phân biệt dấu, nên từ khóa không dấu ("binh") lọc ở trình duyệt.
// - Sắp theo tên cũng ở trình duyệt để đúng thứ tự tiếng Việt.
// - API lô và tin chưa có tham số tìm/sắp xếp.
export function planCatalog(type, rawTerm, rawSort) {
  const term = rawTerm.trim().normalize("NFC").slice(0, 160);
  const sort = sorts[type].some(([key]) => key === rawSort) ? rawSort : "";
  const searchable = type === "products" || type === "workshops";
  const filterHere = !!term && !(searchable && hasMarks(term));
  const sortHere = sort === "ten";
  return {
    term,
    sort,
    filterHere,
    sortHere,
    params: {
      ...(term && !filterHere ? { q: term } : {}),
      ...(serverSorts[sort] || {}),
    },
  };
}
