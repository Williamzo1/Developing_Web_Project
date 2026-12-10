-- Chỉ dùng DB thử, không ghi dữ liệu. Thay literal q/tag/id theo bộ dữ liệu thử.
-- EXPLAIN ANALYZE thực sự chạy SELECT; không lấy kết quả đo trên DB thật khi chưa được giao.
EXPLAIN (ANALYZE,BUFFERS)
SELECT p.id,p.name FROM products p JOIN workshops w ON w.id=p.workshop_id
WHERE NOT p.hidden AND w.approved AND w.locked_at IS NULL
  AND p.name ILIKE '%bình%' ESCAPE '!'
ORDER BY p.id LIMIT 12 OFFSET 0;

EXPLAIN (ANALYZE,BUFFERS)
SELECT p.id,CASE WHEN p.price_visible THEN p.reference_price ELSE NULL END AS public_price
FROM products p JOIN workshops w ON w.id=p.workshop_id
WHERE NOT p.hidden AND w.approved AND w.locked_at IS NULL
ORDER BY CASE WHEN p.price_visible THEN p.reference_price ELSE NULL END ASC NULLS LAST,p.id ASC
LIMIT 12;

EXPLAIN (ANALYZE,BUFFERS)
SELECT w.id,w.name FROM workshops w WHERE w.approved AND w.locked_at IS NULL
 AND w.name ILIKE '%gốm%' ESCAPE '!' ORDER BY lower(w.name),w.id LIMIT 12;
