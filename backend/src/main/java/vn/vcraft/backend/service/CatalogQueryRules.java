package vn.vcraft.backend.service;

import java.util.Map;

/** Chỉ giá trị SQL cố định được dùng cho ORDER BY; q luôn là bind parameter. */
public final class CatalogQueryRules {
    private CatalogQueryRules() {}
    public static String literalContains(String q) {
        return "%"+q.replace("!","!!").replace("%","!%").replace("_","!_")+"%";
    }
    private static String direction(String value) {
        if("asc".equals(value)) return "ASC";
        if("desc".equals(value)) return "DESC";
        throw new IllegalArgumentException("Chiều sắp xếp phải là asc hoặc desc.");
    }
    public static String productOrder(String sort,String dir) {
        if(sort==null) throw new IllegalArgumentException("Thiếu trường sắp xếp.");
        String column=Map.of("id","p.id","name","lower(p.name)","createdAt","p.created_at",
                "price","CASE WHEN p.price_visible THEN p.reference_price ELSE NULL END").get(sort);
        if(column==null) throw new IllegalArgumentException("Sắp xếp sản phẩm chỉ nhận id, name, createdAt hoặc price.");
        return column+" "+direction(dir)+("price".equals(sort)?" NULLS LAST":"")
                +("id".equals(sort)?"":", p.id ASC");
    }
    public static String workshopOrder(String sort,String dir) {
        if(sort==null) throw new IllegalArgumentException("Thiếu trường sắp xếp.");
        String column=Map.of("id","w.id","name","lower(w.name)","createdAt","w.created_at","featured","w.featured").get(sort);
        if(column==null) throw new IllegalArgumentException("Sắp xếp xưởng chỉ nhận featured, id, name hoặc createdAt.");
        return column+" "+direction(dir)+("id".equals(sort)?"":", w.id ASC");
    }
}
