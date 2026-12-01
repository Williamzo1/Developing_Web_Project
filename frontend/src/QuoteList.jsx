import React, { useState } from "react";
import { useApi } from "./useApi";
import { query } from "./api";
import { items, statuses, date } from "./format";
import { ApiState, Button, Pagination } from "./UI";
import { PortalHeading, PortalRow, Panel } from "./Portal";
export default function QuoteList({ artisan = false }) {
  const [page, setPage] = useState(0);
  const resource = useApi(
    query("/api/" + (artisan ? "artisan" : "buyer") + "/quote-requests", {
      page,
      size: 12,
    }),
  );
  const base = artisan ? "/xuong/yeu-cau" : "/mua-si/yeu-cau";
  return (
    <>
      <PortalHeading
        title={artisan ? "Yêu cầu & báo giá" : "Yêu cầu của bạn"}
        description={
          artisan
            ? "Chỉ các yêu cầu được chỉ định hoặc phù hợp với tag của xưởng."
            : "Theo dõi nhu cầu mua sỉ và những báo giá dành riêng cho bạn."
        }
      >
        {!artisan && <Button to={base + "/moi"}>Tạo yêu cầu mua sỉ</Button>}
      </PortalHeading>
      <ApiState resource={resource} empty={items(resource.data).length === 0}>
        {items(resource.data).map((r) => (
          <PortalRow
            key={r.id}
            title={r.title || "Yêu cầu chưa có tiêu đề"}
            description={
              (r.quantity
                ? r.quantity + " " + (r.unit || "")
                : "Chưa nhập số lượng") +
              " · Cập nhật " +
              date(r.updatedAt)
            }
            status={statuses[r.status]}
            to={base + "/" + r.id}
          />
        ))}
      </ApiState>
      <Pagination
        page={page}
        pages={resource.data?.totalPages}
        total={resource.data?.totalElements}
        onChange={setPage}
      />
      <Panel title="Báo giá là riêng tư">
        <p>
          {artisan
            ? "Bạn chỉ xem được báo giá do chính xưởng gửi."
            : "Chỉ tài khoản sở hữu yêu cầu được xem và chọn các báo giá của yêu cầu đó."}
        </p>
      </Panel>
    </>
  );
}
