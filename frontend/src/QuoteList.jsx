import React, { useState } from "react";
import { ClipboardList, FilePlus2, Lock, Target, Radio } from "lucide-react";
import { LIVE, useApi } from "./useApi";
import { query } from "./api";
import { items, date } from "./format";
import { ApiState, Button, Pagination } from "./UI";
import { PortalHeading } from "./Portal";
import {
  ItemList,
  ListItem,
  StatusBadge,
  QuoteProgress,
  EmptyState,
  deadlineText,
} from "./PortalKit";
import s from "./QuoteList.module.css";
export default function QuoteList({ artisan = false }) {
  const [page, setPage] = useState(0);
  const resource = useApi(
    query("/api/" + (artisan ? "artisan" : "buyer") + "/quote-requests", {
      page,
      size: 12,
    }),
    { every: LIVE },
  );
  const base = artisan ? "/xuong/yeu-cau" : "/mua-si/yeu-cau";
  const list = items(resource.data);
  return (
    <>
      <PortalHeading
        eyebrow={artisan ? "Giao dịch" : "Mua sỉ"}
        title={artisan ? "Yêu cầu & báo giá" : "Yêu cầu của bạn"}
        description={
          artisan
            ? "Các yêu cầu mua sỉ chỉ định xưởng của bạn hoặc khớp tag sản phẩm của xưởng. Mở một yêu cầu để gửi báo giá."
            : "Gửi nhu cầu mua sỉ tới các xưởng, so sánh báo giá rồi chọn một xưởng để sản xuất."
        }
      >
        {!artisan && (
          <Button to={base + "/moi"}>
            <FilePlus2 size={18} aria-hidden="true" />
            Tạo yêu cầu mua sỉ
          </Button>
        )}
      </PortalHeading>
      <p className={s.privacy}>
        <Lock size={16} aria-hidden="true" />
        {artisan
          ? "Báo giá là riêng tư: bạn chỉ thấy báo giá do chính xưởng gửi, không thấy giá của xưởng khác."
          : "Báo giá là riêng tư: chỉ tài khoản của bạn xem và chọn được các báo giá của yêu cầu."}
      </p>
      <ApiState resource={resource}>
        {list.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={artisan ? "Chưa có yêu cầu nào" : "Bạn chưa tạo yêu cầu nào"}
            action={
              !artisan && (
                <Button to={base + "/moi"}>
                  <FilePlus2 size={18} aria-hidden="true" />
                  Tạo yêu cầu đầu tiên
                </Button>
              )
            }
          >
            {artisan
              ? "Khi người mua gửi yêu cầu tới xưởng hoặc tới đúng loại sản phẩm xưởng làm, yêu cầu sẽ hiện ở đây."
              : "Mô tả sản phẩm, số lượng và thời hạn. Các xưởng phù hợp sẽ gửi báo giá riêng cho bạn."}
          </EmptyState>
        ) : (
          <ItemList label="Danh sách yêu cầu">
            {list.map((r) => {
              const open = ["SENT", "BIDDING"].includes(r.status);
              return (
                <ListItem
                  key={r.id}
                  icon={r.mode === "TARGETED" ? Target : Radio}
                  to={base + "/" + r.id}
                  title={r.title || "Yêu cầu chưa có tiêu đề"}
                  meta={[
                    r.quantity
                      ? r.quantity + " " + (r.unit || "")
                      : "Chưa nhập số lượng",
                    r.mode === "TARGETED" ? "Gửi riêng xưởng" : "Gửi theo tag",
                    open && r.biddingDeadline
                      ? deadlineText(r.biddingDeadline)
                      : "Cập nhật " + date(r.updatedAt),
                  ]}
                  status={<StatusBadge status={r.status} />}
                >
                  <QuoteProgress status={r.status} compact />
                </ListItem>
              );
            })}
          </ItemList>
        )}
      </ApiState>
      {resource.data?.totalPages > 1 && (
        <Pagination
          page={page}
          pages={resource.data.totalPages}
          total={resource.data.totalElements}
          onChange={setPage}
        />
      )}
    </>
  );
}
