import React from "react";
import { Package, Layers, Plus } from "lucide-react";
import { useApi } from "./useApi";
import { ApiState, Button } from "./UI";
import { PortalHeading } from "./Portal";
import { ItemList, ListItem, StatusBadge, EmptyState } from "./PortalKit";
import { items, kinds, money, date } from "./format";
export default function ArtisanCatalog({ batch = false }) {
  const resource = useApi("/api/artisan/" + (batch ? "batches" : "products"));
  const base = batch ? "/xuong/lo-hang" : "/xuong/san-pham";
  const list = items(resource.data);
  const add = (
    <Button to={base + "/moi"}>
      <Plus size={18} aria-hidden="true" />
      {batch ? "Tạo lô hàng" : "Thêm sản phẩm"}
    </Button>
  );
  return (
    <>
      <PortalHeading
        eyebrow="Hàng hóa"
        title={batch ? "Lô hàng & truy xuất" : "Sản phẩm của xưởng"}
        description={
          batch
            ? "Mỗi lô là một đợt hàng thật: số lượng, ngày có hàng, các mốc sản xuất và mã QR để người mua kiểm tra nguồn gốc."
            : "Sản phẩm là mẫu thiết kế của xưởng, kèm các công đoạn chế tác. Lô hàng được tạo từ sản phẩm."
        }
      >
        {list.length > 0 && add}
      </PortalHeading>
      <ApiState resource={resource}>
        {list.length === 0 ? (
          <EmptyState
            icon={batch ? Layers : Package}
            title={batch ? "Chưa có lô hàng nào" : "Chưa có sản phẩm nào"}
            action={add}
          >
            {batch
              ? "Tạo lô từ một sản phẩm, ghi các mốc sản xuất rồi in mã QR dán lên thùng hàng."
              : "Thêm sản phẩm đầu tiên với ảnh, giá tham khảo và các công đoạn làm ra nó."}
          </EmptyState>
        ) : (
          <ItemList label={batch ? "Danh sách lô hàng" : "Danh sách sản phẩm"}>
            {list.map((item) =>
              batch ? (
                <ListItem
                  key={item.id}
                  image={item.coverImage}
                  icon={Layers}
                  to={base + "/" + item.id}
                  title={item.name || item.code}
                  meta={[
                    item.publicCode,
                    item.quantity
                      ? item.quantity + " " + (item.unit || "")
                      : null,
                    item.availableFrom
                      ? "Có hàng từ " + date(item.availableFrom)
                      : null,
                  ]}
                  status={
                    <StatusBadge
                      tone={item.kind === "IN_STOCK" ? "moss" : "ochre"}
                    >
                      {kinds[item.kind] || item.kind}
                    </StatusBadge>
                  }
                />
              ) : (
                <ListItem
                  key={item.id}
                  image={item.coverImage || item.imageUrl}
                  icon={Package}
                  to={base + "/" + item.id}
                  title={item.name}
                  meta={[item.categoryName, money(item.referencePrice)]}
                />
              ),
            )}
          </ItemList>
        )}
      </ApiState>
    </>
  );
}
