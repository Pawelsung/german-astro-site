import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirebaseServices } from '../lib/firebase';
import { flushBeforeSignOut } from '../lib/cloudSync.mjs';

const provider = new GoogleAuthProvider();
// Always show the account chooser, so 「換一個帳號」 does not sign the same account straight back in.
provider.setCustomParameters({ prompt: 'select_account' });

const SIGN_IN_ERRORS = {
  'auth/popup-blocked': '登入視窗被瀏覽器擋住了，請允許彈出視窗後再按一次。',
  'auth/popup-closed-by-user': '登入視窗已關閉，要登入請再按一次。',
  'auth/network-request-failed': '連不上網路，請確認連線後再按一次。',
  default: '登入沒有完成，請再試一次。'
};

// The sign-in button inside a page that needs an invited account (listening, writing, the English side).
export function useGoogleSignIn() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');

  async function signIn() {
    const services = getFirebaseServices();
    if (!services) { setFailed('登入服務暫時無法使用，請稍後再試。'); return; }
    setBusy(true);
    setFailed('');
    try { await signInWithPopup(services.auth, provider); } catch (error) { setFailed(SIGN_IN_ERRORS[error?.code] || SIGN_IN_ERRORS.default); }
    setBusy(false);
  }
  async function switchAccount() {
    const services = getFirebaseServices();
    if (!services) return;
    // Practice still waiting to upload belongs to the account being left.
    await flushBeforeSignOut();
    await signOut(services.auth);
  }
  return { busy, failed, signIn, switchAccount };
}
