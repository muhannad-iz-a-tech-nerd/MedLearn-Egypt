// Original, hand-authored stroke icons (24×24) used across the interface.
// All paths are simple geometric shapes drawn for MedLearn Egypt; no third-party icon set is bundled.
const S = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

export const ICON_SVG = {
  home: S('<path d="M4 10.5 12 4l8 6.5"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/>'),
  book: S('<path d="M4 5.5c2.6-.8 5.4-.6 8 1 2.6-1.6 5.4-1.8 8-1V19c-2.6-.8-5.4-.6-8 1-2.6-1.6-5.4-1.8-8-1z"/><path d="M12 6.5V20"/><path d="M7.5 9.5h2.3M14.2 9.5h2.3M7.5 13h2.3M14.2 13h2.3"/>'),
  cell: S('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2"/><circle cx="17" cy="8" r="0.9" fill="currentColor"/><circle cx="8" cy="16" r="0.9" fill="currentColor"/><path d="M6.5 9.2c1.2-1.4 2.6-2.3 4.2-2.8"/>'),
  molecule: S('<circle cx="12" cy="12" r="2.3"/><circle cx="5" cy="7" r="2"/><circle cx="19" cy="7" r="2"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="18.5" r="2"/><path d="m7 8 3 2.4M17 8l-3 2.4M7.5 17l2.7-3M16.5 17l-2.7-3"/>'),
  bone: S('<path d="M7.5 4.5a2.3 2.3 0 0 0-3 3.1 2.3 2.3 0 0 0 2.6 3.3l6.9 6.9a2.3 2.3 0 0 0 3.3 2.6 2.3 2.3 0 0 0 3.1-3 2.3 2.3 0 0 0-2.6-3.3l-6.9-6.9a2.3 2.3 0 0 0-3.4-2.7Z"/><path d="m9 10 5 5"/>'),
  pulse: S('<path d="M3 12.5h4l2-5 3.5 10 2.5-6.5 1.5 1.5H21"/>'),
  microbe: S('<circle cx="12" cy="12" r="6.5"/><path d="M12 2.8v2.7M12 18.5v2.7M2.8 12h2.7M18.5 12h2.7M5.5 5.5l1.9 1.9M16.6 16.6l1.9 1.9M18.5 5.5l-1.9 1.9M7.4 16.6l-1.9 1.9"/><circle cx="9.6" cy="10.5" r="1" fill="currentColor"/><circle cx="14.4" cy="13.8" r="1" fill="currentColor"/>'),
  pathology: S('<path d="M12 3.5 3.8 18a1.8 1.8 0 0 0 1.6 2.7h13.2a1.8 1.8 0 0 0 1.6-2.7z"/><path d="M12 9v4.6"/><circle cx="12" cy="17" r="1" fill="currentColor"/>'),
  flask: S('<path d="M9.5 3.5h5"/><path d="M10 3.5v5.2L5.2 17a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3L14 8.7V3.5"/><path d="M7.6 14.5h8.8"/>'),
  quiz: S('<rect x="5" y="4.5" width="14" height="16" rx="2.5"/><path d="M9 4.5V3h6v1.5"/><path d="m8.7 11.5 2 2 4.4-4.4"/><path d="M8.8 16.5h6.4"/>'),
  chat: S('<path d="M20 11.5c0 4-3.6 7-8 7-1 0-2-.1-2.9-.4L4.5 20l1.2-3.7C4.6 15 4 13.3 4 11.5c0-4 3.6-7 8-7s8 3 7 7Z" transform="translate(0 0)"/><circle cx="8.7" cy="11.5" r="0.9" fill="currentColor"/><circle cx="12" cy="11.5" r="0.9" fill="currentColor"/><circle cx="15.3" cy="11.5" r="0.9" fill="currentColor"/>'),
  chart: S('<path d="M4 20h16"/><path d="M7 20v-6M12 20V7M17 20v-9"/><path d="m5.5 8.5 4-3 3.5 2.5 5.5-4"/>'),
  library: S('<path d="M5 4.5h3.5v15H5z"/><path d="M10 4.5h3.5v15H10z"/><path d="m15.5 5.3 3-0.8 2.2 14.7-3 .8z"/><path d="M4 20h17"/>'),
  info: S('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><circle cx="12" cy="8" r="1" fill="currentColor"/>'),
  login: S('<path d="M13.5 4.5H6.8A1.8 1.8 0 0 0 5 6.3v11.4a1.8 1.8 0 0 0 1.8 1.8h6.7"/><path d="M10.5 12h9.5"/><path d="m16.5 8.5 3.5 3.5-3.5 3.5"/>'),
  user: S('<circle cx="12" cy="8.2" r="3.7"/><path d="M4.8 20c.7-3.8 3.5-5.8 7.2-5.8s6.5 2 7.2 5.8"/>'),
  users: S('<circle cx="9.2" cy="8.5" r="3.3"/><path d="M2.8 19.2c.6-3.2 3-4.9 6.4-4.9s5.8 1.7 6.4 4.9"/><path d="M15.8 5.5a3.2 3.2 0 0 1 0 6.2"/><path d="M17.2 14.6c2.3.5 3.8 2 4.2 4.4"/>'),
  logout: S('<path d="M10.5 4.5H6.8A1.8 1.8 0 0 0 5 6.3v11.4a1.8 1.8 0 0 0 1.8 1.8h3.7"/><path d="M14.5 8 18.5 12l-4 4"/><path d="M18.5 12H9"/>'),
  settings: S('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/>'),
  check: S('<path d="m5 12.5 4.3 4.3L19 6.8"/>'),
  x: S('<path d="m6 6 12 12M18 6 6 18"/>'),
  alert: S('<path d="M12 4 2.9 19.2h18.2z"/><path d="M12 9.5v4.3"/><circle cx="12" cy="16.6" r="0.9" fill="currentColor"/>'),
  clock: S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  flame: S('<path d="M12 3.5c.6 3-1.2 4.4-2.4 6C8 11.4 7 13 7 15a5 5 0 0 0 10 0c0-2.4-1.4-3.8-2.3-5.4-.5 1-1.2 1.5-2 1.8.4-3-.4-5.8-.7-7.9Z"/>'),
  target: S('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.7"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/>'),
  sparkles: S('<path d="M11 4.5 12.7 9l4.5 1.7-4.5 1.7L11 17l-1.7-4.6L4.8 10.7 9.3 9z"/><path d="m18.3 15 .8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'),
  arrowLeft: S('<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>'),
  arrowRight: S('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'),
  chevronLeft: S('<path d="m14.5 6-6 6 6 6"/>'),
  chevronRight: S('<path d="m9.5 6 6 6-6 6"/>'),
  chevronDown: S('<path d="m6 9.5 6 6 6-6"/>'),
  play: S('<path d="M8 5.5v13l10.5-6.5z"/>'),
  send: S('<path d="M20.5 3.5 3.8 10.3l6 2.6 2.4 6.2z"/><path d="m20.5 3.5-10.7 9.4"/>'),
  lightbulb: S('<path d="M9.3 17.5h5.4M10.2 20.5h3.6"/><path d="M8.2 14.8a6 6 0 1 1 7.6 0c-.6.5-.9 1.1-.9 2.7h-5.8c0-1.6-.3-2.2-.9-2.7Z"/>'),
  eye: S('<path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.8"/>'),
  refresh: S('<path d="M19.3 8.5A8 8 0 1 0 20 14"/><path d="M20 4.5v4.3h-4.3"/>'),
  download: S('<path d="M12 4v11"/><path d="m7.5 10.8 4.5 4.4 4.5-4.4"/><path d="M5 19.5h14"/>'),
  trash: S('<path d="M4.5 7h15"/><path d="M9.5 7V4.8h5V7"/><path d="M6.5 7l.9 12.3a1.7 1.7 0 0 0 1.7 1.5h5.8a1.7 1.7 0 0 0 1.7-1.5L17.5 7"/><path d="M10 11v5.5M14 11v5.5"/>'),
  shield: S('<path d="M12 3.5 5 6.2v5.6c0 4.2 2.8 7 7 8.8 4.2-1.8 7-4.6 7-8.8V6.2z"/><path d="m9 12 2.2 2.2 4-4.2"/>'),
  heart: S('<path d="M12 20s-7.5-4.4-7.5-10A4.5 4.5 0 0 1 12 7.3 4.5 4.5 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/>'),
  wind: S('<path d="M3.5 8.5h9.2a2.6 2.6 0 1 0-2.5-3.4"/><path d="M3.5 12.5h13.8a2.7 2.7 0 1 1-2.6 3.5"/><path d="M3.5 16.5h5.8a2.3 2.3 0 1 1-2.2 3"/>'),
  dna: S('<path d="M8 3.5c0 4.7 8 5.3 8 10s-8 3.7-8 7"/><path d="M16 3.5c0 4.7-8 5.3-8 10s8 3.7 8 7"/><path d="M9.3 7h5.4M8.3 11h7.4M9.3 15.2h5.4"/>'),
  microscope: S('<path d="M9.5 4.5h4l1 7h-6z"/><path d="M11 11.5 8.5 17"/><path d="M6.5 20.5h11"/><path d="M7 17h7.5a3.5 3.5 0 0 1 3.5 3.5"/><path d="M16.5 5.5H19"/>'),
  layers: S('<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m4 12.5 8 4.3 8-4.3"/><path d="m4 16.5 8 4.3 8-4.3"/>'),
  compass: S('<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'),
  trophy: S('<path d="M8 4.5h8v5.2a4 4 0 0 1-8 0z"/><path d="M8 6H5.2v1.3A3 3 0 0 0 8 10.2M16 6h2.8v1.3A3 3 0 0 1 16 10.2"/><path d="M12 13.8v3.2"/><path d="M8.2 20.2h7.6"/><path d="M9.4 17h5.2v3.2H9.4z"/>'),
  lock: S('<rect x="5" y="10.5" width="14" height="9.5" rx="2.2"/><path d="M8.3 10.5V8a3.7 3.7 0 0 1 7.4 0v2.5"/><circle cx="12" cy="15.3" r="1.1" fill="currentColor"/>'),
  award: S('<circle cx="12" cy="9.5" r="5.5"/><path d="m8.7 14-1.2 6 4.5-2.3 4.5 2.3-1.2-6"/><path d="m10.2 9.5 1.3 1.3 2.5-2.7"/>'),
  star: S('<path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7z"/>'),
  globe: S('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.3 3.8 5.2 3.8 8.5s-1.3 6.2-3.8 8.5c-2.5-2.3-3.8-5.2-3.8-8.5S9.5 5.8 12 3.5Z"/>'),
  grid: S('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
  external: S('<path d="M13.5 5H19v5.5"/><path d="M19 5 10.5 13.5"/><path d="M9 6.5H6.5A1.5 1.5 0 0 0 5 8v9.5A1.5 1.5 0 0 0 6.5 19H16a1.5 1.5 0 0 0 1.5-1.5V15"/>'),
  plus: S('<path d="M12 5v14M5 12h14"/>'),
  filter: S('<path d="M4 6h16M7 12h10M10 18h4"/>'),
  mail: S('<rect x="3.5" y="5.5" width="17" height="13" rx="2.2"/><path d="m4.5 7 7.5 6 7.5-6"/>'),
  flag: S('<path d="M6 20.5V4"/><path d="M6 4.8c4-2 7.5 2 12 0v9c-4.5 2-8-2-12 0"/>'),
};

export function iconSvg(name) {
  return ICON_SVG[name] ?? ICON_SVG.info;
}

/** Brand mark: a living cell resting on an open book — an original drawing for MedLearn Egypt. */
export function logoMark(size = 44) {
  return `<svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 48 48" role="img" aria-label="شعار ميدليرن مصر">
    <rect x="2" y="2" width="44" height="44" rx="14" fill="#0f665e"/>
    <circle cx="24" cy="20.5" r="11.5" fill="#fffdf9"/>
    <circle cx="24" cy="20.5" r="6" fill="#d5643e"/>
    <circle cx="24" cy="20.5" r="2.3" fill="#fbf1d9"/>
    <circle cx="14.2" cy="15" r="1.9" fill="#e0a437"/>
    <circle cx="34.2" cy="16.5" r="1.6" fill="#8fc9c1"/>
    <circle cx="33" cy="25.5" r="1.3" fill="#0f665e" opacity=".55"/>
    <path d="M9 33.2c4.8-2.3 9.8-2.5 15-.7 5.2-1.8 10.2-1.6 15 .7v5.1c-4.8-2.1-9.8-2.3-15-.6-5.2-1.7-10.2-1.5-15 .6z" fill="#fbf1d9"/>
    <path d="M24 32.6v4.9" stroke="#0f665e" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`;
}
