import request from 'supertest';
import app from 'infrastructure/http';
import db from 'infrastructure/db';
import {endConnection, truncateAllTables} from 'infrastructure/db/setup';
import fake from '../testUtils/fake';
import dataGenerator from '../testUtils/dataGenerator';
import {Form, LEGACY_HOST} from 'modules/forms/domain';
import logger from 'shared/infrastructure/logger';

const mockUser = fake.user();
jest.mock('shared/infrastructure/http/middlewares/auth', () => ({
  requireAdmin: jest.fn((req, res, next) => next()),
  requireAuth: jest.fn((req, res, next) => {
    req.user = mockUser;
    next();
  }),
}));

// Recording is fire-and-forget, so the form never waits for it: poll until it lands.
const seenOf = async (formId: string) => {
  for (let i = 0; i < 50; i++) {
    const row = await db.one(
      'SELECT legacy_embed_seen_at, legacy_embed_seen_on FROM form WHERE form_id=$1',
      formId,
    );
    if (row.legacyEmbedSeenAt) return row;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  return db.one(
    'SELECT legacy_embed_seen_at, legacy_embed_seen_on FROM form WHERE form_id=$1',
    formId,
  );
};

// As an iframe loads it: browsers send Sec-Fetch-Dest: iframe (a page opened directly: document).
const loadForm = (formId: string, host: string, referer?: string) => {
  const req = request(app)
    .get(`/forms/${formId}/html`)
    .set('Accept', 'text/html')
    .set('Host', host)
    .set('Sec-Fetch-Dest', 'iframe');
  return (referer ? req.set('Referer', referer) : req).expect(200);
};

let jobId: string;
let form: Form;
beforeAll(async () => {
  await dataGenerator.insertTenant(mockUser.tenantId, {stripeCustomerId: 'cus_test'});
  jobId = (await dataGenerator.insertJob(mockUser.tenantId)).id;
});

beforeEach(async () => {
  await db.none('TRUNCATE form CASCADE');
  form = await dataGenerator.insertForm(mockUser.tenantId, jobId, 'application');
});

afterAll(async () => {
  await truncateAllTables();
  endConnection();
});

describe('legacy embeds (JO-85)', () => {
  describe('GET /forms/:formId/html', () => {
    it('shows an old snippet the notice instead of the form', async () => {
      const {text} = await loadForm(form.id, LEGACY_HOST);

      expect(text).toContain('Dieses Formular wird hier nicht mehr angezeigt');
      expect(text).toContain('api.icruiting.at');
      expect(text).toContain('Ab 31.01.2027 wird die alte Adresse ganz abgeschaltet.');
      expect(text).not.toContain('<form');
    });

    it('offers applicants the same form on the current host', async () => {
      const {text} = await loadForm(form.id, LEGACY_HOST);

      expect(text).toContain(`href="https://api.icruiting.at/forms/${form.id}/html"`);
    });

    it('still reports its height, so the old snippet sizes the iframe to the notice', async () => {
      const {text} = await loadForm(form.id, LEGACY_HOST);

      expect(text).toContain('post_iframe_size');
      expect(text).toContain('id="ic-iframe-container"');
    });

    it('forwards an old Direktlink opened as a page to the current host', async () => {
      const {headers} = await request(app)
        .get(`/forms/${form.id}/html`)
        .set('Host', LEGACY_HOST)
        .set('Sec-Fetch-Dest', 'document')
        .expect(302);

      expect(headers.location).toBe(`https://api.icruiting.at/forms/${form.id}/html`);
    });

    it('404s for an unknown form on the old host', async () => {
      await request(app)
        .get('/forms/00000000-0000-0000-0000-000000000000/html')
        .set('Host', LEGACY_HOST)
        .set('Sec-Fetch-Dest', 'iframe')
        .expect(404);
    });

    it('pushes an alert the first time a day an old snippet loads a form', async () => {
      const ntfy = jest.spyOn(logger, 'ntfy').mockImplementation(() => undefined);

      await loadForm(form.id, LEGACY_HOST, 'https://kunde.at/karriere');
      await seenOf(form.id);
      await new Promise((resolve) => setTimeout(resolve, 50));
      await loadForm(form.id, LEGACY_HOST, 'https://kunde.at/karriere');
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(ntfy).toHaveBeenCalledTimes(1);
      expect(ntfy).toHaveBeenCalledWith(
        expect.stringContaining('kunde.at/karriere'),
        expect.objectContaining({title: 'Old embed snippet in use'}),
      );

      await db.none(
        "UPDATE form SET legacy_embed_seen_at = NOW() - interval '2 days' WHERE form_id=$1",
        form.id,
      );
      await loadForm(form.id, LEGACY_HOST);
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(ntfy).toHaveBeenCalledTimes(2);

      ntfy.mockRestore();
    });

    it('records when and on which page the old snippet ran', async () => {
      await loadForm(form.id, LEGACY_HOST, 'https://kunde.at/karriere?utm_source=mail');

      const row = await seenOf(form.id);
      expect(row.legacyEmbedSeenAt).toBeInstanceOf(Date);
      expect(row.legacyEmbedSeenOn).toBe('kunde.at/karriere');
    });

    it('keeps the last known page when a later request sends no referer', async () => {
      await loadForm(form.id, LEGACY_HOST, 'https://kunde.at/karriere');
      await seenOf(form.id);
      await loadForm(form.id, LEGACY_HOST);
      await new Promise((resolve) => setTimeout(resolve, 100));

      const row = await seenOf(form.id);
      expect(row.legacyEmbedSeenOn).toBe('kunde.at/karriere');
    });

    it('serves the form and records nothing on the current host', async () => {
      const {text} = await loadForm(form.id, 'api.icruiting.at', 'https://kunde.at/karriere');
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(text).toContain(`action="/forms/${form.id}/html"`);
      expect(text).not.toContain('nicht mehr angezeigt');
      const row = await db.one('SELECT legacy_embed_seen_at FROM form WHERE form_id=$1', form.id);
      expect(row.legacyEmbedSeenAt).toBeNull();
    });
  });

  describe('GET /forms/legacy-embeds', () => {
    it('lists the forms seen on the old host, with the deadline', async () => {
      await loadForm(form.id, LEGACY_HOST, 'https://kunde.at/karriere');
      await seenOf(form.id);

      const {body} = await request(app)
        .get(`/forms/legacy-embeds?jobId=${jobId}`)
        .set('Accept', 'application/json')
        .expect(200);

      expect(body).toEqual([
        {
          formId: form.id,
          seenAt: expect.any(String),
          seenOn: 'kunde.at/karriere',
          deadline: '2027-01-31',
        },
      ]);
    });

    it('lists nothing for a form never seen on the old host', async () => {
      const {body} = await request(app).get('/forms/legacy-embeds').expect(200);
      expect(body).toEqual([]);
    });

    it("leaves out another tenant's forms", async () => {
      const other = fake.user();
      await dataGenerator.insertTenant(other.tenantId);
      const otherJob = (await dataGenerator.insertJob(other.tenantId)).id;
      const otherForm = await dataGenerator.insertForm(other.tenantId, otherJob, 'application');
      await db.none('UPDATE form SET legacy_embed_seen_at = NOW() WHERE form_id=$1', otherForm.id);

      const {body} = await request(app).get('/forms/legacy-embeds').expect(200);
      expect(body).toEqual([]);
    });

    it('rejects a jobId that is not a uuid', async () => {
      await request(app).get('/forms/legacy-embeds?jobId=nope').expect(422);
    });
  });

  describe('POST /forms/:formId/legacy-embed/dismiss', () => {
    it('hides the form until the old snippet is seen again', async () => {
      await db.none(
        "UPDATE form SET legacy_embed_seen_at = NOW() - interval '1 day' WHERE form_id=$1",
        form.id,
      );

      await request(app).post(`/forms/${form.id}/legacy-embed/dismiss`).expect(200);
      let {body} = await request(app).get('/forms/legacy-embeds').expect(200);
      expect(body).toEqual([]);

      await loadForm(form.id, LEGACY_HOST);
      for (let i = 0; i < 50 && !body.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 20));
        ({body} = await request(app).get('/forms/legacy-embeds').expect(200));
      }
      expect(body.map(({formId}: {formId: string}) => formId)).toEqual([form.id]);
    });

    it("404s for another tenant's form", async () => {
      const other = fake.user();
      await dataGenerator.insertTenant(other.tenantId);
      const otherJob = (await dataGenerator.insertJob(other.tenantId)).id;
      const otherForm = await dataGenerator.insertForm(other.tenantId, otherJob, 'application');

      await request(app).post(`/forms/${otherForm.id}/legacy-embed/dismiss`).expect(404);
    });

    it('rejects a formId that is not a uuid', async () => {
      await request(app).post('/forms/nope/legacy-embed/dismiss').expect(422);
    });
  });
});
