"""Nhập ảnh demo (docs/04-plan/demo-image-sources.md) vào web qua API, gắn cho 6 xưởng demo.

    docker compose up -d --build
    python scripts/import_demo_images.py

Ảnh lưu ở nơi backend đang cấu hình (MEDIA_STORAGE: local hoặc cloudinary).
Chạy lại được: xưởng/sản phẩm đã có ảnh thì bỏ qua. Chỉ dùng thư viện chuẩn và tài khoản demo.
Link ảnh lấy từ docs/04-plan/demo-image-preview.html; danh sách chọn nằm trong SHOPS bên dưới.
"""
import argparse
import json
import sys
import tempfile
import time
import uuid
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent
PREVIEW = ROOT / "docs" / "04-plan" / "demo-image-preview.html"
PASSWORD = "VcraftDemo17!"  # mật khẩu chung của tài khoản demo, xem DemoAccounts
BINH, CHEN, TUONG = "binh-gom", "coc-gom", "tuong-trang-tri"

# username: (tên, mô tả, ảnh xưởng — ảnh đầu là ảnh bìa, [(tên sản phẩm, phân loại, mã ảnh)])
SHOPS = {
    "xuong-men-lam": (
        "Xưởng Men Lam", "Gốm men lam xanh – trắng: bình lọ, chậu, bát liễn vẽ lam.",
        "O047 C004 O372 C001 C005 C006 C026 O120 O121 O382", [
            ("Cốc men lam", CHEN, "C024"),
            ("Bình men lam", BINH, "C177"),
            ("Hũ, bình có nắp men lam", BINH, "C086"),
            ("Bình men lam nhiều dáng", BINH, "C094"),
            ("Bình men lam cao vẽ hoa", BINH, "C109"),
            ("Chậu men lam vẽ rồng", BINH, "C141"),
            ("Bình men lam cỡ lớn", BINH, "O047"),
            ("Bình cao vẽ nhân vật", BINH, "O356 O376"),
            ("Chậu lớn vẽ phong cảnh", BINH, "O366"),
            ("Bát, liễn men lam", CHEN, "C221"),
            ("Bộ ấm chén men lam mini", CHEN, "O142"),
            ("Ấm vẽ lam", CHEN, "O385"),
            ("Chân nến men lam", TUONG, "C166"),
        ]),
    "xuong-dat-nung": (
        "Xưởng Đất Nung", "Đất nung không men và đất nung vẽ màu: chum, vại, lọ, chậu cây.",
        "O040 O119 C250 O126 O128 O351 O353 O337 O403 O415", [
            ("Cốc đất nung", CHEN, "C098"),
            ("Chậu cây đất nung nhiều cỡ", BINH, "C093"),
            ("Lọ đất nung vẽ hoa, dáng cao", BINH, "C096"),
            ("Chum, vại, ống đất nung", BINH, "C128"),
            ("Ấm, bình men nâu", BINH, "C213"),
            ("Chum, chậu đất nung chạm nổi", BINH, "C224"),
            ("Lọ, hũ đất nung vẽ màu", BINH, "C228"),
            ("Chum sành nâu có nắp", BINH, "O293"),
            ("Lọ đất nung khắc hoa văn", BINH, "O295"),
            ("Bát đất nung lòng trắng", CHEN, "O063"),
            ("Bát đất nung mộc", CHEN, "O347"),
            ("Nồi đất nung", CHEN, "O416"),
            ("Đèn gốm đục lỗ", TUONG, "O336"),
            ("Đồ chơi đất nung sơn đỏ", TUONG, "O410"),
            ("Tượng rồng đất nung", TUONG, "O419"),
        ]),
    "lo-men-ran": (
        "Lò Men Rạn Cổ", "Men rạn, men nâu và dáng cổ: bình vôi, điếu, lư hương, chum rượu, bình lớn đắp nổi.",
        "O380 C040 C041 C043 O365", [
            ("Bình điếu men lam", BINH, "C045"),
            ("Bình vôi men rạn, quai đắp nổi", BINH, "C046"),
            ("Bình vôi men xanh rêu, quai rồng", BINH, "C047"),
            ("Bình vôi men nâu rạn", BINH, "C048"),
            ("Bình vôi men ngọc", BINH, "C049"),
            ("Bộ bình vôi nhiều cỡ", BINH, "C050"),
            ("Bình lớn đắp nổi", BINH, "C104"),
            ("Chum rượu vẽ lam có vòi", BINH, "C242"),
            ("Bát men hỏa biến", CHEN, "O024"),
            ("Bình rót men ngọc", CHEN, "O117"),
            ("Bộ ấm chén men rạn vẽ lam", CHEN, "O122"),
            ("Bộ ấm chén men nâu", CHEN, "O225"),
            ("Lư hương ba màu men", TUONG, "C178"),
            ("Điếu cày men lam vẽ rồng", TUONG, "C321"),
        ]),
    "xuong-am-chen": (
        "Xưởng Ấm Chén", "Đồ bàn ăn và uống trà: ấm, chén, cốc, bát, đĩa vẽ.",
        "O070 C020 C021 C027 C029 C032 O011 O050 O076 C170", [
            ("Bộ tách đĩa men nâu – trắng", CHEN, "O070"),
            ("Bộ ấm chén, đĩa vẽ hoa", CHEN, "C022"),
            ("Đĩa vẽ nhiều màu", CHEN, "C023"),
            ("Ấm gốm mộc dáng tròn", CHEN, "C028 C030"),
            ("Ấm gốm mộc khắc hoa văn", CHEN, "C031"),
            ("Ấm trà nhiều kiểu", CHEN, "C052"),
            ("Bát, đĩa vẽ hoa", CHEN, "C116"),
            ("Cốc sứ trắng", CHEN, "C134"),
            ("Ấm chén men nâu", CHEN, "C135"),
            ("Đĩa vuông vẽ lam thuyền buồm", CHEN, "O034"),
            ("Ấm mộc màu hồng", CHEN, "O075"),
            ("Ấm vẽ vàng", CHEN, "O213"),
            ("Bộ tách trà trắng viền đen", CHEN, "O219"),
            ("Ấm trà đất nung nhỏ", CHEN, "O222"),
            ("Bộ chén đỏ vẽ hoa", CHEN, "O379"),
        ]),
    "xuong-tuong-gom": (
        "Xưởng Tượng Gốm", "Tượng, linh vật, lợn đất, chuông gió và đồ treo bằng gốm.",
        "O052 O370 O007 O009 O371", [
            ("Tượng gà, thỏ, mèo", TUONG, "O052"),
            ("Tượng nghê men lam", TUONG, "O061"),
            ("Lợn tiết kiệm màu vàng", TUONG, "C241"),
            ("Lợn tiết kiệm nhiều màu", TUONG, "C245 C137"),
            ("Heo đất mộc", TUONG, "O414"),
            ("Tượng cóc ngậm tiền", TUONG, "C162 C163 C164"),
            ("Chuông gió hình nón lá", TUONG, "C232 C234"),
            ("Tượng thú màu", TUONG, "C110"),
            ("Tượng con giáp màu", TUONG, "C113"),
            ("Mèo vẫy tay", TUONG, "C115"),
            ("Tượng người uống trà", TUONG, "C180"),
            ("Tượng hươu", TUONG, "C181"),
            ("Tượng chó, thỏ", TUONG, "C182"),
            ("Tượng thú đất nung và men trắng", TUONG, "C207"),
            ("Tượng người và thú màu", TUONG, "O010"),
            ("Tượng ông lão, voi, đại bàng", TUONG, "O013"),
            ("Tượng thú và tượng người", TUONG, "O042"),
            ("Mặt dây chuyền gốm", TUONG, "O062"),
            ("Đồ treo gốm hình tim, sao", TUONG, "O077"),
            ("Tượng chó", TUONG, "O078"),
        ]),
    "xuong-gom-son-mai": (
        "Xưởng Gốm Sơn Mài", "Cốt gốm mộc phủ sơn mài, sơn màu; nhận hàng số lượng lớn.",
        "O257 C271 C269 C272 C274 C278 C281 C283 C289 O118", [
            ("Hũ sơn mài vẽ bướm, hoa", BINH, "O257"),
            ("Bình sơn mài nhiều màu", BINH, "O026"),
            ("Bình trụ men màu hiện đại", BINH, "O231"),
            ("Bình men màu nhiều dáng", BINH, "O306"),
            ("Bình tròn sơn đỏ vẽ hoa", BINH, "C299 C290 C267"),
            ("Khay, ống cắm bút sơn cam – đen", TUONG, "C297"),
            ("Đèn xông đục lỗ", TUONG, "O030"),
            ("Hộp, khay sơn mài", TUONG, "O053"),
            ("Đĩa sơn mài khảm trứng", TUONG, "O104"),
        ]),
}
FEATURED_SHOPS = ["xuong-men-lam", "xuong-dat-nung", "xuong-gom-son-mai"]
FEATURED_PRODUCTS = ["Bình men lam", "Bộ tách đĩa men nâu – trắng", "Hũ sơn mài vẽ bướm, hoa",
                     "Bình vôi men xanh rêu, quai rồng", "Tượng nghê men lam", "Chum sành nâu có nắp"]


class Api:
    def __init__(self, base):
        self.base = base.rstrip("/")

    def raw(self, method, path, body=None, headers=None, token=None):
        headers = dict(headers or {})
        if token:
            headers["Authorization"] = "Bearer " + token
        try:
            response = urlopen(Request(self.base + path, body, headers, method=method), timeout=120)
        except HTTPError as error:
            response = error
        except URLError as error:
            raise SystemExit(f"Không kết nối được {self.base} ({error.reason}). "
                             "Kiểm tra Docker rồi chạy lại, script sẽ làm tiếp phần còn thiếu.")
        with response:
            return response.status, response.read()

    def json(self, method, path, data=None, token=None):
        body = None if data is None else json.dumps(data).encode()
        status, raw = self.raw(method, path, body, {"Content-Type": "application/json"}, token)
        if status >= 400:
            raise SystemExit(f"{method} {path} -> {status}: {raw[:300].decode('utf-8', 'replace')}")
        return json.loads(raw) if raw else None

    def login(self, username):
        return self.json("POST", "/api/login", {"username": username, "password": PASSWORD})["token"]

    def upload(self, files, token):
        boundary = uuid.uuid4().hex
        body = b"".join(
            f'--{boundary}\r\nContent-Disposition: form-data; name="files"; filename="{f.name}"\r\n'
            f"Content-Type: image/jpeg\r\n\r\n".encode() + f.read_bytes() + b"\r\n" for f in files)
        body += f"--{boundary}--\r\n".encode()
        status, raw = self.raw("POST", "/api/media", body,
                               {"Content-Type": "multipart/form-data; boundary=" + boundary}, token)
        if status != 201:
            raise SystemExit(f"Upload {[f.name for f in files]} -> {status}: {raw[:300].decode('utf-8', 'replace')}")
        return [m["id"] for m in json.loads(raw)]


def photo_links():
    text = PREVIEW.read_text(encoding="utf-8")
    marker = "const SELECTED = "
    items, _ = json.JSONDecoder().raw_decode(text[text.index(marker) + len(marker):])
    return {i["code"]: i["img"] for i in items}


def download(code, url, folder):
    target = folder / (code + ".jpg")
    if target.exists():
        return target
    for attempt in range(4):
        try:
            with urlopen(Request(url, headers={"User-Agent": "demo-image-importer/1.0 (student coursework)"}),
                         timeout=60) as response:
                data = response.read()
            if data[:2] != b"\xff\xd8":
                raise SystemExit(f"{code}: link không trả ảnh JPEG.")
            target.write_bytes(data)
            time.sleep(0.35)  # tải chậm để không làm phiền máy chủ ảnh
            return target
        except HTTPError as error:
            if error.code != 429 and error.code < 500:
                raise SystemExit(f"{code}: tải ảnh lỗi {error.code}.")
            time.sleep(5 * (attempt + 1))
    raise SystemExit(f"{code}: máy chủ ảnh đang từ chối, chạy lại sau.")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--url", default="http://127.0.0.1:5173", help="địa chỉ web")
    parser.add_argument("--photos", type=Path, default=Path(tempfile.gettempdir()) / "vcraft-demo-photos",
                        help="thư mục giữ ảnh đã tải")
    args = parser.parse_args()
    args.photos.mkdir(parents=True, exist_ok=True)

    links = photo_links()
    codes = {c for _, _, gallery, products in SHOPS.values()
             for group in [gallery, *(p[2] for p in products)] for c in group.split()}
    if codes - links.keys():
        raise SystemExit(f"Không có link cho: {sorted(codes - links.keys())}")
    files = {c: download(c, links[c], args.photos) for c in sorted(codes)}
    print(f"Đã có {len(files)} ảnh tại {args.photos}")

    api = Api(args.url)
    admin = api.login("admin")
    categories = {c["slug"]: c["id"] for c in api.json("GET", "/api/quote-categories", token=api.login("buyer"))}
    if {BINH, CHEN, TUONG} - categories.keys():
        raise SystemExit("Thiếu phân loại sản phẩm: build lại backend để chạy db/seed/catalog.sql mới.")
    accounts = {w["username"]: w for w in api.json("GET", "/api/admin/workshops", token=admin)}
    shop_ids, product_ids = {}, {}

    for username, (name, description, gallery, products) in SHOPS.items():
        shop = accounts.get(username)
        if shop is None:
            shop = api.json("POST", "/api/admin/workshops",
                            {"workshopName": name, "username": username, "password": PASSWORD}, admin)
            api.json("POST", f"/api/admin/workshops/{shop['id']}/approve", token=admin)
        shop_ids[username] = shop["id"]
        token = api.login(username)
        uploaded = {}  # ảnh dùng cả ở xưởng lẫn sản phẩm chỉ tải lên một lần

        def media(group):
            missing = [c for c in group.split() if c not in uploaded]
            if missing:
                uploaded.update(zip(missing, api.upload([files[c] for c in missing], token)))
            return [uploaded[c] for c in group.split()]

        mine = {p["name"]: p for p in api.json("GET", "/api/artisan/products", token=token)}
        added = 0
        for product, category, group in products:
            current = mine.get(product)
            if current is None:
                current = api.json("POST", "/api/artisan/products", {
                    "name": product, "categoryId": categories[category],
                    "description": f"{product} của {name}. Liên hệ xưởng để trao đổi kích thước, số lượng và giá sỉ.",
                    "priceVisible": True, "mediaIds": media(group)}, token)
                added += 1
            else:
                detail = api.json("GET", f"/api/artisan/products/{current['id']}", token=token)
                if not detail["images"]:
                    api.json("PUT", f"/api/artisan/products/{current['id']}", {
                        **{k: detail[k] for k in ("name", "categoryId", "description", "referencePrice",
                                                  "priceVisible", "tagIds")}, "mediaIds": media(group)}, token)
                    added += 1
            product_ids[product] = current["id"]

        profile = api.json("GET", "/api/artisan/workshop", token=token)
        if not profile["images"] and not profile["coverMediaId"]:
            ids = media(gallery)
            keep = {k: profile[k] for k in ("name", "description", "familyHistory", "address", "latitude",
                                            "longitude", "contactEmail", "phone", "facebookUrl", "acceptsVisitors")}
            keep["description"] = keep["description"] or description
            # Thông tin liên hệ giả, cùng kiểu db/seed/quotes.sql.
            keep["contactEmail"] = keep["contactEmail"] or f"{username}@example.test"
            keep["phone"] = keep["phone"] or "0900000000"
            api.json("PUT", "/api/artisan/workshop", {**keep, "coverMediaId": ids[0], "mediaIds": ids}, token)
        print(f"{name}: {added}/{len(products)} sản phẩm vừa gắn ảnh, {len(uploaded)} ảnh tải lên")

    home = api.json("GET", "/api/admin/featured", token=admin)
    if not any(home.values()):
        api.json("PUT", "/api/admin/featured", {
            "workshopIds": [shop_ids[s] for s in FEATURED_SHOPS],
            "productIds": [product_ids[p] for p in FEATURED_PRODUCTS], "batchIds": []}, admin)
        print("Đã chọn xưởng và sản phẩm nổi bật cho trang chủ")


if __name__ == "__main__":
    main()
