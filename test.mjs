import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  auditSeo,
  checkEmail,
  checkGstin,
  computeGstinCheckDigit,
  computeLlmsTxtScore,
  extractMarkdown,
  validateEmailOffline,
  validateGstinOffline,
  validatePan,
} from './src/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CLI_PATH = join(__dirname, 'bin', 'st2-dev-cli.js');

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS: ${name}`);
}

function mockFetch(routes) {
  return async (url, init = {}) => {
    const u = String(url);
    for (const [pattern, handler] of routes) {
      if (u.includes(pattern)) {
        const body = init.body ? JSON.parse(init.body) : null;
        const result = await handler({ url: u, init, body });
        return {
          ok: (result.status || 200) < 400,
          status: result.status || 200,
          text: async () => JSON.stringify(result.json),
        };
      }
    }
    throw new Error(`Unexpected mockFetch URL: ${u}`);
  };
}

await test('GSTIN valid Mod-36 offline check (27AAPFU0939F1ZV)', () => {
  const res = validateGstinOffline('27AAPFU0939F1ZV');
  assert.equal(res.valid, true);
  assert.equal(res.checksum_valid, true);
  assert.equal(res.state_code, '27');
  assert.equal(res.state_name, 'Maharashtra');
  assert.equal(res.pan, 'AAPFU0939F');
  assert.equal(res.entity_type, 'Partnership Firm / LLP');
  assert.equal(computeGstinCheckDigit('27AAPFU0939F1Z'), 'V');
});

await test('GSTIN invalid checksum rejected offline', () => {
  const res = validateGstinOffline('27AAPFU0939F1ZA');
  assert.equal(res.format_valid, true);
  assert.equal(res.checksum_valid, false);
  assert.equal(res.valid, false);
  assert.equal(res.expected_check_digit, 'V');
});

await test('GSTIN invalid format rejected offline', () => {
  const res = validateGstinOffline('INVALID123');
  assert.equal(res.valid, false);
  assert.equal(res.format_valid, false);
});

await test('PAN entity decoding', () => {
  const p = validatePan('AABCU9603R');
  assert.equal(p.valid, true);
  assert.equal(p.entity_type, 'Company');
});

await test('Email offline checks (typo, disposable, role, valid)', () => {
  const typo = validateEmailOffline('alice@gmial.com');
  assert.equal(typo.valid_syntax, true);
  assert.equal(typo.did_you_mean, 'alice@gmail.com');
  assert.ok(typo.risk_flags.includes('probable_typo'));

  const disp = validateEmailOffline('test@mailinator.com');
  assert.equal(disp.is_disposable, true);
  assert.ok(disp.risk_flags.includes('disposable_domain'));

  const role = validateEmailOffline('support@stripe.com');
  assert.equal(role.is_role_account, true);
  assert.equal(role.is_free_provider, false);

  const bad = validateEmailOffline('not-an-email');
  assert.equal(bad.valid_syntax, false);
});

await test('Live GSTIN via RapidAPI IndiaBiz mock', async () => {
  const fetchImpl = mockFetch([
    [
      'indiabiz-gstin-pan-ifsc-upi-utility.p.rapidapi.com/v1/gstin',
      ({ init }) => {
        assert.equal(init.headers['X-RapidAPI-Key'], 'rk_test');
        return { json: { valid: true, gstin: '27AAPFU0939F1ZV', state_name: 'Maharashtra' } };
      },
    ],
  ]);
  const res = await checkGstin('27AAPFU0939F1ZV', { live: true, rapidApiKey: 'rk_test', fetchImpl });
  assert.equal(res.provider, 'rapidapi');
  assert.equal(res.valid, true);
});

await test('Live bulk GSTIN via Apify Actor mock', async () => {
  const fetchImpl = mockFetch([
    [
      'swarajt2~st2-indiabiz-bulk-validator/run-sync-get-dataset-items',
      ({ body, init }) => {
        assert.equal(init.headers.Authorization, 'Bearer ap_test');
        assert.deepEqual(body.gstins, ['27AAPFU0939F1ZV', '29ABCDE1234F1Z5']);
        return { json: [{ gstin: '27AAPFU0939F1ZV', valid: true }] };
      },
    ],
  ]);
  const res = await checkGstin(['27AAPFU0939F1ZV', '29ABCDE1234F1Z5'], {
    live: true,
    apifyToken: 'ap_test',
    fetchImpl,
  });
  assert.equal(res.provider, 'apify');
  assert.equal(res.items.length, 1);
});

await test('Live Email MX/SPF/DMARC via MailGuard RapidAPI mock', async () => {
  const fetchImpl = mockFetch([
    [
      'mailguard-email-domain-hygiene.p.rapidapi.com/v1/verify',
      () => ({ json: { email: 'founder@stripe.com', has_mx: true, spf_present: true, dmarc_policy: 'reject', score: 100 } }),
    ],
  ]);
  const res = await checkEmail('founder@stripe.com', { live: true, rapidApiKey: 'rk_test', fetchImpl });
  assert.equal(res.provider, 'rapidapi');
  assert.equal(res.dmarc_policy, 'reject');
  assert.equal(res.score, 100);
});

await test('Markdown + llms.txt score via CleanMD RapidAPI mock', async () => {
  const fetchImpl = mockFetch([
    [
      'cleanmd-website-to-llm-markdown.p.rapidapi.com/v1/extract',
      () => ({ json: { title: 'Example', markdown: '# Hello', estimated_tokens: 12 } }),
    ],
    [
      'cleanmd-website-to-llm-markdown.p.rapidapi.com/v1/ai-readiness',
      () => ({
        json: {
          llms_txt: { present: true },
          sitemap_xml: { present: true },
          robots_txt: { present: true, ai_bots: { GPTBot: 'allowed' } },
        },
      }),
    ],
  ]);
  const res = await extractMarkdown('https://example.com', { rapidApiKey: 'rk_test', fetchImpl });
  assert.equal(res.provider, 'rapidapi');
  assert.equal(res.markdown, '# Hello');
  assert.equal(res.llms_txt_score, 100);
});

await test('computeLlmsTxtScore helper handles partial signals', () => {
  assert.equal(computeLlmsTxtScore({ llms_txt: { present: true }, sitemap_xml: { present: false } }), 50);
  assert.equal(computeLlmsTxtScore({ ai_readiness_score: 85 }), 85);
});

await test('SEO Audit via Apify st2-bulk-seo-meta-schema-auditor mock', async () => {
  const fetchImpl = mockFetch([
    [
      'swarajt2~st2-bulk-seo-meta-schema-auditor/run-sync-get-dataset-items',
      ({ body }) => {
        assert.deepEqual(body.urls, ['https://example.com']);
        return { json: [{ url: 'https://example.com', seo_score: 92 }] };
      },
    ],
  ]);
  const res = await auditSeo('https://example.com', { apifyToken: 'ap_test', fetchImpl });
  assert.equal(res.provider, 'apify');
  assert.equal(res.count, 1);
  assert.equal(res.items[0].seo_score, 92);
});

await test('CLI smoke tests (gstin offline, email offline, --help)', () => {
  const out = execFileSync(process.execPath, [CLI_PATH, 'gstin', '27AAPFU0939F1ZV'], { encoding: 'utf8' });
  assert.match(out, /VALID/);
  assert.match(out, /Maharashtra/);

  const emailJson = execFileSync(process.execPath, [CLI_PATH, 'email', 'user@gmial.com', '--json'], { encoding: 'utf8' });
  const parsed = JSON.parse(emailJson);
  assert.equal(parsed.did_you_mean, 'user@gmail.com');

  const help = execFileSync(process.execPath, [CLI_PATH, '--help'], { encoding: 'utf8' });
  assert.match(help, /st2-dev-cli/);
});

console.log(`\nAll ${passed} tests passed!`);
