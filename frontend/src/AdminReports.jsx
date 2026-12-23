import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api, query } from "./api";
import { useApi, useMutation } from "./useApi";
import {
  Package,
  Layers,
  Newspaper,
  Flag,
  ExternalLink,
  CheckCircle2,
  EyeOff,
  Gavel,
  ShieldCheck,
} from "lucide-react";
import { ApiState, Button, Dialog, Feedback, Field, Pagination } from "./UI";
import { PortalHeading } from "./Portal";
import { StatusBadge, EmptyState } from "./PortalKit";
import a from "./AdminPages.module.css";
import { items, dateTime } from "./format";

const targetTypes = { PRODUCT: "Sản phẩm", BATCH: "Lô hàng", NEWS: "Tin tức" };
const reportStatuses = {
  PENDING: "Chờ xử lý",
  HIDDEN: "Đã ẩn nội dung",
  DISMISSED: "Đã bỏ qua",
};
// Backend trả đường dẫn API của nội dung; đổi sang trang công khai tương ứng.
const publicPath = (path = "") =>
  path
    .replace(/^\/api\/products\//, "/san-pham/")
    .replace(/^\/api\/batches\//, "/lo/")
    .replace(/^\/api\/news\//, "/tin-tuc/");

const statusTone = { PENDING: "ochre", HIDDEN: "terracotta", DISMISSED: "muted" };
const typeIcon = { PRODUCT: Package, BATCH: Layers, NEWS: Newspaper };

export default function AdminReports() {
  const [status, setStatus] = useState("PENDING");
  const [targetType, setTargetType] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const resource = useApi(
    query("/api/admin/reports", { status, targetType, page, size: 10 }),
  );
  const list = items(resource.data);
  const tabs = (label, value, set, options) => (
    <div className={a.tabs} role="group" aria-label={label}>
      {[["", "Tất cả"], ...Object.entries(options)].map(([k, v]) => (
        <button
          key={k || "all"}
          type="button"
          aria-pressed={value === k}
          onClick={() => {
            set(k);
            setPage(0);
          }}
        >
          {v}
        </button>
      ))}
    </div>
  );
  return (
    <>
      <PortalHeading
        title="Báo cáo vi phạm"
        description="Báo cáo do người xem gửi về sản phẩm, lô hàng hoặc tin tức. Ẩn nội dung khi vi phạm, hoặc bỏ qua nếu báo cáo không có cơ sở."
      />
      <div className={a.main}>
        <div className={a.toolbar}>
          {tabs("Trạng thái", status, setStatus, reportStatuses)}
          {tabs("Loại nội dung", targetType, setTargetType, targetTypes)}
        </div>
        <ApiState resource={resource}>
          {list.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="Không có báo cáo nào">
              {status === "PENDING"
                ? "Không còn báo cáo chờ xử lý."
                : "Không có báo cáo khớp bộ lọc."}
            </EmptyState>
          ) : (
            list.map((r) => {
              const Icon = typeIcon[r.targetType] || Flag;
              const title = r.targetTitle || "Nội dung #" + r.targetId;
              return (
                <article
                  key={r.id}
                  className={
                    a.report +
                    (r.status === "PENDING" ? " " + a.reportPending : "")
                  }
                >
                  <div className={a.reportTop}>
                    <span className={a.kind}>
                      <Icon size={14} aria-hidden="true" />
                      {targetTypes[r.targetType]}
                    </span>
                    <span>Gửi {dateTime(r.createdAt)}</span>
                    <StatusBadge tone={statusTone[r.status]}>
                      {reportStatuses[r.status]}
                    </StatusBadge>
                  </div>
                  <h3>
                    {r.targetExists ? (
                      <Link to={publicPath(r.targetPath)} target="_blank">
                        {title}
                        <ExternalLink size={14} aria-hidden="true" />
                      </Link>
                    ) : (
                      title + " (đã bị xóa)"
                    )}
                  </h3>
                  <p className={a.reason}>{r.reason}</p>
                  {r.resolutionNote && (
                    <p className={a.resolution}>
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>
                        {r.resolutionNote}
                        {r.resolvedAt && " · " + dateTime(r.resolvedAt)}
                      </span>
                    </p>
                  )}
                  {r.status === "PENDING" && (
                    <div className={a.formActions}>
                      <Button onClick={() => setSelected(r)}>
                        <Gavel size={18} aria-hidden="true" />
                        Xử lý báo cáo
                      </Button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </ApiState>
        {resource.data?.totalPages > 1 && (
          <Pagination
            page={page}
            pages={resource.data?.totalPages}
            total={resource.data?.totalElements}
            onChange={setPage}
          />
        )}
      </div>
      <Resolve
        report={selected}
        onClose={() => setSelected(null)}
        onDone={() => {
          setSelected(null);
          resource.reload();
        }}
      />
    </>
  );
}

function Resolve({ report, onClose, onDone }) {
  const mutation = useMutation();
  const [action, setAction] = useState("HIDE");
  return (
    <Dialog open={!!report} onClose={onClose} title="Xử lý báo cáo">
      {report && (
        <form
          key={report.id}
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const r = await mutation.execute(
              () =>
                api("/api/admin/reports/" + report.id + "/resolve", {
                  method: "POST",
                  body: {
                    action,
                    version: report.version,
                    note: f.get("note").trim(),
                  },
                }),
              "Đã xử lý báo cáo.",
            );
            if (r.ok) onDone();
          }}
        >
          <p>
            <strong>{report.targetTitle}</strong>
          </p>
          <div className={a.choice} role="radiogroup" aria-label="Cách xử lý">
            {[
              ["HIDE", EyeOff, "Ẩn nội dung", "Gỡ khỏi website công khai. Chủ xưởng vẫn giữ nội dung."],
              ["DISMISS", CheckCircle2, "Bỏ qua báo cáo", "Nội dung không vi phạm, giữ nguyên."],
            ].map(([k, Icon, label, text]) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={action === k}
                onClick={() => setAction(k)}
              >
                <Icon size={20} aria-hidden="true" />
                <span>
                  <strong>{label}</strong>
                  <small>{text}</small>
                </span>
              </button>
            ))}
          </div>
          <Field
            label="Ghi chú xử lý"
            name="note"
            multiline
            required
            maxLength={1000}
            error={mutation.error?.fieldErrors?.note}
          />
          <Feedback mutation={mutation} />
          <div className="actions">
            <Button tone="brown" onClick={onClose} disabled={mutation.pending}>
              Quay lại
            </Button>
            <Button type="submit" disabled={mutation.pending}>
              {mutation.pending ? "Đang lưu…" : "Xác nhận"}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
