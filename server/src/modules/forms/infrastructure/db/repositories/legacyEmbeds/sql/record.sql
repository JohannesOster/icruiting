-- Returns when the old snippet was seen before this request (null the first time).
UPDATE form
SET legacy_embed_seen_at = NOW(),
  legacy_embed_seen_on = COALESCE(${seen_on}, form.legacy_embed_seen_on)
FROM (SELECT legacy_embed_seen_at AS previous FROM form WHERE form_id = ${form_id}) AS before
WHERE form.form_id = ${form_id}
RETURNING before.previous;
