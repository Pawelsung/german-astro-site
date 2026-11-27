import React from 'react';
import { flushSync } from 'react-dom';

const KEYS = ['ä', 'ö', 'ü', 'ß'];

// Phone keyboards hide the umlauts, so every typed German answer gets these four keys.
// field() returns the input or textarea being typed in; the letter goes in at its cursor.
// onMouseDown keeps the focus (and the phone keyboard) on that field. Keyboard users type umlauts directly, so the keys stay out of the tab order.
export default function UmlautKeys({ field, onChange, disabled }) {
  function insert(char) {
    const element = field();
    if (!element) return;
    const value = element.value;
    const start = element.selectionStart ?? value.length;
    const end = element.selectionEnd ?? start;
    // Render the new value first; otherwise React puts the cursor back at the end.
    flushSync(() => onChange(value.slice(0, start) + char + value.slice(end)));
    element.focus();
    element.setSelectionRange(start + 1, start + 1);
  }
  return <div className="umlaut-keys" role="group" aria-label="德文特殊字母">
    {KEYS.map(char => <button type="button" key={char} lang="de" tabIndex={-1} disabled={disabled} onMouseDown={event => event.preventDefault()} onClick={() => insert(char)}>{char}</button>)}
  </div>;
}
