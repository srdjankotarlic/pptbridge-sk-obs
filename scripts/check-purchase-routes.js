#!/usr/bin/env node
// Offline checks. No network requests, purchases or installer access.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const site = 'https://srdjankotarlic.github.io/pptbridge-sk-obs/';
const offers = [
  'https://github.com/sponsors/srdjankotarlic/sponsorships?tier_id=691583',
  'https://srdjankotarlic.itch.io/pptbridge-sk',
  'https://kotagimna.gumroad.com/l/pptbridge-sk',
];
const pages = fs.readdirSync(path.join(root, 'docs'), { recursive: true }).filter(f => f.endsWith('.html'));
const sitemap = [...read('docs/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const config = JSON.parse(read('i18n/config.json'));

function checkOffers(file, text) {
  const links = [...text.matchAll(/https:\/\/(?:github\.com\/sponsors\/|srdjankotarlic\.itch\.io\/|kotagimna\.gumroad\.com\/l\/)[^"\s<)]+/g)]
    .map(m => m[0].replace(/\?utm_.*/, ''));
  assert.deepEqual(links.slice(0, 3), offers, file + ' checkout order');
  assert(links.every(url => offers.includes(url)), file + ' wrong product or tier');
  assert(!text.includes('$5'), file + ' outdated price');
}
for (const file of ['README.md', 'native-plugin/README.md', 'QUICKSTART.md', 'SETUP-GUIDE.md',
                    'native-plugin/INSTALL-Windows.md', 'native-plugin/INSTALL-macOS.md', '.github/FUNDING.yml']) {
  checkOffers(file, read(file));
}
assert(read('.github/ISSUE_TEMPLATE/config.yml').includes(site + '#buy-installers'));
assert.equal(read('README.md').split('\n').find(l => l.startsWith('Windows x64 [')).split(site + '#buy-installers').length, 3);
assert.equal(sitemap.length, pages.length);
for (const page of pages) {
  const html = read('docs/' + page);
  const url = site + page.replace(/index\.html$/, '');
  assert(sitemap.includes(url), page + ' missing from sitemap');
  assert(html.includes('<link rel="canonical" href="' + url + '"'), page + ' canonical');
  assert.match(html, /<title>[^<]+<\/title>/, page);
  assert.match(html, /<meta name="description" content="[^"]+"/, page);
  assert.doesNotMatch(html, /noindex/i, page);
  const lang = html.match(/<html lang="([^"]+)"/)[1];
  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  if (alternates.length) {
    assert.equal(alternates.length, config.languages.length + 2, page);
    assert(alternates.some(([, code, href]) => code === lang && href === url), page + ' self hreflang');
    assert(alternates.every(([, , href]) => sitemap.includes(href)), page + ' hreflang targets');
  }
  const body = html.slice(html.indexOf('<body'));
  checkOffers(page, body);
  for (const id of ['buy-installers', 'buy-itch', 'demo']) {
    assert.equal(body.split('id="' + id + '"').length, 2, page + ' #' + id);
  }
  assert.match(body, /tier_id=691583">[^<]*\$2(?![0-9.])/, page);
  assert.match(body, /id="winter-sale-2026" hidden>.*?\$1\.40/, page);
  assert(html.includes('checkout.js"') && body.includes('pptbridge-demo-short.mp4"'), page);
  if (!page.startsWith('guides/')) {
    assert(body.includes('GPL-2.0-or-later') && body.includes('MIT'), page);
    assert(body.includes('INTEL-MACOS-V0514-QA.md') && body.includes('v0.5.14'), page);
    assert(body.includes('id="install"') && body.includes('id="rehearse"'), page);
    assert(body.includes('obs-powerpoint-speaker-notes/'), page);
  }
  for (const [, input] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(input);
    if (data['@type'] === 'SoftwareApplication') {
      assert.equal(data.url, url);
      assert.equal(data.downloadUrl, url + '#buy-installers');
      assert.equal(data.offers.url, offers[0]);
      assert.equal(data.offers.priceCurrency, 'USD');
      assert.equal(Number(data.offers.price), 2);
    }
    if (data.mainEntityOfPage) assert.equal(data.mainEntityOfPage, url);
    if (data.inLanguage) assert.equal(data.inLanguage, lang);
  }
  for (const [, ref] of html.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) {
    const target = new URL(ref, url);
    if (!target.href.startsWith(site)) continue;
    const file = 'docs/' + target.pathname.slice(new URL(site).pathname.length) +
                 (target.pathname.endsWith('/') ? 'index.html' : '');
    assert(fs.existsSync(path.join(root, file)), page + ' missing ' + ref);
    if (target.hash) assert(read(file).includes('id="' + target.hash.slice(1) + '"'), page + ' missing ' + ref);
  }
}

// Check sale expiry and an inbound campaign without sending any data.
for (const active of [true, false]) {
  const sale = { hidden: true };
  const urls = [offers[0], offers[1] + '?utm_campaign=pptbridge_sk', offers[2], site + 'de/#demo'];
  const links = urls.map(href => ({ href, getAttribute: () => href }));
  vm.runInNewContext(read('docs/checkout.js'), {
    URL, URLSearchParams,
    Date: { parse: Date.parse, now: () => Date.parse('2027-01-05T18:00:00Z') - Number(active) },
    location: new URL(site + '?utm_source=referral&other=private'),
    document: { getElementById: () => sale, querySelectorAll: () => links },
  });
  assert.equal(sale.hidden, !active);
  assert.equal(links[0].href, offers[0]);
  assert.equal(links[2].href, offers[2]);
  assert.equal(links[3].href, site + 'de/?utm_source=referral#demo');
  assert.equal(links[1].href, offers[1] + '?utm_campaign=' + (active ? 'winter_sale_2026' : 'pptbridge_sk') + '&utm_source=referral');
}
console.log('PPTBridge SK purchase and SEO checks passed for ' + pages.length + ' pages.');
