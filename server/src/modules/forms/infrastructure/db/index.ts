import {DBAccess} from 'shared/infrastructure/http';
import {TenantsRepository} from 'modules/tenants/infrastructure/repositories/tenantsRepository';
import {FormsRepository, ApplicantsRepository, LegacyEmbedsRepository} from './repositories';

export interface DB extends ReturnType<typeof initializeDb> {}

export const initializeDb = (dbAccess: DBAccess) => {
  return {
    forms: FormsRepository(dbAccess),
    applicants: ApplicantsRepository(dbAccess),
    legacyEmbeds: LegacyEmbedsRepository(dbAccess),
    tenants: TenantsRepository(dbAccess),
  };
};
