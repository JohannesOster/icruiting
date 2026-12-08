import express from 'express';
import {ApplicantsAdapter, FormsAdapter, LegacyEmbedsAdapter} from 'modules/forms/application';
import {
  createRules,
  updateRules,
  legacyEmbedsListRules,
  legacyEmbedDismissRules,
} from './validation';
import {logPublicFormRequest} from './logPublicFormRequest';
import {forwardLegacyDirectLink} from './forwardLegacyDirectLink';
import {validate, requireAdmin, requireAuth} from 'shared/infrastructure/http';
import {requireSubscription} from 'shared/infrastructure/http';
import {RouterFactory} from 'shared/infrastructure/http';
import {initializeDb} from '../db';

export const FormsRouter: RouterFactory = (dbAccess) => {
  const db = initializeDb(dbAccess);
  const formsAdapter = FormsAdapter(db);
  const applicantsAdapter = ApplicantsAdapter(db);
  const legacyEmbedsAdapter = LegacyEmbedsAdapter(db);
  const router = express.Router();

  router.get(
    '/:formId/html',
    logPublicFormRequest,
    forwardLegacyDirectLink,
    formsAdapter.renderHTMLForm,
  );
  router.post('/:formId/html', logPublicFormRequest, applicantsAdapter.create);

  router.use(requireAuth);
  router.use(requireSubscription);
  router.get('/', formsAdapter.list);
  router.get('/legacy-embeds', legacyEmbedsListRules, validate, legacyEmbedsAdapter.list);
  router.get('/:formId', formsAdapter.retrieve);

  router.use(requireAdmin);
  router.post('/', createRules, validate, formsAdapter.create);
  router.get('/:formId/export', formsAdapter.exportForm);
  router.delete('/:formId', formsAdapter.del);
  router.put('/:formId', updateRules, validate, formsAdapter.update);
  router.post(
    '/:formId/legacy-embed/dismiss',
    legacyEmbedDismissRules,
    validate,
    legacyEmbedsAdapter.dismiss,
  );

  return router;
};
