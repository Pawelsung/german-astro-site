import { useGoogleSignIn } from './useGoogleSignIn';
import { getFirebaseServices } from '../lib/firebase';
import { openLangLoop } from '../lib/langloopClient';
import { cardsNotice } from '../lib/englishNotices.mjs';

async function goToLangLoop() {
  const user = getFirebaseServices()?.auth.currentUser;
  if (user) openLangLoop(await user.getIdToken());
}

// The notice for `saved` (useEnglishCards) with its button ready to use, or null when there are cards to show.
export function useCardsNotice(saved) {
  const { busy, failed, signIn, switchAccount } = useGoogleSignIn();
  const notice = cardsNotice(saved);
  if (!notice) return null;
  const buttons = {
    'sign-in': { label: busy ? '登入中…' : '用 Google 登入', onClick: signIn, disabled: busy },
    switch: { label: '換一個帳號', onClick: switchAccount },
    retry: { label: saved.busy ? '讀取中…' : '再試一次', onClick: saved.retry },
    open: { label: '打開 LangLoop', onClick: goToLangLoop }
  };
  return { ...notice, button: buttons[notice.action], failed };
}
