-- liquibase formatted sql
-- changeset johannesoster:3
-- Forms whose page still embeds them through icruiting-api.herokuapp.com, i.e. with a snippet
-- copied before JO-48 (JO-85, docs/embed.md). Idempotent on purpose: Heroku has no JVM, so
-- production gets these statements through a one-off dyno before Liquibase ever runs them.
ALTER TABLE form ADD COLUMN IF NOT EXISTS legacy_embed_seen_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE form ADD COLUMN IF NOT EXISTS legacy_embed_seen_on TEXT;
ALTER TABLE form ADD COLUMN IF NOT EXISTS legacy_embed_dismissed_at TIMESTAMP WITH TIME ZONE;
