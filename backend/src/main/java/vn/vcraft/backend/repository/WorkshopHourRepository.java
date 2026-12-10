package vn.vcraft.backend.repository;

import java.sql.Timestamp;
import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.ResultSetExtractor;
import org.springframework.stereotype.Repository;
import vn.vcraft.backend.dto.*;

@Repository
public class WorkshopHourRepository {
    private final JdbcTemplate db;
    public WorkshopHourRepository(JdbcTemplate db) { this.db=db; }
    public Instant now() {
        var time=db.queryForObject("SELECT clock_timestamp()",Timestamp.class);
        if(time==null) throw new IllegalStateException("Không đọc được thời gian database.");
        return time.toInstant();
    }
    /** Writer phải khóa cùng parent trước mọi thay thế lịch/ngoại lệ. */
    public boolean lockWorkshop(long id) {
        return !db.queryForList("SELECT id FROM workshops WHERE id=? FOR UPDATE",Long.class,id).isEmpty();
    }
    public record ScheduleState(boolean acceptsVisitors,boolean approved,Instant lockedAt) {}
    public Optional<ScheduleState> state(long id) {
        return db.query("SELECT accepts_visitors,approved,locked_at FROM workshops WHERE id=?",
            (rs,row) -> new ScheduleState(rs.getBoolean("accepts_visitors"),rs.getBoolean("approved"),
                rs.getTimestamp("locked_at")==null ? null : rs.getTimestamp("locked_at").toInstant()),id).stream().findFirst();
    }
    public void replaceHours(long id,List<WorkshopHourInput> hours) {
        db.update("DELETE FROM workshop_hours WHERE workshop_id=?",id);
        var sorted=hours.stream().sorted(Comparator.comparing(WorkshopHourInput::dayOfWeek)
                .thenComparing(WorkshopHourInput::openTime)).toList();
        for(var h:sorted) db.update("""
            INSERT INTO workshop_hours(workshop_id,day_of_week,open_time,close_time)
            VALUES (?,?,?::time,?::time)
            """,id,h.dayOfWeek(),h.openTime(),h.closeTime());
    }
    public List<WorkshopHourResponse> findByWorkshop(long id) {
        return db.query("""
            SELECT day_of_week,open_time,close_time FROM workshop_hours
            WHERE workshop_id=? ORDER BY day_of_week,open_time,close_time
            """,(rs,row) -> new WorkshopHourResponse(rs.getInt("day_of_week"),
                hhmm(rs.getString("open_time")),hhmm(rs.getString("close_time"))),id);
    }
    private static String hhmm(String time) { return time.substring(0,5); }

    /** Một SQL cho mọi xưởng; không N query trên list/map. Mốc thời gian dùng chung cả response. */
    public Map<Long,Boolean> openNowByWorkshop(Collection<Long> workshopIds,Instant at) {
        if(workshopIds.isEmpty()) return Map.of();
        List<Long> ids=workshopIds.stream().distinct().toList();
        String placeholders=String.join(",",Collections.nCopies(ids.size(),"?"));
        String sql="""
            WITH local_clock AS (SELECT (?::timestamptz AT TIME ZONE 'Asia/Ho_Chi_Minh') AS local_now)
            SELECT w.id,
                CASE WHEN NOT w.approved OR w.locked_at IS NOT NULL OR NOT w.accepts_visitors THEN FALSE
                WHEN EXISTS(SELECT 1 FROM workshop_closures c WHERE c.workshop_id=w.id
                    AND c.closed_on=lc.local_now::date AND c.mode='CLOSED') THEN FALSE
                WHEN EXISTS(SELECT 1 FROM workshop_closures c WHERE c.workshop_id=w.id
                    AND c.closed_on=lc.local_now::date AND c.mode='OPEN') THEN
                    EXISTS(SELECT 1 FROM workshop_closures c JOIN workshop_exception_hours eh ON eh.exception_id=c.id
                        WHERE c.workshop_id=w.id AND c.closed_on=lc.local_now::date AND c.mode='OPEN'
                        AND lc.local_now::time>=eh.open_time AND lc.local_now::time<eh.close_time)
                ELSE EXISTS(SELECT 1 FROM workshop_hours h WHERE h.workshop_id=w.id
                    AND h.day_of_week=EXTRACT(DOW FROM lc.local_now)::integer
                    AND lc.local_now::time>=h.open_time AND lc.local_now::time<h.close_time)
                END AS open_now
            FROM workshops w CROSS JOIN local_clock lc WHERE w.id IN (
            """+placeholders+")";
        var args=new ArrayList<Object>();args.add(at.toString());args.addAll(ids);
        Map<Long,Boolean> result=new HashMap<>();
        db.query(sql,rs -> { result.put(rs.getLong("id"),rs.getBoolean("open_now")); },args.toArray());
        return result;
    }
    public Boolean isOpenNow(long id) { return openNowByWorkshop(List.of(id),now()).getOrDefault(id,false); }

    public List<WorkshopScheduleExceptionResponse> exceptions(long id,LocalDate from,LocalDate to) {
        String sql="""
            SELECT c.id,c.closed_on,c.mode,c.reason,h.open_time,h.close_time
            FROM workshop_closures c LEFT JOIN workshop_exception_hours h ON h.exception_id=c.id
            WHERE c.workshop_id=? AND c.closed_on BETWEEN ? AND ?
            ORDER BY c.closed_on,h.open_time
            """;
        return db.query(sql,(ResultSetExtractor<List<WorkshopScheduleExceptionResponse>>)rs -> {
            var dates=new LinkedHashMap<Long,WorkshopScheduleExceptionResponse>();
            while(rs.next()) {
                long key=rs.getLong("id");
                var row=dates.get(key);
                if(row==null) {
                    row=new WorkshopScheduleExceptionResponse(key,rs.getObject("closed_on",LocalDate.class),
                        rs.getString("mode"),rs.getString("reason"),new ArrayList<>());
                    dates.put(key,row);
                }
                if(rs.getString("open_time")!=null) row.hours().add(new WorkshopTimeRangeResponse(
                    hhmm(rs.getString("open_time")),hhmm(rs.getString("close_time"))));
            }
            return dates.values().stream().map(e -> new WorkshopScheduleExceptionResponse(
                e.id(),e.date(),e.mode(),e.reason(),List.copyOf(e.hours()))).toList();
        },id,from,to);
    }
    public WorkshopScheduleExceptionResponse putException(long id,LocalDate date,WorkshopScheduleExceptionInput input) {
        // Xóa child trước khi chuyển OPEN -> CLOSED để không vi phạm FK mode.
        db.update("""
            DELETE FROM workshop_exception_hours WHERE exception_id IN
                (SELECT id FROM workshop_closures WHERE workshop_id=? AND closed_on=?)
            """,id,date);
        Long exceptionId=db.queryForObject("""
            INSERT INTO workshop_closures(workshop_id,closed_on,mode,reason) VALUES (?,?,?,?)
            ON CONFLICT(workshop_id,closed_on) DO UPDATE SET mode=EXCLUDED.mode,reason=EXCLUDED.reason
            RETURNING id
            """,Long.class,id,date,input.mode(),input.reason());
        if(exceptionId==null) throw new IllegalStateException("Không lưu được ngoại lệ lịch.");
        for(var h:input.hours().stream().sorted(Comparator.comparing(WorkshopTimeRangeInput::openTime)).toList())
            db.update("INSERT INTO workshop_exception_hours(exception_id,open_time,close_time) VALUES (?,?::time,?::time)",
                exceptionId,h.openTime(),h.closeTime());
        return exceptions(id,date,date).get(0);
    }
    public boolean deleteException(long id,LocalDate date) {
        return db.update("DELETE FROM workshop_closures WHERE workshop_id=? AND closed_on=?",id,date)>0;
    }
    public boolean deleteClosure(long id,long closureId) {
        return db.update("DELETE FROM workshop_closures WHERE workshop_id=? AND id=? AND mode='CLOSED'",id,closureId)>0;
    }
}
