package vn.vcraft.backend.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.regex.Pattern;

/** Quy tắc thuần Java: mỗi khoảng [mở, đóng), không qua ngày; 24:00 chỉ dùng làm giờ đóng. */
public final class WorkshopScheduleRules {
    private static final Pattern TIME = Pattern.compile("(?:[01][0-9]|2[0-3]):[0-5][0-9]");
    public record Window(String openTime,String closeTime) {}
    private WorkshopScheduleRules() {}
    public static int minute(String value,boolean closing) {
        if (closing && "24:00".equals(value)) return 1440;
        if (value==null || !TIME.matcher(value).matches())
            throw new IllegalArgumentException("Giờ phải theo HH:mm; 24:00 chỉ dùng làm giờ đóng.");
        return Integer.parseInt(value.substring(0,2))*60+Integer.parseInt(value.substring(3,5));
    }
    public static void validate(List<Window> windows) {
        if (windows==null || windows.size()>24) throw new IllegalArgumentException("Tối đa 24 khung giờ mỗi ngày.");
        var sorted=new ArrayList<>(windows);
        for (var w:sorted) {
            if(w==null || minute(w.openTime(),false)>=minute(w.closeTime(),true))
                throw new IllegalArgumentException("Giờ mở phải trước giờ đóng; khung qua nửa đêm phải tách theo ngày.");
        }
        sorted.sort(Comparator.comparingInt(w -> minute(w.openTime(),false)));
        int previousEnd=-1;
        for(var w:sorted) {
            int start=minute(w.openTime(),false);
            if(start<previousEnd) throw new IllegalArgumentException("Các khung giờ cùng ngày không được chồng nhau hoặc trùng.");
            previousEnd=minute(w.closeTime(),true);
        }
    }
}
