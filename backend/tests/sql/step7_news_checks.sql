-- Chỉ đọc, chạy sau V1–V10 trên database thử; chưa chạy trong phiên AI.
SELECT id,kind,event_start,event_end,event_place FROM news_posts
WHERE (kind='EVENT' AND (event_start IS NULL OR event_place IS NULL OR btrim(event_place)=''))
   OR (event_end IS NOT NULL AND (event_start IS NULL OR event_end<event_start));
-- Có thể có legacy EVENT thiếu field: không tự sửa/backfill bằng migration.
SELECT id,slug,published_at,hidden FROM news_posts ORDER BY created_at DESC,id DESC LIMIT 30;
SELECT id,slug FROM workshops WHERE featured AND approved AND locked_at IS NULL ORDER BY id LIMIT 3;
SELECT id FROM products WHERE featured ORDER BY id;
SELECT id FROM batches WHERE featured ORDER BY id;
-- Cấu hình legacy có thể vượt max hoặc chứa hidden/private; không tự xóa cờ ở SQL này.
