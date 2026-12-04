package vn.vcraft.backend.repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.service.CatalogQueryRules;

/** Read model cho tra cứu public; count và page dùng cùng predicate. Không trả entity JPA. */
@Repository
public class CatalogRepository {
    private final JdbcTemplate db;
    public CatalogRepository(JdbcTemplate db){this.db=db;}
    public PageResponse<ProductSummaryResponse> products(ProductSearchQuery q,String baseUrl) {
        StringBuilder where=new StringBuilder(" WHERE NOT p.hidden AND w.approved AND w.locked_at IS NULL");
        var args=new ArrayList<Object>();
        if(q.getQ()!=null){where.append(" AND p.name ILIKE ? ESCAPE '!'");args.add(CatalogQueryRules.literalContains(q.getQ()));}
        if(q.getWorkshopId()!=null){where.append(" AND p.workshop_id=?");args.add(q.getWorkshopId());}
        if(q.getCategoryId()!=null){where.append(" AND p.category_id=?");args.add(q.getCategoryId());}
        if(q.getTagSlug()!=null){
            where.append(" AND EXISTS(SELECT 1 FROM product_tags pt JOIN tags t ON t.id=pt.tag_id WHERE pt.product_id=p.id AND t.slug=?)");
            args.add(q.getTagSlug());
        }
        String from=" FROM products p JOIN workshops w ON w.id=p.workshop_id JOIN categories c ON c.id=p.category_id";
        String order=CatalogQueryRules.productOrder(q.getSort(),q.getDirection());
        Long total=db.queryForObject("SELECT count(*)"+from+where,Long.class,args.toArray());
        if(total==null||total==0) return PageResponse.of(List.of(),q.getPage(),q.getSize(),0);
        String cover="""
            LEFT JOIN LATERAL (
                SELECT m.id,m.width,m.height FROM media_links ml JOIN media m ON m.id=ml.media_id
                WHERE ml.entity_type='PRODUCT' AND ml.entity_id=p.id ORDER BY ml.position,m.id LIMIT 1
            ) cover ON TRUE
            """;
        String sql="""
            SELECT p.id,p.slug,p.name,p.description,p.image_path,w.name AS workshop_name,c.name AS category_name,
                CASE WHEN p.price_visible THEN p.reference_price ELSE NULL END AS public_price,
                cover.id AS cover_id,cover.width AS cover_width,cover.height AS cover_height
            """+from+" "+cover+where+" ORDER BY "+order+" LIMIT ? OFFSET ?";
        var pageArgs=new ArrayList<>(args);pageArgs.add(q.getSize());pageArgs.add((long)q.getPage()*q.getSize());
        var items=db.query(sql,(rs,row) -> {
            MediaResponse image=cover(rs,baseUrl);
            return new ProductSummaryResponse(rs.getLong("id"),rs.getString("slug"),rs.getString("name"),
                rs.getString("workshop_name"),rs.getString("category_name"),rs.getBigDecimal("public_price"),image,
                rs.getString("description"),image==null?rs.getString("image_path"):image.thumbUrl());
        },pageArgs.toArray());
        return PageResponse.of(items,q.getPage(),q.getSize(),total);
    }
    public PageResponse<WorkshopSummaryResponse> workshops(WorkshopSearchQuery q,String baseUrl) {
        StringBuilder where=new StringBuilder(" WHERE w.approved AND w.locked_at IS NULL");
        var args=new ArrayList<Object>();
        if(q.getQ()!=null){where.append(" AND w.name ILIKE ? ESCAPE '!'");args.add(CatalogQueryRules.literalContains(q.getQ()));}
        String order=CatalogQueryRules.workshopOrder(q.getSort(),q.getDirection());
        Long total=db.queryForObject("SELECT count(*) FROM workshops w"+where,Long.class,args.toArray());
        if(total==null||total==0) return PageResponse.of(List.of(),q.getPage(),q.getSize(),0);
        String sql="""
            SELECT w.id,w.slug,w.name,w.description,w.accepts_visitors,
                m.id AS cover_id,m.width AS cover_width,m.height AS cover_height
            FROM workshops w LEFT JOIN media m ON m.id=w.cover_media_id
            """+where+" ORDER BY "+order+" LIMIT ? OFFSET ?";
        var pageArgs=new ArrayList<>(args);pageArgs.add(q.getSize());pageArgs.add((long)q.getPage()*q.getSize());
        var items=db.query(sql,(rs,row)->new WorkshopSummaryResponse(rs.getLong("id"),rs.getString("slug"),
                rs.getString("name"),rs.getString("description"),cover(rs,baseUrl),rs.getBoolean("accepts_visitors"),null),
                pageArgs.toArray());
        return PageResponse.of(items,q.getPage(),q.getSize(),total);
    }
    private MediaResponse cover(ResultSet rs,String baseUrl) throws SQLException {
        Long id=rs.getObject("cover_id",Long.class);
        if(id==null) return null;
        String base=baseUrl==null?"":baseUrl.replaceAll("/+$","");
        String prefix=base+"/api/media/"+id+"/";
        return new MediaResponse(id,prefix+"thumb",prefix+"medium",prefix+"large",
                rs.getInt("cover_width"),rs.getInt("cover_height"));
    }
}
