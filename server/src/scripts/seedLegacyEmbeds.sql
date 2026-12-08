-- One-off (JO-85): the forms found on 08.12.2026 still embedded through
-- icruiting-api.herokuapp.com, read from the customers' pages, so the dashboard banner shows
-- before applications reopen and the forms are loaded again. Never overwrites a real observation.
-- Run once in production after 02_form_legacy_embed.sql; the JO-85 PR has the command.
UPDATE form AS f
SET legacy_embed_seen_at = '2026-12-08T12:00:00+01:00',
  legacy_embed_seen_on = s.seen_on
FROM (
  VALUES
    ('1d4b7ef5-b322-42db-9005-663355d2458c'::uuid, 'icons.at/de/bewerbung'),
    ('d47783af-d5ba-4d94-9808-668bf5cf8360'::uuid, 'icons.at/de/bewerbung'),
    ('1e059f72-39c0-4563-bf71-d5bd7ad290e2'::uuid, 'icons.at/de/events/bcg-event'),
    ('99bf3ca2-954a-4ee4-a509-c9d073da9741'::uuid, 'icons.at/de/events/zeb-workshop'),
    ('ad5e6199-3c31-4b5b-847f-9104a0bb415a'::uuid, 'talentelevator.at/anmeldung.html')
) AS s (form_id, seen_on)
WHERE f.form_id = s.form_id
  AND f.legacy_embed_seen_at IS NULL;
