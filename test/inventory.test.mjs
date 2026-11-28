import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { appInventory } from '../app-inventory.mjs';
import { checkWebsite } from '../integrations.mjs';

test('a Flutter version or translation change is picked up from disk on the next scan', context => {
  const workspace = mkdtempSync(join(tmpdir(), 'app-locales-'));
  context.after(() => rmSync(workspace, { recursive: true }));
  mkdirSync(join(workspace, 'lib/l10n'), { recursive: true });
  writeFileSync(join(workspace, 'pubspec.yaml'), 'version: 1.2.3+4');
  const run = () => appInventory({ workspaces: [workspace] })[0];
  assert.equal(run().version, '1.2.3+4');
  writeFileSync(join(workspace, 'lib/l10n/app_de.arb'), '{}');
  assert.deepEqual(run().languages, ['de']);
});

test('homepage languages refresh from the live page and stay on the project origin', async context => {
  context.mock.method(globalThis, 'fetch', async (url, options) => options.method === 'HEAD' ? new Response(null) : new Response('<html lang="en"><head><link href="/nl/" hreflang="nl"><link hreflang="de" href="https://other.example/">'));
  const result = await checkWebsite({ url: 'https://site.example/', domain: 'site.example' });
  assert.deepEqual(result.locales, { en: 'https://site.example/', nl: 'https://site.example/nl/' });
});
