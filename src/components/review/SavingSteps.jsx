import React from 'react';

// How to save the first card, on the empty home page and the empty review page.
export default function SavingSteps({ steps, note }) {
  if (!steps) return null;
  return (
    <div className="saving-steps">
      <h2>怎麼開始存</h2>
      <ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p>{note}</p>
    </div>
  );
}
