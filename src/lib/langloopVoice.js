// LangLoop's voice for this site's pages: only for a signed-in visitor, and LangLoop itself checks the invitation.
import { getFirebaseServices } from './firebase';
import { speakText } from './langloopClient';
import { createVoiceClips } from './voiceClips.mjs';

const account = () => getFirebaseServices()?.auth.currentUser || null;
const voices = {};

const langloopClip = (text, lang) => (voices[lang] ||= createVoiceClips({
  lang,
  signedIn: () => Boolean(account()),
  fetchClip: (words, language) => speakText(account(), words, language)
}))(text);

export const englishClip = text => langloopClip(text, 'en');
export const germanClip = text => langloopClip(text, 'de');
