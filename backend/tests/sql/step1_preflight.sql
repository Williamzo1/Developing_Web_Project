-- Chạy trên DB dự kiến nâng cấp trước V7; chỉ SELECT, không đổi dữ liệu.
-- Phải không có dòng nào trùng email khi bỏ phân biệt hoa/thường.
SELECT array_agg(id ORDER BY id) AS account_ids, count(*) AS duplicates
FROM accounts WHERE email IS NOT NULL
GROUP BY lower(email) HAVING count(*) > 1;

SELECT version, description, success FROM flyway_schema_history ORDER BY installed_rank;
SELECT count(*) AS old_unused_otps_will_be_invalidated FROM email_otps WHERE used_at IS NULL;
