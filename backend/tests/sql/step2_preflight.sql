-- Chỉ SELECT trên DB dự kiến nâng cấp; V1–V7 trước V8.
WITH paths AS (
 SELECT id,path_thumb AS key FROM media UNION ALL
 SELECT id,path_medium FROM media UNION ALL SELECT id,path_large FROM media
)
SELECT key,array_agg(id ORDER BY id) AS media_ids,count(*) FROM paths GROUP BY key HAVING count(*)>1;

WITH scopes AS (
 SELECT media_id,'PUBLIC'::text AS scope FROM media_links
  WHERE entity_type IN ('WORKSHOP','PRODUCT','PROCESS_STEP','CERTIFICATE','NEWS')
 UNION ALL SELECT cover_media_id,'PUBLIC' FROM workshops WHERE cover_media_id IS NOT NULL
 UNION ALL SELECT ml.media_id,CASE WHEN b.visibility='PRIVATE' THEN 'PRIVATE:'||b.id ELSE 'PUBLIC' END
  FROM media_links ml JOIN batches b ON ml.entity_id=b.id WHERE ml.entity_type='BATCH'
 UNION ALL SELECT ml.media_id,CASE WHEN b.visibility='PRIVATE' THEN 'PRIVATE:'||b.id ELSE 'PUBLIC' END
  FROM media_links ml JOIN batch_milestones bm ON bm.id=ml.entity_id JOIN batches b ON b.id=bm.batch_id
  WHERE ml.entity_type='BATCH_MILESTONE'
)
SELECT media_id,array_agg(DISTINCT scope) AS scopes FROM scopes GROUP BY media_id
HAVING bool_or(scope LIKE 'PRIVATE:%') AND count(DISTINCT scope)>1;

SELECT version,description,success FROM flyway_schema_history ORDER BY installed_rank;
