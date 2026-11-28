import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { dateRange, shopify, bol, imap, google, checkWebsite, askAI } from '../integrations.mjs';
import { parseConversation, conversationChunks, projectFor, redact, validateEndpoint } from '../logger-bridge.mjs';

test('uses 28 complete UTC days across month and leap boundaries', () => {
  assert.deepEqual(dateRange(28, new Date('2026-11-08T01:00:00Z')), { start: '2026-10-11', end: '2026-11-07' });
  assert.deepEqual(dateRange(2, new Date('2024-03-01T01:00:00Z')), { start: '2024-02-28', end: '2024-02-29' });
});

test('unconfigured connectors return no invented values', async () => {
  assert.equal(await shopify({}), null);
  assert.equal(await bol({}), null);
  assert.equal(await google({}), null);
  assert.equal(await imap({}), null);
});

test('Google reports the exact Search Console permission error and returns dated history', async context => {
  const previous = globalThis.fetch;
  context.after(() => { globalThis.fetch = previous; });
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const config = { googleServiceAccount: JSON.stringify({ client_email: 'readonly@example.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) }) };
  const projectList = [{ id: 'example', name: 'Example', url: 'https://example.test/', websites: [{ domain: 'example.test', url: 'https://example.test/' }] }];
  let queryCalls = 0;
  globalThis.fetch = async (url, options) => {
    if (url === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: 'test-access-token' });
    assert.equal(options.headers.Authorization, 'Bearer test-access-token');
    if (url === 'https://www.googleapis.com/webmasters/v3/sites') return Response.json({ siteEntry: [{ siteUrl: 'https://example.test/' }] });
    if (url.includes('/searchAnalytics/query')) {
      queryCalls += 1;
      if (queryCalls === 1) return Response.json({ error: { message: 'User does not have sufficient permission for site https://example.test/.' } }, { status: 403 });
      return Response.json({ rows: [{ keys: ['2026-10-20'], clicks: 7, impressions: 90 }, { keys: ['2026-10-21'], clicks: 9, impressions: 100 }] });
    }
    throw new Error('Unexpected test request');
  };
  const result = await google(config, projectList);
  assert.match(result.sites.example.searchError, /^Search Console: Google HTTP 403: User does not have sufficient permission/);
  assert.deepEqual(result.sites.example['analytics']?.daily || [], []);
  assert.equal(result.sites.example.search, undefined);
  // A second independent property demonstrates successful daily history parsing.
  const secondProject = [{ ...projectList[0], id: 'example-two', url: 'https://example.test/', websites: [{ domain: 'example.test', url: 'https://example.test/' }] }];
  queryCalls = 1;
  const history = await google(config, secondProject);
  assert.deepEqual(history.sites['example-two'].search.history, [
    { date: '2026-10-20', clicks: 7, impressions: 90 },
    { date: '2026-10-21', clicks: 9, impressions: 100 }
  ]);
  assert.equal(history.sites['example-two'].search.historyRange.start.length, 10);
});

test('Shopify paginates, excludes unpaid/cancelled orders and preserves currency', async context => {
  const previous = globalThis.fetch;
  context.after(() => { globalThis.fetch = previous; });
  const order = (id, price, status = 'PAID', cancelledAt = null) => ({ id, createdAt: '2026-11-01T10:00:00Z', cancelledAt, displayFinancialStatus: status, currentTotalPriceSet: { shopMoney: { amount: price, currencyCode: 'EUR' } } });
  let calls = 0;
  globalThis.fetch = async (url, options) => {
    calls += 1;
    assert.match(url, /^https:\/\/example\.myshopify\.com\//);
    assert.equal(options.redirect, 'error');
    if (JSON.parse(options.body).variables.filter === 'status:open -fulfillment_status:fulfilled') return Response.json({ data: { orders: { nodes: [order('open-1','15')], pageInfo: { hasNextPage: false } } } });
    return Response.json({ data: { orders: { nodes: calls === 1 ? [order('1', '25.50'), order('2', '50', 'PENDING'), order('3', '70', 'PAID', 'cancelled')] : [order('4', '10.00')], pageInfo: { hasNextPage: calls === 1, endCursor: 'next' } } } });
  };
  const result = await shopify({ shopifyDomain: 'example.myshopify.com', shopifyToken: 'fake-test-token' });
  assert.equal(calls, 3);
  assert.equal(result.openOrders, 1);
  assert.deepEqual(result.openOrderIds, ['open-1']);
  assert.equal(result.range.end, new Date().toISOString().slice(0,10));
  assert.equal(result.revenue, 35.5);
  assert.equal(result.orders, 2);
  assert.equal(result.currency, 'EUR');
});

test('Shopify rejects unexpected domains before network access', async () => {
  await assert.rejects(shopify({ shopifyDomain: '127.0.0.1', shopifyToken: 'fake' }), /myshopify/);
});

test('website checks use HEAD, do not follow redirects, and classify HTTP 503', async context => {
  const previous = globalThis.fetch;
  context.after(() => { globalThis.fetch = previous; });
  globalThis.fetch = async (url, options) => { assert.equal(options.method, 'HEAD'); assert.equal(options.redirect, 'manual'); return new Response('', { status: 503 }); };
  assert.equal((await checkWebsite({ url: 'https://example.test' })).online, false);
});

test('OpenAI requests disable storage and cap output', async context => {
  const previous = globalThis.fetch;
  context.after(() => { globalThis.fetch = previous; });
  globalThis.fetch = async (url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(body.store, false);
    assert.equal(body.max_output_tokens, 1000);
    return Response.json({ output: [{ content: [{ type: 'output_text', text: 'Feiten: geen gegevens.' }] }] });
  };
  assert.equal(await askAI({ aiProvider: 'openai', aiModel: 'test-model', aiKey: 'fake' }, 'Wat nu?', {}), 'Feiten: geen gegevens.');
});

test('Claude requests use the Messages endpoint and a bounded response', async context => {
  const previous = globalThis.fetch;
  context.after(() => { globalThis.fetch = previous; });
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://api.anthropic.com/v1/messages');
    assert.equal(JSON.parse(options.body).max_tokens, 1000);
    return Response.json({ content: [{ type: 'text', text: 'Voorstel: eerst verbinden.' }] });
  };
  assert.equal(await askAI({ aiProvider: 'anthropic', aiModel: 'test-model', aiKey: 'fake' }, 'Wat nu?', {}), 'Voorstel: eerst verbinden.');
});

test('Codex parser includes only user-visible conversation and excludes reasoning/tools', () => {
  const rows = [
    { type: 'response_item', payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text: 'Onderzoek de ALUVIO-webshop.' }] } },
    { type: 'response_item', payload: { type: 'message', role: 'assistant', channel: 'analysis', content: [{ type: 'output_text', text: 'PRIVATE REASONING' }] } },
    { type: 'response_item', payload: { type: 'message', role: 'assistant', channel: 'final', content: [{ type: 'output_text', text: 'Dit is een voorstel, nog niet uitgevoerd.' }] } },
    { type: 'response_item', payload: { type: 'function_call_output', output: 'SECRET TOOL OUTPUT' } },
    { type: 'response_item', payload: { type: 'message', role: 'developer', content: [{ type: 'text', text: 'SYSTEM INSTRUCTIONS' }] } }
  ];
  const messages = parseConversation(rows.map(JSON.stringify).join('\n'), 'Codex');
  assert.equal(messages.length, 2);
  assert.equal(JSON.stringify(messages).includes('PRIVATE'), false);
  assert.equal(JSON.stringify(messages).includes('SECRET TOOL'), false);
});

test('Claude Code parser excludes tool and thinking blocks', () => {
  const record = { type: 'assistant', message: { role: 'assistant', content: [{ type: 'thinking', thinking: 'PRIVATE' }, { type: 'text', text: 'Publiek antwoord.' }, { type: 'tool_use', input: { password: 'SECRET' } }] } };
  assert.equal(parseConversation(JSON.stringify(record), 'Claude Code')[0].text, 'Publiek antwoord.');
});

test('chat chunks preserve all user-visible text instead of keeping only the tail', () => {
  const messages = [{ role: 'user', text: 'A'.repeat(71000), at: '' }];
  const chunks = conversationChunks(messages);
  assert.equal(chunks.length, 8);
  assert.ok(chunks.every(chunk => chunk.length <= 10000));
  assert.equal(chunks.join('').match(/A/g).length, 71000);
});

test('Gemini uses the paid opt-in, default Flash-Lite model, header key and bounded output', async context => {
  const previous = globalThis.fetch;
  context.after(() => { globalThis.fetch = previous; });
  let calls = 0;
  globalThis.fetch = async (url, options) => {
    calls += 1;
    assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');
    assert.equal(options.headers['x-goog-api-key'], 'fake-google-key');
    assert.equal(url.includes('fake-google-key'), false);
    const body = JSON.parse(options.body);
    assert.equal(body.generationConfig.maxOutputTokens, 4000);
    assert.equal(body.contents[0].role, 'user');
    assert.ok(body.systemInstruction.parts[0].text.includes('Feiten'));
    return Response.json({ candidates: [{ content: { parts: [{ text: 'Private thought', thought: true }, { text: 'Feiten: geen cijfers.' }] } }] });
  };
  await assert.rejects(askAI({ aiProvider: 'gemini', aiKey: 'fake-google-key' }, 'Vraag', {}), /betaalde API/);
  assert.equal(calls, 0);
  assert.equal(await askAI({ aiProvider: 'gemini', aiKey: 'fake-google-key', aiGeminiPaid: 'ja' }, 'Vraag', {}), 'Feiten: geen cijfers.');
  assert.equal(calls, 1);
});

test('Gemini respects an explicit model and fails without falling back if no text is returned', async context => {
  const previous = globalThis.fetch;
  context.after(() => { globalThis.fetch = previous; });
  let calls = 0;
  globalThis.fetch = async url => {
    calls += 1;
    assert.match(url, /models\/gemini-custom:generateContent$/);
    return Response.json({ candidates: [] });
  };
  await assert.rejects(askAI({ aiProvider: 'gemini', aiModel: 'gemini-custom', aiKey: 'fake', aiGeminiPaid: 'ja' }, 'Vraag', {}), /geen tekst/);
  assert.equal(calls, 1);
});

test('bounded chunks keep all text and do not split emoji surrogate pairs', () => {
  const messages = [{ role: 'user', text: 'A'.repeat(9989) + '🏡'.repeat(15), at: '' }];
  const chunks = conversationChunks(messages);
  assert.ok(chunks.every(chunk => chunk.length <= 10000));
  assert.equal(chunks.join(''), 'GEBRUIKER\n' + messages[0].text + '\n\n');
  for (const chunk of chunks) assert.equal(Buffer.from(chunk).toString(), chunk);
  assert.throws(() => conversationChunks(messages, 30000), /10.000/);
});

test('common secrets are redacted, but ordinary project text is preserved', () => {
  const result = redact('ALUVIO api_key=sk-abcdefgh1234567890abcdef password=supersecret Telegram 12345678:abcdefghijklmnopqrstuvwx12345678');
  assert.equal(result.includes('supersecret'), false);
  assert.equal(result.includes('sk-abcdef'), false);
  assert.match(result, /ALUVIO/);
});

test('ambiguous projects are never guessed as one specific project', () => {
  assert.equal(projectFor('ALUVIO voorraad'), 'aluvio');
  assert.equal(projectFor('FilesToNAS bug'), 'nas');
  assert.equal(projectFor('ALUVIO en klusrekentools'), 'overig');
  assert.equal(projectFor('Een onbekend project'), 'overig');
});

test('logger permits local HTTP but refuses public plaintext and embedded secrets', () => {
  assert.equal(validateEndpoint('http://192.168.1.50:3080'), 'http://192.168.1.50:3080');
  assert.equal(validateEndpoint('https://dashboard.example.test'), 'https://dashboard.example.test');
  assert.throws(() => validateEndpoint('http://public.example.test'));
  assert.throws(() => validateEndpoint('http://10.attacker.example.test'));
  assert.throws(() => validateEndpoint('https://name:password@example.test'));
  assert.throws(() => validateEndpoint('https://example.test/?token=secret'));
});
