// Clips read aloud by LangLoop, for texts this site has no recording of. LangLoop pays for every clip it makes, so a
// text is asked for once: after that its clip stays on this device, where a replay is free and starts at once.
export const VOICE_STORE = 'gw-langloop-voice-v1';
export const MAX_VOICE_TEXT = 1200; // LangLoop turns down anything longer (lib/speakRequest.ts there)
const KEEP = 2000; // clips, about 100 MB: a card's word and sentence are two, and a clip dropped too early is paid for again
const RETRY_AFTER_MS = 60000;

// Returns clipFor(text): the clip's URL when this page already has it, a promise of it when it must be fetched, or
// null when LangLoop cannot be asked now. null is told at once, so the device's own voice can still start inside the tap.
export function createVoiceClips({ lang, signedIn, fetchClip, storage = () => globalThis.caches, toUrl = blob => URL.createObjectURL(blob), now = Date.now }) {
  const urls = new Map();
  const loading = new Map();
  const failedUntil = new Map();
  let quietUntil = 0;

  async function load(text) {
    const path = `/voice/${lang}/${encodeURIComponent(text)}`;
    // Private windows and older browsers may not have Cache Storage: the clip then lasts as long as the page.
    const store = await Promise.resolve().then(() => storage().open(VOICE_STORE)).catch(() => null);
    const kept = await store?.match(path).catch(() => null);
    let clip = await kept?.blob().catch(() => null);
    if (!clip?.size) {
      if (now() < quietUntil) throw new Error('LangLoop did not answer a moment ago');
      clip = await fetchClip(text, lang);
      // A LangLoop without this endpoint answers 200 with a web page. Kept, it would never play and never go away.
      if (!clip.size || !clip.type.startsWith('audio/')) throw new Error('LangLoop sent something that is not a clip');
      if (store) keep(store, path, clip).catch(() => {}); // full: played now, asked for again next time
    }
    const url = toUrl(clip);
    urls.set(text, url);
    return url;
  }

  return text => {
    if (!signedIn() || text.length > MAX_VOICE_TEXT) return null;
    if (urls.has(text)) return urls.get(text);
    if (loading.has(text)) return loading.get(text);
    if (now() < (failedUntil.get(text) || 0)) return null;
    const clip = load(text).catch(error => {
      if (now() >= quietUntil) quietUntil = now() + RETRY_AFTER_MS;
      failedUntil.set(text, quietUntil);
      throw error;
    }).finally(() => loading.delete(text));
    loading.set(text, clip);
    return clip;
  };
}

async function keep(store, path, clip) {
  await store.put(path, new Response(clip, { headers: { 'Content-Type': clip.type || 'audio/mpeg' } }));
  const paths = await store.keys(); // oldest first
  await Promise.all(paths.slice(0, Math.max(0, paths.length - KEEP)).map(old => store.delete(old)));
}
