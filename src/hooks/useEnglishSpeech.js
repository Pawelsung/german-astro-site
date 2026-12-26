import { useEffect, useRef, useState } from 'react';
import { createGermanSpeechPlayer } from '../lib/germanSpeech.mjs';

// Reads English aloud with the device's own voice: free, but it needs an English voice installed.
// The player's own messages are about German voices, so a failure gets this side's wording.
const FAILED = '沒辦法播放英文發音。請確認音量，或在裝置的語音設定加入英文語音。';
const isProgress = message => !message || message.startsWith('正在');

export function useEnglishSpeech() {
  const player = useRef(null);
  const [speechMessage, setSpeechMessage] = useState('');
  useEffect(() => () => player.current?.stop(), []);
  const speak = text => {
    player.current ||= createGermanSpeechPlayer(window, message => setSpeechMessage(isProgress(message) ? '' : FAILED), { lang: 'en-US' });
    player.current.speak(text);
  };
  return { speak, speechMessage };
}
