package vn.vcraft.backend.repository;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import vn.vcraft.backend.exception.ApiException;
import static org.springframework.http.HttpStatus.BAD_REQUEST;
@Repository
public class ProductTagRepository {
    private final JdbcTemplate db;
    public ProductTagRepository(JdbcTemplate db) { this.db = db; }
    public void replaceTags(long productId,List<Long> ids) {
        if(ids==null || ids.size()>20 || ids.stream().anyMatch(x -> x==null||x<=0)
                || new java.util.HashSet<>(ids).size()!=ids.size())
            throw new ApiException(BAD_REQUEST,"INVALID_INPUT","Tối đa 20 tag hợp lệ, không trùng.");
        if(!ids.isEmpty()) {
            String placeholders=String.join(",",java.util.Collections.nCopies(ids.size(),"?"));
            Long count=db.queryForObject("SELECT count(*) FROM tags WHERE id IN ("+placeholders+")",Long.class,ids.toArray());
            if(count==null || count!=ids.size()) throw new ApiException(BAD_REQUEST,"INVALID_INPUT","Tag không tồn tại.");
        }
        db.update("DELETE FROM product_tags WHERE product_id=?",productId);
        for(Long id:ids) db.update("INSERT INTO product_tags(product_id,tag_id) VALUES (?,?)",productId,id);
    }
    public List<Long> ids(long productId) {
        return db.queryForList("SELECT tag_id FROM product_tags WHERE product_id=? ORDER BY tag_id",Long.class,productId);
    }
    public List<String> names(long productId) {
        return db.queryForList("SELECT t.name FROM tags t JOIN product_tags pt ON t.id=pt.tag_id WHERE pt.product_id=? ORDER BY t.id", String.class, productId);
    }
}
