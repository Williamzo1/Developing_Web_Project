import React, {
  Component,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
} from "react";

const KilnJourney = lazy(() => import("./KilnJourney"));
// Khối trang trí: tải mã lỗi thì bỏ qua, không làm hỏng cả trang.
class Optional extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
// Cảnh 3D tốn công dựng nên chỉ tải khi người xem cuộn tới gần.
export default function KilnSection({ enabled = true }) {
  const holder = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setNear(true),
      { rootMargin: "500px" },
    );
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, []);
  const space = <div style={{ height: "clamp(560px, calc(100vh - 132px), 800px)" }} />;
  return (
    <div ref={holder}>
      {near ? (
        <Optional>
          <Suspense fallback={space}>
            <KilnJourney enabled={enabled} />
          </Suspense>
        </Optional>
      ) : (
        space
      )}
    </div>
  );
}
