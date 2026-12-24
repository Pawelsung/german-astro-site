import React from 'react';
import { ArrowLeft } from 'lucide-react';

export function PageFrame({ left, center, right, children }) {
  return (
    <div className="calm-page">
      <header className="calm-bar">
        <div className="calm-bar-side">{left}</div>
        <div className="calm-bar-center">{center}</div>
        <div className="calm-bar-side calm-bar-end">{right}</div>
      </header>
      <main className="calm-main">{children}</main>
    </div>
  );
}

export const BackHome = () => <a className="calm-icon" href="/" aria-label="回首頁"><ArrowLeft size={22} /></a>;

export function Notice({ title, body, children }) {
  return (
    <div className="calm-notice fx-enter">
      <h1>{title}</h1>
      {body && <p>{body}</p>}
      <div className="calm-stack">{children}</div>
    </div>
  );
}

export function ChoiceGrid({ value, options, onChange, format = String }) {
  return (
    <div className="calm-choices">
      {options.map(option => (
        <button key={option} type="button" className={option === value ? 'is-on' : ''} aria-pressed={option === value} onClick={() => onChange(option)}>
          {format(option)}
        </button>
      ))}
    </div>
  );
}
