package vn.vcraft.backend.dto;

import jakarta.validation.constraints.*;
import java.util.Locale;

public class ProductSearchQuery extends PageQuery {
    @Size(max=160) private String q;
    @NotNull @Pattern(regexp="id|name|createdAt|price") private String sort="id";
    @NotNull @Pattern(regexp="asc|desc") private String direction="asc";
    @Positive private Long workshopId;
    @Positive private Long categoryId;
    @Size(max=120) @Pattern(regexp="[a-z0-9]+(?:-[a-z0-9]+)*") private String tagSlug;
    public String getQ(){return q;}
    public void setQ(String q){this.q=trim(q);}
    public String getSort(){return sort;}
    public void setSort(String sort){this.sort=sort==null?null:sort.trim();}
    public String getDirection(){return direction;}
    public void setDirection(String direction){this.direction=direction==null?null:direction.trim().toLowerCase(Locale.ROOT);}
    public Long getWorkshopId(){return workshopId;}
    public void setWorkshopId(Long value){workshopId=value;}
    public Long getCategoryId(){return categoryId;}
    public void setCategoryId(Long value){categoryId=value;}
    public String getTagSlug(){return tagSlug;}
    public void setTagSlug(String value){tagSlug=trim(value);}
    private static String trim(String value){return value==null||value.isBlank()?null:value.trim();}
}
