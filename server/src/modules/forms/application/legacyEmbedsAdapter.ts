import {DB} from '../infrastructure/db';
import {BaseError} from 'application';
import {httpReqHandler} from 'shared/infrastructure/http';
import {LEGACY_EMBED_DEADLINE} from '../domain';

/** The dashboard's view of forms still embedded through the old host (JO-85). */
export const LegacyEmbedsAdapter = (db: DB) => {
  const list = httpReqHandler(async (req) => {
    const {tenantId} = req.user;
    const jobId = req.query.jobId as string | undefined;
    const embeds = await db.legacyEmbeds.list(tenantId, jobId);
    return {body: embeds.map((embed) => ({...embed, deadline: LEGACY_EMBED_DEADLINE}))};
  });

  const dismiss = httpReqHandler(async (req) => {
    const {tenantId} = req.user;
    const {formId} = req.params;
    const found = await db.legacyEmbeds.dismiss(tenantId, formId);
    if (!found) throw new BaseError(404, 'Not Found');
    return {};
  });

  return {list, dismiss};
};
