const releases = 'https://api.github.com/repos/srdjankotarlic/pptbridge-sk-obs/releases/tags/';
const checkout = 'https://github.com/sponsors/srdjankotarlic/sponsorships';

export async function currentOffer(fetchImpl = fetch) {
  const read = tag => fetchImpl(releases + tag, {
    credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(5000),
  });
  try {
    const marker = await read('official-installers');
    if (!marker.ok) return null;
    const release = await marker.json();
    if (release.tag_name !== 'official-installers' || release.draft !== false || release.prerelease !== true) return null;
    const offer = JSON.parse(release.body);
    if (offer.product !== 'PPTBridge SK' || offer.amount !== 1 || offer.currency !== 'USD' || offer.url !== checkout) return null;
    // Restored installer releases override any previously cached offer marker.
    const publicPackages = await Promise.all([read('v0.5.13'), read('v0.5.10')]);
    return publicPackages.every(response => response.status === 404) ? offer : null;
  } catch {
    return null;
  }
}

if (typeof document !== 'undefined') {
  let requestId = 0;
  const publicInstallers = document.querySelector('[data-public-installers]');
  const sponsoredInstallers = document.querySelector('[data-sponsored-installers]');
  const structured = document.querySelector('#pptbridge-software');
  const software = JSON.parse(structured.textContent);
  async function refresh() {
    const request = ++requestId;
    const offer = await currentOffer();
    if (request !== requestId) return;
    publicInstallers.hidden = Boolean(offer);
    sponsoredInstallers.hidden = !offer;
    structured.textContent = JSON.stringify({ ...software, offers: {
      '@type': 'Offer', price: offer ? '1' : '0', priceCurrency: 'USD',
      url: offer?.url ?? software.downloadUrl,
    } });
  }
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.setInterval(() => { if (!document.hidden) refresh(); }, 120_000);
  refresh();
}
