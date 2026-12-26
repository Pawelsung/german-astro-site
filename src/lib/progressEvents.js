// Calls refresh whenever saved progress may have changed: here, in another tab, or while this page was away
// (the back button can bring a page back whole, without running it again). Returns the clean-up.
const EVENTS = ['storage', 'learning-progress-updated', 'pageshow'];

export function onProgressChange(refresh) {
  EVENTS.forEach(name => window.addEventListener(name, refresh));
  return () => EVENTS.forEach(name => window.removeEventListener(name, refresh));
}
