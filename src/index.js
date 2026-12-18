/**
 * st2-dev-cli — Zero-dependency Node.js >=18 ESM SDK & CLI for:
 * - Offline Mod-36 Indian GSTIN checksum & state code validation (+ live IndiaBiz RapidAPI / Apify bulk)
 * - Offline email syntax/typo/disposable domain check (+ live MailGuard MX/SPF/DMARC RapidAPI / Apify)
 * - CleanMD Website-to-LLM Markdown & llms.txt score (RapidAPI or Apify)
 * - Bulk SEO meta & JSON-LD schema audit (Apify)
 */

export const APIFY_BASE = 'https://api.apify.com/v2';

export const RAPIDAPI_HOSTS = {
  cleanmd: 'cleanmd-website-to-llm-markdown.p.rapidapi.com',
  mailguard: 'mailguard-email-domain-hygiene.p.rapidapi.com',
  indiabiz: 'indiabiz-gstin-pan-ifsc-upi-utility.p.rapidapi.com',
};

export const APIFY_ACTORS = {
  cleanmd: 'swarajt2~st2-website-to-llm-markdown',
  mailguard: 'swarajt2~st2-email-domain-enricher',
  indiabiz: 'swarajt2~st2-indiabiz-bulk-validator',
  seo: 'swarajt2~st2-bulk-seo-meta-schema-auditor',
};

export const INDIAN_STATES = {
  '01': 'Jammu and Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '25': 'Daman and Diu',
  '26': 'Dadra and Nagar Haveli and Daman and Diu',
  '27': 'Maharashtra',
  '28': 'Andhra Pradesh (Old)',
  '29': 'Karnataka',
  '30': 'Goa',
  '31': 'Lakshadweep',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '35': 'Andaman and Nicobar Islands',
  '36': 'Telangana',
  '37': 'Andhra Pradesh',
  '38': 'Ladakh',
  '97': 'Other Territory',
  '99': 'Centre Jurisdiction',
};

export const PAN_ENTITY_TYPES = {
  P: 'Individual / Proprietorship',
  C: 'Company',
  H: 'Hindu Undivided Family (HUF)',
  F: 'Partnership Firm / LLP',
  A: 'Association of Persons (AOP)',
  T: 'Trust',
  B: 'Body of Individuals (BOI)',
  L: 'Local Authority',
  J: 'Artificial Juridical Person',
  G: 'Government',
};

const GSTIN_CHARSET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const DISPOSABLE_DOMAINS = new Set([
  '10minutemail.com', '10minutemail.net', '10minmail.com', '20minutemail.com', '33mail.com',
  'anonaddy.com', 'anonaddy.me', 'burnermail.io', 'crazymailing.com', 'discard.email',
  'discardmail.com', 'dispostable.com', 'dropmail.me', 'emailondeck.com', 'fakeinbox.com',
  'fakemail.net', 'fakemailgenerator.com', 'getairmail.com', 'getnada.com', 'grr.la',
  'guerrillamail.biz', 'guerrillamail.com', 'guerrillamail.de', 'guerrillamail.net', 'guerrillamail.org',
  'guerrillamailblock.com', 'harakirimail.com', 'inboxbear.com', 'incognitomail.org', 'jetable.org',
  'mailcatch.com', 'maildrop.cc', 'mailforspam.com', 'mailinator.com', 'mailinator.net',
  'mailnesia.com', 'mailnull.com', 'mailsac.com', 'mintemail.com', 'moakt.com', 'mohmal.com',
  'mytemp.email', 'nada.email', 'nowmymail.com', 'owlpic.com', 'pokemail.net', 'put2.net',
  'sharklasers.com', 'spam4.me', 'spambox.us', 'spamex.com', 'spamfree24.org', 'spamgourmet.com',
  'spamhereplease.com', 'spamhole.com', 'spaml.com', 'temp-mail.io', 'temp-mail.org', 'tempail.com',
  'tempmail.com', 'tempmail.de', 'tempmail.net', 'tempmail.ninja', 'tempmailaddress.com',
  'tempmailo.com', 'tempr.email', 'throwawaymail.com', 'tmpmail.net', 'tmpmail.org',
  'trashmail.com', 'trashmail.de', 'trashmail.me', 'trashmail.net', 'wegwerfmail.de',
  'yopmail.com', 'yopmail.fr', 'yopmail.net', 'mail.tm', 'guerrillamail.info',
]);

const FREE_PROVIDERS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.in', 'yahoo.co.uk', 'ymail.com',
  'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'icloud.com', 'me.com', 'mac.com',
  'aol.com', 'proton.me', 'protonmail.com', 'zoho.com', 'gmx.com', 'gmx.net', 'mail.com',
  'yandex.com', 'yandex.ru', 'rediffmail.com', 'fastmail.com', 'tutanota.com', 'tuta.io',
]);

const ROLE_PREFIXES = new Set([
  'admin', 'administrator', 'billing', 'careers', 'contact', 'customerservice', 'dev', 'devops',
  'finance', 'hello', 'help', 'helpdesk', 'hr', 'info', 'inquiries', 'jobs', 'legal', 'mail',
  'marketing', 'media', 'news', 'newsletter', 'no-reply', 'noreply', 'office', 'ops', 'orders',
  'partners', 'postmaster', 'press', 'privacy', 'root', 'sales', 'security', 'service', 'spam',
  'staff', 'support', 'sysadmin', 'team', 'tech', 'unsubscribe', 'webmaster',
]);

const DOMAIN_TYPOS = {
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'outlook.con': 'outlook.com',
  'hotmial.com': 'hotmail.com',
  'hotmai.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
  'icloud.con': 'icloud.com',
  'icoud.com': 'icloud.com',
  'protonmial.com': 'protonmail.com',
};

/**
 * Compute the Mod-36 GSTIN check digit for the first 14 characters.
 * @param {string} first14
 * @returns {string | null}
 */
export function computeGstinCheckDigit(first14) {
  const s = String(first14 || '').toUpperCase();
  if (s.length !== 14) return null;
  let factor = 1;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const codePoint = GSTIN_CHARSET.indexOf(s[i]);
    if (codePoint === -1) return null;
    const addend = factor * codePoint;
    factor = factor === 2 ? 1 : 2;
    sum += Math.floor(addend / 36) + (addend % 36);
  }
  const rem = sum % 36;
  const checkCode = (36 - rem) % 36;
  return GSTIN_CHARSET[checkCode];
}

/**
 * Validate a 10-character Indian PAN and decode its holder entity type.
 * @param {string} raw
 */
export function validatePan(raw) {
  const pan = String(raw || '').trim().toUpperCase();
  const formatValid = /^[A-Z]{3}[PCHFATBLJG][A-Z]\d{4}[A-Z]$/.test(pan);
  if (!formatValid) {
    return { valid: false, pan, error: 'Invalid PAN format (expected 10 chars, e.g. AAPFU0939F)' };
  }
  const typeCode = pan[3];
  return {
    valid: true,
    pan,
    entity_code: typeCode,
    entity_type: PAN_ENTITY_TYPES[typeCode] || 'Unknown',
    holder_initial: pan[4],
  };
}

/**
 * Offline Mod-36 Indian GSTIN checksum + state code + embedded PAN decoder.
 * @param {string} raw
 */
export function validateGstinOffline(raw) {
  const gstin = String(raw || '').trim().toUpperCase();
  const regexOk = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin);
  if (!regexOk) {
    return {
      mode: 'offline',
      valid: false,
      gstin,
      format_valid: false,
      checksum_valid: false,
      error: 'Invalid 15-character GSTIN format',
    };
  }
  const stateCode = gstin.slice(0, 2);
  const stateName = INDIAN_STATES[stateCode] || null;
  const pan = gstin.slice(2, 12);
  const panInfo = validatePan(pan);
  const expectedCheck = computeGstinCheckDigit(gstin.slice(0, 14));
  const checksumValid = expectedCheck === gstin[14];

  return {
    mode: 'offline',
    valid: Boolean(stateName && panInfo.valid && checksumValid),
    gstin,
    format_valid: true,
    checksum_valid: checksumValid,
    check_digit: gstin[14],
    expected_check_digit: expectedCheck,
    state_code: stateCode,
    state_name: stateName,
    pan,
    entity_code: panInfo.valid ? panInfo.entity_code : null,
    entity_type: panInfo.valid ? panInfo.entity_type : 'Unknown',
    entity_registration_number: gstin[12],
  };
}

/**
 * Offline email syntax, typo suggestion, disposable domain, and role-account check.
 * @param {string} rawEmail
 */
export function validateEmailOffline(rawEmail) {
  const email = String(rawEmail || '').trim();
  const lower = email.toLowerCase();
  const syntaxOk =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(email) &&
    email.length <= 254;
  if (!syntaxOk) {
    return {
      mode: 'offline',
      email,
      valid_syntax: false,
      risk_flags: ['invalid_syntax'],
      score_offline: 0,
    };
  }

  const at = lower.lastIndexOf('@');
  const local = lower.slice(0, at);
  const domain = lower.slice(at + 1);
  const baseLocal = local.split('+')[0];
  const isRole = ROLE_PREFIXES.has(baseLocal);
  const isDisposable = DISPOSABLE_DOMAINS.has(domain);
  const isFree = FREE_PROVIDERS.has(domain);
  const suggestedDomain = DOMAIN_TYPOS[domain] || null;
  const didYouMean = suggestedDomain ? `${local}@${suggestedDomain}` : null;

  const flags = [];
  let score = 100;
  if (didYouMean) {
    flags.push('probable_typo');
    score -= 60;
  }
  if (isDisposable) {
    flags.push('disposable_domain');
    score -= 80;
  }
  if (isRole) {
    flags.push('role_based_address');
    score -= 15;
  }
  if (isFree) {
    flags.push('free_email_provider');
    score -= 5;
  }

  return {
    mode: 'offline',
    email: lower,
    local_part: local,
    domain,
    valid_syntax: true,
    did_you_mean: didYouMean,
    is_disposable: isDisposable,
    is_free_provider: isFree,
    is_role_account: isRole,
    risk_flags: flags,
    score_offline: Math.max(0, Math.min(100, score)),
  };
}

async function fetchJson(url, init = {}, timeoutMs = 120000, fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, { ...init, signal: controller.signal });
    const text = await res.text();
    let parsed;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }
    if (!res.ok) {
      const detail = typeof parsed === 'string' ? parsed : JSON.stringify(parsed);
      throw new Error(`HTTP ${res.status} from ${new URL(url).hostname}: ${detail.slice(0, 400)}`);
    }
    return parsed;
  } finally {
    clearTimeout(timer);
  }
}

function getKeys(opts = {}) {
  return {
    rapidApiKey: (opts.rapidApiKey ?? process.env.RAPIDAPI_KEY ?? '').trim(),
    apifyToken: (opts.apifyToken ?? process.env.APIFY_TOKEN ?? '').trim(),
  };
}

async function callRapidApi(workerKey, path, { method = 'GET', query, body, rapidApiKey, fetchImpl = fetch }) {
  if (!rapidApiKey) {
    throw new Error('RAPIDAPI_KEY is required for RapidAPI calls. Subscribe free at https://swarajt2.github.io/micro-apis/');
  }
  const host = RAPIDAPI_HOSTS[workerKey];
  const url = new URL(`https://${host}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    }
  }
  const headers = {
    'X-RapidAPI-Key': rapidApiKey,
    'X-RapidAPI-Host': host,
  };
  const init = { method, headers };
  if (method === 'POST') {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body ?? {});
  }
  return fetchJson(url.href, init, 30000, fetchImpl);
}

async function runApifyActor(actorId, input, { apifyToken, fetchImpl = fetch }) {
  if (!apifyToken) {
    throw new Error('APIFY_TOKEN is required for Apify Actor runs. Get a token at https://console.apify.com/');
  }
  const url = `${APIFY_BASE}/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?clean=true`;
  return fetchJson(
    url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apifyToken}`,
      },
      body: JSON.stringify(input ?? {}),
    },
    180000,
    fetchImpl,
  );
}

/**
 * Compute a 0-100 llms.txt / AI-readiness score from CleanMD readiness output.
 * @param {Record<string, any> | null | undefined} readiness
 */
export function computeLlmsTxtScore(readiness) {
  if (!readiness || typeof readiness !== 'object') return null;
  if (typeof readiness.ai_readiness_score === 'number') return readiness.ai_readiness_score;
  if (typeof readiness.score === 'number') return readiness.score;

  let score = 0;
  const llmsPresent = Boolean(
    readiness.llms_txt?.present ??
      readiness.llmsTxt?.present ??
      readiness.has_llms_txt ??
      readiness.llms_txt_exists,
  );
  const sitemapPresent = Boolean(
    readiness.sitemap_xml?.present ??
      readiness.sitemap?.present ??
      readiness.has_sitemap,
  );
  const robotsPresent = Boolean(
    readiness.robots_txt?.present ??
      readiness.robots?.present ??
      readiness.has_robots_txt,
  );
  if (llmsPresent) score += 50;
  if (sitemapPresent) score += 25;
  if (robotsPresent) score += 15;
  const bots = readiness.robots_txt?.ai_bots || readiness.ai_bots || {};
  const allowedCount = Object.values(bots).filter((v) => v === 'allowed' || v === true).length;
  if (allowedCount > 0) score += 10;
  return Math.min(100, score);
}

/**
 * Validate 1 or more GSTINs offline or live via IndiaBiz RapidAPI / Apify Actor.
 * @param {string | string[]} gstinInput
 * @param {{ live?: boolean, useApify?: boolean, rapidApiKey?: string, apifyToken?: string, fetchImpl?: typeof fetch }} [opts]
 */
export async function checkGstin(gstinInput, opts = {}) {
  const list = Array.isArray(gstinInput) ? gstinInput : [gstinInput];
  const { rapidApiKey, apifyToken } = getKeys(opts);

  if (!opts.live) {
    return list.length === 1 ? validateGstinOffline(list[0]) : list.map(validateGstinOffline);
  }

  const preferApify = Boolean(opts.useApify) || (list.length > 1 && Boolean(apifyToken)) || (!rapidApiKey && Boolean(apifyToken));
  if (preferApify) {
    if (!apifyToken) {
      throw new Error('Live bulk/Apify GSTIN check requires APIFY_TOKEN (or pass RAPIDAPI_KEY for single IndiaBiz lookup).');
    }
    const items = await runApifyActor(APIFY_ACTORS.indiabiz, { gstins: list }, { apifyToken, fetchImpl: opts.fetchImpl });
    return { provider: 'apify', actor: APIFY_ACTORS.indiabiz, items };
  }

  if (!rapidApiKey) {
    throw new Error('Live GSTIN validation requires RAPIDAPI_KEY (IndiaBiz) or APIFY_TOKEN (st2-indiabiz-bulk-validator).');
  }

  if (list.length === 1) {
    const data = await callRapidApi('indiabiz', '/v1/gstin', {
      query: { gstin: list[0] },
      rapidApiKey,
      fetchImpl: opts.fetchImpl,
    });
    return { provider: 'rapidapi', service: 'indiabiz', ...data };
  }

  const results = await Promise.all(
    list.map((g) => callRapidApi('indiabiz', '/v1/gstin', { query: { gstin: g }, rapidApiKey, fetchImpl: opts.fetchImpl })),
  );
  return { provider: 'rapidapi', service: 'indiabiz', items: results };
}

/**
 * Check 1 or more emails offline or live (MX/SPF/DMARC) via MailGuard RapidAPI / Apify Actor.
 * @param {string | string[]} emailInput
 * @param {{ live?: boolean, useApify?: boolean, rapidApiKey?: string, apifyToken?: string, fetchImpl?: typeof fetch }} [opts]
 */
export async function checkEmail(emailInput, opts = {}) {
  const list = Array.isArray(emailInput) ? emailInput : [emailInput];
  const { rapidApiKey, apifyToken } = getKeys(opts);

  if (!opts.live) {
    return list.length === 1 ? validateEmailOffline(list[0]) : list.map(validateEmailOffline);
  }

  const preferApify = Boolean(opts.useApify) || (!rapidApiKey && Boolean(apifyToken));
  if (preferApify) {
    if (!apifyToken) {
      throw new Error('Live Apify email enrichment requires APIFY_TOKEN (or pass RAPIDAPI_KEY for MailGuard).');
    }
    const items = await runApifyActor(APIFY_ACTORS.mailguard, { emails: list }, { apifyToken, fetchImpl: opts.fetchImpl });
    return { provider: 'apify', actor: APIFY_ACTORS.mailguard, items };
  }

  if (!rapidApiKey) {
    throw new Error('Live MX/SPF/DMARC email verification requires RAPIDAPI_KEY (MailGuard) or APIFY_TOKEN (st2-email-domain-enricher).');
  }

  if (list.length === 1) {
    const data = await callRapidApi('mailguard', '/v1/verify', {
      query: { email: list[0] },
      rapidApiKey,
      fetchImpl: opts.fetchImpl,
    });
    return { provider: 'rapidapi', service: 'mailguard', ...data };
  }

  const data = await callRapidApi('mailguard', '/v1/verify-batch', {
    method: 'POST',
    body: { emails: list },
    rapidApiKey,
    fetchImpl: opts.fetchImpl,
  });
  return { provider: 'rapidapi', service: 'mailguard', ...data };
}

/**
 * Fetch clean LLM Markdown + llms.txt score via CleanMD RapidAPI or Apify Actor.
 * @param {string} url
 * @param {{ useApify?: boolean, includeLinks?: boolean, maxChars?: number, rapidApiKey?: string, apifyToken?: string, fetchImpl?: typeof fetch }} [opts]
 */
export async function extractMarkdown(url, opts = {}) {
  const target = String(url || '').trim();
  if (!/^https?:\/\//i.test(target)) {
    throw new Error('URL must start with http:// or https://');
  }
  const { rapidApiKey, apifyToken } = getKeys(opts);
  const preferApify = Boolean(opts.useApify) || (!rapidApiKey && Boolean(apifyToken));

  if (preferApify) {
    if (!apifyToken) {
      throw new Error('Markdown extraction requires RAPIDAPI_KEY (CleanMD) or APIFY_TOKEN (st2-website-to-llm-markdown).');
    }
    const items = await runApifyActor(
      APIFY_ACTORS.cleanmd,
      {
        startUrls: [{ url: target }],
        maxPages: 1,
        includeLinks: Boolean(opts.includeLinks),
        includeAiReadiness: true,
        maxCharsPerPage: opts.maxChars || 50000,
      },
      { apifyToken, fetchImpl: opts.fetchImpl },
    );
    const first = Array.isArray(items) ? items[0] || {} : items;
    return {
      provider: 'apify',
      actor: APIFY_ACTORS.cleanmd,
      url: target,
      llms_txt_score: computeLlmsTxtScore(first.ai_readiness || first.aiReadiness || first),
      item: first,
    };
  }

  if (!rapidApiKey) {
    throw new Error('Markdown extraction requires RAPIDAPI_KEY (CleanMD) or APIFY_TOKEN (st2-website-to-llm-markdown).');
  }

  const [extracted, readiness] = await Promise.all([
    callRapidApi('cleanmd', '/v1/extract', {
      method: 'POST',
      body: {
        url: target,
        includeLinks: opts.includeLinks !== false,
        maxChars: opts.maxChars || 50000,
      },
      rapidApiKey,
      fetchImpl: opts.fetchImpl,
    }),
    callRapidApi('cleanmd', '/v1/ai-readiness', {
      query: { url: target },
      rapidApiKey,
      fetchImpl: opts.fetchImpl,
    }).catch(() => null),
  ]);

  return {
    provider: 'rapidapi',
    service: 'cleanmd',
    url: target,
    llms_txt_score: computeLlmsTxtScore(readiness),
    ai_readiness: readiness,
    ...extracted,
  };
}

/**
 * Audit one or more URLs (or sitemaps) using ST2 Bulk SEO Meta & Schema Auditor Apify Actor.
 * @param {string | string[]} urlsInput
 * @param {{ expandSitemaps?: boolean, maxPages?: number, apifyToken?: string, fetchImpl?: typeof fetch }} [opts]
 */
export async function auditSeo(urlsInput, opts = {}) {
  const urls = (Array.isArray(urlsInput) ? urlsInput : [urlsInput]).map((u) => String(u || '').trim()).filter(Boolean);
  if (!urls.length) throw new Error('At least one URL is required for SEO audit.');
  const { apifyToken } = getKeys(opts);
  if (!apifyToken) {
    throw new Error('SEO audit requires APIFY_TOKEN for swarajt2/st2-bulk-seo-meta-schema-auditor.');
  }
  const items = await runApifyActor(
    APIFY_ACTORS.seo,
    {
      urls,
      expandSitemaps: opts.expandSitemaps !== false,
      maxPages: opts.maxPages || 50,
    },
    { apifyToken, fetchImpl: opts.fetchImpl },
  );
  return {
    provider: 'apify',
    actor: APIFY_ACTORS.seo,
    count: Array.isArray(items) ? items.length : 0,
    items,
  };
}
