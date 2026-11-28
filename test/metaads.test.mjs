import test from 'node:test';
import assert from 'node:assert/strict';
import { metaAds } from '../integrations.mjs';

test('Meta-advertenties: haalt kijkers, klikken en uitgaven per periode op zonder token in de URL', async () => {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), auth: options?.headers?.Authorization });
    const u = new URL(url);
    const campaign = u.searchParams.get('level') === 'campaign';
    const row = { impressions: '834', reach: '695', inline_link_clicks: '24', spend: '4.53', account_currency: 'EUR', actions: [{ action_type: 'landing_page_view', value: '24' }] };
    return new Response(JSON.stringify({ data: [campaign ? { ...row, campaign_name: 'D3 verkeer' } : row] }), { status: 200 });
  };
  try {
    assert.equal(await metaAds({}), null);
    const data = await metaAds({ metaAdAccountId: 'act_1234567890', metaAdsToken: 'geheim-token' });
    assert.equal(data.currency, 'EUR');
    assert.equal(data.periods['7'].reach, 695);
    assert.equal(data.periods['30'].spend, 453);
    assert.equal(data.periods['all'].campaigns[0].name, 'D3 verkeer');
    assert.ok(calls.length === 8 && calls.every(call => call.url.includes('/act_1234567890/insights') && !call.url.includes('geheim-token') && call.auth === 'Bearer geheim-token'));
  } finally { globalThis.fetch = original; }
});

test('Meta-advertenties: foutmelding bevat het token niet', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { code: 100, message: 'Fout met geheim-token erin' } }), { status: 400 });
  try {
    await assert.rejects(() => metaAds({ metaAdAccountId: '1234567890', metaAdsToken: 'geheim-token' }), error => !error.message.includes('geheim-token') && /Meta Ads HTTP 400/.test(error.message));
  } finally { globalThis.fetch = original; }
});
