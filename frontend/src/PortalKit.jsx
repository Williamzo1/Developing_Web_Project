import React from "react";
import { Link } from "react-router-dom";
import { m, useReducedMotion } from "framer-motion";
import { ChevronRight, Check } from "lucide-react";
import { Photo } from "./UI";
import { statuses } from "./format";
import s from "./PortalKit.module.css";

// Màu trạng thái theo "men gốm": mỗi nhóm một tông, chữ luôn màu mực để đủ tương phản.
const statusTone = {
  DRAFT: "neutral",
  SENT: "celadon",
  BIDDING: "ochre",
  ACCEPTED: "moss",
  IN_PRODUCTION: "terracotta",
  DELIVERED: "moss",
  CANCELLED: "muted",
  SUBMITTED: "celadon",
  WITHDRAWN: "muted",
  REJECTED: "muted",
  NOT_SELECTED: "muted",
};

export function StatusBadge({ status, children, tone }) {
  const t = tone || statusTone[status] || "neutral";
  return (
    <span className={`${s.badge} ${s["tone_" + t]}`}>
      <span className={s.dot} aria-hidden="true" />
      {children || statuses[status] || status}
    </span>
  );
}

// Đường chính của yêu cầu báo giá theo quote-state-machine.md.
const quoteSteps = [
  ["DRAFT", "Nháp"],
  ["SENT", "Đã gửi"],
  ["BIDDING", "Nhận báo giá"],
  ["ACCEPTED", "Đã chọn"],
  ["IN_PRODUCTION", "Sản xuất"],
  ["DELIVERED", "Đã giao"],
];

export function QuoteProgress({ status, compact = false }) {
  if (status === "CANCELLED")
    return (
      <p className={s.cancelled}>Yêu cầu đã hủy, không nhận thêm báo giá.</p>
    );
  const current = quoteSteps.findIndex(([key]) => key === status);
  return (
    <ol
      className={`${s.progress} ${compact ? s.progressCompact : ""}`}
      aria-label={"Tiến trình: " + (statuses[status] || status)}
    >
      {quoteSteps.map(([key, label], i) => {
        const state = i < current ? "done" : i === current ? "now" : "next";
        return (
          <li
            key={key}
            className={s["step_" + state]}
            aria-current={state === "now" ? "step" : void 0}
          >
            <span className={s.stepMark} aria-hidden="true">
              {state === "done" ? <Check size={12} strokeWidth={3} /> : null}
            </span>
            <span className={s.stepLabel}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function StatTile({
  icon: Icon,
  label,
  value,
  hint,
  to,
  tone = "clay",
}) {
  const body = (
    <>
      <span className={`${s.statIcon} ${s["tone_" + tone]}`} aria-hidden="true">
        {Icon && <Icon size={20} strokeWidth={1.8} />}
      </span>
      <span className={s.statLabel}>{label}</span>
      <strong className={s.statValue}>{value ?? "—"}</strong>
      {hint && <span className={s.statHint}>{hint}</span>}
    </>
  );
  return to ? (
    <Link to={to} className={`${s.stat} ${s.statLink}`}>
      {body}
    </Link>
  ) : (
    <div className={s.stat}>{body}</div>
  );
}

export function StatGrid({ children }) {
  return <div className={s.statGrid}>{children}</div>;
}

// Dòng danh sách: ảnh/biểu tượng · tiêu đề + thông tin phụ · trạng thái · mũi tên.
export function ListItem({
  to,
  image,
  icon: Icon,
  title,
  meta = [],
  status,
  aside,
  children,
}) {
  // Có ảnh thì hiện ảnh; thiếu ảnh mà có biểu tượng thì hiện biểu tượng.
  const visual = image ? (
    <Photo image={image} alt="" size="thumb" className={s.thumb} />
  ) : Icon ? (
    <span className={s.iconThumb} aria-hidden="true">
      <Icon size={22} strokeWidth={1.7} />
    </span>
  ) : image === null ? (
    <Photo image={null} alt="" size="thumb" className={s.thumb} />
  ) : null;
  const content = (
    <>
      {visual}
      <div className={s.itemBody}>
        <h3 className={s.itemTitle}>{title}</h3>
        {meta.filter(Boolean).length > 0 && (
          <p className={s.itemMeta}>
            {meta.filter(Boolean).map((m, i) => (
              <span key={i}>{m}</span>
            ))}
          </p>
        )}
        {children}
      </div>
      {(status || aside) && (
        <div className={s.itemAside}>
          {status}
          {aside}
        </div>
      )}
      {to && (
        <ChevronRight className={s.chevron} size={20} aria-hidden="true" />
      )}
    </>
  );
  return (
    <li className={s.item}>
      {to ? (
        <Link to={to} className={s.itemLink}>
          {content}
        </Link>
      ) : (
        <div className={s.itemLink}>{content}</div>
      )}
    </li>
  );
}

export function ItemList({ children, label }) {
  return (
    <ul className={s.list} aria-label={label}>
      {children}
    </ul>
  );
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className={s.empty} role="status">
      <span className={s.emptyMark} aria-hidden="true">
        {Icon && <Icon size={28} strokeWidth={1.6} />}
      </span>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

// Danh sách việc cần làm: mục đã xong gạch nhẹ, mục còn thiếu có liên kết sửa.
export function Checklist({ items }) {
  const done = items.filter((x) => x.done).length;
  return (
    <div className={s.checklist}>
      <div className={s.meter} aria-hidden="true">
        <span style={{ width: (done / items.length) * 100 + "%" }} />
      </div>
      <p className={s.meterLabel}>
        Đã hoàn thành {done}/{items.length} mục
      </p>
      <ul>
        {items.map((item) => (
          <li key={item.label} className={item.done ? s.checkDone : ""}>
            <span className={s.checkMark} aria-hidden="true">
              {item.done && <Check size={14} strokeWidth={3} />}
            </span>
            {item.done || !item.to ? (
              <span>{item.label}</span>
            ) : (
              <Link to={item.to}>{item.label}</Link>
            )}
            <span className="sr-only">
              {item.done ? " (đã xong)" : " (chưa xong)"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Section({ title, action, children }) {
  return (
    <section className={s.section}>
      <div className={s.sectionHead}>
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

// Hiệu ứng vào trang: nội dung trượt nhẹ lên; tắt khi người dùng giảm chuyển động.
export function PageMotion({ children, id }) {
  const reduce = useReducedMotion();
  return (
    <m.div
      key={id}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.33, 0.7, 0.3, 1] }}
    >
      {children}
    </m.div>
  );
}

export function deadlineText(value) {
  if (!value) return "";
  const ms = new Date(value).getTime() - Date.now();
  if (Number.isNaN(ms)) return "";
  if (ms <= 0) return "Đã hết hạn nhận báo giá";
  const days = Math.floor(ms / 86400000);
  if (days >= 1) return "Còn " + days + " ngày nhận báo giá";
  const hours = Math.max(1, Math.floor(ms / 3600000));
  return "Còn " + hours + " giờ nhận báo giá";
}
