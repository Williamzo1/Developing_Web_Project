-- Chỉ chạy trên PostgreSQL thử riêng đã áp V1–V11 và có Admin seed.
-- psql --set=ON_ERROR_STOP=1 --file=backend/tests/sql/reports_constraints.sql <database-thu>
BEGIN;
DO $$
DECLARE
    admin_id bigint;
    news_id_test bigint;
    report_id_test bigint;
    suffix text := md5(random()::text || clock_timestamp()::text);
    snapshot_title text;
BEGIN
    SELECT id INTO admin_id FROM accounts WHERE role='ADMIN' ORDER BY id LIMIT 1;
    IF admin_id IS NULL THEN RAISE EXCEPTION 'Cần Admin trong database thử'; END IF;
    INSERT INTO news_posts(author_account_id,slug,title,body,kind,published_at)
    VALUES(admin_id,'report-sql-'||suffix,'Tin thử constraint','Dữ liệu thử','OTHER',now())
    RETURNING id INTO news_id_test;
    INSERT INTO content_reports(target_type,target_id,news_id,target_title,target_path,reporter_key,reason)
    VALUES('NEWS',news_id_test,news_id_test,'Snapshot trước xóa','/api/news/report-sql-'||suffix,'sql:'||suffix,'Lý do thử')
    RETURNING id INTO report_id_test;
    BEGIN
        INSERT INTO content_reports(target_type,target_id,news_id,target_title,target_path,reporter_key,reason)
        VALUES('NEWS',news_id_test,news_id_test,'Tin','/api/news/test','sql:'||suffix,'Báo cáo trùng');
        RAISE EXCEPTION 'FAIL: pending duplicate was accepted';
    EXCEPTION WHEN unique_violation THEN NULL; END;
    BEGIN
        INSERT INTO content_reports(target_type,target_id,news_id,target_title,target_path,reporter_key,reason)
        VALUES('NEWS',news_id_test+1,news_id_test,'Tin','/api/news/test','mismatch:'||suffix,'Lý do');
        RAISE EXCEPTION 'FAIL: mismatching target ID was accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE content_reports SET reason='   ' WHERE id=report_id_test;
        RAISE EXCEPTION 'FAIL: blank reason was accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE content_reports SET version=-1 WHERE id=report_id_test;
        RAISE EXCEPTION 'FAIL: negative version was accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE content_reports SET status='HIDDEN' WHERE id=report_id_test;
        RAISE EXCEPTION 'FAIL: missing resolution metadata was accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE content_reports SET news_id=9000000000000000000,target_id=9000000000000000000 WHERE id=report_id_test;
        RAISE EXCEPTION 'FAIL: invalid reference was accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    DELETE FROM news_posts WHERE id=news_id_test;
    IF (SELECT news_id IS NOT NULL FROM content_reports WHERE id=report_id_test) THEN
        RAISE EXCEPTION 'FAIL: ON DELETE SET NULL did not preserve report';
    END IF;
    SELECT target_title INTO snapshot_title FROM content_reports WHERE id=report_id_test;
    IF snapshot_title IS DISTINCT FROM 'Snapshot trước xóa' THEN RAISE EXCEPTION 'FAIL: snapshot lost'; END IF;
    UPDATE content_reports SET status='DISMISSED',version=version+1,resolved_at=clock_timestamp(),
        resolved_by=admin_id,resolution_note='Nội dung đã bị xóa' WHERE id=report_id_test;
    RAISE NOTICE 'PASS: duplicate, ID mapping, reason/version/state constraints, delete SET NULL and retained history';
END $$;
ROLLBACK;
