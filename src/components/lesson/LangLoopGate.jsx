import React, { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirebaseServices } from '../../lib/firebase';
import { flushBeforeSignOut } from '../../lib/cloudSync.mjs';

const provider = new GoogleAuthProvider();
// Always show the account chooser, so 「換一個帳號」 does not sign the same account straight back in.
provider.setCustomParameters({ prompt: 'select_account' });

const SIGN_IN_ERRORS = {
  'auth/popup-blocked': '登入視窗被瀏覽器擋住了，請允許彈出視窗後再按一次。',
  'auth/popup-closed-by-user': '登入視窗已關閉，要登入請再按一次。',
  'auth/network-request-failed': '連不上網路，請確認連線後再按一次。',
  default: '登入沒有完成，請再試一次。'
};

// What listening and writing show until LangLoop lets the visitor in.
// access comes from useLangLoopAccess; feature is the page's name, e.g. 「聽力練習」.
export default function LangLoopGate({ access, feature }) {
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

  if (access.status === 'loading') return <p className="calm-loading">確認帳號…</p>;

  const [title, body] = access.status === 'signed-out'
    ? ['這是受邀功能', `${feature}連到另一個服務 LangLoop，只開放給受邀的 Google 帳號。單字和文法練習不用登入就能用。`]
    : access.status === 'error'
      ? ['暫時連不上 LangLoop', '可能是網路不穩，或 LangLoop 暫時沒有回應。你的帳號和進度都沒有受影響。']
      : ['這個帳號沒有受邀', `${access.email ? `目前登入的是 ${access.email}。` : ''}${feature}只開放給受邀的帳號，單字和文法練習都可以照常使用。`];

  return <div className="calm-notice fx-enter">
    <h1>{title}</h1>
    <p>{body}</p>
    <div className="calm-stack">
      {access.status === 'signed-out' && <button type="button" className="calm-primary" disabled={busy} onClick={signIn}>{busy ? '登入中…' : '用 Google 登入'}</button>}
      {access.status === 'error' && <button type="button" className="calm-primary" onClick={access.retry}>再試一次</button>}
      {access.status === 'denied' && <button type="button" className="calm-secondary" onClick={switchAccount}>換一個帳號</button>}
      {failed && <p role="alert" className="lf-field-error">{failed}</p>}
      <a className="calm-link" href="/">回首頁</a>
    </div>
  </div>;
}
