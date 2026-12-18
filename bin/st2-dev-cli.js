#!/usr/bin/env node
/**
 * st2-dev-cli — Zero-dependency CLI for GSTIN, Email/DMARC, LLM Markdown, and SEO audits.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditSeo, checkEmail, checkGstin, extractMarkdown } from '../src/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8'));

function printHelp() {
  console.log(`st2-dev-cli v${pkg.version} — Developer & AI-Agent Utility CLI (RapidAPI + Apify + Offline)

Usage:
  st2-dev-cli gstin <GSTIN...> [--live] [--apify] [--json]
      Offline Mod-36 checksum, state code & PAN entity decode (free locally).
      Pass --live with RAPIDAPI_KEY (IndiaBiz) or APIFY_TOKEN (bulk Actor).

  st2-dev-cli email <EMAIL...> [--live] [--apify] [--json]
      Offline syntax, typo suggestion, disposable & role check (free locally).
      Pass --live with RAPIDAPI_KEY (MailGuard) or APIFY_TOKEN for MX/SPF/DMARC.

  st2-dev-cli md <URL> [--apify] [--links] [--max-chars <n>] [--json]
      Convert webpage to clean LLM Markdown + llms.txt score via CleanMD
      RapidAPI (RAPIDAPI_KEY) or st2-website-to-llm-markdown (APIFY_TOKEN).

  st2-dev-cli seo <URL...> [--max-pages <n>] [--no-sitemap] [--json]
      Run bulk SEO meta, OpenGraph & JSON-LD schema audit via Apify (APIFY_TOKEN).

Options:
  --live            Call live RapidAPI / Apify endpoints (gstin, email)
  --apify           Prefer Apify Actor over RapidAPI
  --links           Keep outbound links in Markdown (md)
  --max-chars <n>   Max characters for Markdown output (default: 50000)
  --max-pages <n>   Max pages for SEO audit (default: 50)
  --no-sitemap      Do not auto-expand sitemap.xml URLs (seo)
  --json            Force raw JSON output
  -h, --help        Show help
  -v, --version     Show version

Environment:
  RAPIDAPI_KEY      Free/Pro key from https://swarajt2.github.io/micro-apis/
  APIFY_TOKEN       Apify API token from https://console.apify.com/
`);
}

function parseArgs(argv) {
  const positionals = [];
  const flags = {
    live: false,
    apify: false,
    links: false,
    json: false,
    help: false,
    version: false,
    expandSitemaps: true,
    maxChars: 50000,
    maxPages: 50,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') flags.help = true;
    else if (a === '-v' || a === '--version') flags.version = true;
    else if (a === '--live') flags.live = true;
    else if (a === '--apify') flags.apify = true;
    else if (a === '--links') flags.links = true;
    else if (a === '--json') flags.json = true;
    else if (a === '--no-sitemap') flags.expandSitemaps = false;
    else if (a === '--max-chars' && argv[i + 1]) flags.maxChars = Number(argv[++i]) || 50000;
    else if (a === '--max-pages' && argv[i + 1]) flags.maxPages = Number(argv[++i]) || 50;
    else if (a.startsWith('-')) throw new Error(`Unknown option: ${a}`);
    else positionals.push(a);
  }
  return { command: positionals[0] || '', targets: positionals.slice(1), flags };
}

function formatGstinPretty(res) {
  if (Array.isArray(res)) return res.map(formatGstinPretty).join('\n---\n');
  if (res.items) return JSON.stringify(res, null, 2);
  const status = res.valid ? 'VALID' : 'INVALID';
  const lines = [
    `GSTIN: ${res.gstin} [${status}] (${res.mode || res.provider || 'offline'})`,
    `  State:  ${res.state_code || '-'} — ${res.state_name || 'Unknown'}`,
    `  PAN:    ${res.pan || '-'} (${res.entity_type || 'Unknown'})`,
    `  Check:  format=${Boolean(res.format_valid)}, checksum=${Boolean(res.checksum_valid)}${res.expected_check_digit ? ` (expected ${res.expected_check_digit})` : ''}`,
  ];
  if (res.error) lines.push(`  Error:  ${res.error}`);
  return lines.join('\n');
}

function formatEmailPretty(res) {
  if (Array.isArray(res)) return res.map(formatEmailPretty).join('\n---\n');
  if (res.results || res.items) return JSON.stringify(res, null, 2);
  const lines = [
    `Email: ${res.email} [syntax=${res.valid_syntax ? 'ok' : 'invalid'}] (${res.mode || res.provider || 'offline'})`,
    `  Disposable: ${Boolean(res.is_disposable)} | Role: ${Boolean(res.is_role_account)} | Free: ${Boolean(res.is_free_provider)}`,
  ];
  if (res.did_you_mean) lines.push(`  Did you mean: ${res.did_you_mean}`);
  if (res.has_mx !== undefined) {
    lines.push(`  MX: ${res.has_mx} (${res.mail_provider || '-'}) | SPF: ${Boolean(res.spf_present)} | DMARC: ${res.dmarc_policy || 'none'}`);
  }
  const score = res.score ?? res.score_offline;
  if (score !== undefined) lines.push(`  Score: ${score}/100 | Flags: ${(res.risk_flags || []).join(', ') || 'none'}`);
  return lines.join('\n');
}

async function main() {
  const { command, targets, flags } = parseArgs(process.argv.slice(2));
  if (flags.version) {
    console.log(pkg.version);
    return;
  }
  if (flags.help || !command) {
    printHelp();
    process.exit(flags.help ? 0 : 1);
  }
  if (!targets.length) {
    console.error(`Error: missing argument for '${command}'. Run with --help for usage.`);
    process.exit(1);
  }

  if (command === 'gstin') {
    const input = targets.length === 1 ? targets[0] : targets;
    const result = await checkGstin(input, { live: flags.live, useApify: flags.apify });
    console.log(flags.json ? JSON.stringify(result, null, 2) : formatGstinPretty(result));
    if (!Array.isArray(result) && result.valid === false) process.exitCode = 2;
    return;
  }

  if (command === 'email') {
    const input = targets.length === 1 ? targets[0] : targets;
    const result = await checkEmail(input, { live: flags.live, useApify: flags.apify });
    console.log(flags.json ? JSON.stringify(result, null, 2) : formatEmailPretty(result));
    if (!Array.isArray(result) && result.valid_syntax === false) process.exitCode = 2;
    return;
  }

  if (command === 'md') {
    const result = await extractMarkdown(targets[0], {
      useApify: flags.apify,
      includeLinks: flags.links,
      maxChars: flags.maxChars,
    });
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (command === 'seo') {
    const result = await auditSeo(targets, {
      expandSitemaps: flags.expandSitemaps,
      maxPages: flags.maxPages,
    });
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.error(`Unknown command '${command}'. Run 'st2-dev-cli --help'.`);
  process.exit(1);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
