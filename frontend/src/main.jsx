import React, { Component, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider, Guard } from "./Auth";
import { PublicLayout } from "./Layout";
import Home from "./Home";
import Catalog from "./Catalog";
import {
  ProductDetail,
  WorkshopDetail,
  BatchDetail,
  NewsDetail,
  Story,
  NotFound,
} from "./Detail";
import { Login, Register, VerifyEmail } from "./AuthPages";
import WorkshopMap from "./TileMap";
import Portal, { Account, ArtisanHome } from "./Portal";
import QuoteList from "./QuoteList";
import QuoteEditor from "./QuoteEditor";
import QuoteDetail from "./QuoteDetail";
import ArtisanCatalog from "./ArtisanCatalog";
import ProductEditor from "./ProductEditor";
import BatchEditor from "./BatchEditor";
import WorkshopEditor from "./WorkshopEditor";
import WorkshopHours from "./WorkshopHours";
import Certificates from "./Certificates";
import {
  AdminHome,
  AdminWorkshops,
  AdminTags,
  AdminFeatured,
  AdminModeration,
} from "./Admin";
import { AdminNewsList, AdminNewsEditor } from "./AdminNews";
import AdminReports from "./AdminReports";
import "./styles.css";
class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="shell section">
        <h1>Chưa thể hiển thị trang.</h1>
        <p>Vui lòng tải lại để tiếp tục sử dụng vCraft.</p>
        <button onClick={() => window.location.reload()}>Tải lại trang</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
function NavigationEffects() {
  const location = useLocation();
  useEffect(() => {
    document.title = "vCraft · Gốm thủ công, chuyện từ những bàn tay";
    if (location.hash) {
      requestAnimationFrame(() =>
        document
          .getElementById(decodeURIComponent(location.hash.slice(1)))
          ?.scrollIntoView(),
      );
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
      document.getElementById("main")?.focus({ preventScroll: true });
    }
  }, [location.pathname, location.hash]);
  return null;
}
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NavigationEffects />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="san-pham" element={<Catalog type="products" />} />
            <Route path="san-pham/:slug" element={<ProductDetail />} />
            <Route path="nghe-nhan" element={<Catalog type="workshops" />} />
            <Route path="nghe-nhan/:slug" element={<WorkshopDetail />} />
            <Route path="ho-gia-dinh" element={<Catalog type="workshops" />} />
            <Route path="ho-gia-dinh/:slug" element={<WorkshopDetail />} />
            <Route path="lo-mua-si" element={<Catalog type="batches" />} />
            <Route path="lo-hang" element={<Catalog type="batches" />} />
            <Route path="lo/:code" element={<BatchDetail />} />
            <Route path="batches/:code" element={<BatchDetail />} />
            <Route path="cau-chuyen" element={<Story />} />
            <Route path="ban-do" element={<WorkshopMap />} />
            <Route path="tin-tuc" element={<Catalog type="news" />} />
            <Route path="tin-tuc/:slug" element={<NewsDetail />} />
            <Route path="dang-nhap" element={<Login />} />
            <Route path="dang-ky" element={<Register />} />
            <Route path="xac-thuc-email" element={<VerifyEmail />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route element={<Guard role="BUYER" />}>
            <Route path="mua-si" element={<Portal />}>
              <Route index element={<QuoteList />} />
              <Route path="yeu-cau" element={<QuoteList />} />
              <Route path="yeu-cau/moi" element={<QuoteEditor />} />
              <Route path="yeu-cau/:id" element={<QuoteDetail />} />
              <Route path="yeu-cau/:id/sua" element={<QuoteEditor />} />
              <Route path="tai-khoan" element={<Account />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
          <Route element={<Guard role="ARTISAN" />}>
            <Route path="xuong" element={<Portal />}>
              <Route index element={<ArtisanHome />} />
              <Route path="ho-so" element={<WorkshopEditor />} />
              <Route path="lich" element={<WorkshopHours />} />
              <Route path="chung-nhan" element={<Certificates />} />
              <Route path="san-pham" element={<ArtisanCatalog />} />
              <Route path="san-pham/moi" element={<ProductEditor />} />
              <Route path="san-pham/:id" element={<ProductEditor />} />
              <Route path="lo-hang" element={<ArtisanCatalog batch />} />
              <Route path="lo-hang/moi" element={<BatchEditor />} />
              <Route path="lo-hang/:id" element={<BatchEditor />} />
              <Route path="yeu-cau" element={<QuoteList artisan />} />
              <Route path="yeu-cau/:id" element={<QuoteDetail artisan />} />
              <Route path="tai-khoan" element={<Account />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
          <Route element={<Guard role="ADMIN" />}>
            <Route path="quan-tri" element={<Portal />}>
              <Route index element={<AdminHome />} />
              <Route path="ho-gia-dinh" element={<AdminWorkshops />} />
              <Route path="tin-tuc" element={<AdminNewsList />} />
              <Route path="tin-tuc/moi" element={<AdminNewsEditor />} />
              <Route path="tin-tuc/:id" element={<AdminNewsEditor />} />
              <Route path="the" element={<AdminTags />} />
              <Route path="noi-bat" element={<AdminFeatured />} />
              <Route path="hau-kiem" element={<AdminModeration />} />
              <Route path="bao-cao" element={<AdminReports />} />
              <Route path="tai-khoan" element={<Account />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
