// The site has a German side (/ and every older page) and an English one (/en/). This remembers which was
// used last, so opening the site from outside lands there. Moving around inside the site is never redirected.
export const LANG_KEY = 'gw-site-lang-v1';
export const LANGUAGES = [
  { id: 'de', label: '德文', href: '/' },
  { id: 'en', label: '英文', href: '/en/' }
];

// Runs in the page head, before anything is drawn (Layout.astro inlines its source), so it must not use
// anything from outside its own body. Returns true when it sent the visitor to the English side.
// Only a fresh arrival at / can be redirected: a link inside the site, the back button and a reload all stay.
export function enterSite(win, { lang, isGermanHome, key }) {
  const remember = () => { try { win.localStorage.setItem(key, lang); } catch { /* not remembered */ } };
  let saved = null;
  try { saved = win.localStorage.getItem(key); } catch { /* nothing remembered */ }
  if (isGermanHome && saved === 'en') {
    const type = win.performance?.getEntriesByType?.('navigation')?.[0]?.type || 'navigate';
    let inside = false;
    try { inside = new URL(win.document.referrer).origin === win.location.origin; } catch { /* no referrer */ }
    if (type === 'navigate' && !inside) {
      win.location.replace('/en/');
      return true;
    }
  }
  remember();
  // A page brought back whole by the back button does not run this again.
  win.addEventListener('pageshow', event => { if (event.persisted) remember(); });
  return false;
}

// Set as the link is followed, for browsers that hide where a visit came from.
export function rememberLanguage(lang) {
  try { window.localStorage.setItem(LANG_KEY, lang); } catch { /* not remembered */ }
}
