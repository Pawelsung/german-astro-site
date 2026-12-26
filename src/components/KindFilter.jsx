import React from 'react';
import { ALL_KINDS, KINDS } from '../lib/savedCards.mjs';

const OPTIONS = [{ id: ALL_KINDS, label: '全部' }, ...KINDS];

// 全部／單字／片語／俚語, the same choice buttons as a lesson's start page (LessonApp): a type nothing was saved
// under cannot be picked, and the line below says why.
export default function KindFilter({ cards, value, onChange }) {
  const saved = new Set(cards.map(card => card.kind));
  const missing = KINDS.filter(kind => !saved.has(kind.id)).map(kind => kind.label);
  return (
    <div className="today-filter">
      <div className="lf-modes" role="group" aria-label="類型" aria-describedby={missing.length ? 'en-kind-note' : undefined}>
        {OPTIONS.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={id === value} disabled={id !== ALL_KINDS && !saved.has(id)} onClick={() => onChange(id)}>{label}</button>
        ))}
      </div>
      {missing.length > 0 && <p id="en-kind-note" className="lf-modes-note">還沒有存過{missing.join('、')}。</p>}
    </div>
  );
}
