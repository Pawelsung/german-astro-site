import { useCallback, useEffect, useRef, useState } from 'react';
import { CLIP_WAITING, TAP_AGAIN, createGermanSpeechPlayer } from '../lib/germanSpeech.mjs';
import { englishClip } from '../lib/langloopVoice';

// Reads English aloud in LangLoop's voice. When LangLoop cannot be reached, the device's own voice reads instead, which
// needs an English voice installed. The player's own messages are about German voices, so a failure gets this side's wording.
const FAILED = '沒辦法播放英文發音。請確認音量，或在裝置的語音設定加入英文語音。';
const SHOWN = new Set([CLIP_WAITING, TAP_AGAIN]);
const isProgress = message => !message || message.startsWith('正在');
const wording = message => (SHOWN.has(message) ? message : isProgress(message) ? '' : FAILED);

export function useEnglishSpeech() {
  const player = useRef(null);
  const [speechMessage, setSpeechMessage] = useState('');
  useEffect(() => () => player.current?.stop(), []);
  const speak = text => {
    player.current ||= createGermanSpeechPlayer(window, message => setSpeechMessage(wording(message)), {
      lang: 'en-US', resolveAudio: englishClip
    });
    player.current.speak(text);
  };
  // For a card that leaves the screen: a clip still on its way must not play over the next one.
  const stop = useCallback(() => { player.current?.stop(); setSpeechMessage(''); }, []);
  return { speak, stop, speechMessage };
}
