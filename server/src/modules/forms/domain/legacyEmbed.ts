/**
 * Embed snippets copied before JO-48 load the form from the Heroku host; every snippet since uses
 * api.icruiting.at. A form request on the old host therefore comes from an old snippet (or an old
 * Direktlink), and the customer has to replace it before the host is retired (JO-49,
 * docs/embed.md).
 */
export const LEGACY_HOST = 'icruiting-api.herokuapp.com';
export const CURRENT_HOST = 'api.icruiting.at';
const OWN_HOSTS = [LEGACY_HOST, CURRENT_HOST];

/** The same form on the current host, where old Direktlinks are forwarded. */
export const currentFormUrl = (path: string) => `https://${CURRENT_HOST}${path}`;

/**
 * Old snippets get a notice instead of the form; from this date the old host answers nothing at
 * all (JO-49). Shown on the notice; the switch itself is a separate change.
 */
export const LEGACY_EMBED_DEADLINE = '2027-01-31';

/** Whether the notice offers applicants the form on the current host (opens in a new tab). */
export const LEGACY_EMBED_APPLY_BUTTON = true;

export const isLegacyHost = (host?: string) => host?.split(':')[0].toLowerCase() === LEGACY_HOST;

/**
 * The page embedding the form, from the request's Referer: host and path, without query or
 * fragment (they can carry tracking ids). Browsers usually send only the origin to another
 * site, so often this is just the customer's domain. Our own hosts are not an embedding page.
 */
export const embeddingPage = (referer?: string): string | null => {
  if (!referer) return null;
  try {
    const url = new URL(referer);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (OWN_HOSTS.includes(url.hostname)) return null;
    return (url.host + url.pathname).replace(/\/$/, '');
  } catch {
    return null;
  }
};

/** 2027-01-31 → 31.01.2027, as the customer-facing copy writes dates. */
export const formatDate = (date: string | Date) =>
  new Intl.DateTimeFormat('de-AT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Vienna',
  }).format(new Date(date));
