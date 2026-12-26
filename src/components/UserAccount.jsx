import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseServices, hasFirebaseConfig } from '../lib/firebase';
import { collectLocalProgress, marksOf, mergeLesson1Remote, mergeRemoteActivity, mergeLessonValue, mergeRemoteProgress, MERGED_LESSON_KEYS, PROGRESS_KEYS, REVIEW_KEYS, readJSON, readReviewValue, writeJSON } from '../lib/progressStorage';
import { changedKeys, hashProgress, mergeReviewValues, newerFormat, readMarks, readOwner, readSyncState, SCHEMA, setFlushPending, shouldDownload, stableStringify, tooLarge, unknownSchema, withTimeout, writeMarks, writeOwner, writeSyncState } from '../lib/cloudSync.mjs';
import { CLOCK_SKEW_MS, serverTimeFrom, setClockOffset, syncNow } from '../lib/syncTime.mjs';

import { ACTIVITY_KEY } from '../lib/dailyActivity.mjs';

const provider = new GoogleAuthProvider();
// Every progress key syncs, plus the daily activity record, which has no storage key of its own in PROGRESS_KEYS.
const PROGRESS_DOCS = [...Object.keys(PROGRESS_KEYS), 'activity'];
const REVIEW_SYNC_DELAY = 5000;
const LESSON_SYNC_DELAY = 700;
const PULL_GAP = 30000;
// The same sync problem comes back on every answer while offline; show it once in a while.
const NOTICE_REPEAT_MS = 10 * 60 * 1000;
const FORMAT_NOTICE = '網站已經更新，請重新整理頁面再同步。這台裝置上的紀錄都還在。';
const TOO_LARGE_NOTICE = '有一課的紀錄太大，沒辦法同步到雲端，紀錄仍在這台裝置。請到第 1 課匯出備份。';

function mergeUnique(a = [], b = []) {
  return [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])];
}

function mergeRemoteValue(key, legacyValue, splitValue) {
  if (splitValue === undefined) return legacyValue;
  if (legacyValue === undefined) return splitValue;

  if (key === 'lesson2') {
    return {
      starred: mergeUnique(legacyValue.starred, splitValue.starred),
      srs: { ...(legacyValue.srs || {}), ...(splitValue.srs || {}) },
      history: [...(legacyValue.history || []), ...(splitValue.history || [])].slice(-250)
    };
  }

  if (key === 'lesson1Words') {
    // The compact format (and anything newer) is an object; the format check looks at it next.
    if (splitValue && typeof splitValue === 'object' && !Array.isArray(splitValue)) return splitValue;
    return Array.isArray(splitValue) && splitValue.length > 0 ? splitValue : legacyValue;
  }

  if (key === 'lesson1Stats') {
    return splitValue || legacyValue;
  }

  if (key === 'lesson3' || key === 'lesson4' || key === 'lesson5' || key === 'lesson6' || key === 'lesson7' || key === 'lesson8' || key === 'lesson9') {
    return { ...(legacyValue || {}), ...(splitValue || {}) };
  }

  return splitValue;
}

function getAuthErrorMessage(error) {
  const code = error?.code || '';

  // Setup problems (configuration, domain, provider) are for the site owner and stay in the console.
  const messages = {
    'auth/configuration-not-found': '目前無法登入，學習紀錄先存在這台裝置。',
    'auth/operation-not-allowed': '目前無法用這個方式登入，學習紀錄先存在這台裝置。',
    'auth/unauthorized-domain': '這個網址目前無法登入，請改用正式網站登入。',
    'auth/popup-closed-by-user': '登入視窗已關閉。要同步紀錄，請再按一次登入。',
    'auth/cancelled-popup-request': '已改用新開的登入視窗。',
    'auth/popup-blocked': '登入視窗被瀏覽器擋住了，請允許彈出視窗後再按一次登入。',
    'auth/network-request-failed': '連不上網路，請確認連線後再按一次登入。',
    'auth/email-already-in-use': '這個 Email 已經註冊過，請改按登入。',
    'auth/user-not-found': '找不到這個 Email 的帳號，可以按註冊建立。',
    'auth/wrong-password': 'Email 或密碼不對，請再試一次。',
    'auth/invalid-credential': 'Email 或密碼不對，請再試一次。',
    'auth/invalid-email': 'Email 格式看起來不對，請檢查後再試一次。',
    'auth/weak-password': '密碼至少要 6 個字元。'
  };

  return messages[code] || '登入沒有完成，請稍後再按一次登入。';
}

function getSyncErrorMessage(error) {
  const code = error?.code || '';

  const messages = {
    'permission-denied': '同步沒有完成，紀錄仍在這台裝置。請重新登入後再按同步。',
    'unauthenticated': '登入已過期，紀錄仍在這台裝置。請重新登入後再按同步。',
    'resource-exhausted': '今天的雲端同步量已滿，紀錄仍在這台裝置，明天會自動再同步。',
    'unavailable': '暫時連不上雲端，紀錄仍在這台裝置，稍後會自動再同步。',
    'not-found': '雲端還沒準備好，紀錄仍在這台裝置，請稍後再按同步。',
    'invalid-argument': TOO_LARGE_NOTICE
  };

  return messages[code] || '同步沒有完成，紀錄仍在這台裝置，請稍後再按同步。';
}

function describeOffset(ms) {
  const minutes = Math.round(Math.abs(ms) / 60000);
  return minutes >= 120 ? `${Math.round(minutes / 60)} 小時` : `${minutes} 分鐘`;
}

// Merges trust each device's clock (see syncTime.mjs). Once per page, compare it with the
// time on this site's server, read from a response header; nothing is downloaded.
let clockCheck = null;
function checkClock() {
  if (!clockCheck) {
    clockCheck = (async () => {
      try {
        const sent = Date.now();
        const response = await withTimeout(fetch('/vocab/index.json', { method: 'HEAD', cache: 'no-store' }), 5000);
        const server = serverTimeFrom(response.headers);
        if (server === null) throw new Error('no Date header');
        return setClockOffset(server - (sent + Date.now()) / 2);
      } catch {
        clockCheck = null; // try again on the next sync
        return 0;
      }
    })();
  }
  return clockCheck;
}

async function loadRemoteProgress(db, uid) {
  const legacyRef = doc(db, 'users', uid, 'learning', 'progress');
  const legacySnap = await getDoc(legacyRef);
  const remote = legacySnap.exists() ? legacySnap.data() : {};

  const docs = await Promise.all(
    PROGRESS_DOCS.map(async (key) => {
      const snap = await getDoc(doc(db, 'users', uid, 'learning', key));
      return [key, snap.exists() ? snap.data()?.value : undefined];
    })
  );

  docs.forEach(([key, value]) => {
    remote[key] = mergeRemoteValue(key, remote[key], value);
  });

  return remote;
}

async function readRemoteMeta(db, uid) {
  const snap = await getDoc(doc(db, 'users', uid, 'learning', 'progressMeta'));
  const data = snap.exists() ? snap.data() : {};
  return { updatedAt: data?.updatedAt || '', schema: data?.schema || '' };
}

// Returns the keys left out because they are too large for one Firestore document.
async function saveRemoteProgress(db, uid, progress, keys) {
  const skipped = keys.filter((key) => tooLarge(progress[key]));
  const sending = keys.filter((key) => !skipped.includes(key));
  if (!sending.length) return skipped;
  await withTimeout(Promise.all(
    sending.map((key) =>
      setDoc(
        doc(db, 'users', uid, 'learning', key),
        {
          value: progress[key] ?? null,
          updatedAt: progress.updatedAt
        },
        { merge: key !== 'activity' }
      )
    )
  ));

  await withTimeout(setDoc(
    doc(db, 'users', uid, 'learning', 'progressMeta'),
    {
      updatedAt: progress.updatedAt,
      schema: SCHEMA
    },
    { merge: true }
  ));
  return skipped;
}

// The marks base is what the cloud now holds; a lesson left out of the upload keeps its old base.
function syncedMarks(uid, progress, skipped) {
  const marks = marksOf(progress);
  const before = readMarks(uid);
  if (skipped.includes('lesson2')) marks.lesson2 = before.lesson2;
  if (skipped.includes('lesson5')) marks.lesson5 = before.lesson5;
  return marks;
}

// Keys left out stay unhashed, so the next sync tries them again.
function syncedHashes(progress, skipped) {
  const hashes = hashProgress(progress, PROGRESS_DOCS);
  skipped.forEach((key) => { delete hashes[key]; });
  return hashes;
}

export default function UserAccount({ compact = false }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(hasFirebaseConfig ? '尚未登入' : '本機紀錄');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);
  // Problems the person must see. Shown over the page, because lesson pages keep this component hidden.
  const [notice, setNotice] = useState('');
  // This device's progress was synced with another account; nothing syncs until the person decides.
  const [conflict, setConflict] = useState(false);
  const [mounted, setMounted] = useState(false);
  const lastNoticeRef = useRef({ message: '', at: 0 });
  const notify = useCallback((message) => {
    setStatus(message);
    setNotice(message);
    lastNoticeRef.current = { message, at: Date.now() };
  }, []);
  const notifyOnce = useCallback((message) => {
    const last = lastNoticeRef.current;
    if (last.message === message && Date.now() - last.at < NOTICE_REPEAT_MS) setStatus(message);
    else notify(message);
  }, [notify]);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 7000);
    return () => clearTimeout(timer);
  }, [notice]);
  const userRef = useRef(null);
  const syncingRef = useRef(false);
  const syncTimerRef = useRef(null);
  const pullingRef = useRef(false);
  const lastPullRef = useRef(0);
  const syncQueueRef = useRef(Promise.resolve());
  // 'conflict' (another account's progress) or 'format' (cloud written by a newer site): no syncing.
  const blockedRef = useRef('');
  const clockWarnedRef = useRef(false);

  const blockForFormat = useCallback(() => {
    blockedRef.current = 'format';
    notify(FORMAT_NOTICE);
  }, [notify]);

  const prepare = useCallback(async () => {
    const offset = await checkClock();
    if (Math.abs(offset) > CLOCK_SKEW_MS && !clockWarnedRef.current) {
      clockWarnedRef.current = true;
      notify(`這台裝置的時間和網路時間差了約 ${describeOffset(offset)}。請先校正系統時間，不然這台和其他裝置的練習紀錄可能互相蓋掉。`);
    }
  }, [notify]);

  const runSync = useCallback(async (nextStatus) => {
    const services = getFirebaseServices();
    const currentUser = userRef.current;
    if (!services || !currentUser || blockedRef.current) return false;
    const { uid } = currentUser;

    try {
      await prepare();
      const progress = collectLocalProgress();
      const state = readSyncState(uid);
      let keys = changedKeys(progress, PROGRESS_DOCS, state.hashes);
      // Activity could not be read with a device id; never overwrite the cloud copy with nothing.
      if (progress.activity === null) keys = keys.filter((key) => key !== 'activity');
      // An upload replaces the cloud copy, so every key first takes in what other devices put there.
      const toMerge = keys.filter((key) => key === 'activity' || REVIEW_KEYS.includes(key) || key === 'lesson1Words' || MERGED_LESSON_KEYS.includes(key));
      if (toMerge.length) {
        const snaps = await withTimeout(Promise.all(toMerge.map((key) => getDoc(doc(services.db, 'users', uid, 'learning', key)))));
        if (userRef.current?.uid !== uid) return false;
        const remotes = snaps.map((snap) => (snap.exists() ? snap.data()?.value : null));
        if (toMerge.some((key, index) => newerFormat(key, remotes[index]))) {
          blockForFormat();
          return false;
        }
        const context = { marks: readMarks(uid), now: syncNow() };
        // Read local again after the wait, in case another answer was saved meanwhile.
        syncingRef.current = true;
        try {
          let changed = false;
          toMerge.forEach((key, index) => {
            const remote = remotes[index];
            if (key === 'activity') {
              progress.activity = mergeRemoteActivity(remote);
              // If the cloud already contains the result, no activity write is needed.
              if (stableStringify(progress.activity) === stableStringify(remote)) keys = keys.filter(key => key !== 'activity');
              return;
            }
            if (key === 'lesson1Words') {
              const result = mergeLesson1Remote(remote, context.now);
              progress.lesson1Words = result.value;
              changed = changed || result.changed;
              return;
            }
            const isReview = REVIEW_KEYS.includes(key);
            const current = isReview ? readReviewValue(key) : readJSON(PROGRESS_KEYS[key], null);
            progress[key] = isReview ? mergeReviewValues(current, remote) : mergeLessonValue(key, current, remote, context);
            if (stableStringify(progress[key]) !== stableStringify(current)) {
              writeJSON(PROGRESS_KEYS[key], progress[key]);
              changed = true;
            }
          });
          if (changed) window.dispatchEvent(new CustomEvent('learning-progress-updated'));
        } finally {
          syncingRef.current = false;
        }
      }
      // Nothing recorded here (or not downloaded yet) must not become an empty document in the cloud.
      keys = keys.filter((key) => progress[key] !== null && progress[key] !== undefined);
      // Another device uploaded since this tab last looked: the old time is kept, so the next look downloads it.
      const behind = keys.length > 0 && (await withTimeout(readRemoteMeta(services.db, uid))).updatedAt !== state.remoteAt;
      const skipped = await saveRemoteProgress(services.db, uid, progress, keys);
      writeSyncState(uid, { ...state, remoteAt: keys.length > skipped.length && !behind ? progress.updatedAt : state.remoteAt, hashes: syncedHashes(progress, skipped) });
      writeMarks(uid, syncedMarks(uid, progress, skipped));
      writeOwner(uid);
      if (skipped.length) notifyOnce(TOO_LARGE_NOTICE);
      else setStatus(nextStatus);
      return true;
    } catch (error) {
      console.error(error);
      notifyOnce(getSyncErrorMessage(error));
      return false;
    }
  }, [blockForFormat, notifyOnce, prepare]);

  // One sync at a time: a timer, the sync button and signing out may all ask at once.
  const syncLocalProgress = useCallback((nextStatus = '已同步') => {
    const next = syncQueueRef.current.catch(() => false).then(() => runSync(nextStatus));
    syncQueueRef.current = next;
    return next;
  }, [runSync]);

  // Downloads only when some device has uploaded since this tab last looked.
  const pullRemote = useCallback(async () => {
    const services = getFirebaseServices();
    const currentUser = userRef.current;
    if (!services || !currentUser || pullingRef.current || blockedRef.current) return;
    pullingRef.current = true;
    lastPullRef.current = Date.now();
    const { uid } = currentUser;

    try {
      await prepare();
      const meta = await withTimeout(readRemoteMeta(services.db, uid));
      if (unknownSchema(meta.schema)) {
        blockForFormat();
        return;
      }
      if (!shouldDownload(readSyncState(uid), meta.updatedAt)) {
        await syncLocalProgress('已同步');
        return;
      }

      setStatus('同步中…');
      const remoteProgress = await withTimeout(loadRemoteProgress(services.db, uid));
      if (userRef.current?.uid !== uid) return;
      if (PROGRESS_DOCS.some((key) => newerFormat(key, remoteProgress[key]))) {
        blockForFormat();
        return;
      }
      let merged;
      syncingRef.current = true;
      try {
        merged = mergeRemoteProgress(remoteProgress, { marks: readMarks(uid), now: syncNow() });
        window.dispatchEvent(new CustomEvent('learning-progress-updated'));
      } finally {
        syncingRef.current = false;
      }
      const keys = changedKeys(merged, PROGRESS_DOCS, hashProgress(remoteProgress, PROGRESS_DOCS));
      const skipped = await saveRemoteProgress(services.db, uid, merged, keys);
      writeSyncState(uid, { downloadedAt: Date.now(), remoteAt: keys.length > skipped.length ? merged.updatedAt : meta.updatedAt, hashes: syncedHashes(merged, skipped) });
      writeMarks(uid, syncedMarks(uid, merged, skipped));
      writeOwner(uid);
      if (skipped.length) notifyOnce(TOO_LARGE_NOTICE);
      else setStatus('已同步');
    } catch (error) {
      console.error(error);
      notifyOnce(getSyncErrorMessage(error));
    } finally {
      pullingRef.current = false;
    }
  }, [blockForFormat, notifyOnce, prepare, syncLocalProgress]);

  // Sends anything still waiting before signing out, here or from another component.
  const flushPending = useCallback(async () => {
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    await syncLocalProgress('已同步');
  }, [syncLocalProgress]);

  useEffect(() => {
    setFlushPending(flushPending);
    return () => setFlushPending(null);
  }, [flushPending]);

  useEffect(() => {
    const services = getFirebaseServices();
    if (!services) return;

    return onAuthStateChanged(services.auth, async (nextUser) => {
      userRef.current = nextUser;
      setUser(nextUser);
      if (blockedRef.current === 'conflict') blockedRef.current = '';
      setConflict(false);

      if (!nextUser) {
        setStatus('本機紀錄');
        return;
      }

      // Progress last synced with another account stays out of this one unless the person says so.
      const owner = readOwner();
      if (owner && owner !== nextUser.uid) {
        blockedRef.current = 'conflict';
        setConflict(true);
        setStatus('這台裝置的紀錄屬於另一個帳號，還沒有同步');
        return;
      }

      await pullRemote();
    });
  }, [pullRemote]);

  function mergeIntoThisAccount() {
    const currentUser = userRef.current;
    if (!currentUser) return;
    writeOwner(currentUser.uid);
    blockedRef.current = '';
    setConflict(false);
    pullRemote();
  }

  useEffect(() => {
    if (!user) return;

    const handleProgressUpdated = (event) => {
      if (syncingRef.current) return;
      if (event.detail?.key && event.detail.key !== ACTIVITY_KEY && !Object.values(PROGRESS_KEYS).includes(event.detail.key)) return;
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = window.setTimeout(() => {
        syncTimerRef.current = null;
        setStatus('自動同步中…');
        syncLocalProgress('已自動同步');
      }, REVIEW_KEYS.some((key) => PROGRESS_KEYS[key] === event.detail?.key) ? REVIEW_SYNC_DELAY : LESSON_SYNC_DELAY);
    };

    // A review session ends by leaving the page, so anything still waiting goes out now.
    // Coming back to a tab left open picks up what other devices did in the meantime.
    const flushWhenHidden = () => {
      if (document.visibilityState === 'visible') {
        if (Date.now() - lastPullRef.current >= PULL_GAP) pullRemote();
        return;
      }
      if (!syncTimerRef.current) return;
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
      syncLocalProgress('已自動同步');
    };

    window.addEventListener('learning-progress-updated', handleProgressUpdated);
    document.addEventListener('visibilitychange', flushWhenHidden);
    return () => {
      window.removeEventListener('learning-progress-updated', handleProgressUpdated);
      document.removeEventListener('visibilitychange', flushWhenHidden);
      window.clearTimeout(syncTimerRef.current);
    };
  }, [user, syncLocalProgress, pullRemote]);

  useEffect(() => {
    const warn = () => notifyOnce('這台裝置的儲存空間不夠了，請先到第 1 課匯出備份。');
    window.addEventListener('learning-storage-error', warn);
    return () => window.removeEventListener('learning-storage-error', warn);
  }, [notifyOnce]);

  async function handleGoogleLogin() {
    const services = getFirebaseServices();
    if (!services) {
      notify('目前沒有雲端同步，學習紀錄存在這台裝置。');
      return;
    }

    setStatus('登入中…');
    try {
      await signInWithPopup(services.auth, provider);
    } catch (error) {
      console.error(error);
      notify(getAuthErrorMessage(error));
    }
  }

  async function handleEmailSubmit(event, action) {
    event.preventDefault();
    const services = getFirebaseServices();
    if (!services) {
      notify('目前沒有雲端同步，學習紀錄存在這台裝置。');
      return;
    }

    setStatus('登入中…');

    try {
      if (action === 'signup') {
        await createUserWithEmailAndPassword(services.auth, email, password);
      } else {
        await signInWithEmailAndPassword(services.auth, email, password);
      }
    } catch (error) {
      console.error(error);
      notify(getAuthErrorMessage(error));
    }
  }

  async function handleManualSync() {
    const services = getFirebaseServices();
    if (!services || !user) return;
    if (blockedRef.current === 'format') { notify(FORMAT_NOTICE); return; }
    if (blockedRef.current === 'conflict') { setConflict(true); return; }

    setStatus('同步中…');
    await syncLocalProgress('已同步');
  }

  async function handleLogout() {
    const services = getFirebaseServices();
    if (!services) return;
    await flushPending();
    await signOut(services.auth);
  }

  const overlay = mounted ? createPortal(
    <>
      {notice && !conflict && <p role="alert" className="speech-toast">{notice}</p>}
      {conflict && (
        <div role="alertdialog" aria-labelledby="sync-conflict-text" className="sync-conflict">
          <p id="sync-conflict-text">這台裝置上的學習紀錄，上次是和另一個帳號同步的。要把它合併到 {user?.email || '這個帳號'} 嗎？決定前不會同步，在這台做的練習先留在這台裝置。</p>
          <div className="sync-conflict-actions">
            <button type="button" onClick={mergeIntoThisAccount}>合併到這個帳號</button>
            <button type="button" onClick={handleLogout}>登出</button>
          </div>
        </div>
      )}
    </>,
    document.body
  ) : null;

  if (compact) {
    return (
      <div className="flex shrink-0 items-center gap-2">
        {overlay}
        <span className="hidden max-w-[14rem] truncate rounded-full bg-surface/90 border border-amber-line px-3 py-1.5 text-xs font-black text-ink-muted sm:inline-block">
          {user ? user.email || '已登入' : status}
        </span>
        {user ? (
          <>
            <button onClick={handleManualSync} className="min-h-11 rounded-full bg-amber-soft px-4 text-xs font-black text-amber-ink" type="button">
              同步
            </button>
            <button onClick={handleLogout} className="min-h-11 rounded-full bg-surface-muted px-4 text-xs font-black text-ink-soft" type="button">
              登出
            </button>
          </>
        ) : (
          <button onClick={handleGoogleLogin} className="min-h-11 rounded-full bg-amber-strong px-4 text-xs font-black text-on-solid disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted" type="button" disabled={!hasFirebaseConfig}>
            <span className="sm:hidden">登入</span><span className="hidden sm:inline">登入同步紀錄</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-line bg-amber-soft/80 p-4">
      {overlay}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-base md:text-lg font-black text-ink">
            {user ? `學習紀錄同步到 ${user.email || '這個帳號'}` : '登入後同步學習紀錄'}
          </h3>
          <p className="mt-1 text-xs md:text-sm font-bold text-ink-muted">{status}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {user ? (
            <>
              <button onClick={handleManualSync} className="rounded-2xl bg-amber-strong px-4 py-2.5 text-sm font-black text-on-solid" type="button">
                立即同步
              </button>
              <button onClick={handleLogout} className="rounded-2xl bg-surface px-4 py-2.5 text-sm font-black text-ink-soft border border-line" type="button">
                登出
              </button>
            </>
          ) : (
            <>
              <button onClick={handleGoogleLogin} className="rounded-2xl bg-amber-strong px-4 py-2.5 text-sm font-black text-on-solid disabled:opacity-50" type="button" disabled={!hasFirebaseConfig}>
                Google 登入
              </button>
              <button onClick={() => setShowEmailForm((value) => !value)} className="rounded-2xl bg-surface px-4 py-2.5 text-sm font-black text-ink-soft border border-line" type="button">
                Email
              </button>
            </>
          )}
        </div>
      </div>

      {!hasFirebaseConfig && (
        <p className="mt-4 rounded-2xl bg-surface px-4 py-3 text-sm font-bold text-ink-muted">
          尚未設定 Firebase 環境變數，目前使用本機紀錄。
        </p>
      )}

      {showEmailForm && !user && (
        <form className="mt-4 grid gap-2 md:grid-cols-[1fr_1fr_auto_auto]">
          <input value={email} onChange={(event) => setEmail(event.target.value)} className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-amber-solid" placeholder="email" type="email" required />
          <input value={password} onChange={(event) => setPassword(event.target.value)} className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-amber-solid" placeholder="password" type="password" minLength={6} required />
          <button onClick={(event) => handleEmailSubmit(event, 'signin')} className="rounded-2xl bg-ink px-4 py-3 text-sm font-black text-surface" type="submit">
            登入
          </button>
          <button onClick={(event) => handleEmailSubmit(event, 'signup')} className="rounded-2xl bg-surface px-4 py-3 text-sm font-black text-ink-soft border border-line" type="submit">
            註冊
          </button>
        </form>
      )}
    </div>
  );
}
