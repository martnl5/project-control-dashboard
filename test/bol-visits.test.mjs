import test from 'node:test';
import assert from 'node:assert/strict';
import { bolOfferList, bolProductVisits } from '../integrations.mjs';

test('offer export: request, poll process status, parse CSV', async () => {
  const calls = [];
  const fetchJson = async (url, options = {}) => {
    calls.push([options.method || 'GET', url]);
    if (url.endsWith('/retailer/offers/export')) return { processStatusId: '111', status: 'PENDING' };
    if (url.includes('/shared/process-status/111')) return { processStatusId: '111', status: 'SUCCESS', entityId: 'abc-123' };
    throw new Error('unexpected ' + url);
  };
  const fetchText = async url => { assert.match(url, /offers\/export\/abc-123$/); return 'offerId,ean,referenceCode\noffer-1,8712345678901,D3K2\noffer-2,8712345678902,\n'; };
  const offers = await bolOfferList('t', { fetchJson, fetchText, wait: async () => {} });
  assert.deepEqual(offers, [{ offerId: 'offer-1', ean: '8712345678901', reference: 'D3K2' }, { offerId: 'offer-2', ean: '8712345678902', reference: '' }]);
  assert.equal(calls[0][0], 'POST');
});

test('product visits per offer, weekly and total; cached per account', async () => {
  let calls = 0;
  const fetchJson = async url => {
    calls += 1;
    assert.match(url, /insights\/offer\?offer-id=offer-1&period=WEEK&number-of-periods=12&name=PRODUCT_VISITS/);
    return { offerInsights: [{ name: 'PRODUCT_VISITS', type: 'count', total: 30, periods: [{ period: { week: 45, year: 2026 }, total: 20 }, { period: { week: 44, year: 2026 }, total: 10 }] }] };
  };
  const offers = [{ offerId: 'offer-1', ean: '8712345678901', reference: '' }];
  const first = await bolProductVisits('t', 'acc-test', { fetchJson, offers, now: 1000 });
  assert.equal(first.products[0].total, 30);
  assert.deepEqual(first.products[0].weeks.map(w => [w.week, w.total]), [[44, 10], [45, 20]]);
  await bolProductVisits('t', 'acc-test', { fetchJson, offers, now: 2000 });
  assert.equal(calls, 1);
});
