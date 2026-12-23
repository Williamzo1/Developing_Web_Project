"""Bổ sung nội dung chữ cho 6 xưởng demo qua API: giới thiệu, câu chuyện, địa chỉ, giờ đón khách,
chứng nhận, mô tả – giá – tag sản phẩm, công đoạn chế tác, lô hàng kèm mốc sản xuất, tin tức.

    docker compose up -d --build
    python scripts/import_demo_images.py     # chạy trước: tạo xưởng, sản phẩm, ảnh
    python scripts/import_demo_content.py

Nội dung nằm ở scripts/demo_content.py. Chạy lại được: chỉ điền phần còn trống, không ghi đè
nội dung đã sửa tay (mô tả cũ dạng mẫu của import_demo_images.py được coi là còn trống).
"""
import argparse
import sys
import tempfile
from datetime import date, timedelta
from pathlib import Path

from demo_content import NEWS, PRODUCTS, WORKSHOPS
from import_demo_images import SHOPS, Api, download, photo_links

TEMPLATE_TAIL = "Liên hệ xưởng để trao đổi kích thước, số lượng và giá sỉ."


def day(offset):
    return (date.today() + timedelta(days=offset)).isoformat()


class Media:
    """Tải ảnh Commons về máy rồi upload một lần cho mỗi tài khoản."""

    def __init__(self, api, folder):
        self.api, self.folder, self.links = api, folder, photo_links()
        self.cache = {}

    def ids(self, codes, token):
        codes = (codes or "").split()
        missing = [c for c in codes if (token, c) not in self.cache]
        if missing:
            files = [download(c, self.links[c], self.folder) for c in missing]
            for code, media_id in zip(missing, self.api.upload(files, token)):
                self.cache[(token, code)] = media_id
        return [self.cache[(token, c)] for c in codes]


def fill_workshop(api, token, username, data):
    profile = api.json("GET", "/api/artisan/workshop", token=token)
    keep = {k: profile[k] for k in ("name", "description", "familyHistory", "address", "latitude",
                                    "longitude", "contactEmail", "phone", "facebookUrl", "acceptsVisitors")}
    changed = False
    if not keep["description"] or keep["description"] == SHOPS[username][1]:
        keep["description"], changed = data["description"], True
    if not keep["familyHistory"]:
        keep["familyHistory"], changed = data["family"], True
    if not keep["address"]:
        keep.update(address=data["address"], acceptsVisitors=data["visitors"])
        changed = True
    if keep["latitude"] is None or keep["longitude"] is None:
        keep.update(latitude=data["lat"], longitude=data["lng"])
        changed = True
    if changed:
        ids = [m["id"] for m in profile.get("images") or []]
        cover = profile.get("coverMediaId") or (ids[0] if ids else None)
        api.json("PUT", "/api/artisan/workshop", {**keep, "coverMediaId": cover, "mediaIds": ids}, token)
    hours = 0
    if data["hours"] and not api.json("GET", "/api/artisan/workshop/hours", token=token):
        api.json("PUT", "/api/artisan/workshop/hours", [
            {"dayOfWeek": d, "openTime": o, "closeTime": c} for d, o, c in data["hours"]], token)
        hours = len(data["hours"])
    certs = 0
    if data["certificates"] and not api.json("GET", "/api/artisan/workshop/certificates", token=token):
        for name, issuer, issued in data["certificates"]:
            api.json("POST", "/api/artisan/workshop/certificates",
                     {"name": name, "issuer": issuer, "issuedOn": issued, "mediaIds": []}, token)
            certs += 1
    return changed, hours, certs


def fill_products(api, token, data, tag_ids, media):
    products = api.json("GET", "/api/artisan/products", token=token)
    step_body = None
    described = stepped = 0
    for summary in products:
        detail = api.json("GET", f"/api/artisan/products/{summary['id']}", token=token)
        price, tags, text = PRODUCTS.get(detail["name"], (None, "", None))
        old = detail.get("description") or ""
        if text and (not old.strip() or old.endswith(TEMPLATE_TAIL)):
            api.json("PUT", f"/api/artisan/products/{detail['id']}", {
                "name": detail["name"], "categoryId": detail["categoryId"], "description": text,
                "referencePrice": detail.get("referencePrice") or price,
                "priceVisible": detail.get("priceVisible", True),
                "tagIds": detail.get("tagIds") or [tag_ids[s] for s in tags.split() if s in tag_ids],
                "mediaIds": [m["id"] for m in detail.get("images") or []]}, token)
            described += 1
        if not detail.get("steps"):
            if step_body is None:
                step_body = [{"name": n, "description": d, "mediaIds": media.ids(codes, token)}
                             for n, d, codes in data["steps"]]
            api.json("PUT", f"/api/artisan/products/{detail['id']}/steps", step_body, token)
            stepped += 1
    return {p["name"]: p["id"] for p in products}, described, stepped


def fill_batches(api, token, data, product_ids, media):
    existing = api.json("GET", "/api/artisan/batches", token=token)
    if existing:  # đã có lô: không tạo thêm, chỉ trả lại các lô công khai do script này tạo trước đó
        public_codes = {b["code"] for b in data["batches"] if b["visibility"] == "PUBLIC"}
        return [b["id"] for b in existing if b["code"] in public_codes]
    public = []
    for b in data["batches"]:
        if b["product"] not in product_ids:
            print(f"  Bỏ qua lô {b['code']}: không thấy sản phẩm “{b['product']}”")
            continue
        created = api.json("POST", "/api/artisan/batches", {
            "productId": product_ids[b["product"]], "code": b["code"], "name": b["name"],
            "description": b["description"], "kind": b["kind"], "quantity": b["quantity"], "unit": b["unit"],
            "referencePrice": b["price"], "priceVisible": True, "supplyCapacity": b["supply"],
            "availableFrom": day(b["from"]), "visibility": b["visibility"], "partnerNote": b["partner"],
            # Ảnh lô: ảnh của các mốc, bỏ trùng, tối đa 10.
            "mediaIds": media.ids(" ".join(dict.fromkeys(
                c for m in b["milestones"] if m[4] for c in m[4].split()).keys()), token)[:10]}, token)
        detail = api.json("GET", f"/api/artisan/batches/{created['id']}", token=token)
        steps = {s["name"]: s["id"] for s in detail.get("productSteps") or []}
        api.json("PUT", f"/api/artisan/batches/{created['id']}/milestones", [
            {"title": title, "note": note, "happenedOn": day(offset), "processStepId": steps.get(step),
             "mediaIds": media.ids(codes, token)}
            for title, offset, step, note, codes in b["milestones"]], token)
        if b["visibility"] == "PUBLIC":
            public.append(created["id"])
    return public


def fill_news(api, admin, media):
    existing = {n["title"] for n in api.json("GET", "/api/admin/news?page=0&size=50", token=admin)["items"]}
    added = 0
    for title, kind, cover, body in NEWS:
        if title in existing:
            continue
        cover_id = media.ids(cover, admin)[0] if cover else None
        payload = {"title": title, "body": body, "kind": kind, "publish": True, "coverMediaId": cover_id}
        if kind == "EVENT":  # tin sự kiện bắt buộc có thời gian và địa điểm: lấy thứ Bảy tới, giờ Việt Nam
            saturday = date.today() + timedelta(days=(5 - date.today().weekday()) % 7 or 7)
            payload |= {"eventStart": f"{saturday}T01:00:00Z", "eventEnd": f"{saturday}T10:00:00Z",
                        "eventPlace": "Chợ gốm Bát Tràng, xã Bát Tràng, Hà Nội"}
        api.json("POST", "/api/admin/news", payload, admin)
        added += 1
    return added


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--url", default="http://127.0.0.1:5173", help="địa chỉ web")
    parser.add_argument("--photos", type=Path, default=Path(tempfile.gettempdir()) / "vcraft-demo-photos",
                        help="thư mục giữ ảnh đã tải")
    args = parser.parse_args()
    args.photos.mkdir(parents=True, exist_ok=True)

    api = Api(args.url)
    media = Media(api, args.photos)
    admin = api.login("admin")
    tag_ids = {t["slug"]: t["id"] for t in api.json("GET", "/api/admin/tags", token=admin)}
    accounts = {w["username"] for w in api.json("GET", "/api/admin/workshops", token=admin)}
    public_batches = []
    for username, data in WORKSHOPS.items():
        if username not in accounts:
            print(f"{username}: chưa có tài khoản, chạy import_demo_images.py trước")
            continue
        token = api.login(username)
        changed, hours, certs = fill_workshop(api, token, username, data)
        product_ids, described, stepped = fill_products(api, token, data, tag_ids, media)
        batches = fill_batches(api, token, data, product_ids, media)
        public_batches += batches
        print(f"{SHOPS[username][0]}: hồ sơ {'đã cập nhật' if changed else 'giữ nguyên'}, "
              f"{hours} khung giờ, {certs} chứng nhận, {described} mô tả, {stepped} quy trình, {len(batches)} lô công khai")

    print(f"Tin tức: thêm {fill_news(api, admin, media)} bài")
    featured = api.json("GET", "/api/admin/featured", token=admin)
    if public_batches and not featured.get("batchIds"):
        api.json("PUT", "/api/admin/featured", {**featured, "batchIds": public_batches[:8]}, admin)
        print("Đã chọn lô nổi bật cho trang chủ")


if __name__ == "__main__":
    main()
