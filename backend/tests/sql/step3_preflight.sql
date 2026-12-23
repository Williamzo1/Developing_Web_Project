-- Chỉ SELECT trước khi áp V9; không sửa dữ liệu/migration cũ.
SELECT id,workshop_id,day_of_week,open_time,close_time FROM workshop_hours
WHERE open_time>=close_time OR open_time>='24:00'::time
   OR EXTRACT(SECOND FROM open_time)<>0 OR EXTRACT(SECOND FROM close_time)<>0;

SELECT a.id AS first_id,b.id AS second_id,a.workshop_id,a.day_of_week
FROM workshop_hours a JOIN workshop_hours b ON a.workshop_id=b.workshop_id
 AND a.day_of_week=b.day_of_week AND a.id<b.id
WHERE a.open_time<b.close_time AND b.open_time<a.close_time;

SELECT conname,pg_get_constraintdef(oid) FROM pg_constraint
WHERE conrelid='workshop_hours'::regclass AND contype='u';
SELECT version,description,success FROM flyway_schema_history ORDER BY installed_rank;
SELECT count(*) AS existing_closure_rows FROM workshop_closures;
