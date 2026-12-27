import { useCallback, useEffect, useRef, useState } from 'react';
import { createGermanSpeechPlayer, loadAudioManifest, recordingOrClip } from '../lib/germanSpeech.mjs';

// Progress notices are not shown: they appeared above the card and pushed it down on every tap.
const PROGRESS_MESSAGES = new Set(['正在播放德語發音…', '正在準備發音…']);

// clipFor reads what has no recording (LangLoop's voice, on the pages that need a LangLoop account anyway); without it
// the device's own voice does.
export function useGermanSpeech({ voiceURI = '', rate = 0.9, pitch = 1, clipFor = null } = {}) {
  const [voices, setVoices] = useState([]);
  const [speechMessage, setRawMessage] = useState('');
  const setSpeechMessage = message => setRawMessage(PROGRESS_MESSAGES.has(message) ? '' : message);
  const player = useRef(null);
  const audioFiles = useRef(null); // null until the list of recordings has loaded, false when it could not be
  const loadFiles = () => loadAudioManifest().then(files => (audioFiles.current = files), error => { audioFiles.current = false; throw error; });
  useEffect(() => { loadFiles().catch(() => {}); }, []);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const refresh = () => setVoices(synth.getVoices().filter(v => /^de[-_]/i.test(v.lang)));
    refresh();
    synth.addEventListener('voiceschanged', refresh);
    return () => { synth.removeEventListener('voiceschanged', refresh); player.current?.stop(); };
  }, []);
  const speak = text => {
    player.current ||= createGermanSpeechPlayer(window, setSpeechMessage, {
      resolveAudio: key => recordingOrClip(key, { files: audioFiles.current, loadFiles, clipFor })
    });
    player.current.speak(text, { voiceURI, rate, pitch });
  };
  // For a card that is closed or shows another word: a clip still on its way must not play any more.
  const stop = useCallback(() => { player.current?.stop(); setRawMessage(''); }, []);
  return { voices, speak, stop, speechMessage };
}
