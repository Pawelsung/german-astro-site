// Lookup key shared by tools/generate-audio.mjs and the player, so both match the same text.
export function audioKey(text) {
  return String(text || '').normalize('NFC').replace(/\s+/g, ' ').trim();
}

export const AUDIO_MANIFEST_URL = '/audio/manifest.json';
let manifestRequest = null;

// Fetches the pre-generated audio manifest once and resolves to { text: url }. A failure rejects instead of passing for
// an empty list, which would send texts that have a recording to LangLoop; it is not kept, so the next call asks again.
export function loadAudioManifest(fetchImpl = globalThis.fetch) {
  manifestRequest ||= Promise.resolve()
    .then(() => fetchImpl(AUDIO_MANIFEST_URL))
    .then(response => {
      if (!response.ok) throw new Error(`audio manifest: ${response.status}`);
      return response.json();
    })
    .then(({ files }) => {
      const base = AUDIO_MANIFEST_URL.replace(/manifest\.json$/, 'de-charon/');
      return Object.fromEntries(Object.entries(files).map(([text, file]) => [text, base + file]));
    })
    .catch(error => { manifestRequest = null; throw error; });
  return manifestRequest;
}

// This site's own recording first, then LangLoop's voice (clipFor, see voiceClips.mjs), or null for the device's voice.
// LangLoop is never paid for a text that may have a recording. So while the list of recordings loads (files is null) the
// answer waits for it, and when it could not be loaded (files is false) the device reads, at once so that it still starts
// inside the tap, while the list is asked for again.
export function recordingOrClip(key, { files, loadFiles, clipFor }) {
  if (files) return files[key] || clipFor?.(key) || null;
  const list = loadFiles();
  if (files === false || !clipFor) { list.catch(() => {}); return null; }
  return list.then(loaded => loaded[key] || clipFor(key) || Promise.reject(new Error('no clip')));
}

// Shown only when a clip takes a moment to arrive.
export const CLIP_WAITING = '正在產生發音…';
export const TAP_AGAIN = 'Safari 尚未允許播放，請直接再點一次喇叭。';
const CLIP_WAITING_MS = 400;
// After a failed fetch the tap is over, and iPhones then keep the device's voice silent without an error until the next tap.
const LATE_SPEECH_MS = 1500;
// 10 ms of nothing. iPhones only allow sound that starts inside the tap, but an <audio> that has played once may go on
// with another clip later; so while a clip is being fetched, the tap plays this.
const SILENCE = `data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACA${'gICA'.repeat(26)}gA==`;

// Keep speak() synchronous with the button's user gesture (required on iOS).
// With no voice chosen, natural audio plays first; system speech is the fallback. resolveAudio gives its URL, or a
// promise of it when it must be fetched, or null.
// lang is for the English side (useEnglishSpeech.js); the messages stay German-only.
export function createGermanSpeechPlayer(env, notify = () => {}, { resolveAudio = () => null, lang = 'de-DE' } = {}) {
  const speaksLang = voice => voice.lang?.slice(0, 2).toLowerCase() === lang.slice(0, 2);
  let active = null;
  let audio = null;
  let timer = null;
  const clearTimer = () => { if (timer !== null) env.clearTimeout(timer); timer = null; };
  const stop = () => {
    active = null;
    clearTimer();
    if (audio) { audio.onended = audio.onerror = null; audio.pause(); audio = null; }
    if (env.speechSynthesis?.speaking || env.speechSynthesis?.pending) env.speechSynthesis.cancel();
  };
  const speakSynth = (text, { voiceURI = '', rate = 0.9, pitch = 1 } = {}, late = false) => {
      stop(); // first: what is still on its way must end here too when the browser has no voice of its own
      const synth = env.speechSynthesis;
      if (!synth || !env.SpeechSynthesisUtterance) { notify('此瀏覽器不支援發音，請用 Safari 或 Chrome 開啟。'); return; }
      const utterance = new env.SpeechSynthesisUtterance(text);
      active = utterance; // Retain the utterance for the entire playback lifecycle.
      utterance.lang = lang;
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = 1;
      // Refresh at tap time; voices can arrive after the page first renders.
      // Leave voice unset by default so Safari chooses its system German voice.
      const voice = synth.getVoices().find(v => v.voiceURI === voiceURI && speaksLang(v));
      if (voice) utterance.voice = voice;
      utterance.onstart = () => { if (active === utterance) { clearTimer(); notify('正在播放德語發音…'); } };
      utterance.onend = () => { if (active === utterance) { active = null; clearTimer(); notify(''); } };
      utterance.onerror = event => {
        if (active !== utterance) return;
        active = null; clearTimer();
        if (['interrupted', 'canceled'].includes(event.error)) { notify(''); return; }
        notify(event.error === 'not-allowed'
          ? TAP_AGAIN
          : '無法播放發音。請在語音設定改選其他德語人聲後再試，並確認手機音量與音訊輸出。');
      };
      notify('正在準備發音…');
      timer = env.setTimeout(() => {
        if (active === utterance) notify(late ? TAP_AGAIN : '發音尚未啟動。請再點喇叭；若仍無聲，請在語音設定改選德語人聲，並確認手機音量與音訊輸出。');
      }, late ? LATE_SPEECH_MS : 6000);
      try {
        if (synth.paused) synth.resume();
        synth.speak(utterance);
      } catch {
        active = null; clearTimer();
        notify('發音無法啟動，請重新整理 Safari 後再點喇叭。');
      }
  };
  return {
    stop,
    speak(text, options = {}) {
      if (!String(text || '').trim()) return;
      const source = !options.voiceURI && env.Audio ? resolveAudio(audioKey(text)) : null;
      if (!source) { speakSynth(text, options); return; }
      stop();
      const ready = typeof source === 'string';
      const clip = new env.Audio(ready ? source : SILENCE);
      audio = clip;
      const fallback = () => { if (audio === clip) { audio = null; speakSynth(text, options, !ready); } };
      const play = () => {
        // 0.9 is the default speech rate, so it maps to the recording's natural speed.
        clip.playbackRate = Math.min(Math.max((options.rate || 0.9) / 0.9, 0.5), 2);
        clip.onended = () => { if (audio === clip) { audio = null; notify(''); } };
        clip.onerror = fallback;
        notify('正在播放德語發音…');
        try {
          const playing = clip.play();
          if (playing?.catch) playing.catch(fallback);
        } catch {
          fallback();
        }
      };
      if (ready) { play(); return; }
      timer = env.setTimeout(() => notify(CLIP_WAITING), CLIP_WAITING_MS);
      try { clip.play()?.catch?.(() => {}); } catch { /* the clip itself may still play */ }
      source.then(url => {
        if (audio !== clip) return; // another button was pressed meanwhile
        clearTimer();
        clip.src = url;
        play();
      }, fallback);
    }
  };
}
