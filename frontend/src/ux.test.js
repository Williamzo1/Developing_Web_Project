import test from "node:test";
import assert from "node:assert/strict";
import { assignNewIds } from "./sequence.js";
import { withNext, buyerNext } from "./returnTo.js";
import { planCatalog } from "./catalogQuery.js";
import { readQrRows } from "./qrMural.js";

test("id của công đoạn mới gắn đúng dòng dù chèn giữa và API trả thứ tự khác", () => {
  const sent = [{ key: "a", id: 5 }, { key: "b" }, { key: "c", id: 4 }, { key: "d" }];
  const ids = assignNewIds(sent, [{ id: 9 }, { id: 4 }, { id: 8 }, { id: 5 }]);
  assert.deepEqual([...ids], [["b", 8], ["d", 9]]);
  assert.equal(assignNewIds(sent, []).size, 0);
});
test("trang đích đi qua đăng ký, xác thực, đăng nhập và không nhận địa chỉ ngoài", () => {
  const next = "/mua-si/yeu-cau/moi?xuong=a&tieu-de=Bình men lam";
  const url = new URL(withNext("/xac-thuc-email?ten=an", next), "http://x");
  assert.equal(url.searchParams.get("next"), next);
  assert.equal(url.searchParams.get("ten"), "an");
  for (const bad of [null, "//evil.com", "https://evil.com", "/quan-tri"])
    assert.equal(buyerNext(bad), "");
});
test("danh mục: có dấu tìm ở backend, không dấu lọc ở trình duyệt", () => {
  assert.deepEqual(planCatalog("products", " bình ", "gia-tang").params, {
    q: "bình", sort: "price", direction: "asc",
  });
  assert.equal(planCatalog("products", "binh", "").filterHere, true);
  assert.equal(planCatalog("batches", "bình", "").filterHere, true);
  assert.equal(planCatalog("products", "", "ten").sortHere, true);
  assert.deepEqual(planCatalog("workshops", "", "gia-tang").params, {});
});
test("lưới ô đọc từ ảnh QR giữ đúng từng ô, ảnh khác dạng thì bỏ qua", () => {
  const eye = (i, j) =>
    i >= 0 && i < 7 && j >= 0 && j < 7 &&
    (i % 6 === 0 || j % 6 === 0 || (i > 1 && i < 5 && j > 1 && j < 5));
  const rows = Array.from({ length: 21 }, (_, j) =>
    Array.from({ length: 21 }, (_, i) =>
      eye(i, j) || eye(i - 14, j) || eye(i, j - 14) || (i > 8 && j > 8 && (i * j) % 3 === 0)
        ? "1"
        : "0",
    ).join(""),
  );
  const cell = 9, margin = 40, width = 21 * cell + margin * 2;
  const data = new Uint8ClampedArray(width * width * 4).fill(255);
  for (let y = 0; y < 21 * cell; y++)
    for (let x = 0; x < 21 * cell; x++)
      if (rows[Math.floor(y / cell)][Math.floor(x / cell)] === "1")
        data[((y + margin) * width + x + margin) * 4] = 0;
  assert.deepEqual(readQrRows({ data, width, height: width }), rows);
  const blank = new Uint8ClampedArray(400).fill(255);
  assert.equal(readQrRows({ data: blank, width: 10, height: 10 }), null);
});
