UPDATE form
SET legacy_embed_seen_at = NOW(),
  legacy_embed_seen_on = COALESCE(${seen_on}, legacy_embed_seen_on)
WHERE form_id = ${form_id};
