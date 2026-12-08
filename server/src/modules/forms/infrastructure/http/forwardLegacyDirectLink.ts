import {RequestHandler} from 'express';
import {currentFormUrl, isLegacyHost} from 'modules/forms/domain';

/**
 * An old Direktlink (e-mail, social bio, QR code) opened as a page, not embedded: forward it to the
 * same form on the current host, so it keeps working (JO-85). Only embeds need the old host, for
 * their snippet's event.origin check (docs/embed.md); they get the notice instead. Browsers without
 * Sec-Fetch-Dest get the notice too, which links to the form.
 */
export const forwardLegacyDirectLink: RequestHandler = (req, res, next) => {
  if (isLegacyHost(req.headers.host) && req.headers['sec-fetch-dest'] === 'document') {
    return res.redirect(302, currentFormUrl(req.originalUrl));
  }
  next();
};
