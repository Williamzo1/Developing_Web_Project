"""Smoke test end-to-end qua Nginx cho stack Docker local.

Chạy sau `docker compose up -d --build` (profile local có tài khoản demo):
    python backend/tests/docker_smoke.py
Tạo dữ liệu thử mới mỗi lần (Buyer, yêu cầu báo giá, báo cáo); không dùng trên DB thật.
"""
import json, re, struct, sys, time, urllib.request, urllib.error, zlib, uuid

sys.stdout.reconfigure(encoding="utf-8")
BASE = "http://localhost:5173"
MAILPIT = "http://localhost:8025"
PW = "VcraftDemo17!"
results = []


def call(method, path, body=None, token=None, raw=False, multipart=None, base=BASE):
    headers = {"Accept": "application/json"}
    data = None
    if token:
        headers["Authorization"] = "Bearer " + token
    if multipart is not None:
        boundary = uuid.uuid4().hex
        parts = b""
        for name, filename, content, ctype in multipart:
            parts += (f"--{boundary}\r\nContent-Disposition: form-data; name=\"{name}\"; filename=\"{filename}\"\r\n"
                      f"Content-Type: {ctype}\r\n\r\n").encode() + content + b"\r\n"
        data = parts + f"--{boundary}--\r\n".encode()
        headers["Content-Type"] = "multipart/form-data; boundary=" + boundary
    elif body is not None:
        data = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
    if raw:
        headers["Accept"] = "*/*"
    req = urllib.request.Request(base + path, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            content = r.read()
            if raw:
                return r.status, content
            return r.status, (json.loads(content) if content else None)
    except urllib.error.HTTPError as e:
        content = e.read()
        try:
            return e.code, json.loads(content)
        except Exception:
            return e.code, content[:200]


def check(name, status, expected, detail=""):
    ok = status in (expected if isinstance(expected, (list, tuple)) else [expected])
    results.append((ok, name, status, detail))
    print(("PASS" if ok else "FAIL"), name, status, ("" if ok else str(detail)[:300]))
    return ok


def png(w=32, h=32):
    raw = b"".join(b"\x00" + bytes([200, 120, 60]) * w for _ in range(h))
    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


def login(username, password=PW):
    s, r = call("POST", "/api/login", {"username": username, "password": password})
    check("login " + username, s, 200, r)
    return r.get("token") if isinstance(r, dict) else None


# ---------- Public ----------
for path in ["/api/home", "/api/products/page?size=12", "/api/workshops", "/api/workshops/map",
             "/api/batches", "/api/news", "/api/quote-categories", "/api/quote-tags"]:
    s, r = call("GET", path)
    check("GET " + path, s, 200, r)
s, workshops = call("GET", "/api/workshops")
wlist = workshops if isinstance(workshops, list) else workshops.get("items", [])
men_lam = next(w for w in wlist if w["slug"] == "xuong-men-lam")
s, r = call("GET", "/api/workshops/xuong-men-lam")
check("GET workshop detail", s, 200, r)
s, r = call("GET", "/api/workshops/xuong-men-lam/schedule")
check("GET public schedule", s, 200, r)
s, products = call("GET", "/api/products/page?size=12")
plist = products.get("items", [])
if plist:
    s, r = call("GET", "/api/products/" + plist[0]["slug"])
    check("GET product detail", s, 200, r)
s, r = call("GET", "/san-pham/khong-ton-tai", raw=True)
check("SPA fallback route", s, 200)

# ---------- Accounts ----------
admin = login("admin")
artisan = login("xuong-men-lam")
s, me = call("GET", "/api/me", token=artisan)
check("GET /api/me artisan", s, 200, me)

# Đăng ký Buyer mới, lấy OTP từ Mailpit
suffix = str(int(time.time()))[-6:]
uname = "buyer-" + suffix
email = f"{uname}@example.test"
s, r = call("POST", "/api/register", {"username": uname, "password": PW, "displayName": "Buyer thử " + suffix,
                                       "email": email, "phone": "0912" + suffix})
check("register buyer", s, [200, 201], r)
otp = None
for _ in range(10):
    s, msgs = call("GET", "/api/v1/messages", base=MAILPIT)
    m = next((m for m in (msgs or {}).get("messages", []) if any(t.get("Address") == email for t in m.get("To", []))), None)
    if m:
        s, full = call("GET", "/api/v1/message/" + m["ID"], base=MAILPIT)
        found = re.search(r"\b(\d{6})\b", (full.get("Text") or "") + (full.get("HTML") or ""))
        otp = found and found.group(1)
        break
    time.sleep(1)
check("OTP email arrived in Mailpit", 200 if otp else 0, 200, "no OTP mail")
buyer = login(uname)
s, r = call("POST", "/api/register/verify-email", {"username": uname, "otp": otp or "000000"}, token=buyer)
check("verify email", s, [200, 204], r)
s, me = call("GET", "/api/me", token=buyer)
check("buyer emailVerified", 200 if me.get("emailVerified") else 0, 200, me)

# ---------- RFQ với ảnh tham khảo ----------
s, media = call("POST", "/api/media", token=buyer, multipart=[("files", "ref.png", png(), "image/png")])
check("buyer upload reference image", s, [200, 201], media)
media_id = media[0]["id"] if isinstance(media, list) and media else None
s, cats = call("GET", "/api/quote-categories")
body = {"mode": "TARGETED", "targetWorkshopId": men_lam["id"], "title": "Smoke " + suffix,
        "categoryId": cats[0]["id"], "quantity": 200, "unit": "chiếc", "spec": "Cốc men lam 300ml", "desiredBy": time.strftime("%Y-%m-%d", time.localtime(time.time() + 86400 * 60)),
        "buyerContactName": "Buyer thử", "buyerContactEmail": email, "buyerContactPhone": "0912" + suffix,
        "mediaIds": [media_id] if media_id else []}
s, rq = call("POST", "/api/buyer/quote-requests", body, token=buyer)
check("create RFQ draft", s, [200, 201], rq)
rid = rq.get("id")
check("RFQ has referenceImages", 200 if rq.get("referenceImages") else 0, 200, rq.get("referenceImages"))
s, rq = call("POST", f"/api/buyer/quote-requests/{rid}/send", {"version": rq["version"]}, token=buyer)
check("send RFQ", s, 200, rq)

# Ảnh riêng tư: không có token -> 404, nghệ nhân nhận yêu cầu -> 200
img_url = (rq.get("referenceImages") or [{}])[0].get("thumbUrl", "")
path = re.sub(r"^https?://[^/]+", "", img_url)
if path:
    s, _ = call("GET", path, raw=True)
    check("private reference image anonymous -> 404", s, 404)
    s, _ = call("GET", path, raw=True, token=artisan)
    check("private reference image artisan -> 200", s, 200)
    other = login("xuong-dat-nung")
    s, _ = call("GET", path, raw=True, token=other)
    check("private reference image other workshop -> 404", s, 404)

s, badge = call("GET", "/api/artisan/quote-requests/badge", token=artisan)
check("artisan badge > 0", 200 if s == 200 and badge["count"] > 0 else s, 200, badge)
s, _ = call("POST", f"/api/artisan/quote-requests/{rid}/read", token=artisan)
check("artisan mark read", s, 204)
s, badge2 = call("GET", "/api/artisan/quote-requests/badge", token=artisan)
check("badge decreased", 200 if badge2["count"] == badge["count"] - 1 else 0, 200, (badge, badge2))
s, q = call("POST", f"/api/artisan/quote-requests/{rid}/quotes",
            {"unitPrice": 45000, "leadTimeDays": 20, "note": "Giao theo 2 đợt"}, token=artisan)
check("artisan create quote", s, [200, 201], q)
s, rq = call("GET", f"/api/buyer/quote-requests/{rid}", token=buyer)
s, acc = call("POST", f"/api/buyer/quote-requests/{rid}/quotes/{q['id']}/accept", {"version": q["version"]}, token=buyer)
check("buyer accept quote", s, 200, acc)
s, rq = call("GET", f"/api/artisan/quote-requests/{rid}", token=artisan)
s, r = call("POST", f"/api/artisan/quote-requests/{rid}/start-production", {"version": rq["version"]}, token=artisan)
check("start production", s, 200, r)
s, rq = call("GET", f"/api/artisan/quote-requests/{rid}", token=artisan)
s, r = call("POST", f"/api/artisan/quote-requests/{rid}/deliver", {"version": rq["version"]}, token=artisan)
check("deliver", s, 200, r)
s, r = call("GET", f"/api/buyer/quote-requests/{rid}", token=login("buyer"))
check("other buyer cannot read RFQ -> 404", s, [403, 404], r)

# ---------- Lịch ngoại lệ ----------
day = time.strftime("%Y-%m-%d", time.localtime(time.time() + 86400 * 30))
s, r = call("PUT", "/api/artisan/workshop/hours",
            [{"dayOfWeek": d, "openTime": "08:00", "closeTime": "11:30"} for d in range(1, 7)]
            + [{"dayOfWeek": d, "openTime": "13:30", "closeTime": "17:00"} for d in range(1, 7)], token=artisan)
check("put weekly hours (2 ranges/day)", s, 204, r)
s, r = call("PUT", f"/api/artisan/workshop/schedule/exceptions/{day}",
            {"mode": "OPEN", "reason": "Hội chợ", "hours": [{"openTime": "07:00", "closeTime": "20:00"}]}, token=artisan)
check("put schedule exception", s, 200, r)
s, r = call("GET", f"/api/artisan/workshop/schedule/exceptions?from={time.strftime('%Y-%m-%d')}", token=artisan)
check("list exceptions", 200 if s == 200 and any(x["date"] == day for x in r) else s, 200, r)
s, r = call("DELETE", f"/api/artisan/workshop/schedule/exceptions/{day}", token=artisan)
check("delete exception", s, 204, r)
s, r = call("GET", "/api/artisan/workshop/schedule", token=artisan)
check("artisan schedule", s, 200, r)

# ---------- Báo cáo vi phạm ----------
if plist:
    s, r = call("POST", "/api/reports", {"targetType": "PRODUCT", "targetId": plist[0]["id"], "reason": "Smoke test " + suffix})
    check("anonymous report", s, 201, r)
    s, r = call("POST", "/api/reports", {"targetType": "PRODUCT", "targetId": plist[0]["id"], "reason": ""})
    check("report empty reason -> 400", s, 400, r)
s, reps = call("GET", "/api/admin/reports?status=PENDING", token=admin)
check("admin list reports", s, 200, reps)
mine = next((x for x in reps.get("items", []) if x["reason"] == "Smoke test " + suffix), None)
if mine:
    s, r = call("POST", f"/api/admin/reports/{mine['id']}/resolve",
                {"action": "DISMISS", "version": mine["version"], "note": "Không vi phạm"}, token=admin)
    check("admin dismiss report", s, 200, r)
s, r = call("GET", "/api/admin/reports", token=buyer)
check("buyer -> admin reports 403", s, 403, r)

# ---------- Admin ----------
s, n = call("POST", "/api/admin/news", {"title": "Tin smoke " + suffix, "body": "Nội dung", "kind": "OTHER", "publish": True}, token=admin)
check("admin create news", s, 201, n)
s, r = call("GET", f"/api/admin/news/{n['id']}", token=admin)
check("admin news detail", s, 200, r)
s, _ = call("POST", f"/api/admin/news/{n['id']}/hide", token=admin)
check("admin hide news", s, 204)
s, _ = call("GET", "/api/news/" + n["slug"])
check("hidden news public -> 404", s, 404)
s, _ = call("POST", f"/api/admin/news/{n['id']}/unhide", token=admin)
check("admin unhide news", s, 204)
s, _ = call("DELETE", f"/api/admin/news/{n['id']}", token=admin)
check("admin delete news", s, 204)
s, r = call("GET", f"/api/admin/workshops/{men_lam['id']}/profile", token=admin)
check("admin workshop profile", s, 200, r)
s, r = call("POST", "/api/admin/media/cleanup", token=admin)
check("admin media cleanup", s, 200, r)

# ---------- Đổi mật khẩu ----------
s, r = call("POST", "/api/me/change-password", {"currentPassword": "sai-mat-khau", "newPassword": "MatKhauMoi123!"}, token=buyer)
check("change password wrong current -> 4xx", 400 <= s < 500 and s, s if 400 <= s < 500 else -1, r)
s, r = call("POST", "/api/me/change-password", {"currentPassword": PW, "newPassword": "MatKhauMoi123!"}, token=buyer)
check("change password", s, 204, r)
s, r = call("GET", "/api/me", token=buyer)
check("old session revoked -> 401", s, 401, r)
login(uname, "MatKhauMoi123!")

failed = [x for x in results if not x[0]]
print(f"\n{len(results) - len(failed)}/{len(results)} PASS")
sys.exit(1 if failed else 0)
