package vn.vcraft.backend.dto;

import jakarta.validation.constraints.*;
import java.util.Locale;

public class WorkshopSearchQuery extends PageQuery {
    @Size(max=160) private String q;
    @NotNull @Pattern(regexp="featured|id|name|createdAt") private String sort="featured";
    @NotNull @Pattern(regexp="asc|desc") private String direction="desc";
    public String getQ(){return q;}
    public void setQ(String q){this.q=q==null||q.isBlank()?null:q.trim();}
    public String getSort(){return sort;}
    public void setSort(String sort){this.sort=sort==null?null:sort.trim();}
    public String getDirection(){return direction;}
    public void setDirection(String value){direction=value==null?null:value.trim().toLowerCase(Locale.ROOT);}
}
