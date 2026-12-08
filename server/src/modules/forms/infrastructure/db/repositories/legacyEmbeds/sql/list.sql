SELECT form_id, legacy_embed_seen_at AS seen_at, legacy_embed_seen_on AS seen_on
FROM form
WHERE tenant_id = ${tenant_id}
  AND (job_id = ${job_id} OR ${job_id} IS NULL)
  AND legacy_embed_seen_at IS NOT NULL
  AND (legacy_embed_dismissed_at IS NULL OR legacy_embed_dismissed_at < legacy_embed_seen_at)
ORDER BY legacy_embed_seen_at DESC;
