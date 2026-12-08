# Embedded forms

Customers put applicant forms on their own sites with a snippet copied from the form builder
(`web/src/pages/dashboard/formbuilder.tsx`): an iframe of `<API>/forms/<formId>/html` plus a
listener that sets the iframe's height from `postMessage`s the form sends
(`server/src/infrastructure/http/views/ic-iframe-resize.js`). The job page's "Direktlink" points at
the same URL. Both take the host from `NEXT_PUBLIC_API_URL`, which every non-development web build
requires (`web/src/config.ts`); production uses `https://api.icruiting.at`.

## Two generations of snippet are live

| Copied       | iframe host                         | Listener accepts heights from                            |
| ------------ | ----------------------------------- | -------------------------------------------------------- |
| before JO-48 | `icruiting-api.herokuapp.com`       | `event.origin === "https://icruiting-api.herokuapp.com"` |
| since JO-48  | `NEXT_PUBLIC_API_URL` at build time | `event.source === iframe.contentWindow` (any host)       |

Pasted snippets never update, so old ones stay in customer pages until each customer re-pastes
(JO-49). Both hosts reach the same Heroku app, so both generations work
unchanged. The form posts back to the URL it was loaded from (JO-46), and the server builds no
absolute URLs.

## Old snippets get a notice instead of the form (JO-85)

Every embed I could find (08.12.2026) was closed, so since JO-85 the old host no longer serves
forms to embeds. `GET /forms/:formId/html` on `icruiting-api.herokuapp.com`

- **embedded** (any `Sec-Fetch-Dest` other than `document`, or none): renders `legacy-embed.pug`
  instead of the form: „Dieses Formular wird hier nicht mehr angezeigt“, the two ways to switch
  (re-copy the snippet; or, for a site with its own embed code like icons.at, replace
  `icruiting-api.herokuapp.com` with `api.icruiting.at` everywhere), the shut-off date
  `LEGACY_EMBED_DEADLINE`, and a button opening the same form on `api.icruiting.at` in a new tab.
  It still posts its height, so old listeners size the iframe to it.
- **opened as a page** (`Sec-Fetch-Dest: document`, an old Direktlink): 302 to the same path on
  `api.icruiting.at` (`forwardLegacyDirectLink.ts`). Only embeds depend on the old origin.
- records on the form when and where (`legacy_embed_seen_at`, `legacy_embed_seen_on`: host and
  path of the `Referer`, often only the origin), and pushes an ntfy alert the first time a day per
  form.

The dashboard shows a banner across that job (`GET /forms/legacy-embeds?jobId=`) until an admin
presses „Erledigt“ (`POST /forms/:formId/legacy-embed/dismiss`); it returns once the old host is
used again. On the deadline, once `legacy_embed_seen_at` shows no traffic, the old host stops
answering altogether (JO-49). Never rename or delete the Heroku app for that: someone else could
register `icruiting-api` and serve content into every page still embedding the old address.

## Rules

- **Never redirect embeds on `icruiting-api.herokuapp.com`.** A redirect would still load the form,
  but its height messages would come from the new origin, so old listeners would ignore them and
  the iframe would stay at its default height of about 150 px. Direktlinks opened as a page are
  forwarded (JO-85); they have no listener.
- **If the API leaves Heroku**, keep `icruiting-api.herokuapp.com` answering with a reverse proxy
  app on Heroku that forwards to the new host. A proxy keeps the browser on the old origin; a
  redirect doesn't. Run it on a Basic dyno, because an Eco dyno sleeps and the iframe would stay
  blank for about 10 s. Drop the proxy once the JO-47 log line (`host=` per public form request)
  shows no traffic on that host.
- New snippets don't depend on the host, so moving `api.icruiting.at` (DNS, redirect or proxy)
  only needs the iframe URL to keep resolving.
