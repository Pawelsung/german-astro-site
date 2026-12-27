// The English cards: what the learner saved in LangLoop's word list (生字本), plus a copy on this device so
// they can still be reviewed when LangLoop cannot be reached. The copy lives in Cache Storage rather than
// localStorage: it grows with every video, and must never use up the room the German progress needs.
import { toSavedCards } from './savedCards.mjs';
import { setEnglishAccess } from './siteLanguage.mjs';
import { VOICE_STORE } from './voiceClips.mjs';

const STORE = 'gw-en-cards-v1';
const PATH = '/en/saved-words.json';

// Tells the page (the counts on 德文｜英文) that the copy changed. The key keeps it from starting a sync.
const announce = () => window.dispatchEvent(new CustomEvent('learning-progress-updated', { detail: { key: STORE } }));

// The copy, or null when there is none. With a uid, only that account's copy counts.
export async function readEnglishCards(uid) {
  try {
    const copy = await (await caches.match(PATH, { cacheName: STORE }))?.json();
    return copy && (!uid || copy.uid === uid) ? toSavedCards(copy.words, 'en') : null;
  } catch { return null; } // no copy: private windows and older browsers may not have Cache Storage
}

// LangLoop answered with this account's list, so the account is invited: its cards are kept and the English side shows.
export async function keepEnglishCards(uid, words) {
  setEnglishAccess(true);
  try {
    const english = words.filter(word => word?.language === 'en');
    await (await caches.open(STORE)).put(PATH, new Response(JSON.stringify({ uid, words: english })));
    announce();
  } catch { /* reviewing still works, only not offline */ }
}

// Signed out, or not invited: the copy and the clips of its sentences go, and the English side is hidden again.
export async function forgetEnglishCards() {
  setEnglishAccess(false);
  try {
    await caches.delete(VOICE_STORE);
    if (await caches.delete(STORE)) announce();
  } catch { /* nothing was kept */ }
}

// 'loading' → 'signed-out' | 'denied' | 'error' | 'ok'. stale: LangLoop did not answer, so the cards are older ones.
export const CARDS_LOADING = { status: 'loading', cards: [], stale: false, busy: false, email: '' };

// Shows this device's copy at once, then what LangLoop has now. `update` takes (state) => state; `list` asks
// LangLoop; `isCurrent` turns false once the account changed, so a late answer is not kept for the wrong person.
export async function loadEnglishCards({ user, list, update, isCurrent = () => true }) {
  update(prev => ({ ...prev, email: user.email || '', busy: true }));
  const copy = await readEnglishCards(user.uid);
  if (copy) update(prev => (prev.status === 'ok' ? prev : { ...prev, status: 'ok', cards: copy }));
  try {
    const words = await list(user);
    if (!isCurrent()) return;
    await keepEnglishCards(user.uid, words);
    update(prev => ({ ...prev, status: 'ok', cards: toSavedCards(words, 'en'), stale: false, busy: false }));
  } catch (error) {
    if (!isCurrent()) return;
    if (error?.status === 401 || error?.status === 403) {
      await forgetEnglishCards();
      update(prev => ({ ...CARDS_LOADING, status: 'denied', email: prev.email }));
      return;
    }
    update(prev => ({ ...prev, status: prev.status === 'ok' ? 'ok' : 'error', stale: prev.status === 'ok', busy: false }));
  }
}
