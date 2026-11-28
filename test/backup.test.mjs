import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

test('NAS install and backup shell scripts have valid Bash syntax', context => {
  const bash = process.platform === 'win32' ? join(process.env.ProgramFiles || 'C:/Program Files', 'Git', 'bin', 'bash.exe') : '/bin/bash';
  if (!existsSync(bash)) { context.skip('Bash is niet beschikbaar voor de syntaxcontrole.'); return; }
  for (const name of ['installeren.sh', 'backup.sh']) {
    execFileSync(bash, ['-n', fileURLToPath(new URL('../' + name, import.meta.url))], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  }
});

test('scheduled backup has locking, refuses system/same-filesystem targets and restores only the original running service', () => {
  const script = readFileSync(new URL('../backup.sh', import.meta.url), 'utf8');
  assert.match(script, /flock -n 9/);
  assert.match(script, /\[ "\$source_uuid" = "\$destination_uuid" \]/);
  assert.match(script, /\[ "\$destination_uuid" = "\$system_uuid" \]/);
  assert.match(script, /trap restore_service EXIT/);
  assert.match(script, /if \[ "\$was_running" = 1 \]; then docker compose -p projectcontrol start dashboard/);
  assert.match(script, /tar -czf "\$temporary" -- data \.env projects\.json compose\.yaml package\.json/);
  assert.ok(script.indexOf('mv -- "$temporary" "$archive"') > script.indexOf('tar -czf'));
  assert.equal(script.includes('docker system prune'), false);
});
