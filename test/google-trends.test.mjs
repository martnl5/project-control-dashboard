import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { google, dateRange } from '../integrations.mjs';
import { validateProjects } from '../project-config.mjs';

test('regional trends exclude unfinished Search Console days and compare separate complete GA4 periods', async context => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const account = JSON.stringify({ client_email: 'test@example.invalid', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) });
  const projects = validateProjects([
    { id: 'klus', name: 'Klus', domain: 'klusrekentools.nl', url: 'https://klusrekentools.nl/', websites: [
      { domain: 'klusrekentools.nl', url: 'https://klusrekentools.nl/' },
      { domain: 'klusrekentools.be', url: 'https://klusrekentools.be/' },
      { domain: 'heimwerkrechner.de', url: 'https://heimwerkrechner.de/' }
    ] },
    { id: 'overig', name: 'Overig' }
  ]);
  const incompleteDate = dateRange().end;
  const finalRange = dateRange(28, new Date(incompleteDate + 'T00:00:00Z'));
  const analyticsRange = dateRange(28, new Date(Date.now() - 2 * 86400000));
  const requests = [];
  context.mock.method(globalThis, 'fetch', async (url, options) => {
    const address = String(url);
    if (address.includes('oauth2')) return Response.json({ access_token: 'fake' });
    if (address.endsWith('/sites')) return Response.json({ siteEntry: [{ siteUrl: 'https://klusrekentools.be/' }] });
    const body = JSON.parse(options.body);
    requests.push({ address, body });
    if (address.includes('searchAnalytics')) {
      const rows = [];
      for (const day = new Date(body.startDate + 'T00:00:00Z'); day.toISOString().slice(0, 10) <= body.endDate; day.setUTCDate(day.getUTCDate() + 1)) {
        const date = day.toISOString().slice(0, 10);
        rows.push({ keys: [date], clicks: date >= incompleteDate ? 10000 : date >= finalRange.start ? 2 : 1, impressions: 100 });
      }
      return Response.json({ metadata: { first_incomplete_date: incompleteDate }, rows });
    }
    assert.equal(body.dimensionFilter.filter.fieldName, 'hostName');
    if (body.dimensions) return Response.json({ rows: [{ dimensionValues: [{ value: analyticsRange.end.replaceAll('-', '') }], metricValues: [{ value: '7' }, { value: '8' }, { value: '10' }] }] });
    const current = body.dateRanges[0].startDate === analyticsRange.start;
    return Response.json({ rows: [{ metricValues: [{ value: current ? '100' : '80' }, { value: '200' }, { value: '300' }] }] });
  });
  const result = await google({ googleServiceAccount: account, gaKlus: '111', gaKlusBe: '222', gaKlusDe: '333' }, projects);
  for (const site of Object.values(result.sites)) {
    assert.equal(site.search.clicks, 56);
    assert.equal(site.search.previous.clicks, 28);
    assert.ok(site.search.previous.range.end < site.search.range.start);
    assert.ok(site.search.range.end < incompleteDate);
    assert.equal(site.analytics.visitors, 100);
    assert.equal(site.analytics.previous.visitors, 80);
    assert.equal(site.analytics.daily[0].visitors, 7);
    assert.ok(site.analytics.previous.range.end < site.analytics.range.start);
  }
  assert.ok(requests.some(request => request.address.includes('https%3A%2F%2Fklusrekentools.be%2F')));
  assert.ok(requests.some(request => request.address.includes('/properties/222:runReport')));
  assert.ok(requests.some(request => request.body.dimensionFilter?.filter?.inListFilter?.values?.includes('heimwerkrechner.de')));
});
