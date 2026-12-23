import java.lang.reflect.*;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.data.domain.Page;
import vn.vcraft.backend.dto.*;
import vn.vcraft.backend.exception.ApiException;
import vn.vcraft.backend.model.*;
import vn.vcraft.backend.repository.*;
import vn.vcraft.backend.service.*;

/** Kiểm tra đọc giá và quyền sở hữu bằng repository doubles; không tạo tài khoản/DB. */
public class OwnerReadCheck {
  static int checks=0;
  static void check(boolean ok,String label){if(!ok)throw new AssertionError(label);checks++;}
  static <T>T make(Class<T> c)throws Exception{var constructor=c.getDeclaredConstructor();constructor.setAccessible(true);return constructor.newInstance();}
  static void field(Object object,String name,Object value)throws Exception{var f=object.getClass().getDeclaredField(name);f.setAccessible(true);f.set(object,value);}
  @SuppressWarnings("unchecked") static <T>T proxy(Class<T> type,java.util.function.BiFunction<String,Object[],Object> handler){return (T)Proxy.newProxyInstance(type.getClassLoader(),new Class<?>[]{type},(p,m,a)->handler.apply(m.getName(),a));}
  static void missing(Runnable operation){try{operation.run();throw new AssertionError("Expected 404");}catch(ApiException e){check(e.getStatus().value()==404,"Sai chủ phải 404");}}
  public static void main(String[]args)throws Exception{
    Workshop w=make(Workshop.class);field(w,"id",1L);field(w,"slug","test-workshop");w.setName("Test workshop");
    Category c=make(Category.class);field(c,"name","Test category");
    Product p=make(Product.class);field(p,"id",11L);p.setWorkshop(w);p.setCategory(c);p.setName("Test product");p.setSlug("test-product");p.setReferencePrice(new BigDecimal("125000"));p.setPriceVisible(false);
    Batch b=new Batch();field(b,"id",21L);b.setWorkshopId(1L);b.setProductId(11L);b.setReferencePrice(new BigDecimal("99000"));b.setPriceVisible(false);b.setPartnerNote("Cùng làm men");b.setVisibility("PRIVATE");
    ProductRepository products=proxy(ProductRepository.class,(name,a)-> switch(name){case "findById","findCatalogProduct","findBySlugPublic"->Optional.of(p);case "findByWorkshopAll"->List.of(p);default->throw new AssertionError(name);});
    BatchRepository batches=proxy(BatchRepository.class,(name,a)->switch(name){case "findById"->Optional.of(b);case "findByWorkshopId"->List.of(b);case "findPublicFiltered"->Page.empty();default->throw new AssertionError(name);});
    ProcessStepRepository steps=proxy(ProcessStepRepository.class,(name,a)->List.of());
    BatchMilestoneRepository milestones=proxy(BatchMilestoneRepository.class,(name,a)->List.of());
    MediaRepository media=new MediaRepository(null){@Override public List<MediaResponse> findByEntity(String t,long id,String base){return List.of();}};
    ProductTagRepository tags=new ProductTagRepository(null){@Override public List<String> names(long id){return List.of();}};
    WorkshopRepository workshops=new WorkshopRepository(null){@Override public Optional<WorkshopDetailRow> findByWorkshopId(long id){return Optional.empty();}};
    ProductService productService=new ProductService(products,steps,media,tags,null,batches);
    Actor owner=new Actor(100,"ARTISAN",1L),other=new Actor(101,"ARTISAN",2L);
    check(productService.getMine(owner,11).referencePrice().equals(p.getReferencePrice()),"Owner đọc lại giá sản phẩm đang ẩn");
    check(productService.listMine(owner).get(0).referencePrice().equals(p.getReferencePrice()),"Danh sách owner giữ giá sản phẩm");
    check(productService.detailByIdOrSlug("11").referencePrice()==null,"Public không thấy giá sản phẩm ẩn");
    missing(()->productService.getMine(other,11));
    p.setPriceVisible(true);check(productService.detailByIdOrSlug("11").referencePrice()!=null,"Public thấy giá khi được công khai");p.setPriceVisible(false);
    BatchService batchService=new BatchService(batches,media,milestones,steps,workshops,products);
    BatchDetailResponse own=batchService.getMine(owner,21);
    check(batchService.listMine(owner).get(0).referencePrice().equals(b.getReferencePrice()),"Danh sách owner giữ giá lô");
    check(own.referencePrice().equals(b.getReferencePrice()),"Owner đọc lại giá lô đang ẩn");
    check(Boolean.FALSE.equals(own.priceVisible()),"Trả lại trạng thái ẩn giá");
    check(own.partnerNote().equals(b.getPartnerNote()),"Đọc lại ghi chú đối tác");
    check(own.product().referencePrice()==null,"Không lan quyền owner sang sản phẩm public nhúng");
    missing(()->batchService.getMine(other,21));
    var mapper=BatchService.class.getDeclaredMethod("toDetail",Batch.class);mapper.setAccessible(true);
    check(((BatchDetailResponse)mapper.invoke(batchService,b)).referencePrice()==null,"Landing public/token không thấy giá ẩn");
    b.setPriceVisible(true);check(((BatchDetailResponse)mapper.invoke(batchService,b)).referencePrice().equals(b.getReferencePrice()),"Public thấy giá lô công khai");
    b.setReferencePrice(null);check(batchService.getMine(owner,21).referencePrice()==null,"Không tạo giá giả khi DB null");
    System.out.println("PASS "+checks+" owner/public privacy checks; no accounts or database writes.");
  }
}
