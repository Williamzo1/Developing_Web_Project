package vn.vcraft.backend.service;

import java.lang.reflect.*;
import java.math.BigDecimal;
import java.sql.ResultSet;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.web.util.pattern.PathPatternParser;
import org.springframework.http.server.PathContainer;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.model.*;
import vn.vcraft.backend.repository.*;

/** Chạy mã thật với repository doubles: không dùng DB, SMTP hoặc tài khoản Cloudinary. */
public final class IntegrationRegressionCheck {
    static int checks;
    static void check(boolean value,String label) { checks++;if(!value)throw new AssertionError(label); }
    static void field(Object object,String name,Object value) throws Exception {
        var f=object.getClass().getDeclaredField(name);f.setAccessible(true);f.set(object,value);
    }
    static void cover(MediaResponse image,Long id) {
        if(id==null) { check(image==null,"Không có bìa phải trả null");return; }
        check(image!=null && image.id()==id,"ID media phải thật");
        String prefix="http://localhost:8080/api/media/"+id+"/";
        check(image.thumbUrl().equals(prefix+"thumb"),"Thumb canonical");
        check(image.mediumUrl().equals(prefix+"medium"),"Medium canonical");
        check(image.largeUrl().equals(prefix+"large"),"Large canonical");
        var pattern=new PathPatternParser().parse("/api/media/{id}/{variant}");
        check(pattern.matches(PathContainer.parsePath(java.net.URI.create(image.thumbUrl()).getPath())),"URL khớp route đọc media");
    }
    static WorkshopRepository.WorkshopDetailRow row(String key,Long coverId) throws Exception {
        var components=WorkshopRepository.WorkshopDetailRow.class.getRecordComponents();
        Class<?>[] types=new Class<?>[components.length];Object[] args=new Object[types.length];
        for(int i=0;i<components.length;i++) {
            var c=components[i];types[i]=c.getType();
            args[i]=switch(c.getName()) {
                case "id" -> 10L;case "name" -> "Xưởng test";case "slug" -> "test-workshop";
                case "coverMediaId" -> coverId;
                case "pathThumb","pathMedium","pathLarge" -> key;
                default -> types[i]==boolean.class?true:types[i]==int.class?320:null;
            };
        }
        return WorkshopRepository.WorkshopDetailRow.class.getDeclaredConstructor(types).newInstance(args);
    }
    static void coverTests() throws Exception {
        for(String key:List.of("2026/12/00000000-0000-0000-0000-000000000000-320.jpg",
                "cloudinary/2026/12/00000000-0000-0000-0000-000000000000-320")) {
            for(Long id:Arrays.asList(55L,null)) {
                Map<String,Object> values=new HashMap<>();
                values.put("id",10L);values.put("slug","test-workshop");values.put("name","Test");
                values.put("cover_media_id",id);values.put("media_id",id);
                values.put("cover_thumb",key);values.put("path_thumb",key);
                values.put("cover_w",320);values.put("cover_h",320);values.put("width",320);values.put("height",320);
                values.put("latitude",new BigDecimal("20.9"));values.put("longitude",new BigDecimal("105.9"));
                values.put("accepts_visitors",true);
                ResultSet rs=(ResultSet)Proxy.newProxyInstance(ResultSet.class.getClassLoader(),new Class<?>[]{ResultSet.class},(o,m,a)-> {
                    Object v=a!=null&&a.length>0?values.get(a[0]):null;
                    return switch(m.getName()) {
                        case "getObject" -> v;case "getString" -> v==null?null:v.toString();
                        case "getLong" -> v==null?0L:((Number)v).longValue();
                        case "getInt" -> v==null?0:((Number)v).intValue();
                        case "getBoolean" -> Boolean.TRUE.equals(v);
                        default -> throw new AssertionError("Unexpected ResultSet method "+m.getName());
                    };
                });
                JdbcTemplate db=new JdbcTemplate() {
                    <T> List<T> mapped(RowMapper<T> mapper) {
                        try { return List.of(mapper.mapRow(rs,0)); }
                        catch(java.sql.SQLException e) { throw new IllegalStateException(e); }
                    }
                    @Override public <T> List<T> query(String sql,RowMapper<T> mapper,Object... args) { return mapped(mapper); }
                    @Override public <T> List<T> query(String sql,RowMapper<T> mapper) { return mapped(mapper); }
                };
                var repo=new WorkshopRepository(db);
                cover(repo.listPublic(12,0,"http://localhost:8080/").get(0).coverImage(),id);
                cover(repo.mapPins("http://localhost:8080/").get(0).thumbnail(),id);
                cover(repo.listFeatured("http://localhost:8080/").get(0).coverImage(),id);
                // Kiểm mapper hồ sơ, cũng dùng cho chủ xưởng và Admin xét duyệt.
                var detail=row(key,id);
                WorkshopRepository details=new WorkshopRepository(null) {
                    @Override public Optional<WorkshopDetailRow> findByWorkshopId(long workshopId) { return Optional.of(detail); }
                    @Override public List<CertificateResponse> findCertificates(long workshopId) { return List.of(); }
                };
                var media=new MediaRepository(null) {
                    @Override public List<MediaResponse> findByEntity(String type,long entityId,String baseUrl) { return List.of(); }
                };
                var hours=new WorkshopHourRepository(null) {
                    @Override public List<WorkshopHourResponse> findByWorkshop(long workshopId) { return List.of(); }
                    @Override public Boolean isOpenNow(long workshopId) { return false; }
                };
                ProductService products=new ProductService(null,null,null,null,null,null,null) {
                    @Override public PageResponse<ProductSummaryResponse> pageFiltered(PageQuery q,Long w,Long c,String tag) {
                        return PageResponse.of(List.of(),0,12,0);
                    }
                };
                BatchService batches=new BatchService(null,null,null,null,null,null,null) {
                    @Override public PageResponse<BatchSummaryResponse> listPublic(PageQuery q,Long p,Long w,String kind) {
                        return PageResponse.of(List.of(),0,12,0);
                    }
                };
                var service=new WorkshopService(details,null,null,hours,media,products,batches,null);
                field(service,"baseUrl","http://localhost:8080/");
                cover(service.getMyWorkshop(new Actor(1L,"ARTISAN",10L)).coverImage(),id);
            }
        }
    }
    static BatchUpdateInput input(Boolean visible,String visibility) {
        return new BatchUpdateInput(100L,"updated","Batch",null,"IN_STOCK",2,"chiếc",
                new BigDecimal("123000"),visible,null,null,visibility,null,null);
    }
    static void batchTests() throws Exception {
        var workshop=OwnerPriceServiceCheck.instance(Workshop.class);field(workshop,"id",10L);
        var category=OwnerPriceServiceCheck.instance(Category.class);field(category,"id",1L);
        Product product=new Product();field(product,"id",100L);product.setWorkshop(workshop);product.setCategory(category);
        product.setName("Product");product.setSlug("product");product.setPriceVisible(false);
        Batch batch=new Batch();field(batch,"id",200L);batch.setWorkshopId(10L);batch.setProductId(100L);
        batch.setPublicCode("test-batch");batch.setCode("batch");batch.setHidden(false);
        batch.setVisibility("PRIVATE");batch.setPriceVisible(false);batch.setShareToken("existing-token");
        Map<Long,Batch> stored=new HashMap<>();stored.put(200L,batch);
        var br=OwnerPriceServiceCheck.proxy(BatchRepository.class,(o,m,a)->switch(m.getName()) {
            case "findById" -> Optional.ofNullable(stored.get(a[0]));
            case "findByPublicCode" -> Optional.of(batch);
            case "existsByPublicCode" -> false;
            case "saveAndFlush","save" -> { Batch b=(Batch)a[0];if(b.getId()==null)field(b,"id",201L);stored.put(b.getId(),b);yield b; }
            default -> throw new AssertionError(m.getName());
        });
        var pr=OwnerPriceServiceCheck.proxy(ProductRepository.class,(o,m,a)->switch(m.getName()) {
            case "findById" -> Optional.of(product);default -> throw new AssertionError(m.getName());
        });
        var steps=OwnerPriceServiceCheck.proxy(ProcessStepRepository.class,(o,m,a)->List.of());
        var milestones=OwnerPriceServiceCheck.proxy(BatchMilestoneRepository.class,(o,m,a)->List.of());
        List<String> requestedVisibility=new ArrayList<>();
        var media=new MediaRepository(null) {
            @Override public void lockMutations() {}
            @Override public void assertVisibilityChange(long id,String next,List<Long> replacement) { requestedVisibility.add(next); }
            @Override public void recordBatchPublicUse(long id) {}
            @Override public List<MediaResponse> findByEntity(String type,long id,String baseUrl) { return List.of(); }
        };
        var wr=new WorkshopRepository(null) {
            @Override public Optional<WorkshopDetailRow> findByWorkshopId(long id) { return Optional.empty(); }
        };
        var service=new BatchService(br,media,milestones,steps,wr,pr,new WorkshopHourRepository(null));
        field(service,"baseUrl","http://localhost:8080");
        var owner=new Actor(1L,"ARTISAN",10L);
        service.update(owner,200L,input(null,null));
        check("PRIVATE".equals(batch.getVisibility()),"Bỏ visibility phải giữ PRIVATE");
        check(Boolean.FALSE.equals(batch.getPriceVisible()),"Bỏ priceVisible phải giữ ẩn giá");
        check("existing-token".equals(batch.getShareToken()),"Bỏ visibility không thu hồi token");
        check(requestedVisibility.equals(List.of("PRIVATE")),"Guard media nhận quyền hiệu lực PRIVATE");
        service.update(owner,200L,input(true,"PUBLIC"));
        check("PUBLIC".equals(batch.getVisibility()) && batch.getPriceVisible(),"Có lựa chọn rõ thì đổi quyền/giá");
        check(batch.getShareToken()==null,"Đổi visibility tường minh phải thu hồi token");
        service.update(owner,200L,input(null,null));
        check("PUBLIC".equals(batch.getVisibility()) && batch.getPriceVisible(),"Bỏ flags cũng giữ nguyên PUBLIC/hiện giá");
        service.update(owner,200L,input(false,"PRIVATE"));
        check("PRIVATE".equals(batch.getVisibility()) && !batch.getPriceVisible(),"Đổi ngược PRIVATE/ẩn giá được phép");
        try {
            service.update(new Actor(2L,"ARTISAN",20L),200L,input(true,"PUBLIC"));
            throw new AssertionError("Sai chủ vẫn sửa được lô");
        } catch (vn.vcraft.backend.exception.ApiException error) {
            check(error.getStatus().value()==404,"Sai chủ phải 404");
        }
        check("PRIVATE".equals(batch.getVisibility()) && !batch.getPriceVisible(),"Sai chủ không làm đổi dữ liệu");
        var created=service.create(owner,new BatchCreateInput(100L,"created",null,null,"IN_STOCK",null,null,null,null,null,null,null,null,null));
        check("PUBLIC".equals(created.visibility()) && created.priceVisible(),"POST giữ mặc định cũ, không đổi hợp đồng ngoài PUT");
    }
    public static void main(String[] args) throws Exception {
        coverTests();batchTests();
        System.out.println("IntegrationRegressionCheck: "+checks+" checks PASS; repository doubles, no HTTP/DB/Cloudinary.");
    }
}
