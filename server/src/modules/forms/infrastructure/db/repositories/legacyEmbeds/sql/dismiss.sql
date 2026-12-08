UPDATE form
SET legacy_embed_dismissed_at = NOW()
WHERE form_id = ${form_id} AND tenant_id = ${tenant_id}
RETURNING form_id;
