import type { ReactNode } from 'react';

const icons = {
  sound: <><path d="M4 10h4l5-4v12l-5-4H4z"/><path d="M16 9c2 1 2 5 0 6m2-9c4 2 4 10 0 12"/></>,
  mute: <><path d="M4 10h4l5-4v12l-5-4H4z"/><path d="m16 10 4 4m0-4-4 4"/></>,
  book: <><path d="M12 6C8 3 4 4 3 5v13c3-1 6-1 9 2 3-3 6-3 9-2V5c-1-1-5-2-9 1v14"/><path d="M6 8c1 0 2 0 3 1m-3 3c1 0 2 0 3 1"/></>,
  endless: <path d="M12 12c-2-3-4-5-6-4-4 1-4 7 0 8 2 1 4-1 6-4s4-5 6-4c4 1 4 7 0 8-2 1-4-1-6-4Z"/>,
  flag: <><path d="M5 21V4c5-3 8 3 14 0v10c-6 3-9-3-14 0"/><path d="M5 21h5"/></>,
  breeze: <><path d="M3 9h13c5 0 5-7 0-5m-15 9h18c4 0 4 5 0 5m-15-1h8c4 0 4 5 0 5"/></>,
  wand: <><path d="m4 20 11-11 3 3L7 23zM6 3v6M3 6h6m9-5v5m-2.5-2.5h5M21 15v5m-2.5-2.5h5"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  lock: <><rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3m-3 4v2"/></>,
  restart: <><path d="M4 11a8 8 0 1 1 3 7M4 5v6h6"/></>,
  star: <path d="M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10z"/>,
} satisfies Record<string, ReactNode>;

export function Icon({ name, size = 20 }: { name: keyof typeof icons; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

export function OrchardMark() {
  return <svg className="orchard-mark" viewBox="0 0 64 55" aria-hidden="true">
    <path d="M25 17a14 14 0 1 1 27 4" fill="#ffdc8a" stroke="#ba8a54" strokeWidth="1.4"/>
    <path d="M38 2v4m15 0-3 4m10 5-5 2" stroke="#c29453" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M13 44C1 43 1 28 13 26c-1-13 21-18 27-3 14-2 20 15 8 21-6 3-29 2-35 0Z" fill="#fffaf0" stroke="#92745d" strokeWidth="1.5"/>
    <path d="M21 20c-1-9 6-14 14-14-1 7-6 12-14 14Zm0 0c-7-1-11-6-11-11 8 0 12 5 11 11Z" fill="#a6ce94" stroke="#729168" strokeWidth="1.3" strokeLinejoin="round"/>
    <ellipse cx="18" cy="37" rx="4" ry="2.4" fill="#f7b5b4"/><ellipse cx="39" cy="37" rx="4" ry="2.4" fill="#f7b5b4"/>
    <circle cx="23" cy="33" r="1.5" fill="#715348"/><circle cx="34" cy="33" r="1.5" fill="#715348"/>
    <path d="M26 36q2.5 4 5 0" fill="none" stroke="#715348" strokeWidth="1.4" strokeLinecap="round"/>
    <path d="m53 39 3 3m-3 0 3-3" stroke="#c29453" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>;
}
