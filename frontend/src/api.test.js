import test from "node:test";
import assert from "node:assert/strict";
import { api, allPages, query, session, ApiError } from "./api.js";
import { normalize, money, mediaUrl } from "./format.js";
import { trackUploads, discardUploads } from "./uploads.js";
const storage = /* @__PURE__ */ new Map();
globalThis.sessionStorage = {
  getItem: (k) => storage.get(k) || null,
  setItem: (k, v) => storage.set(k, v),
  removeItem: (k) => storage.delete(k),
};
globalThis.window = Object.assign(new EventTarget(), {
  location: { origin: "http://localhost:5173" },
});
test("API client: xác thực, lỗi, dữ liệu và phân trang", async (t) => {
  const original = globalThis.fetch;
  try {
    await t.test(
      "token nằm trong header; JSON giữ nguyên version",
      async () => {
        session.set("test-only-token");
        globalThis.fetch = async (path, options) => {
          assert.equal(options.headers.Authorization, "Bearer test-only-token");
          assert.equal(JSON.parse(options.body).version, 7);
          return new Response(JSON.stringify({ id: 1 }), { status: 200 });
        };
        assert.deepEqual(
          await api("/api/buyer/quote-requests/1/send", {
            method: "POST",
            body: { version: 7 },
          }),
          { id: 1 },
        );
      },
    );
    await t.test("đăng nhập công khai không gửi token cũ", async () => {
      globalThis.fetch = async (_, options) => {
        assert.equal(options.headers.Authorization, void 0);
        return new Response("{}");
      };
      await api("/api/login", {
        method: "POST",
        authenticated: false,
        body: {},
      });
    });
    await t.test("409 giữ message và lỗi từng trường", async () => {
      globalThis.fetch = async () =>
        new Response(
          JSON.stringify({
            code: "CONFLICT",
            message: "Dữ liệu đã đổi",
            fieldErrors: { title: "Thiếu tiêu đề" },
          }),
          { status: 409 },
        );
      await assert.rejects(
        api("/api/test"),
        (e) =>
          e instanceof ApiError &&
          e.status === 409 &&
          e.fieldErrors.title === "Thiếu tiêu đề",
      );
    });
    await t.test("401 phát sự kiện hết phiên", async () => {
      let expired = 0;
      const handler = () => expired++;
      window.addEventListener("vcraft:session-expired", handler);
      globalThis.fetch = async () => new Response("{}", { status: 401 });
      await assert.rejects(api("/api/me"));
      window.removeEventListener("vcraft:session-expired", handler);
      assert.equal(expired, 1);
    });
    await t.test(
      "upload giữ multipart boundary do trình duyệt tạo",
      async () => {
        const form = new FormData();
        form.append(
          "files",
          new Blob(["test"], { type: "image/png" }),
          "test.png",
        );
        globalThis.fetch = async (_, options) => {
          assert.equal(options.headers["Content-Type"], void 0);
          assert.equal(options.body, form);
          return new Response("[]", { status: 201 });
        };
        assert.deepEqual(
          await api("/api/media", { method: "POST", body: form }),
          [],
        );
      },
    );
    await t.test(
      "bỏ chọn chỉ xóa ảnh vừa tải lên, một lần, và bỏ qua 409",
      async () => {
        const calls = [];
        globalThis.fetch = async (path, options) => {
          calls.push(options.method + " " + path);
          return path.endsWith("/8")
            ? new Response("{}", { status: 409 })
            : new Response(null, { status: 204 });
        };
        trackUploads([{ id: 7 }, { id: 8 }]);
        await discardUploads([{ id: 3 }]); // ảnh có sẵn của nội dung đã lưu
        assert.deepEqual(calls, []);
        await discardUploads([{ id: 7 }, { id: 8 }]);
        await discardUploads([{ id: 7 }]);
        assert.deepEqual(calls, ["DELETE /api/media/7", "DELETE /api/media/8"]);
      },
    );
    await t.test("QR riêng được tải bằng token và blob", async () => {
      globalThis.fetch = async (_, options) => {
        assert.equal(options.headers.Accept, "image/png");
        assert.ok(options.headers.Authorization);
        return new Response(new Uint8Array([137, 80, 78, 71]), {
          headers: { "Content-Type": "image/png" },
        });
      };
      assert.equal(
        (await api("/api/artisan/batches/1/qr.png", { blob: true })).size,
        4,
      );
    });
    await t.test(
      "tìm kiếm tải đủ các trang trong giới hạn size 50",
      async () => {
        const calls = [];
        globalThis.fetch = async (path) => {
          const u = new URL(path, window.location.origin);
          calls.push(u);
          return new Response(
            JSON.stringify({
              items: [{ id: Number(u.searchParams.get("page")) }],
              totalPages: 3,
            }),
          );
        };
        assert.deepEqual(
          (await allPages("/api/products/page?categoryId=4")).map((i) => i.id),
          [0, 1, 2],
        );
        assert.ok(
          calls.every(
            (u) =>
              u.searchParams.get("size") === "50" &&
              u.searchParams.get("categoryId") === "4",
          ),
        );
      },
    );
    await t.test("hủy yêu cầu không bị đổi thành lỗi kết nối", async () => {
      globalThis.fetch = async () => {
        throw new DOMException("aborted", "AbortError");
      };
      await assert.rejects(
        api("/api/products"),
        (e) => e.name === "AbortError",
      );
    });
    await t.test("lỗi mạng không để lộ thông tin nội bộ", async () => {
      globalThis.fetch = async () => {
        throw new Error("sensitive internal");
      };
      await assert.rejects(
        api("/api/test"),
        (e) => e.status === 0 && !e.message.includes("sensitive"),
      );
    });
  } finally {
    globalThis.fetch = original;
    session.set(null);
  }
});
test("định dạng và đường dẫn an toàn", () => {
  assert.equal(normalize("BÌNH men RẠN"), "binh men ran");
  assert.equal(money(null), "Liên hệ báo giá");
  assert.equal(mediaUrl("javascript:alert(1)"), "");
  assert.equal(mediaUrl({ thumbUrl: "/media/a.jpg" }, "large"), "/media/a.jpg");
  assert.equal(
    query("/api/batches", { token: "a+b/c", kind: null }),
    "/api/batches?token=a%2Bb%2Fc",
  );
});
