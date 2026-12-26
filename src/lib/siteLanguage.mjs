// The site has a German side (/ and every older page) and an English one (/en/), which only invited accounts
// get to see. This remembers which was used last, so opening the site from outside lands there. Moving around
// inside the site is never redirected.
export const LANG_KEY = 'gw-site-lang-v1';
// Set while the signed-in account is one LangLoop lets in. Only then does anything on the site lead to the English
// side (global.css hides 德文｜英文 otherwise). This is about what is shown: the cards are guarded by LangLoop itself.
export const ENGLISH_KEY = 'gw-en-access-v1';
export const LANGUAGES = [
  { id: 'de', label: '德文', href: '/' },
  { id: 'en', label: '英文', href: '/en/' }
];

// Runs in the page head, before anything is drawn (Layout.astro inlines its source), so it must not use
// anything from outside its own body. Returns true when it sent the visitor to the English side.
// Only a fresh arrival at / can be redirected: a link inside the site, the back button and a reload all stay.
export function enterSite(win, { lang, isGermanHome, key, englishKey }) {
  let english = false;
  try { english = win.localStorage.getItem(englishKey) === '1'; } catch { /* stays hidden */ }
  win.document.documentElement.toggleAttribute('data-english', english);
  const remember = () => { try { win.localStorage.setItem(key, lang); } catch { /* not remembered */ } };
  let saved = null;
  try { saved = win.localStorage.getItem(key); } catch { /* nothing remembered */ }
  if (isGermanHome && english && saved === 'en') {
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

export function setEnglishAccess(allowed) {
  document.documentElement.toggleAttribute('data-english', allowed);
  try {
    if (allowed) window.localStorage.setItem(ENGLISH_KEY, '1');
    else window.localStorage.removeItem(ENGLISH_KEY);
  } catch { /* shown on this page only */ }
}

// Set as the link is followed, for browsers that hide where a visit came from.
export function rememberLanguage(lang) {
  try { window.localStorage.setItem(LANG_KEY, lang); } catch { /* not remembered */ }
}
