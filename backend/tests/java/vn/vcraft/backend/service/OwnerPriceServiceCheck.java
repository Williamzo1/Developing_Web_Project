package vn.vcraft.backend.service;

import java.lang.reflect.*;
import java.math.BigDecimal;
import java.util.*;
import jakarta.persistence.EntityManager;
import org.springframework.data.domain.*;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.exception.ApiException;
import vn.vcraft.backend.model.*;
import vn.vcraft.backend.repository.*;

/** Regression at service boundaries, with in-memory repository doubles; no DB/SMTP or test library. */
public final class OwnerPriceServiceCheck {
    static int checked, failed;
    static final Map<Long, Product> products = new LinkedHashMap<>();
    static final Map<Long, Batch> batches = new LinkedHashMap<>();
    static final Actor owner = new Actor(1L, "ARTISAN", 10L);
    static final Actor other = new Actor(2L, "ARTISAN", 20L);
    static Workshop workshop;
    static Category category;
    static void check(String label, Object actual, Object expected) {
        checked++;
        boolean equal = actual instanceof BigDecimal a && expected instanceof BigDecimal b
                ? a.compareTo(b) == 0 : Objects.equals(actual, expected);
        if (!equal) { failed++; System.err.println("FAIL " + label + ": " + actual + " != " + expected); }
    }
    static void denied(String label, Runnable action) {
        try { action.run(); check(label, "allowed", "404"); }
        catch (ApiException e) { check(label, e.getStatus().value(), 404); }
    }
    static void set(Object o, String field, Object value) throws Exception {
        Field f = o.getClass().getDeclaredField(field); f.setAccessible(true); f.set(o, value);
    }
    static <T> T instance(Class<T> type) throws Exception {
        Constructor<T> c = type.getDeclaredConstructor(); c.setAccessible(true); return c.newInstance();
    }
    @SuppressWarnings("unchecked")
    static <T> T proxy(Class<T> type, InvocationHandler handler) {
        return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, handler);
    }
    static Object unhandled(Method m) { throw new AssertionError("Unexpected repository method " + m); }
    static WorkshopRepository.WorkshopDetailRow workshopRow() throws Exception {
        Class<WorkshopRepository.WorkshopDetailRow> type = WorkshopRepository.WorkshopDetailRow.class;
        RecordComponent[] components = type.getRecordComponents();
        Object[] args = new Object[components.length]; Class<?>[] types = new Class<?>[args.length];
        for (int i=0;i<args.length;i++) {
            String name=components[i].getName(); Class<?> t=types[i]=components[i].getType();
            if (name.equals("id")) args[i]=10L;
            else if (name.equals("slug")) args[i]="owner-workshop";
            else if (name.equals("name")) args[i]="Owner workshop";
            else if (t==boolean.class) args[i]=false;
            else if (t==int.class) args[i]=0;
            else if (t==long.class) args[i]=0L;
        }
        return type.getDeclaredConstructor(types).newInstance(args);
    }
    public static void main(String[] args) throws Exception {
        workshop=instance(Workshop.class); set(workshop,"id",10L); set(workshop,"name","Owner"); set(workshop,"slug","owner-workshop");
        category=instance(Category.class); set(category,"id",1L); set(category,"name","Pottery");
        Product p=new Product(); set(p,"id",100L); p.setName("Hidden product"); p.setSlug("hidden-product");
        p.setWorkshop(workshop); p.setCategory(category); p.setReferencePrice(new BigDecimal("150000.25")); p.setPriceVisible(false); products.put(100L,p);
        Batch b=new Batch(); set(b,"id",200L); b.setProductId(100L); b.setWorkshopId(10L); b.setPublicCode("code200"); b.setCode("test");
        b.setHidden(false); b.setVisibility("PUBLIC"); b.setPriceVisible(false); b.setReferencePrice(new BigDecimal("200000.75")); batches.put(200L,b);
        ProductRepository pr=proxy(ProductRepository.class,(o,m,a)->switch(m.getName()) {
            case "findById", "findCatalogProduct" -> Optional.ofNullable(products.get(a[0]));
            case "findBySlugPublic" -> products.values().stream().filter(x->x.getSlug().equals(a[0])).findFirst();
            case "findByWorkshopAll" -> products.values().stream().filter(x->x.getWorkshop().getId().equals(a[0])).toList();
            case "findFiltered", "findByTag" -> new PageImpl<>(new ArrayList<>(products.values()));
            case "saveAndFlush" -> { Product x=(Product)a[0]; if(x.getId()==null)set(x,"id",1000L+(long)products.size()); products.put(x.getId(),x); yield x; }
            case "existsBySlug" -> false;
            default -> unhandled(m);
        });
        BatchRepository br=proxy(BatchRepository.class,(o,m,a)->switch(m.getName()) {
            case "findById" -> Optional.ofNullable(batches.get(a[0]));
            case "findByPublicCode" -> batches.values().stream().filter(x->x.getPublicCode().equals(a[0])).findFirst();
            case "findByWorkshopId" -> batches.values().stream().filter(x->x.getWorkshopId().equals(a[0])).toList();
            case "findPublicFiltered" -> new PageImpl<>(batches.values().stream().filter(x->"PUBLIC".equals(x.getVisibility())).toList());
            case "saveAndFlush", "save" -> { Batch x=(Batch)a[0]; if(x.getId()==null)set(x,"id",2000L+(long)batches.size()); batches.put(x.getId(),x); yield x; }
            case "existsByPublicCode" -> false;
            default -> unhandled(m);
        });
        ProcessStepRepository steps=proxy(ProcessStepRepository.class,(o,m,a)->m.getName().equals("findByProductId")?List.of():unhandled(m));
        BatchMilestoneRepository milestones=proxy(BatchMilestoneRepository.class,(o,m,a)->m.getName().equals("findByBatchId")?List.of():unhandled(m));
        MediaRepository media=new MediaRepository(null) {
            // Harness chỉ kiểm mapper giá; quyền media/khóa DB được kiểm ở suite riêng.
            @Override public void lockMutations() {}
            @Override public void assertVisibilityChange(long id,String next,List<Long> replacement) {}
            @Override public void recordBatchPublicUse(long id) {}
            @Override public List<MediaResponse> findByEntity(String type,long id,String base){return List.of();}
        };
        ProductTagRepository tags=new ProductTagRepository(null) {
            @Override public List<String> names(long id){return List.of();}
            @Override public List<Long> ids(long id){return List.of();}
        };
        var row=workshopRow();
        WorkshopRepository workshops=new WorkshopRepository(null) {
            @Override public Optional<WorkshopDetailRow> findByWorkshopId(long id){return Optional.of(row);}
            @Override public Optional<WorkshopDetailRow> findBySlug(String slug){return Optional.of(row);}
        };
        EntityManager em=proxy(EntityManager.class,(o,m,a)->switch(m.getName()) {
            case "find", "getReference" -> a[0]==Category.class?category:workshop;
            default -> unhandled(m);
        });
        ProductService ps=new ProductService(pr,steps,media,tags,em,br,new CatalogRepository(null));
        BatchService bs=new BatchService(br,media,milestones,steps,workshops,pr,new WorkshopHourRepository(null) {
            @Override public Boolean isOpenNow(long id) { return false; }
        });
        // @Value được Spring inject ở runtime; harness gọi constructor trực tiếp phải tự cấp.
        set(ps,"baseUrl","http://localhost:8080");
        set(bs,"baseUrl","http://localhost:8080");
        // Public methods still mask; privileged methods require ownership before selecting owner mapping.
        check("owner product detail",ps.getMine(owner,100).referencePrice(),p.getReferencePrice());
        check("owner product list",ps.listMine(owner).get(0).referencePrice(),p.getReferencePrice());
        check("public product id",ps.detailByIdOrSlug("100").referencePrice(),null);
        check("public product slug",ps.detailByIdOrSlug("hidden-product").referencePrice(),null);
        check("public product page",ps.pageFiltered(new PageQuery(),null,null,null).items().get(0).referencePrice(),null);
        check("public product tag page",ps.pageFiltered(new PageQuery(),null,null,"pottery").items().get(0).referencePrice(),null);
        check("public batch nested in owner product",ps.getMine(owner,100).publicBatches().get(0).referencePrice(),null);
        check("owner batch detail",bs.getMine(owner,200).referencePrice(),b.getReferencePrice());
        check("owner batch list",bs.listMine(owner).get(0).referencePrice(),b.getReferencePrice());
        check("public batch",bs.getLandingPage("code200",null).referencePrice(),null);
        check("public batch page",bs.listPublic(new PageQuery(),null,null,null).items().get(0).referencePrice(),null);
        check("nested public product in owner batch",bs.getMine(owner,200).product().referencePrice(),null);
        denied("other workshop product GET",()->ps.getMine(other,100));
        denied("other workshop batch GET",()->bs.getMine(other,200));
        check("other product list",ps.listMine(other).size(),0);
        check("other batch list",bs.listMine(other).size(),0);
        b.setVisibility("PRIVATE"); b.setShareToken("test-only-share-token");
        denied("private no token",()->bs.getLandingPage("code200",null));
        denied("private wrong token",()->bs.getLandingPage("code200","wrong"));
        check("private valid token still masks",bs.getLandingPage("code200","test-only-share-token").referencePrice(),null);
        p.setPriceVisible(true); b.setPriceVisible(true);
        check("visible product",ps.detailByIdOrSlug("100").referencePrice(),p.getReferencePrice());
        check("visible batch",bs.getLandingPage("code200","test-only-share-token").referencePrice(),b.getReferencePrice());
        p.setPriceVisible(null); b.setPriceVisible(null);
        check("null flag public product",ps.detailByIdOrSlug("100").referencePrice(),null);
        check("null flag owner product",ps.getMine(owner,100).referencePrice(),p.getReferencePrice());
        check("null flag public batch",bs.getLandingPage("code200","test-only-share-token").referencePrice(),null);
        check("null flag owner batch",bs.getMine(owner,200).referencePrice(),b.getReferencePrice());
        // Mutation echoes are also owner-only; public calls never inherit their privileged mapping.
        var pi=new ProductCreateInput("New product",1L,"test",new BigDecimal("321000.15"),false,null,null);
        var pc=ps.create(owner,pi);
        check("create product echo",pc.referencePrice(),pi.referencePrice());
        check("public after create",ps.detailByIdOrSlug(pc.id().toString()).referencePrice(),null);
        var pu=new ProductUpdateInput("Updated",1L,"test",new BigDecimal("322000.35"),false,null,null);
        check("update product echo",ps.update(owner,pc.id(),pu).referencePrice(),pu.referencePrice());
        denied("other product update",()->ps.update(other,pc.id(),pu));
        check("GET after update",ps.getMine(owner,pc.id()).referencePrice(),pu.referencePrice());
        check("public after update",ps.detailByIdOrSlug(pc.id().toString()).referencePrice(),null);
        var bi=new BatchCreateInput(100L,"new","new","test","IN_STOCK",3,"piece",new BigDecimal("456000.45"),false,null,null,"PUBLIC",null,null);
        var bc=bs.create(owner,bi);
        check("create batch echo",bc.referencePrice(),bi.referencePrice());
        check("public batch after create",bs.getLandingPage(bc.publicCode(),null).referencePrice(),null);
        var bu=new BatchUpdateInput(100L,"updated","new","test","IN_STOCK",3,"piece",new BigDecimal("457000.65"),false,null,null,"PUBLIC",null,null);
        check("update batch echo",bs.update(owner,bc.id(),bu).referencePrice(),bu.referencePrice());
        denied("other batch update",()->bs.update(other,bc.id(),bu));
        check("GET batch after update",bs.getMine(owner,bc.id()).referencePrice(),bu.referencePrice());
        check("public batch after update",bs.getLandingPage(bc.publicCode(),null).referencePrice(),null);
        System.out.println("OwnerPriceServiceCheck: "+checked+" checks, "+failed+" failures (repository doubles; no HTTP/DB/SMTP).");
        if(failed>0)throw new AssertionError("Price regression failures: "+failed);
    }
}
