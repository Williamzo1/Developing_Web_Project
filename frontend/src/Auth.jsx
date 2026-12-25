import React, { createContext, useContext, useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { api, session } from "./api";
import { Notice } from "./UI";
const AuthContext = createContext(null);
export const accountHome = (role) =>
  ({ BUYER: "/mua-si/yeu-cau", ARTISAN: "/xuong", ADMIN: "/quan-tri" })[role] ||
  "/";
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  const [actor, setActor] = useState(null);
  const [loading, setLoading] = useState(!!session.get());
  const [error, setError] = useState(null);
  async function restore() {
    if (!session.get()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setActor(await api("/api/me"));
    } catch (cause) {
      if (cause.status === 401) {
        session.set(null);
        setActor(null);
      } else setError(cause);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    restore();
    const expired = () => {
      session.set(null);
      setActor(null);
      setError(null);
    };
    window.addEventListener("vcraft:session-expired", expired);
    return () => window.removeEventListener("vcraft:session-expired", expired);
  }, []);
  async function login(input) {
    const result = await api("/api/login", {
      method: "POST",
      body: input,
      authenticated: false,
    });
    session.set(result.token);
    try {
      const current = await api("/api/me");
      setActor(current);
      setError(null);
      return current;
    } catch (cause) {
      session.set(null);
      throw cause;
    }
  }
  async function logout() {
    await api("/api/logout", { method: "POST" });
    session.set(null);
    setActor(null);
  }
  return (
    <AuthContext.Provider
      value={{ actor, loading, error, restore, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function Guard({ role }) {
  const auth = useAuth();
  const location = useLocation();
  if (auth.loading)
    return (
      <div className="market">
        <div className="shell section">
          <Notice loading />
        </div>
      </div>
    );
  if (auth.error)
    return (
      <div className="market">
        <div className="shell section">
          <Notice error={auth.error} retry={auth.restore} />
        </div>
      </div>
    );
  if (!auth.actor)
    return (
      <Navigate
        to={
          "/dang-nhap?next=" +
          encodeURIComponent(location.pathname + location.search)
        }
        replace
      />
    );
  if (auth.actor.role !== role)
    return (
      <div className="market">
        <div className="shell section">
          <h1>Khu vực dành riêng</h1>
          <p>Tài khoản của bạn không có quyền truy cập khu vực này.</p>
          <a href={accountHome(auth.actor.role)}>Về khu vực của tôi</a>
        </div>
      </div>
    );
  return <Outlet />;
}
