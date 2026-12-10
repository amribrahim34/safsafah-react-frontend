#!/usr/bin/env node
/**
 * Post-deploy check: every retired product URL must answer with exactly ONE permanent
 * redirect (301/308) to a page that returns 200. Anything else is reported and the
 * process exits 1.
 *
 *   node scripts/check-redirects.mjs --csv ../safsafah-laravel/database/seeders/data/product_redirects_by_id.csv \
 *        --base https://safsafah.com [--limit 50] [--delay 250] [--section product]
 *
 * Requests run one at a time on purpose: the site renders on demand and a burst of
 * parallel requests can make it answer 500.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const PERMANENT = new Set([301, 308]);

/** Minimal RFC 4180 parser (quoted fields, escaped quotes, CRLF). */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const src = text.replace(/^﻿/, '');
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); if (row.some((c) => c !== '')) rows.push(row); }
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

/**
 * Decides the verdict for one old URL from the two responses we saw.
 * first  = response to the old URL; second = response to the redirect target (if any).
 */
export function judgeRedirect(first, second) {
  if (first.error) return { ok: false, reason: `request failed: ${first.error}` };
  if (first.status === 200) return { ok: false, reason: 'old URL answers 200 instead of redirecting' };
  if (first.status === 404 || first.status === 410) return { ok: false, reason: `old URL is dead (${first.status})` };
  if (!PERMANENT.has(first.status)) {
    return { ok: false, reason: `status ${first.status} is not a permanent redirect (need 301/308)` };
  }
  if (!first.location) return { ok: false, reason: 'redirect without a Location header' };
  if (!second) return { ok: false, reason: 'target was not checked' };
  if (second.error) return { ok: false, reason: `target request failed: ${second.error}` };
  if (second.status >= 300 && second.status < 400) {
    return { ok: false, reason: `redirect chain: target answers ${second.status} -> ${second.location ?? '?'}` };
  }
  if (second.status !== 200) return { ok: false, reason: `target answers ${second.status}` };
  return { ok: true, reason: 'single permanent hop to a 200 page' };
}

async function probe(url) {
  try {
    const res = await fetch(url, {
      redirect: 'manual',
      headers: { 'user-agent': 'Mozilla/5.0 (redirect-check)' },
    });
    await res.arrayBuffer().catch(() => undefined);
    const raw = res.headers.get('location');
    return { status: res.status, location: raw ? new URL(raw, url).toString() : null };
  } catch (err) {
    return { error: String(err?.cause?.code ?? err?.message ?? err) };
  }
}

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

async function main() {
  const csv = arg('csv');
  const base = (arg('base', 'https://safsafah.com') ?? '').replace(/\/+$/, '');
  const limit = Number(arg('limit', '0'));
  const delay = Number(arg('delay', '250'));
  const section = arg('section', 'product');
  if (!csv) {
    console.error('Usage: node scripts/check-redirects.mjs --csv <file> [--base <url>] [--limit n] [--delay ms]');
    process.exit(2);
  }

  let rows = parseCsv(readFileSync(csv, 'utf8')).filter((r) => r.old_slug && r.locale);
  if (limit > 0) rows = rows.slice(0, limit);

  const failures = [];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  for (const [i, row] of rows.entries()) {
    const url = `${base}/${row.locale}/${section}/${encodeURIComponent(row.old_slug)}`;
    const first = await probe(url);
    const second = first.location && PERMANENT.has(first.status) ? await probe(first.location) : null;
    const verdict = judgeRedirect(first, second);
    if (!verdict.ok) failures.push({ url, ...verdict });
    if ((i + 1) % 25 === 0 || i === rows.length - 1) console.log(`checked ${i + 1}/${rows.length}, failures so far: ${failures.length}`);
    if (delay > 0) await sleep(delay);
  }

  for (const f of failures) console.log(`FAIL ${f.url}\n     ${f.reason}`);
  console.log(failures.length ? `\n${failures.length} of ${rows.length} URLs failed.` : `\nAll ${rows.length} URLs redirect in a single permanent hop.`);
  process.exit(failures.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
