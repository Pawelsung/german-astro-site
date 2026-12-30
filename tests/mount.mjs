// Runs one hook or component from src without a page. Its imports are cut out: React's come from below, the rest from
// `stubs`. State, refs and effects behave as React's do, and a component gives its elements without rendering its children.
import { readFileSync } from 'node:fs';
import { transformWithOxc } from 'vite';

export const settle = () => new Promise(resolve => setTimeout(resolve, 0));

let page = null; // the one rendering now
const slot = first => (page.slots[page.at] ??= first(), page.slots[page.at++]);
const sameDeps = (a, b) => Boolean(a && b) && a.length === b.length && a.every((value, i) => Object.is(value, b[i]));

function useState(initial) {
  const owner = page;
  const own = slot(() => ({
    value: typeof initial === 'function' ? initial() : initial,
    set(next) {
      const value = typeof next === 'function' ? next(own.value) : next;
      if (Object.is(value, own.value)) return;
      own.value = value;
      owner.render();
    }
  }));
  return [own.value, own.set];
}
const useRef = current => slot(() => ({ current }));
function useCallback(run, deps) {
  const own = slot(() => ({}));
  if (!sameDeps(own.deps, deps)) Object.assign(own, { run, deps });
  return own.run;
}
function useEffect(run, deps) {
  const own = slot(() => ({}));
  if (!sameDeps(own.deps, deps)) page.effects.push(() => { own.cleanup?.(); own.cleanup = run(); });
  own.deps = deps;
}
function useMemo(make, deps) {
  const own = slot(() => ({}));
  if (!sameDeps(own.deps, deps)) Object.assign(own, { value: make(), deps });
  return own.value;
}
const useImperativeHandle = (ref, make, deps) => useEffect(() => { ref.current = make(); }, deps);
const React = { Fragment: 'fragment', createElement: (type, props, ...children) => ({ type, props: { ...props, children } }) };
const REACT = { React, useState, useRef, useCallback, useMemo, useEffect, useImperativeHandle };

let loads = 0;
export async function load(file, stubs = {}) {
  const path = new URL(`../src/${file}`, import.meta.url);
  const { code } = await transformWithOxc(readFileSync(path, 'utf8'), path.pathname, { jsx: { runtime: 'classic' }, sourcemap: false });
  const names = [];
  const body = code.replace(/^import\s+([\s\S]*?)\s+from\s+["'][^"']+["'];?$/gm, (_, list) => {
    names.push(...list.replace(/[{}]/g, ',').split(',').map(name => name.trim().replace(/^(\w+) as /, '$1: ')).filter(Boolean));
    return '';
  });
  const missing = names.map(name => name.split(':')[0]).filter(name => !(name in REACT) && !(name in stubs));
  if (missing.length) throw new Error(`${file} needs stubs for ${missing.join(', ')}`);
  globalThis.testStubs = { ...REACT, ...stubs };
  return import(`data:text/javascript,${encodeURIComponent(`const { ${[...new Set(names)]} } = globalThis.testStubs; // ${++loads}\n${body}`)}`);
}

// `out` is what `run` returned last; a state change runs it again, as React would.
export function mount(run) {
  const own = {
    slots: [], at: 0, effects: [], out: undefined, busy: false, again: false,
    render() {
      own.again = true;
      if (own.busy) return;
      own.busy = true;
      while (own.again) {
        own.again = false;
        const outer = page;
        page = own;
        Object.assign(own, { at: 0, effects: [] });
        try { own.out = run(); } finally { page = outer; }
        own.effects.forEach(effect => effect());
      }
      own.busy = false;
    },
    unmount() { own.slots.forEach(({ cleanup }) => cleanup?.()); }
  };
  own.render();
  return own;
}

// Every element in `tree` that `match` accepts.
export function all(tree, match) {
  if (Array.isArray(tree)) return tree.flatMap(branch => all(branch, match));
  if (!tree?.props) return [];
  return [...(match(tree) ? [tree] : []), ...all(tree.props.children, match)];
}
export const ofType = type => element => element.type === type;
export const ofClass = name => element => (element.props.className || '').split(' ').includes(name);

// A page with one <audio> per tap. `log` is what happened, in order; `timers` holds [run, ms].
export function speakingPage() {
  const log = [], timers = new Map();
  let ids = 0;
  const env = {
    Audio: class {
      constructor(src) { this.src = src; }
      play() { log.push(this.src.startsWith('data:') ? 'silence' : this.src); return Promise.resolve(); }
      pause() { log.push('pause'); }
    },
    speechSynthesis: { getVoices: () => [], speak: said => log.push(`device: ${said.text}`), addEventListener() {}, removeEventListener() {} },
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    setTimeout: (run, ms) => { timers.set(++ids, [run, ms]); return ids; },
    clearTimeout: id => timers.delete(id)
  };
  return { env, log, timers, ring: () => [...timers.values()][0][0]() };
}
