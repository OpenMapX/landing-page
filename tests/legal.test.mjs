import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

function build(t, values) {
  const out = mkdtempSync(join('.astro', 'landing-legal-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  const env = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' };
  const names = readFileSync('.env.example', 'utf8').matchAll(/^PUBLIC_LEGAL_(\w+)=/gm);
  for (const [, name] of names) env['PUBLIC_LEGAL_' + name] = values[name] ?? '';
  execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', out], { env });
  return path => new JSDOM(readFileSync(join(out, path, 'index.html'), 'utf8')).window.document.querySelector('main');
}

test('blank inputs keep obvious placeholders and omit unconfigured hosting', t => {
  const page = build(t, { HOSTING_LOCATIONS: 'LOCATION_ONLY' });
  assert.match(page('imprint').textContent, /set PUBLIC_LEGAL_NAME/);
  assert.match(page('imprint').textContent, /set PUBLIC_LEGAL_RESPONSIBLE/);
  assert.match(page('terms').textContent, /Germany/);
  assert.match(page('privacy-policy').textContent, /after 30 days/);
  assert.doesNotMatch(page('privacy-policy').textContent, /LOCATION_ONLY|The hosting provider is/);
  assert.ok(page('trademark').querySelector('a[href="mailto:trademark@openmapx.org"]'));
  assert.ok(page('imprint').querySelector('a[href="mailto:hello@openmapx.org"]'));
  assert.ok(page('privacy-policy').querySelector('a[href="mailto:privacy@openmapx.org"]'));
});

test('all public legal inputs reach the appropriate pages as escaped text', t => {
  const page = build(t, {
    NAME: 'NAME & <test-only>', STREET: 'STREET', POSTAL_CODE: 'POSTCODE', CITY: 'CITY',
    COUNTRY: 'COUNTRY', RESPONSIBLE: 'RESPONSIBLE', JURISDICTION: 'JURISDICTION',
    EMAIL: 'test@example.invalid', PRIVACY_EMAIL: 'policy@example.invalid',
    TRADEMARK_EMAIL: 'marks@example.invalid', LOG_RETENTION_DAYS: '17',
    HOSTING_PROVIDER: 'TEST_HOST', HOSTING_LOCATIONS: 'TEST_LOCATION',
  });
  const privacy = page('privacy-policy');
  const imprint = page('imprint');
  for (const doc of [imprint, privacy]) {
    assert.equal(doc.querySelector('test-only'), null);
    for (const text of ['NAME & <test-only>', 'STREET', 'POSTCODE', 'CITY', 'COUNTRY']) {
      assert.ok(doc.textContent.includes(text), text);
    }
  }
  assert.match(imprint.textContent, /RESPONSIBLE/);
  assert.match(privacy.textContent, /after 17 days/);
  assert.match(privacy.textContent, /privacy policy\s+covering accounts/);
  assert.match(privacy.textContent, /TEST_HOST\.\s+The hosting locations are TEST_LOCATION\./);
  assert.match(page('terms').textContent, /laws of JURISDICTION/);
  assert.ok(privacy.querySelector('a[href="mailto:policy@example.invalid"]'));
  assert.ok(page('terms').querySelector('a[href="mailto:test@example.invalid"]'));
  assert.ok(page('trademark').querySelector('a[href="mailto:marks@example.invalid"]'));
  assert.doesNotMatch(page('').textContent, /test-only|TEST_HOST|example.invalid/);
});
