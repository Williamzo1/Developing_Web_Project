-- URL cũ từng immutable/public; không thể thu hồi bản người dùng đã tải/cache ngoài hệ thống.
ALTER TABLE media ADD COLUMN ever_public BOOLEAN NOT NULL DEFAULT FALSE;
-- Bảo thủ: mọi ảnh cũ đã từng có đường tĩnh công khai, kể cả chưa gắn entity.
UPDATE media SET ever_public=TRUE;
CREATE UNIQUE INDEX media_path_thumb_unique ON media(path_thumb);
CREATE UNIQUE INDEX media_path_medium_unique ON media(path_medium);
CREATE UNIQUE INDEX media_path_large_unique ON media(path_large);
CREATE INDEX media_links_media_lookup ON media_links(media_id,entity_type,entity_id);
CREATE TABLE media_file_deletions (
    storage_key VARCHAR(500) PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts>=0),
    last_attempt_at TIMESTAMPTZ
);
