import React from "react";
import { useApi } from "./useApi";
import { ApiState, Button } from "./UI";
import { PortalHeading, PortalRow } from "./Portal";
import { items, kinds } from "./format";
export default function ArtisanCatalog({ batch = false }) {
  const resource = useApi("/api/artisan/" + (batch ? "batches" : "products"));
  const base = batch ? "/xuong/lo-hang" : "/xuong/san-pham";
  return (
    <>
      <PortalHeading
        title={batch ? "Lô hàng & truy xuất" : "Sản phẩm của xưởng"}
        description={
          batch
            ? "Quản lý lô, mốc sản xuất, quyền công khai và mã QR."
            : "Các loại sản phẩm và quy trình chế tác của riêng xưởng."
        }
      >
        <Button to={base + "/moi"}>
          {batch ? "Tạo lô hàng" : "Thêm sản phẩm"}
        </Button>
      </PortalHeading>
      <ApiState resource={resource} empty={items(resource.data).length === 0}>
        {items(resource.data).map((item) => (
          <PortalRow
            key={item.id}
            title={item.name || item.code}
            description={
              batch
                ? item.publicCode +
                  " · " +
                  (kinds[item.kind] || "") +
                  " · " +
                  (item.quantity || "") +
                  " " +
                  (item.unit || "")
                : item.categoryName
            }
            to={base + "/" + item.id}
          />
        ))}
      </ApiState>
    </>
  );
}
