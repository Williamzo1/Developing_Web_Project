-- Giữ lịch và id ngày nghỉ cũ; không sửa V1–V8, không cần extension PostgreSQL mới.
ALTER TABLE workshop_hours DROP CONSTRAINT workshop_hours_workshop_id_day_of_week_key;
ALTER TABLE workshop_hours ADD CONSTRAINT workshop_hours_unique_start
    UNIQUE(workshop_id,day_of_week,open_time);
ALTER TABLE workshop_hours ADD CONSTRAINT workshop_hours_minute_precision
    CHECK (EXTRACT(SECOND FROM open_time)=0 AND EXTRACT(SECOND FROM close_time)=0 AND open_time<'24:00'::time);

-- Dùng bảng ngày nghỉ làm parent ngoại lệ theo ngày, CLOSED là giá trị mặc định cho dữ liệu cũ.
ALTER TABLE workshop_closures ADD COLUMN mode VARCHAR(6) NOT NULL DEFAULT 'CLOSED'
    CHECK(mode IN ('OPEN','CLOSED'));
ALTER TABLE workshop_closures ADD CONSTRAINT workshop_closures_id_mode_unique UNIQUE(id,mode);

CREATE TABLE workshop_exception_hours (
    exception_id BIGINT NOT NULL,
    exception_mode VARCHAR(6) NOT NULL DEFAULT 'OPEN' CHECK(exception_mode='OPEN'),
    open_time TIME NOT NULL,
    close_time TIME NOT NULL,
    PRIMARY KEY(exception_id,open_time),
    FOREIGN KEY(exception_id,exception_mode) REFERENCES workshop_closures(id,mode) ON DELETE CASCADE,
    CHECK(open_time<close_time),
    CHECK(EXTRACT(SECOND FROM open_time)=0 AND EXTRACT(SECOND FROM close_time)=0 AND open_time<'24:00'::time)
);
-- Non-overlap và OPEN có >=1 khung được service validate dưới khóa workshop FOR UPDATE.
-- Unique(workshop_id,closed_on) cũ và PK child phục vụ truy vấn theo xưởng/ngày/giờ.
