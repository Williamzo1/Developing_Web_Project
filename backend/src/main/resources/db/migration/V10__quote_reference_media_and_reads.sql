-- Ảnh tham khảo RFQ có FK thật, không mở rộng media_links đa hình.
CREATE TABLE quote_request_media (
    request_id BIGINT NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
    media_id BIGINT NOT NULL REFERENCES media(id) ON DELETE RESTRICT,
    position SMALLINT NOT NULL CHECK (position BETWEEN 0 AND 9),
    PRIMARY KEY (request_id, media_id),
    UNIQUE (media_id),
    UNIQUE (request_id, position)
);
-- Đã đọc theo xưởng, không theo phiên hay từng tài khoản.
CREATE TABLE quote_request_reads (
    request_id BIGINT NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
    workshop_id BIGINT NOT NULL REFERENCES workshops(id) ON DELETE CASCADE,
    first_read_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (request_id, workshop_id)
);
