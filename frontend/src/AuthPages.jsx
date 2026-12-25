import React, { useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { accountHome, useAuth } from "./Auth";
import { api, ApiError } from "./api";
import { useMutation } from "./useApi";
import { useTitle } from "./useTitle";
import { buyerNext, withNext } from "./returnTo";
import { Button, Field, Feedback, Check } from "./UI";
import s from "./AuthPages.module.css";
function AuthFrame({ page, title, description, children }) {
  useTitle(page);
  return (
    <section className={`shell section ${s.layout}`}>
      <div className={s.intro}>
        <h1>{title}</h1>
        <p className="lead muted">{description}</p>
        <img
          src="/design/846af.png"
          alt="Người thợ chăm chút cho một dáng gốm"
          width={1536}
          height={1024}
          decoding="async"
        />
      </div>
      <div className={s.panel}>{children}</div>
    </section>
  );
}
export function Login() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const notice = useLocation().state?.notice;
  const mutation = useMutation();
  const [show, setShow] = useState(false);
  const [role, setRole] = useState(
    params.get("vai-tro") === "ARTISAN" ? "ARTISAN" : "BUYER",
  );
  // Về đúng trang đang định mở nếu trang đó thuộc khu vực của vai trò vừa đăng nhập.
  const next = params.get("next");
  const target = (current) => {
    const prefix = { BUYER: "/mua-si/", ARTISAN: "/xuong", ADMIN: "/quan-tri" }[
      current
    ];
    return next?.startsWith(prefix) ? next : accountHome(current);
  };
  if (auth.actor) return <Navigate to={target(auth.actor.role)} replace />;
  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const r = await mutation.execute(() =>
      auth.login({
        username: form.get("username").trim(),
        password: form.get("password"),
      }),
    );
    if (r.ok) navigate(target(r.data.role), { replace: true });
  }
  return (
    <AuthFrame
      page="Đăng nhập"
      title="Chào bạn trở lại."
      description="Đăng nhập để theo dõi yêu cầu báo giá, hoặc quản lý hồ sơ, sản phẩm và lô hàng của xưởng."
    >
      <h2>Đăng nhập</h2>
      {notice && (
        <p className="notice-success" role="status">
          {notice}
        </p>
      )}
      <div className={s.roles} role="group" aria-label="Loại tài khoản">
        <button
          aria-pressed={role === "BUYER"}
          onClick={() => setRole("BUYER")}
        >
          Người mua sỉ
        </button>
        <button
          aria-pressed={role === "ARTISAN"}
          onClick={() => setRole("ARTISAN")}
        >
          Nghệ nhân / người bán
        </button>
      </div>
      <p className="muted">
        {role === "BUYER"
          ? "Dành cho người mua sỉ và đối tác tìm nguồn cung."
          : "Dùng tài khoản xưởng đã được Ban quản lý cấp và phê duyệt."}
      </p>
      <form className="stack" onSubmit={submit}>
        <Field
          label="Tên đăng nhập"
          name="username"
          required
          autoComplete="username"
          maxLength={60}
          error={mutation.error?.fieldErrors?.username}
        />
        <Field
          label="Mật khẩu"
          name="password"
          required
          type={show ? "text" : "password"}
          autoComplete="current-password"
          error={mutation.error?.fieldErrors?.password}
        />
        <Check
          label="Hiện mật khẩu"
          checked={show}
          onChange={(e) => setShow(e.target.checked)}
        />
        <Feedback mutation={mutation} />
        <Button type="submit" disabled={mutation.pending || auth.loading}>
          {mutation.pending ? "Đang đăng nhập…" : "Đăng nhập"}
        </Button>
      </form>
      <p className={s.bottom}>
        Chưa có tài khoản người mua sỉ?{" "}
        <Link to={withNext("/dang-ky", next)}>Đăng ký mua sỉ</Link>
      </p>
      <p className="muted">
        <small>
          Tài khoản quản trị đăng nhập tại đây và được chuyển tới khu vực tương
          ứng.
        </small>
      </p>
    </AuthFrame>
  );
}
// Tài khoản xưởng do Ban quản lý cấp (Q-33), nên trang này hướng dẫn thay vì có biểu mẫu.
function WorkshopGuide() {
  return (
    <AuthFrame
      page="Mở gian trưng bày cho xưởng"
      title="Mở gian trưng bày cho xưởng."
      description="Giới thiệu nghề của gia đình, đăng sản phẩm, tạo mã QR cho từng lô và nhận yêu cầu báo giá từ người mua sỉ."
    >
      <h2>Tài khoản xưởng do Ban quản lý cấp</h2>
      <p>
        Mỗi xưởng được Ban quản lý làng nghề kiểm tra trước khi xuất hiện trên
        vCraft, nên không có đăng ký trực tuyến cho xưởng.
      </p>
      <ol className={s.steps}>
        <li>
          <strong>Liên hệ Ban quản lý làng nghề</strong>
          Cho biết tên xưởng, tên đăng nhập mong muốn, Gmail và trang Facebook
          của xưởng để xác minh.
        </li>
        <li>
          <strong>Nhận tài khoản</strong>
          Ban quản lý tạo tài khoản và duyệt xưởng. Được duyệt rồi mới đăng nhập
          được.
        </li>
        <li>
          <strong>Hoàn thiện gian trưng bày</strong>
          Thêm ảnh, câu chuyện, vị trí, lịch đón khách rồi đăng sản phẩm đầu
          tiên.
        </li>
      </ol>
      <Button to="/dang-nhap?vai-tro=ARTISAN">Xưởng đã có tài khoản</Button>
      <p className={s.bottom}>
        Bạn muốn mua sỉ? <Link to="/dang-ky">Đăng ký người mua sỉ</Link>
      </p>
    </AuthFrame>
  );
}
export function Register() {
  const [params] = useSearchParams();
  return params.get("vai-tro") === "ARTISAN" ? (
    <WorkshopGuide />
  ) : (
    <BuyerRegister next={buyerNext(params.get("next"))} />
  );
}
function BuyerRegister({ next }) {
  const navigate = useNavigate();
  const mutation = useMutation();
  const [show, setShow] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const payload = Object.fromEntries(
      ["username", "password", "displayName", "email", "phone"].map((k) => [
        k,
        k === "password" ? f.get(k) : f.get(k).trim(),
      ]),
    );
    const r = await mutation.execute(async () => {
      if (payload.password !== f.get("confirmation"))
        throw new ApiError(400, {
          message: "Mật khẩu nhập lại chưa khớp.",
          fieldErrors: { confirmation: "Vui lòng nhập lại đúng mật khẩu." },
        });
      if (new TextEncoder().encode(payload.password).length > 72)
        throw new ApiError(400, {
          message: "Mật khẩu tối đa 72 byte. Vui lòng dùng mật khẩu ngắn hơn.",
        });
      return api("/api/register", {
        method: "POST",
        body: payload,
        authenticated: false,
      });
    });
    if (r.ok)
      navigate(
        withNext(
          "/xac-thuc-email?ten=" + encodeURIComponent(payload.username),
          next,
        ),
      );
  }
  const err = (name) => mutation.error?.fieldErrors?.[name];
  return (
    <AuthFrame
      page="Đăng ký mua sỉ"
      title="Tạo tài khoản mua sỉ."
      description="Tạo tài khoản người mua sỉ để trao đổi nhu cầu mua sỉ, nhận và so sánh báo giá từ các xưởng."
    >
      <h2>Đăng ký người mua sỉ</h2>
      <form className="stack" onSubmit={submit}>
        <Field
          label="Họ tên / tên doanh nghiệp"
          name="displayName"
          autoComplete="name"
          maxLength={160}
          required
          error={err("displayName")}
        />
        <Field
          label="Tên đăng nhập"
          name="username"
          required
          minLength={3}
          maxLength={60}
          pattern="[a-z0-9-]{3,60}"
          autoComplete="username"
          hint="3–60 chữ thường, số hoặc dấu gạch ngang."
          error={err("username")}
        />
        <div className="form-grid">
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            error={err("email")}
          />
          <Field
            label="Số điện thoại"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            pattern="[0-9+\-\s]{7,20}"
            error={err("phone")}
          />
        </div>
        <Field
          label="Mật khẩu"
          name="password"
          type={show ? "text" : "password"}
          required
          minLength={8}
          autoComplete="new-password"
          hint="Tối thiểu 8 ký tự, tối đa 72 byte."
          error={err("password")}
        />
        <Field
          label="Nhập lại mật khẩu"
          name="confirmation"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          error={err("confirmation")}
        />
        <Check
          label="Hiện mật khẩu"
          checked={show}
          onChange={(e) => setShow(e.target.checked)}
        />
        <p className="muted">
          <small>
            Sau khi đăng ký, xác thực email bằng mã OTP để sử dụng chức năng gửi
            yêu cầu mua sỉ. Số điện thoại là thông tin liên hệ.
          </small>
        </p>
        <Feedback mutation={mutation} />
        <Button type="submit" disabled={mutation.pending}>
          {mutation.pending ? "Đang tạo tài khoản…" : "Đăng ký mua sỉ"}
        </Button>
      </form>
      <p className={s.bottom}>
        Đã có tài khoản?{" "}
        <Link to={withNext("/dang-nhap", next)}>Đăng nhập</Link>
      </p>
    </AuthFrame>
  );
}
export function VerifyEmail() {
  const [params] = useSearchParams();
  const mutation = useMutation();
  const resend = useMutation();
  const next = buyerNext(params.get("next"));
  const [done, setDone] = useState(false);
  const [username, setUsername] = useState(params.get("ten") || "");
  async function submit(e) {
    e.preventDefault();
    const otp = new FormData(e.currentTarget).get("otp");
    const r = await mutation.execute(() =>
      api("/api/register/verify-email", {
        method: "POST",
        body: { username, otp },
        authenticated: false,
      }),
    );
    if (r.ok) setDone(true);
  }
  return (
    <AuthFrame
      page="Xác thực email"
      title="Xác thực email của bạn."
      description="Nhập mã OTP được gửi tới email đăng ký. Mã có hiệu lực trong 15 phút."
    >
      <h2>{done ? "Email đã được xác thực" : "Nhập mã xác thực"}</h2>
      {done ? (
        <>
          <p>
            {next
              ? "Đăng nhập để tiếp tục yêu cầu báo giá bạn đang làm dở."
              : "Bạn có thể đăng nhập và bắt đầu tạo yêu cầu mua sỉ."}
          </p>
          <Button to={withNext("/dang-nhap", next)}>Đến đăng nhập</Button>
        </>
      ) : (
        <>
          <form className="stack" onSubmit={submit}>
            <Field
              label="Tên đăng nhập"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
            <Field
              label="Mã OTP gồm 6 số"
              name="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
            />
            <Feedback mutation={mutation} />
            <Button type="submit" disabled={mutation.pending}>
              {mutation.pending ? "Đang xác thực…" : "Xác thực email"}
            </Button>
          </form>
          <div className={s.bottom}>
            <p>Chưa nhận được mã? Kiểm tra cả thư mục spam.</p>
            <Button
              tone="brown"
              disabled={!username || resend.pending}
              onClick={() =>
                resend.execute(
                  () =>
                    api("/api/register/resend-otp", {
                      method: "POST",
                      body: { username },
                      authenticated: false,
                    }),
                  "Đã gửi yêu cầu cấp mã mới. Vui lòng kiểm tra email.",
                )
              }
            >
              Gửi lại mã OTP
            </Button>
            <Feedback mutation={resend} />
          </div>
        </>
      )}
    </AuthFrame>
  );
}
