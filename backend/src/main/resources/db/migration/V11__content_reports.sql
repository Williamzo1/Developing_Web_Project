-- FR-ADMIN-04: lưu lịch sử báo cáo, không tự động ẩn nội dung theo số lượng báo cáo.
CREATE TABLE content_reports (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    target_type VARCHAR(12) NOT NULL CHECK (target_type IN ('PRODUCT','BATCH','NEWS')),
    target_id BIGINT NOT NULL CHECK (target_id > 0),
    -- FK thật cho từng loại; target_id/title/path giữ dấu vết khi nội dung bị xóa vật lý.
    product_id BIGINT REFERENCES products(id) ON DELETE SET NULL,
    batch_id BIGINT REFERENCES batches(id) ON DELETE SET NULL,
    news_id BIGINT REFERENCES news_posts(id) ON DELETE SET NULL,
    target_title VARCHAR(300) NOT NULL,
    target_path VARCHAR(300) NOT NULL,
    reporter_account_id BIGINT REFERENCES accounts(id) ON DELETE SET NULL,
    reporter_key VARCHAR(80) NOT NULL,
    reason VARCHAR(2000) NOT NULL CHECK (length(btrim(reason)) BETWEEN 1 AND 2000),
    status VARCHAR(12) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','HIDDEN','DISMISSED')),
    version INTEGER NOT NULL DEFAULT 0 CHECK (version >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    resolved_at TIMESTAMPTZ,
    resolved_by BIGINT REFERENCES accounts(id) ON DELETE SET NULL,
    resolution_note VARCHAR(1000),
    CONSTRAINT reports_target_reference CHECK (
        (target_type='PRODUCT' AND batch_id IS NULL AND news_id IS NULL AND (product_id IS NULL OR product_id=target_id)) OR
        (target_type='BATCH' AND product_id IS NULL AND news_id IS NULL AND (batch_id IS NULL OR batch_id=target_id)) OR
        (target_type='NEWS' AND product_id IS NULL AND batch_id IS NULL AND (news_id IS NULL OR news_id=target_id))
    ),
    CONSTRAINT reports_resolution_state CHECK (
        (status='PENDING' AND resolved_at IS NULL AND resolved_by IS NULL AND resolution_note IS NULL) OR
        (status IN ('HIDDEN','DISMISSED') AND resolved_at IS NOT NULL
         AND resolution_note IS NOT NULL AND length(btrim(resolution_note)) BETWEEN 1 AND 1000)
    )
);
-- Một người/nguồn chỉ có một báo cáo còn chờ cho cùng nội dung.
CREATE UNIQUE INDEX reports_pending_reporter_target
    ON content_reports(reporter_key,target_type,target_id) WHERE status='PENDING';
CREATE INDEX reports_reporter_created ON content_reports(reporter_key,created_at DESC);
CREATE INDEX reports_status_created ON content_reports(status,created_at DESC,id DESC);
CREATE INDEX reports_created ON content_reports(created_at DESC,id DESC);
CREATE INDEX reports_target_created ON content_reports(target_type,target_id,created_at DESC,id DESC);
