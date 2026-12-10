-- Chỉ đọc. Chạy trên DB thử SAU Flyway V10; không tự sửa hay tạo bảng.
SELECT version, description, success FROM flyway_schema_history ORDER BY installed_rank;
SELECT conrelid::regclass AS table_name, conname, pg_get_constraintdef(oid)
FROM pg_constraint WHERE conrelid IN ('quote_request_media'::regclass,'quote_request_reads'::regclass);
SELECT indexname,indexdef FROM pg_indexes WHERE tablename IN ('quotes','quote_request_media','quote_request_reads');
-- Phải không có dòng: nhiều quote được chọn trong cùng request.
SELECT request_id,count(*) FROM quotes WHERE status='ACCEPTED' GROUP BY request_id HAVING count(*)>1;
-- Phải không có dòng: accepted_quote_id sai request/trạng thái.
SELECT r.id,r.status,r.accepted_quote_id FROM quote_requests r LEFT JOIN quotes q ON q.id=r.accepted_quote_id
WHERE r.accepted_quote_id IS NOT NULL AND (q.id IS NULL OR q.request_id<>r.id OR q.status<>'ACCEPTED');
-- Phải không có dòng: owner ảnh không phải Buyer chủ RFQ.
SELECT rm.request_id,rm.media_id FROM quote_request_media rm JOIN media m ON m.id=rm.media_id
JOIN quote_requests r ON r.id=rm.request_id WHERE m.owner_account_id<>r.buyer_account_id;
-- Phải không có dòng qua API: ảnh RFQ từng public/gắn entity khác.
SELECT rm.request_id,rm.media_id FROM quote_request_media rm JOIN media m ON m.id=rm.media_id
WHERE m.ever_public OR EXISTS(SELECT 1 FROM media_links ml WHERE ml.media_id=m.id)
OR EXISTS(SELECT 1 FROM workshops w WHERE w.cover_media_id=m.id);
