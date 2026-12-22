#!/usr/bin/env node
'use strict';

// Builds translated copies of English landing pages without touching their
// English text. English HTML stays the single source: `extract` lists every
// translatable unit in i18n/<group>/en.json, translators fill
// i18n/<group>/<lang>.json, and `build` writes a <lang>/ copy beside each page plus
// hreflang links, a language switcher and sitemap alternates. `check` fails
// when a translation is missing, stale or the generated files are out of date.
//
// URLs, version numbers and prices are replaced by {{n}} placeholders before a
// unit is hashed, so a new release or price change does not invalidate the
// translations and every language always shows the English page's values.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'i18n', 'config.json'), 'utf8'));
// I18N_LANGS=de,fr limits a build to some languages while translating.
if (process.env.I18N_LANGS !== undefined) config.languages = process.env.I18N_LANGS.split(',').filter(Boolean);

const LANGS = {
  en: { hreflang: 'en', label: 'English', locale: 'en_US' },
  sr: { hreflang: 'sr', label: 'Srpski', locale: 'sr_RS' },
  de: { hreflang: 'de', label: 'Deutsch', locale: 'de_DE' },
  es: { hreflang: 'es', label: 'Español', locale: 'es_ES' },
  fr: { hreflang: 'fr', label: 'Français', locale: 'fr_FR' },
  it: { hreflang: 'it', label: 'Italiano', locale: 'it_IT' },
  'pt-br': { hreflang: 'pt-BR', label: 'Português (Brasil)', locale: 'pt_BR' },
  ja: { hreflang: 'ja', label: '日本語', locale: 'ja_JP' },
  ko: { hreflang: 'ko', label: '한국어', locale: 'ko_KR' }
};
const LANG_ORDER = ['en', 'sr', 'de', 'es', 'fr', 'it', 'pt-br', 'ja', 'ko'];

const BLOCK = new Set(['p', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'figcaption', 'td', 'th', 'dt', 'dd',
  'summary', 'button', 'label', 'caption', 'option', 'blockquote', 'div', 'section', 'article', 'header',
  'footer', 'main', 'nav', 'ul', 'ol', 'dl', 'table', 'tr', 'thead', 'tbody', 'figure', 'details', 'aside',
  'form', 'fieldset', 'legend']);
const LEAF = new Set(['p', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'figcaption', 'td', 'th', 'dt', 'dd',
  'summary', 'button', 'label', 'caption', 'option', 'legend']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source',
  'track', 'wbr']);
const ATTRS = ['alt', 'title', 'aria-label', 'placeholder'];
const META_KEYS = new Set(['description', 'og:title', 'og:description', 'og:image:alt', 'twitter:title',
  'twitter:description', 'twitter:image:alt']);
const LD_NAME_TYPES = new Set(['Question', 'HowTo', 'HowToStep', 'ListItem', 'WebPage', 'Article', 'Offer',
  'HowToSection']);

const SW_START = '<!-- i18n:switcher -->';
const SW_END = '<!-- /i18n:switcher -->';
const ST_START = '<!-- i18n:style -->';
const ST_END = '<!-- /i18n:style -->';
const HL_START = '<!-- i18n:hreflang -->';
const HL_END = '<!-- /i18n:hreflang -->';
const SM_START = '<!-- i18n:sitemap -->';
const SM_END = '<!-- /i18n:sitemap -->';
const MEASUREMENT = '<script defer src="/measure.js" data-site="85478251-37a9-4b6a-b9f1-23c482b2c2d3"></script>\n';

// ---------------------------------------------------------------- helpers

function read(file) { return fs.readFileSync(path.join(root, file), 'utf8'); }
function write(file, text) {
  const full = path.join(root, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text);
}
function hash(text) { return crypto.createHash('sha1').update(text).digest('hex').slice(0, 10); }
function fail(message) { throw new Error(`i18n: ${message}`); }
function esc(text) { return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

function tokenize(html) {
  const re = /<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!DOCTYPE[^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+|</gi;
  const out = [];
  let m;
  while ((m = re.exec(html))) {
    const raw = m[0];
    let type = 'text';
    let name = null;
    if (raw.startsWith('<!--') || /^<!DOCTYPE/i.test(raw)) type = 'other';
    else if (/^<script\b/i.test(raw) || /^<style\b/i.test(raw)) type = 'raw';
    else if (raw.startsWith('</')) { type = 'close'; name = raw.slice(2).match(/^[a-zA-Z0-9]+/)[0].toLowerCase(); }
    else if (/^<[a-zA-Z]/.test(raw)) { type = 'open'; name = raw.slice(1).match(/^[a-zA-Z0-9]+/)[0].toLowerCase(); }
    out.push({ raw, type, name, start: m.index, end: m.index + raw.length });
  }
  return out;
}

// Placeholders: URLs inside tags, versions and prices.
function protect(text) {
  const values = [];
  const put = (value) => {
    let i = values.indexOf(value);
    if (i < 0) { values.push(value); i = values.length - 1; }
    return `{{${i}}}`;
  };
  let out = text.replace(/\b(href|src|poster|srcset)="([^"]*)"/g, (_, attr, value) => `${attr}="${put(value)}"`);
  out = out.replace(/(?:\$\d+(?:\.\d{2})?)|(?:\bv?\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?\b)/g, (value) => put(value));
  return { text: out, values };
}
function restore(text, values) {
  return text.replace(/\{\{(\d+)\}\}/g, (_, i) => {
    if (values[i] === undefined) fail(`unknown placeholder {{${i}}}`);
    return values[i];
  });
}
function norm(text) { return text.replace(/\s+/g, ' ').trim(); }
function hasWords(text) { return /\p{L}{2,}/u.test(text.replace(/&[a-z]+;|&#\d+;/gi, '')); }

// ---------------------------------------------------------------- extraction

// Returns a list of { kind, id, source, values, apply(translated) } over the
// HTML string, each pointing at an exact [start, end) range to replace.
function collectUnits(html) {
  const tokens = tokenize(html);
  const units = [];
  const add = (start, end, rawSource, kind, wrap = (s) => s) => {
    const lead = rawSource.match(/^\s*/)[0];
    const trail = rawSource.match(/\s*$/)[0];
    const body = norm(rawSource);
    if (!hasWords(body.replace(/<[^>]*>/g, ' '))) return;
    if (config.skipUnits && config.skipUnits.includes(body)) return;
    const { text, values } = protect(body);
    units.push({ kind, id: hash(text), source: text, values, start, end, render: (t) => lead + wrap(restore(t, values)) + trail });
  };

  const bodyStart = tokens.findIndex((t) => t.type === 'open' && t.name === 'body');
  const covered = new Array(tokens.length).fill(false);

  // Head: title + meta.
  for (let i = 0; i < (bodyStart < 0 ? tokens.length : bodyStart); i++) {
    const t = tokens[i];
    if (t.type === 'open' && t.name === 'title') {
      const text = tokens[i + 1];
      if (text && text.type === 'text') add(text.start, text.end, text.raw, 'title');
    }
    if (t.type === 'open' && t.name === 'meta') {
      const key = (t.raw.match(/\b(?:name|property)="([^"]+)"/) || [])[1];
      if (!key || !META_KEYS.has(key)) continue;
      const m = t.raw.match(/\bcontent="([^"]*)"/);
      if (!m) continue;
      const offset = t.start + m.index + 'content="'.length;
      add(offset, offset + m[1].length, m[1], 'meta');
    }
  }

  // JSON-LD blocks are handled separately (see collectJsonLd).

  // Leaf block units in body.
  const stack = [];
  for (let i = Math.max(bodyStart, 0); i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'open' && !VOID.has(t.name) && !t.raw.endsWith('/>')) {
      stack.push({ name: t.name, index: i, hasBlock: false });
      if (BLOCK.has(t.name)) for (const s of stack.slice(0, -1)) s.hasBlock = true;
    } else if (t.type === 'close') {
      let j = stack.length - 1;
      while (j >= 0 && stack[j].name !== t.name) j--;
      if (j < 0) continue;
      const frame = stack[j];
      stack.length = j;
      if (LEAF.has(frame.name) && !frame.hasBlock) {
        const open = tokens[frame.index];
        add(open.end, t.start, html.slice(open.end, t.start), 'block');
        for (let k = frame.index; k <= i; k++) covered[k] = true;
      }
    }
  }

  // Leftover text and attributes outside leaf blocks.
  let skipDepth = 0;
  for (let i = Math.max(bodyStart, 0); i < tokens.length; i++) {
    if (covered[i]) continue;
    const t = tokens[i];
    if (t.type === 'raw' || t.type === 'other') continue;
    if (t.type === 'open' && /\bdata-i18n-skip\b/.test(t.raw)) { skipDepth++; continue; }
    if (skipDepth && t.type === 'close') { continue; }
    if (t.type === 'text' && !skipDepth) add(t.start, t.end, t.raw, 'text');
    if (t.type === 'open' && !skipDepth) {
      for (const attr of ATTRS) {
        const m = t.raw.match(new RegExp(`\\s${attr}="([^"]*)"`));
        if (!m) continue;
        const offset = t.start + m.index + m[0].indexOf('"') + 1;
        add(offset, offset + m[1].length, m[1], 'attr');
      }
    }
  }
  return units;
}

function collectJsonLd(html) {
  const blocks = [];
  const re = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g;
  let m;
  while ((m = re.exec(html))) {
    const start = m.index + m[1].length;
    const json = JSON.parse(m[2]);
    const strings = [];
    const walk = (node, parentType, key) => {
      if (Array.isArray(node)) return node.map((v) => walk(v, parentType, key));
      if (node && typeof node === 'object') {
        const type = node['@type'];
        for (const k of Object.keys(node)) node[k] = walk(node[k], type || parentType, k);
        return node;
      }
      if (typeof node !== 'string') return node;
      const ok = key === 'description' || key === 'text' || key === 'featureList' || key === 'headline' ||
        key === 'caption' || (key === 'name' && LD_NAME_TYPES.has(parentType));
      if (!ok || !hasWords(node)) return node;
      const { text, values } = protect(norm(node));
      const unit = { kind: 'jsonld', id: hash(text), source: text, values };
      strings.push(unit);
      return { __unit: unit };
    };
    walk(json, null, null);
    blocks.push({ start, end: start + m[2].length, json, strings, indent: (m[2].match(/\n(\s*)"/) || [, '  '])[1] });
  }
  return blocks;
}

// ---------------------------------------------------------------- pages

// A group's URL is a folder (".../guide/") or a page (".../guides/obs.html");
// its translations live in a <lang>/ folder beside it.
function langUrl(url, lang) {
  if (lang === 'en') return url;
  const u = new URL(url);
  const cut = u.pathname.lastIndexOf('/') + 1;
  return `${u.origin}${u.pathname.slice(0, cut)}${lang}/${u.pathname.slice(cut)}`;
}
function langDirUrl(group, lang) { return langUrl(group.url, lang); }
function langFile(group, lang) {
  if (lang === 'en') return group.source;
  if (group.manual && group.manual[lang]) return group.manual[lang];
  return path.posix.join(path.posix.dirname(group.source), lang, path.posix.basename(group.source));
}
function groupLangs(group) {
  const langs = ['en', ...Object.keys(group.manual || {}), ...config.languages];
  return LANG_ORDER.filter((l) => langs.includes(l));
}

// Every absolute English URL that has translated copies, across sites.
function localizedTargets() {
  const map = new Map();
  for (const g of config.groups) map.set(g.url, g);
  for (const extra of config.externalLocalized || []) map.set(extra, { url: extra, external: true });
  return map;
}

function hreflangBlock(group, indent) {
  const lines = groupLangs(group).map((l) =>
    `${indent}<link rel="alternate" hreflang="${LANGS[l].hreflang}" href="${langDirUrl(group, l)}">`);
  lines.push(`${indent}<link rel="alternate" hreflang="x-default" href="${group.url}">`);
  return `${HL_START}\n${lines.join('\n')}\n${indent}${HL_END}`;
}

function switcherHtml(group, lang, fromFile) {
  const links = groupLangs(group).map((l) => {
    const target = langFile(group, l);
    let rel = path.posix.relative(path.posix.dirname(fromFile), target);
    if (path.posix.basename(rel) === 'index.html') {
      rel = path.posix.dirname(rel);
      rel = rel === '.' ? './' : `${rel}/`;
    }
    const current = l === lang ? ' aria-current="page"' : '';
    return `<a hreflang="${LANGS[l].hreflang}" lang="${LANGS[l].hreflang}" href="${rel}"${current}>${LANGS[l].label}</a>`;
  });
  return `<details class="i18n-lang"><summary aria-label="Language">` +
    `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>` +
    `${LANGS[lang].label}</summary><div class="i18n-lang-menu">${links.join('')}</div></details>`;
}

const SWITCHER_CSS = `<style>
.i18n-lang{position:relative;display:inline-block;font:500 14px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;z-index:50}
.i18n-lang>summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:8px;border:1px solid rgba(127,127,127,.35);color:inherit;background:rgba(127,127,127,.08)}
.i18n-lang>summary::-webkit-details-marker{display:none}
.i18n-lang-menu{position:absolute;right:0;top:calc(100% + 6px);min-width:190px;padding:6px;border-radius:10px;border:1px solid rgba(127,127,127,.35);background:Canvas;color:CanvasText;box-shadow:0 10px 30px rgba(0,0,0,.25);display:grid}
.i18n-lang-menu a{padding:7px 10px;border-radius:6px;color:inherit;text-decoration:none}
.i18n-lang-menu a:hover{background:rgba(127,127,127,.14)}
.i18n-lang-menu a[aria-current]{font-weight:700}
.i18n-lang-float{position:absolute;top:12px;right:16px}
</style>`;

function injectBetween(html, start, end, content, insertFn) {
  const s = html.indexOf(start);
  if (s >= 0) {
    const e = html.indexOf(end, s);
    if (e < 0) fail(`unterminated marker ${start}`);
    return html.slice(0, s) + content + html.slice(e + end.length);
  }
  return insertFn(html, content);
}

// Adds hreflang, switcher and its style to a page (English or translated).
function decorate(html, group, lang, file) {
  // hreflang
  html = html.replace(/[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*"\s*\/?>\n?/g, (line) =>
    html.includes(HL_START) ? line : '');
  html = injectBetween(html, HL_START, HL_END, hreflangBlock(group, '  '), (h, c) =>
    h.replace(/(<link rel="canonical"[^>]*>)(\n?)/, `$1\n  ${c}\n`));
  if (!html.includes(HL_START)) fail(`${file}: no canonical link to anchor hreflang`);

  const sw = switcherHtml(group, lang, file);
  // translatedCss lets longer translated labels fit without changing the English page.
  const extra = [group.extraCss, lang !== 'en' && group.translatedCss].filter(Boolean).join('\n');
  const css = extra ? SWITCHER_CSS.replace('</style>', `${extra}\n</style>`) : SWITCHER_CSS;
  html = injectBetween(html, ST_START, ST_END, `${ST_START}\n${css}\n${ST_END}`, (h, c) =>
    h.replace(/<\/head>/, `${c}\n</head>`));
  if (group.switcher === 'nav') {
    // Replace an existing language <nav> (its links) with the menu.
    const re = /(<nav aria-label="[^"]*">)(?:<!-- i18n:switcher -->[\s\S]*?<!-- \/i18n:switcher -->|(?:(?!<\/nav>)[\s\S])*?hreflang(?:(?!<\/nav>)[\s\S])*?|)(<\/nav>)/;
    if (!re.test(html)) fail(`${file}: language nav not found`);
    return html.replace(re, (_, open, close) => `${open}${SW_START}${sw}${SW_END}${close}`);
  }
  const block = `${SW_START}${group.switcherAnchor ? '' : '<div class="i18n-lang-float">'}${sw}${group.switcherAnchor ? '' : '</div>'}${SW_END}`;
  html = injectBetween(html, SW_START, SW_END, block, (h, c) => {
    if (group.switcherAnchor) {
      const at = h.indexOf(group.switcherAnchor);
      if (at < 0) fail(`${file}: switcher anchor not found`);
      return `${h.slice(0, at)}${c}\n${h.slice(at)}`;
    }
    return h.replace(/(<body[^>]*>)/, `$1\n${c}`);
  });
  return html;
}

// The English page carries generated blocks; translations start without them.
function stripGenerated(html) {
  html = html.replace(MEASUREMENT, '');
  for (const [a, b] of [[HL_START, HL_END], [SW_START, SW_END], [ST_START, ST_END]]) {
    html = html.replace(new RegExp(`[ \\t]*${a}[\\s\\S]*?${b}\\n?`), '');
  }
  return html;
}

function translatePage(group, lang, translations) {
  let html = stripGenerated(read(group.source));
  const outFile = langFile(group, lang);
  const missing = [];
  const tr = (unit) => {
    const t = translations[unit.id];
    if (typeof t !== 'string') { missing.push(unit.id); return unit.source; }
    const want = (unit.source.match(/\{\{\d+\}\}/g) || []).sort().join();
    const got = (t.match(/\{\{\d+\}\}/g) || []).sort().join();
    if (want !== got) fail(`${lang}/${unit.id}: placeholders ${got} do not match ${want}`);
    return t;
  };

  // JSON-LD first (ranges), then HTML units; replace from the end.
  const edits = [];
  for (const block of collectJsonLd(html)) {
    // A translated page describes its own canonical URL. Never localize external offers or asset URLs.
    const out = JSON.stringify(block.json, (k, v) => {
      if (v && v.__unit) return restore(tr(v.__unit), v.__unit.values);
      if (v === group.url || (typeof v === 'string' && v.startsWith(group.url + '#'))) {
        return langDirUrl(group, lang) + v.slice(group.url.length);
      }
      return v;
    }, 2);
    const inLang = out.replace(/"inLanguage": "en"/g, `"inLanguage": "${LANGS[lang].hreflang}"`);
    edits.push({ start: block.start, end: block.end, text: `\n${inLang}\n` });
  }
  const jsonRanges = edits.map((e) => [e.start, e.end]);
  for (const unit of collectUnits(html)) {
    if (jsonRanges.some(([s, e]) => unit.start >= s && unit.end <= e)) continue;
    let text = unit.render(tr(unit));
    if (unit.kind === 'meta' || unit.kind === 'attr') text = text.replace(/"/g, '&quot;');
    edits.push({ start: unit.start, end: unit.end, text });
  }
  edits.sort((a, b) => b.start - a.start);
  for (const e of edits) html = html.slice(0, e.start) + e.text + html.slice(e.end);
  if (missing.length) fail(`${group.id}/${lang}.json is missing ${missing.length} unit(s): ${[...new Set(missing)].slice(0, 5).join(', ')}…`);

  // Language, canonical, og:url, og:locale.
  const url = langDirUrl(group, lang);
  html = html.replace(/<html lang="[^"]*"/, `<html lang="${LANGS[lang].hreflang}"`);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`);
  if (/<meta property="og:locale"/.test(html)) {
    html = html.replace(/(<meta property="og:locale" content=")[^"]*(")/, `$1${LANGS[lang].locale}$2`);
  } else {
    html = html.replace(/(<meta property="og:url"[^>]*>)/, `$1\n<meta property="og:locale" content="${LANGS[lang].locale}" />`);
  }

  // Links: relative URLs move one folder down; links to localized pages
  // point at the same language.
  const targets = localizedTargets();
  const srcDirUrl = new URL(group.url);
  html = html.replace(/\b(href|src|poster|srcset)="([^"]*)"/g, (all, attr, value) => {
    if (/^(?:#|mailto:|tel:|data:|javascript:)/.test(value) || value === '') return all;
    if (attr === 'srcset') {
      return `${attr}="${value.split(',').map((part) => part.trim().replace(/^(\S+)/, (u) => rewriteUrl(u, srcDirUrl, targets, lang, attr))).join(', ')}"`;
    }
    return `${attr}="${rewriteUrl(value, srcDirUrl, targets, lang, attr)}"`;
  });
  return decorate(cleanupBlank(html), group, lang, outFile);
}

function cleanupBlank(html) { return html.replace(/(<link rel="canonical"[^>]*>)\n\s*\n/, '$1\n'); }

function rewriteUrl(value, srcDirUrl, targets, lang, attr) {
  const isAbs = /^https?:\/\//.test(value);
  let abs;
  try { abs = new URL(value, srcDirUrl); } catch { return value; }
  const bare = abs.origin + abs.pathname;
  const target = targets.get(bare) || targets.get(bare.replace(/index\.html$/, ''));
  if (attr === 'href' && target && (target.external || (config.languages.includes(lang)))) {
    const localized = `${langUrl(target.url, lang)}${abs.search}${abs.hash}`;
    if (isAbs || target.external || new URL(target.url).origin !== srcDirUrl.origin) return localized;
    // Same site: keep it relative so local previews work.
    return relPath(srcDirUrl, lang, new URL(localized));
  }
  if (isAbs || value.startsWith('/')) return value;
  return `../${value}`;
}

function relPath(srcDirUrl, lang, to) {
  const from = new URL(`${lang}/`, srcDirUrl).pathname;
  let rel = path.posix.relative(from, to.pathname);
  if (to.pathname.endsWith('/')) rel = rel ? `${rel}/` : './';
  else if (!rel) rel = path.posix.basename(to.pathname);
  return rel + to.search + to.hash;
}

// ---------------------------------------------------------------- sitemap

function buildSitemap(sitemap) {
  let xml = read(sitemap);
  if (!/xmlns:xhtml=/.test(xml)) xml = xml.replace(/<urlset\b/, '<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml"');
  xml = xml.replace(/\s*<xhtml:link rel="alternate"[^>]*\/>/g, '');
  xml = xml.replace(new RegExp(`\\s*${SM_START}[\\s\\S]*?${SM_END}`), '');
  const groups = config.groups.filter((g) => (g.sitemap || config.sitemap) === sitemap);
  const alternates = (g, indent) => [...groupLangs(g).map((l) =>
    `${indent}<xhtml:link rel="alternate" hreflang="${LANGS[l].hreflang}" href="${langDirUrl(g, l)}"/>`),
  `${indent}<xhtml:link rel="alternate" hreflang="x-default" href="${g.url}"/>`].join('\n');
  const extra = [];
  for (const g of groups) {
    for (const l of groupLangs(g)) {
      const loc = langDirUrl(g, l);
      const re = new RegExp(`(<url>\\s*<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>[\\s\\S]*?)\\s*</url>`);
      if (re.test(xml)) {
        xml = xml.replace(re, (_, body) => `${body}\n${alternates(g, '    ')}\n  </url>`);
      } else {
        extra.push(`  <url>\n    <loc>${loc}</loc>\n    <lastmod>${config.lastmod}</lastmod>\n${alternates(g, '    ')}\n  </url>`);
      }
    }
  }
  if (extra.length) xml = xml.replace(/\s*<\/urlset>/, `\n  ${SM_START}\n${extra.join('\n')}\n  ${SM_END}\n</urlset>`);
  return xml.endsWith('\n') ? xml : `${xml}\n`;
}

// ---------------------------------------------------------------- commands

function sourceUnits(group) {
  const html = stripGenerated(read(group.source));
  const units = new Map();
  for (const b of collectJsonLd(html)) for (const u of b.strings) units.set(u.id, u.source);
  const json = collectJsonLd(html).map((b) => [b.start, b.end]);
  for (const u of collectUnits(html)) {
    if (json.some(([s, e]) => u.start >= s && u.end <= e)) continue;
    units.set(u.id, u.source);
  }
  return units;
}

function enFile(group) { return `i18n/${group.id}/en.json`; }
function trFile(group, lang) { return `i18n/${group.id}/${lang}.json`; }

function outputs() {
  const files = new Map();
  for (const group of config.groups) {
    for (const lang of groupLangs(group)) {
      const file = langFile(group, lang);
      if (lang === 'en' || (group.manual && group.manual[lang])) {
        files.set(file, decorate(read(file), group, lang, file));
        continue;
      }
      const translations = JSON.parse(read(trFile(group, lang)));
      files.set(file, translatePage(group, lang, translations));
    }
  }
  // The shared script belongs only on these product pages and guides.
  for (const [file, html] of files) {
    if (!html.includes('</head>')) fail(`${file}: missing head`);
    if (!html.includes(MEASUREMENT)) files.set(file, html.replace('</head>', MEASUREMENT + '</head>'));
  }
  for (const sitemap of new Set(config.groups.map((g) => g.sitemap || config.sitemap))) {
    files.set(sitemap, buildSitemap(sitemap));
  }
  return files;
}

const command = process.argv[2];
if (command === 'extract') {
  for (const group of config.groups) {
    const units = sourceUnits(group);
    write(enFile(group), `${JSON.stringify(Object.fromEntries(units), null, 2)}\n`);
    console.log(`${group.id}: ${units.size} units, ${[...units.values()].join(' ').split(/\s+/).length} words`);
  }
} else if (command === 'build') {
  for (const group of config.groups) write(enFile(group), `${JSON.stringify(Object.fromEntries(sourceUnits(group)), null, 2)}\n`);
  for (const [file, text] of outputs()) write(file, text);
  console.log('i18n: pages built');
} else if (command === 'check') {
  const problems = [];
  for (const group of config.groups) {
    const units = sourceUnits(group);
    const en = JSON.stringify(Object.fromEntries(units), null, 2) + '\n';
    if (!fs.existsSync(path.join(root, enFile(group))) || read(enFile(group)) !== en) {
      problems.push(`${enFile(group)} is stale: English text changed, run node scripts/i18n-pages.js build and update the translations`);
    }
    for (const lang of config.languages) {
      const file = trFile(group, lang);
      if (!fs.existsSync(path.join(root, file))) { problems.push(`missing ${file}`); continue; }
      const t = JSON.parse(read(file));
      const missing = [...units.keys()].filter((id) => typeof t[id] !== 'string');
      if (missing.length) problems.push(`${file}: ${missing.length} untranslated unit(s): ${missing.slice(0, 8).join(', ')}`);
      const extra = Object.keys(t).filter((id) => !units.has(id));
      if (extra.length) problems.push(`${file}: ${extra.length} unit(s) no longer in English: ${extra.slice(0, 8).join(', ')}`);
    }
  }
  if (!problems.length) {
    for (const [file, text] of outputs()) {
      if (!fs.existsSync(path.join(root, file)) || read(file) !== text) problems.push(`${file} is out of date: run node scripts/i18n-pages.js build`);
    }
  }
  if (problems.length) {
    console.error(problems.map((p) => `i18n: ${p}`).join('\n'));
    process.exit(1);
  }
  console.log(`i18n: ${config.groups.length} page group(s) × ${config.languages.length} languages up to date`);
} else {
  console.error('usage: node scripts/i18n-pages.js extract|build|check');
  process.exit(2);
}
