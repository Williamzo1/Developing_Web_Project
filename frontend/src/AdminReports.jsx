import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api, query } from "./api";
import { useApi, useMutation } from "./useApi";
import { ApiState, Button, Dialog, Feedback, Field, Pagination } from "./UI";
import { PortalHeading, Panel } from "./Portal";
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

export default function AdminReports() {
  const [status, setStatus] = useState("PENDING");
  const [targetType, setTargetType] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const resource = useApi(
    query("/api/admin/reports", { status, targetType, page, size: 10 }),
  );
  const list = items(resource.data);
  return (
    <>
      <PortalHeading
        title="Báo cáo vi phạm"
        description="Báo cáo do người xem gửi về sản phẩm, lô hàng hoặc tin tức. Ẩn nội dung khi vi phạm, hoặc bỏ qua nếu báo cáo không có cơ sở."
      />
      <Panel>
        <div className="form-grid">
          <Field
            label="Trạng thái"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
          >
            <select>
              <option value="">Tất cả</option>
              {Object.entries(reportStatuses).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Loại nội dung"
            value={targetType}
            onChange={(e) => {
              setTargetType(e.target.value);
              setPage(0);
            }}
          >
            <select>
              <option value="">Tất cả</option>
              {Object.entries(targetTypes).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Panel>
      <ApiState resource={resource} empty={list.length === 0}>
        {list.map((r) => (
          <Panel key={r.id}>
            <p className="eyebrow">
              {targetTypes[r.targetType]} · {reportStatuses[r.status]} ·{" "}
              {dateTime(r.createdAt)}
            </p>
            <h3>
              {r.targetExists ? (
                <Link to={publicPath(r.targetPath)} target="_blank">
                  {r.targetTitle || "Nội dung #" + r.targetId}
                </Link>
              ) : (
                (r.targetTitle || "Nội dung #" + r.targetId) +
                " (đã bị xóa)"
              )}
            </h3>
            <p className="prose">{r.reason}</p>
            {r.resolutionNote && (
              <p className="muted">
                Ghi chú xử lý: {r.resolutionNote}
                {r.resolvedAt && " · " + dateTime(r.resolvedAt)}
              </p>
            )}
            {r.status === "PENDING" && (
              <div className="actions">
                <Button onClick={() => setSelected(r)}>Xử lý báo cáo</Button>
              </div>
            )}
          </Panel>
        ))}
      </ApiState>
      <Pagination
        page={page}
        pages={resource.data?.totalPages}
        total={resource.data?.totalElements}
        onChange={setPage}
      />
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
          <fieldset>
            <legend>Cách xử lý</legend>
            <label className="radio">
              <input
                type="radio"
                name="action"
                checked={action === "HIDE"}
                onChange={() => setAction("HIDE")}
              />{" "}
              Ẩn nội dung khỏi website công khai
            </label>
            <label className="radio">
              <input
                type="radio"
                name="action"
                checked={action === "DISMISS"}
                onChange={() => setAction("DISMISS")}
              />{" "}
              Bỏ qua, nội dung không vi phạm
            </label>
          </fieldset>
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
