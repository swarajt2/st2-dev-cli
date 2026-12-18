# st2-dev-cli

Zero-dependency Node.js (`>=18`) CLI and ESM SDK for Indian GSTIN validation, email deliverability hygiene (MX/SPF/DMARC), LLM-ready Markdown extraction (`llms.txt` scoring), and bulk SEO audits.

Works **100% offline** for Mod-36 GSTIN verification & email syntax/typo/disposable checks, and connects to ST2's **RapidAPI Edge Micro-APIs** (`RAPIDAPI_KEY`) and **Apify Actors** (`APIFY_TOKEN`) for live enrichment and bulk workloads.

## Install & Quick Start

```bash
# Run directly with npx (no install needed)
npx -y st2-dev-cli gstin 27AAPFU0939F1ZV
npx -y st2-dev-cli email founder@gmial.com

# Or install globally / as a project dependency
npm install -g st2-dev-cli
npm install st2-dev-cli
```

## CLI Usage

### 1. Indian GSTIN Validation (`gstin`)

Free offline Mod-36 check-digit verification, state code decoding, and embedded PAN entity classification:

```bash
npx -y st2-dev-cli gstin 27AAPFU0939F1ZV
npx -y st2-dev-cli gstin 27AAPFU0939F1ZV --json
```

Pass `--live` with `RAPIDAPI_KEY` ([IndiaBiz API](https://rapidapi.com/Swaraj--Gx_iIxN-/api/indiabiz-gstin-pan-ifsc-upi-utility)) or `APIFY_TOKEN` ([st2-indiabiz-bulk-validator](https://apify.com/swarajt2/st2-indiabiz-bulk-validator)) for live / bulk validation:

```bash
RAPIDAPI_KEY=your_key npx -y st2-dev-cli gstin 27AAPFU0939F1ZV --live
APIFY_TOKEN=your_token npx -y st2-dev-cli gstin 27AAPFU0939F1ZV 29AABCU9603R1ZM --live --apify
```

### 2. Email Hygiene & MX/SPF/DMARC (`email`)

Free offline syntax, domain typo (`gmial.com` -> `gmail.com`), disposable domain, and role-prefix detection:

```bash
npx -y st2-dev-cli email founder@gmial.com
npx -y st2-dev-cli email test@mailinator.com --json
```

Pass `--live` with `RAPIDAPI_KEY` ([MailGuard API](https://rapidapi.com/Swaraj--Gx_iIxN-/api/mailguard-email-domain-hygiene)) or `APIFY_TOKEN` ([st2-email-domain-enricher](https://apify.com/swarajt2/st2-email-domain-enricher)) for live DNS MX, SPF, DMARC policy, and 0–100 deliverability score:

```bash
RAPIDAPI_KEY=your_key npx -y st2-dev-cli email founder@stripe.com --live
```

### 3. Website-to-LLM Markdown & `llms.txt` Score (`md`)

Extracts clean LLM-ready Markdown, OpenGraph/JSON-LD metadata, token estimates, and computes a `0–100` `llms.txt` AI-readiness score via [CleanMD RapidAPI](https://rapidapi.com/Swaraj--Gx_iIxN-/api/cleanmd-website-to-llm-markdown) (`RAPIDAPI_KEY`) or [st2-website-to-llm-markdown](https://apify.com/swarajt2/st2-website-to-llm-markdown) (`APIFY_TOKEN`):

```bash
RAPIDAPI_KEY=your_key npx -y st2-dev-cli md https://swarajt2.github.io/micro-apis/
APIFY_TOKEN=your_token npx -y st2-dev-cli md https://example.com --apify
```

### 4. Bulk SEO Meta & Schema Audit (`seo`)

Runs [st2-bulk-seo-meta-schema-auditor](https://apify.com/swarajt2/st2-bulk-seo-meta-schema-auditor) (`APIFY_TOKEN`) on URLs or `sitemap.xml` feeds:

```bash
APIFY_TOKEN=your_token npx -y st2-dev-cli seo https://example.com/sitemap.xml --max-pages 25
```

## ESM Library Usage

```js
import {
  validateGstinOffline,
  validateEmailOffline,
  checkGstin,
  checkEmail,
  extractMarkdown,
  auditSeo,
} from 'st2-dev-cli';

// Offline (zero network, zero keys)
const gst = validateGstinOffline('27AAPFU0939F1ZV');
// => { valid: true, state_code: '27', state_name: 'Maharashtra', entity_type: 'Partnership Firm / LLP', ... }

const mail = validateEmailOffline('alice@gmial.com');
// => { valid_syntax: true, did_you_mean: 'alice@gmail.com', risk_flags: ['probable_typo'], ... }

// Live RapidAPI / Apify
const md = await extractMarkdown('https://example.com', {
  rapidApiKey: process.env.RAPIDAPI_KEY,
});
console.log(md.llms_txt_score, md.markdown);
```

## API Keys (Free Tiers Available)

- **RapidAPI Edge Micro-APIs** (100 free req/mo each): https://swarajt2.github.io/micro-apis/
- **Apify Store Actors**: https://apify.com/swarajt2
- **MCP Server**: `npx -y st2-mcp-server` ([st2-mcp-server](https://www.npmjs.com/package/st2-mcp-server))

## License

MIT — ST2 (`swarajt2`)
