import {DBAccess} from 'shared/infrastructure/http';
import sql from './sql';

/** A form whose page was last seen embedding it through the old host (JO-85). */
export type LegacyEmbed = {formId: string; seenAt: Date; seenOn: string | null};

export const LegacyEmbedsRepository = ({db}: DBAccess) => {
  /** Resolves when the old snippet was seen before this (null the first time). */
  const record = (formId: string, seenOn: string | null): Promise<Date | null> => {
    return db
      .oneOrNone(sql.record, {form_id: formId, seen_on: seenOn})
      .then((row) => row?.previous ?? null);
  };

  /** Seen and not dismissed since; a dismissed form comes back once it is seen again. */
  const list = (tenantId: string, jobId?: string): Promise<LegacyEmbed[]> => {
    return db.any(sql.list, {tenant_id: tenantId, job_id: jobId ?? null});
  };

  /** Resolves false when the tenant has no such form. */
  const dismiss = (tenantId: string, formId: string): Promise<boolean> => {
    return db.oneOrNone(sql.dismiss, {tenant_id: tenantId, form_id: formId}).then((row) => !!row);
  };

  return {record, list, dismiss};
};
