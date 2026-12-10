# Website translations

The English landing page (`docs/index.html`) is the only source. Translated
copies in `docs/<lang>/index.html` are generated from it; do not edit them by hand.

Languages: German (`de`), Spanish (`es`), French (`fr`), Italian (`it`),
Brazilian Portuguese (`pt-br`), Japanese (`ja`) and Korean (`ko`).

## After changing the English page

1. Run `node scripts/i18n-pages.js build`. It refreshes `i18n/home/en.json`,
   the language switcher, `hreflang` links and the sitemap.
2. If the build stops with "missing unit(s)", the English text changed. Add the
   new ids from `i18n/home/en.json` to every `i18n/home/<lang>.json` and remove
   ids that no longer exist, then build again.
3. Run `node scripts/i18n-pages.js check` (CI runs it too).

URLs, version numbers and prices appear as `{{0}}`, `{{1}}`… in the text. Keep
them in translations; the build fills in the current English values, so a new
release or price change needs no translation update.

`I18N_LANGS=de node scripts/i18n-pages.js build` builds only some languages
while a translation is in progress.
