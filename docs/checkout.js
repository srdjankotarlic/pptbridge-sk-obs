// Base links work without JS. Keep the selected plan and never forward arbitrary URL parameters.
(() => {
  const sale = document.getElementById('winter-sale-2026');
  const onSale = sale && Date.now() < Date.parse('2027-01-05T18:00:00Z');
  if (sale) sale.hidden = !onSale;

  const incoming = new URLSearchParams(location.search);
  const allowed = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const tags = allowed.filter(key => incoming.get(key));
  for (const link of document.querySelectorAll('a[href]')) {
    if (link.getAttribute('href').startsWith('#')) continue;
    const url = new URL(link.href);
    const checkout = url.origin === 'https://srdjankotarlic.itch.io' && url.pathname === '/pptbridge-sk';
    const page = url.origin === location.origin && /(?:\/|\.html)$/.test(url.pathname);
    if (!checkout && !page) continue;
    if (checkout && onSale) url.searchParams.set('utm_campaign', 'winter_sale_2026');
    for (const key of tags) url.searchParams.set(key, incoming.get(key));
    if (tags.length || (checkout && onSale)) link.href = url.href;
  }
})();
