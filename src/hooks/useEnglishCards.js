import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { getFirebaseServices } from '../lib/firebase';
import { listSavedWords } from '../lib/langloopClient';
import { CARDS_LOADING, forgetEnglishCards, loadEnglishCards } from '../lib/englishCards';

// Words are saved in another tab while a video plays, so coming back here asks LangLoop again.
const REFRESH_GAP_MS = 30000;

// The signed-in learner's English cards: { status, cards, stale, busy, email, retry }, see englishCards.js.
export function useEnglishCards() {
  const [state, setState] = useState(CARDS_LOADING);
  const reload = useRef(() => {});

  useEffect(() => {
    const services = getFirebaseServices();
    if (!services) { setState({ ...CARDS_LOADING, status: 'signed-out' }); return undefined; }
    let run = 0;
    let askedAt = 0;
    const load = user => {
      const mine = ++run;
      const isCurrent = () => mine === run;
      askedAt = Date.now();
      return loadEnglishCards({ user, list: listSavedWords, isCurrent, update: change => { if (isCurrent()) setState(change); } });
    };
    const unsubscribe = onAuthStateChanged(services.auth, user => {
      run++;
      setState(user ? CARDS_LOADING : { ...CARDS_LOADING, status: 'signed-out' });
      if (user) load(user);
      else forgetEnglishCards();
    });
    reload.current = () => { if (services.auth.currentUser) load(services.auth.currentUser); };
    const onShow = () => { if (document.visibilityState === 'visible' && Date.now() - askedAt >= REFRESH_GAP_MS) reload.current(); };
    document.addEventListener('visibilitychange', onShow);
    return () => {
      run++;
      unsubscribe();
      document.removeEventListener('visibilitychange', onShow);
    };
  }, []);

  // The retry button stays usable while it reads, so the keyboard focus is not lost; pressing it again does nothing.
  return { ...state, retry: () => { if (!state.busy) reload.current(); } };
}
