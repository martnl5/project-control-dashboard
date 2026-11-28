import test from 'node:test';
import assert from 'node:assert/strict';
import { meta } from '../integrations.mjs';

async function fixture(context, insights) {
  const original = globalThis.fetch;
  context.after(() => { globalThis.fetch = original; });
  globalThis.fetch = async url => {
    const path = new URL(url).pathname;
    if (path.endsWith('/insights')) return insights();
    if (path.endsWith('/media')) return Response.json({ data: [{ id: '2', media_product_type: 'REELS', timestamp: '2026-11-07T20:18:02+0000' }] });
    return Response.json({ id: '1', followers_count: 22 });
  };
  return (await meta({ metaKlusInstagramId: '1', metaKlusInstagramToken: 'fake-private-token' })).accounts.klusrekentools.instagram.reels[0];
}

test('Meta preserves permission error diagnostics and redacts the supplied token', async context => {
  const reel = await fixture(context, () => Response.json({ error: { message: 'Application does not have permission for this action fake-private-token', type: 'OAuthException', code: 10, error_subcode: 99, fbtrace_id: 'test-trace' } }, { status: 400 }));
  assert.deepEqual(reel.insightsErrorDetails, { status: 400, code: 10, subcode: 99, type: 'OAuthException', traceId: 'test-trace' });
  assert.equal(JSON.stringify(reel).includes('fake-private-token'), false);
  assert.equal(reel.views, null);
  assert.equal(reel.reach, null);
});

test('Meta treats missing Reel metrics as incomplete rather than zero', async context => {
  const reel = await fixture(context, () => Response.json({ data: [{ name: 'views', values: [{ value: 0 }] }] }));
  assert.equal(reel.views, 0);
  assert.equal(reel.reach, null);
  assert.match(reel.insightsError, /reach/);
});

test('Meta accepts complete Reel metrics including real zero values', async context => {
  const reel = await fixture(context, () => Response.json({ data: [{ name: 'views', values: [{ value: 0 }] }, { name: 'reach', values: [{ value: 0 }] }] }));
  assert.equal(reel.views, 0);
  assert.equal(reel.reach, 0);
  assert.equal(reel.insightsError, undefined);
});

test('Meta uses a dedicated Page token without the expired user token', async context => {
  const original = globalThis.fetch;
  context.after(() => { globalThis.fetch = original; });
  const paths = [];
  globalThis.fetch = async (url, options) => {
    const parsed = new URL(url);
    paths.push(parsed.pathname + parsed.search);
    assert.equal(options.headers.Authorization, 'Bearer fresh-page-token');
    if (parsed.pathname.endsWith('/insights')) {
      const name = parsed.searchParams.get('metric');
      return Response.json({ data: [{ name, values: [{ end_time: '2026-11-11T00:00:00+0000', value: 2 }] }] });
    }
    return Response.json({ id: '123', name: 'Testpagina', followers_count: 3 });
  };
  const result = await meta({ metaAccessToken: 'expired-user-token', metaKlusPageId: '123', metaKlusPageToken: 'fresh-page-token' });
  assert.equal(result.accounts.klusrekentools.facebook.followers, 3);
  assert.equal(result.accounts.klusrekentools.facebook.insights.daily[0].views, 2);
  assert.equal(paths.some(path => path.includes('access_token')), false);
  assert.equal(JSON.stringify(result).includes('fresh-page-token'), false);
});
