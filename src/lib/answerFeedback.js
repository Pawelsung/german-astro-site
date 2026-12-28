// Shared answer feedback for all trainers: daily activity logging, short synthesized sounds, light haptics,
// keeping the explanation in view, and number/Enter keyboard shortcuts.
import { useEffect, useRef } from 'react';
import { recordAnswer } from './dailyActivity.mjs';
import { createRoundTracker } from './roundTracker.mjs';

export const SOUND_STORAGE_KEY = 'gw-sound-enabled';

let audioContext = null;

export function isSoundEnabled() {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

function tone(ctx, { frequency, start, duration, type = 'sine', volume = 0.12 }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playAnswerSound(correct) {
  if (typeof window === 'undefined' || !isSoundEnabled()) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioContext ||= new AudioCtx();
    if (audioContext.state === 'suspended') audioContext.resume();
    const now = audioContext.currentTime;
    if (correct) {
      tone(audioContext, { frequency: 880, start: now, duration: 0.12 });
      tone(audioContext, { frequency: 1318.5, start: now + 0.09, duration: 0.18 });
    } else {
      tone(audioContext, { frequency: 196, start: now, duration: 0.22, type: 'triangle', volume: 0.16 });
    }
  } catch {
    // Audio is optional; ignore browsers that block it.
  }
}

export const ROUND_PROGRESS_EVENT = 'gw-round-progress';

// One tracker per page: all trainers on a lesson page share it through this module instance.
const rounds = createRoundTracker();

export function roundProgress() {
  return rounds.progress();
}

// `label` is the correct sentence or word, listed in the round summary when the answer was wrong.
// Returns the summary when this answer fills a round, otherwise null.
export function answerCue(correct, label = '', { silent = false } = {}) {
  recordAnswer(correct);
  const finished = rounds.record(correct, label);
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(ROUND_PROGRESS_EVENT, { detail: rounds.progress() }));
  if (silent) return finished;
  playAnswerSound(correct);
  // Browsers block vibrate until the user has tapped the page.
  if (!correct && typeof navigator !== 'undefined' && navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) {
    try { navigator.vibrate(60); } catch { /* unsupported */ }
  }
  return finished;
}

// How far the page must scroll so a panel of this size is fully visible, the button at its foot included.
// A panel taller than the screen is aligned to its top; its button sticks to the bottom (.lc-feedback CSS).
export function revealDelta({ top, bottom }, viewportHeight, margin = 16) {
  const room = viewportHeight - margin * 2;
  if (top >= margin && bottom <= viewportHeight - margin) return 0;
  if (bottom - top > room || top < margin) return top - margin;
  return bottom - (viewportHeight - margin);
}

// Scrolls a freshly shown feedback panel into view only when it is (partly) off screen.
// Smooth scrolling is skipped by some browsers (background tabs, some WebViews) or cut off by a re-render,
// so the position is checked afterwards and set directly when the page did not move.
// Called from an effect, so the panel is already laid out; no requestAnimationFrame, which never fires in a hidden tab.
export function revealElement(node) {
  if (!node || typeof window === 'undefined') return;
  const viewport = window.visualViewport?.height || window.innerHeight;
  const delta = revealDelta(node.getBoundingClientRect(), viewport);
  if (!delta) return;
  const start = window.scrollY;
  const target = Math.max(0, start + delta);
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
  if (reduce) return;
  // A little over --motion-300; only corrects a scroll that never started, not one the reader took over.
  window.setTimeout(() => { if (Math.abs(window.scrollY - start) < 1) window.scrollTo({ top: target, behavior: 'auto' }); }, 350);
}

// Returns a ref callback that reveals the element whenever `key` changes to a truthy value.
export function useRevealOnShow(key) {
  const nodeRef = useRef(null);
  useEffect(() => {
    if (key) revealElement(nodeRef.current);
  }, [key]);
  return nodeRef;
}

function isTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

// A held key must never rate successive cards or operate a lesson behind a modal.
export function ignorePracticeKey(event) {
  if (event.defaultPrevented || event.repeat || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return true;
  if (isTypingTarget(event.target)) return true;
  if (event.key === ' ' && event.target?.closest?.('button, a, summary, details')) return true;
  return !!document.querySelector('[data-round-summary], dialog[open]');
}

// Right after a new card or answer appears, keys meant for the one before it are not taken for it.
export const KEY_PAUSE = 350;

// 1–9 picks an option while unanswered; Enter / → goes to the next question once answered.
export function useAnswerShortcuts({ options = [], answered, onSelect, onNext, enabled = true }) {
  const latest = useRef({});
  latest.current = { options, answered, onSelect, onNext };

  useEffect(() => {
    if (!enabled) return undefined;
    const handler = (event) => {
      if (ignorePracticeKey(event)) return;
      const { options: opts, answered: done, onSelect: select, onNext: goNext } = latest.current;
      if (!done && /^[1-9]$/.test(event.key)) {
        const option = opts[Number(event.key) - 1];
        if (option !== undefined) {
          event.preventDefault();
          select?.(option);
        }
        return;
      }
      if (done && (event.key === 'Enter' || event.key === 'ArrowRight')) {
        // Let Enter activate other focused buttons; answer options are already spent.
        if (event.key === 'Enter' && event.target?.tagName === 'BUTTON' && !event.target.hasAttribute('data-answer-option')) return;
        event.preventDefault();
        goNext?.();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [enabled]);
}
