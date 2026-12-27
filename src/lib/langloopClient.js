// Calls to LangLoop (the invite-only listening and AI service) with the visitor's Firebase ID token.
// LangLoop checks the token and its invite list on every call; hiding things here is only for looks.
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { getFirebaseServices } from './firebase';

export const LANGLOOP_URL = (import.meta.env.PUBLIC_LANGLOOP_URL || 'https://langloop-three.vercel.app').replace(/\/$/, '');

export class LangLoopError extends Error {
  constructor(message, code, status) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

// timeoutMs gives up on a server that never answers; freshToken asks Firebase for a new ID token first; blob is for a
// file instead of JSON (errors are JSON either way).
async function call(user, path, { method = 'GET', json, form, timeoutMs, freshToken = false, blob = false } = {}) {
  // AbortController rather than AbortSignal.timeout, which older iOS Safari lacks. The timer also covers fetching the token.
  const controller = timeoutMs ? new AbortController() : null;
  let timer;
  const expired = new Promise((_, reject) => { if (timeoutMs) timer = setTimeout(() => { controller.abort(); reject(new Error('timeout')); }, timeoutMs); });
  expired.catch(() => {}); // already reported through the race or the aborted fetch
  let response;
  try {
    const headers = { Authorization: `Bearer ${await Promise.race([user.getIdToken(freshToken), expired])}` };
    if (json !== undefined) headers['Content-Type'] = 'application/json';
    response = await fetch(`${LANGLOOP_URL}${path}`, { method, headers, body: json !== undefined ? JSON.stringify(json) : form, signal: controller?.signal });
    if (blob && response.ok) return await response.blob();
  } catch {
    throw new LangLoopError('連不上 LangLoop，請確認網路後再試。', 'NETWORK', 0);
  } finally {
    clearTimeout(timer);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new LangLoopError(data?.error?.message || '發生錯誤，請稍後再試。', data?.error?.code || 'HTTP', response.status);
  return data;
}

// 'ok' | 'denied' | 'error'. Only LangLoop saying no counts as denied; a dropped connection or a server fault is 'error'.
const ACCESS_TIMEOUT_MS = 10000;
// A 401 can just mean the saved ID token went stale, so that one is asked again with a fresh token before it counts as denied.
export async function checkAccess(user, freshToken = false) {
  try {
    return (await call(user, '/api/auth/access', { timeoutMs: ACCESS_TIMEOUT_MS, freshToken }))?.allowed === true ? 'ok' : 'denied';
  } catch (error) {
    if (error?.status === 401 && !freshToken) return checkAccess(user, true);
    return error?.status === 401 || error?.status === 403 ? 'denied' : 'error';
  }
}

// The whole word list (生字本), every language. The first call after a quiet spell has to wake the server up.
const WORDS_TIMEOUT_MS = 20000;
export async function listSavedWords(user, freshToken = false) {
  try {
    const words = (await call(user, '/api/words', { timeoutMs: WORDS_TIMEOUT_MS, freshToken }))?.words;
    // Anything but a list is a broken answer, not an empty word list.
    if (!Array.isArray(words)) throw new LangLoopError('LangLoop 回傳的內容讀不懂，請稍後再試。', 'BAD_RESPONSE', 0);
    return words;
  } catch (error) {
    if (error?.status === 401 && !freshToken) return listSavedWords(user, true);
    throw error;
  }
}
// An mp3 of the text in the voice of LangLoop's word cards. LangLoop pays for each one, so callers keep it (voiceClips.mjs).
// It pays even when nobody waits for the answer, and the next tap would pay again, so a long text gets plenty of time.
const SPEAK_TIMEOUT_MS = 60000;
export async function speakText(user, text, language, freshToken = false) {
  try {
    return await call(user, '/api/site/speak', { method: 'POST', json: { text, language }, timeoutMs: SPEAK_TIMEOUT_MS, freshToken, blob: true });
  } catch (error) {
    if (error?.status === 401 && !freshToken) return speakText(user, text, language, true);
    throw error;
  }
}
export const listProjects = async user => (await call(user, '/api/site/projects'))?.projects || [];
export const listChoices = async user => (await call(user, '/api/site/projects?all=1'))?.projects || [];
export const setShowOnSite = (user, id, showOnSite) => call(user, `/api/site/projects/${encodeURIComponent(id)}`, { method: 'PATCH', json: { showOnSite } });
export const getProject = async (user, id) => (await call(user, `/api/site/projects/${encodeURIComponent(id)}`))?.project;
export const lookupWord = async (user, word, sentence) => (await call(user, '/api/site/words/lookup', { method: 'POST', json: { word, sentence, language: 'de' } }))?.entry;
export const saveWord = async (user, entry, sentence, projectId) => (await call(user, '/api/site/words', { method: 'POST', json: { entry, sentence, projectId } }))?.word;
export const correctText = (user, { text, level, topic, spoken }) => call(user, '/api/site/correct', { method: 'POST', json: { text, level, topic, spoken } });

export async function transcribe(user, blob) {
  const form = new FormData();
  form.append('audio', blob, 'speech');
  return call(user, '/api/site/speech', { method: 'POST', form });
}

// Hands the sign-in to LangLoop with a form POST, so the token never appears in a URL.
export function openLangLoop(idToken) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = `${LANGLOOP_URL}/api/auth/handoff`;
  const input = document.createElement('input');
  input.type = 'hidden';
  input.name = 'idToken';
  input.value = idToken;
  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
}

// 'loading' → 'signed-out' | 'denied' | 'error' | 'ok' (with the Firebase user). email is the signed-in address; retry() asks LangLoop again.
export function useLangLoopAccess() {
  const [state, setState] = useState({ status: 'loading', user: null, email: '' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const services = getFirebaseServices();
    if (!services) { setState({ status: 'signed-out', user: null, email: '' }); return undefined; }
    let run = 0; // an answer about an account that has since signed out is dropped
    const unsubscribe = onAuthStateChanged(services.auth, async user => {
      const mine = ++run;
      if (!user) { setState({ status: 'signed-out', user: null, email: '' }); return; }
      setState({ status: 'loading', user: null, email: user.email || '' });
      const status = await checkAccess(user);
      if (mine === run) setState({ status, user: status === 'ok' ? user : null, email: user.email || '' });
    });
    return () => { run++; unsubscribe(); };
  }, [attempt]);
  return { ...state, retry: () => setAttempt(count => count + 1) };
}
