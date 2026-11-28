import test from 'node:test';
import assert from 'node:assert/strict';
import { bing } from '../integrations.mjs';

test('Bing discovers verified sites, matches www, isolates failures and keeps empty data unknown', async context => {
  const targets = ['site.example', 'preparing.example', 'broken.example', 'missing.example'].map((domain, i) => ({ id: 'site' + i, domain, url: 'https://' + domain + '/' }));
  const requested = [];
  context.mock.method(globalThis, 'fetch', async address => {
    const url = new URL(address);
    if (url.pathname.endsWith('GetUserSites')) return Response.json({ d: ['www.site.example', 'preparing.example', 'broken.example', 'extra.example'].map(domain => ({ Url: 'https://' + domain + '/', IsVerified: true })) });
    const site = url.searchParams.get('siteUrl'); requested.push(site);
    if (site.includes('broken')) return Response.json({ ErrorCode: 3 }, { status: 403 });
    if (site.includes('preparing')) return Response.json({ d: [] });
    return Response.json({ d: [{ Date: '2026-11-08', Clicks: 4, Impressions: 40 }] });
  });
  const result = await bing({ bingApiKey: 'test-key' }, targets);
  assert.equal(result.sites.site0.clicks, 4);
  assert.ok(requested.includes('https://www.site.example/'));
  assert.equal(result.sites.site1.status, 'preparing');
  assert.equal(result.sites.site1.clicks, null);
  assert.equal(result.sites.site2.status, 'error');
  assert.equal(result.sites.site3.status, 'unverified');
  assert.equal(result.sites['bing-extra.example'].impressions, 40);
  assert.equal(result.partial, true);
  assert.equal(JSON.stringify(result).includes('test-key'), false);
});
