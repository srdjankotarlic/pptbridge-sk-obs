import test from 'node:test';
import assert from 'node:assert/strict';
import { currentOffer } from '../docs/assets/installers.mjs';

const offer = { product: 'PPTBridge SK', amount: 1, currency: 'USD',
  url: 'https://github.com/sponsors/srdjankotarlic/sponsorships' };
const marker = (body = offer) => Response.json({
  tag_name: 'official-installers', draft: false, prerelease: true, body: JSON.stringify(body),
});
const missing = () => new Response(null, { status: 404 });

test('published marker and both hidden packages enable the exact checkout', async () => {
  assert.deepEqual(await currentOffer(async url => url.endsWith('/official-installers') ? marker() : missing()), offer);
});
test('draft marker leaves public links visible', async () => {
  assert.equal(await currentOffer(async () => missing()), null);
});
test('restoration overrides a stale published marker', async () => {
  assert.equal(await currentOffer(async url => {
    if (url.endsWith('/official-installers')) return marker();
    return url.endsWith('/v0.5.13') ? Response.json({}) : missing();
  }), null);
});
test('unverified price, account URL and network failures never enable payment', async () => {
  for (const wrong of [{ amount: 0 }, { currency: 'EUR' }, { url: 'https://github.com/sponsors/other' }]) {
    assert.equal(await currentOffer(async () => marker({ ...offer, ...wrong })), null);
  }
  assert.equal(await currentOffer(async () => { throw new Error('offline'); }), null);
});
