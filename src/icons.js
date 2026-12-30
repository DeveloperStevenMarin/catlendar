const base = (content, viewBox = '0 0 24 24') => `
<svg viewBox="${viewBox}" aria-hidden="true" focusable="false" class="icon" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;

export const icons = {
  home: base('<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10.5V19h11v-8.5"/><path d="M10 19v-5h4v5"/>'),
  goals: base('<path d="M6 18h12"/><path d="M8 18V8"/><path d="M12 18V5"/><path d="M16 18v-9"/><path d="M6 8c2-2 4-2 6 0s4 2 6 0"/>'),
  history: base('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>'),
  shop: base('<path d="M6 9h12l-1 10H7L6 9Z"/><path d="M8 9a4 4 0 1 1 8 0"/><path d="M9 13h6"/>'),
  diary: base('<path d="M7 4h9a2 2 0 0 1 2 2v14l-4-2-4 2-4-2-4 2V6a2 2 0 0 1 2-2h3" viewBox="0 0 24 24"/><path d="M7 9h8M7 13h8"/>'),
  settings: base('<circle cx="12" cy="12" r="3.3"/><path d="M19.4 15a1 1 0 0 0 .2 1.1l.1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1 1 0 0 0-1.1-.2 1 1 0 0 0-.6.9V20a1.8 1.8 0 0 1-3.6 0v-.2a1 1 0 0 0-.6-.9 1 1 0 0 0-1.1.2l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1 1 0 0 0 .2-1.1 1 1 0 0 0-.9-.6H4a1.8 1.8 0 0 1 0-3.6h.2a1 1 0 0 0 .9-.6 1 1 0 0 0-.2-1.1l-.1-.1A1.8 1.8 0 0 1 7.3 5l.1.1a1 1 0 0 0 1.1.2 1 1 0 0 0 .6-.9V4a1.8 1.8 0 0 1 3.6 0v.2a1 1 0 0 0 .6.9 1 1 0 0 0 1.1-.2l.1-.1A1.8 1.8 0 0 1 19.9 7l-.1.1a1 1 0 0 0-.2 1.1 1 1 0 0 0 .9.6h.2a1.8 1.8 0 0 1 0 3.6h-.2a1 1 0 0 0-.9.6Z"/>'),
  heart: base('<path d="M12 20c-5-3.8-8-6.8-8-10.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 8 3.5C20 13.2 17 16.2 12 20Z"/>'),
  spark: base('<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.8 5.8l3.5 3.5M14.7 14.7l3.5 3.5M18.2 5.8l-3.5 3.5M9.3 14.7l-3.5 3.5"/>'),
  coin: base('<ellipse cx="12" cy="12" rx="7.5" ry="9"/><path d="M8.7 12c1.3-2.2 5.3-2.2 6.6 0-1.3 2.2-5.3 2.2-6.6 0Z"/>'),
  check: base('<path d="m5 12 4 4 10-10"/>'),
  photo: base('<rect x="4" y="5" width="16" height="14" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m7 16 3.5-3.5 2.5 2.5 2-2 3 3"/>'),
  note: base('<path d="M6 4h9l3 3v13H6z"/><path d="M15 4v3h3M9 11h6M9 15h6"/>'),
  gift: base('<path d="M4 10h16v10H4z"/><path d="M12 10v10M4 13h16"/><path d="M7.5 10c-1.7 0-2.5-.8-2.5-2 0-1.3 1-2.3 2.3-2.3 2.1 0 3.2 2 4.7 4.3-1 0-2.5 0-4.5 0ZM16.5 10c1.7 0 2.5-.8 2.5-2 0-1.3-1-2.3-2.3-2.3-2.1 0-3.2 2-4.7 4.3 1 0 2.5 0 4.5 0Z"/>'),
  next: base('<path d="m10 7 5 5-5 5"/>'),
  prev: base('<path d="m14 7-5 5 5 5"/>'),
  lock: base('<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V8a4 4 0 0 1 8 0v2"/>'),
};

const paths={
 paw:'M6 16Q12 5 18 16Q21 23 12 20Q3 23 6 16M4 9v2m5-7v3m6-3v3m5 2v2',
 leaf:'M4 21L15 10M6 18Q0 5 20 4Q20 22 6 18Z',
 cap:'M2 9L12 4L22 9L12 14ZM6 11v6q6 5 12 0v-6m4-2v8',
 brush:'M8 14L19 3Q23 1 21 6L11 17Q10 22 3 21Q6 19 5 17Q5 14 8 14L11 17',
 moon:'M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z',
 bow:'M12 12Q1 -2 3 13Q2 23 12 12Q22 23 21 13Q23 -2 12 12M8 20L12 12L16 20',
 yarn:'M19 12A8 8 0 1 1 3 12A8 8 0 1 1 19 12Q19 21 22 20M4 9Q13 10 15 19M8 5Q17 9 18 15M4 15L8 12M7 19L11 15',
 plant:'M5 13H19L17 21H7ZM12 13Q3 13 4 5Q12 5 12 13Q11 3 20 3Q21 12 12 13',
 crown:'M5 19L3 7L8 11L12 4L16 11L21 7L19 19ZM5 16H19',
 bed:'M6 18A4 4 0 1 1 7 10A6 6 0 0 1 19 11A4 4 0 0 1 18 18Z',
 fish:'M16 12Q9 1 2 12Q9 23 16 12L21 7V17ZM7 11v1',
 clip:'M7 13L15 5Q21 1 21 8L10 20Q2 24 3 15L14 4M8 14L15 7Q18 7 16 10L10 16'
};
for(const [id,d] of Object.entries(paths))icons[id]=base('<path d="'+d+'"/>');

const symbols={
 salud:'M12 7C3 1 0 14 8 20L12 19L16 20C24 14 21 1 12 7ZM12 7Q10 1 16 2Q16 6 12 7',
 lenguas:'M3 4H21V17H12L6 21V17H3ZM7 13L10 7L13 13M8 11H12M15 8H18M15 12H17',
 visa:'M5 3H18Q20 3 20 5V19Q20 21 18 21H5ZM8 3V21M11 10A3 3 0 1 0 17 10A3 3 0 1 0 11 10M12 16H16',
 empleo:'M5 4L9 3Q12 8 15 3L19 4L22 10L18 12L17 10V21H7V10L6 12L2 10Z',
 universidad:paths.cap,
 pareja:'M12 20C-7 8 7-1 12 8C17-1 31 8 12 20ZM8 9Q6 9 7 12',
 equilibrio:paths.leaf,
 marcas:'M3 4H21V17H3ZM12 17V21M7 21H17M7 13V11M12 13V8M17 13V7',
 casa:'M2 11L12 3L22 11M5 9V21H19V9M10 21V14H14V21',
 carro:'M3 18V12L6 5H18L21 12V18ZM4 11H20M7 14H8M16 14H17M6 18V20M18 18V20',
 piel:'M5 9H15V21H5ZM7 9V5H13V9M10 5V2H16M19 7V13M16 10H22',
 actividad:'M2 10V14M22 10V14M4 6H8V18H4ZM16 6H20V18H16ZM8 12H16',
 viajes:'M3 11L10 10L16 3Q21 1 19 6L15 11L19 18L17 20L11 15L6 19L3 18L6 14L2 13Z'
};
export const goalIcons=Object.fromEntries(Object.entries(symbols).map(([id,d])=>[id,base('<path d="'+d+'"/>')]));

icons.cat=base('<path d="M4 10 4 3 9 7Q12 6 15 7L20 3V10Q25 21 12 21Q-1 21 4 10Z" fill="#ffcb9d"/><path d="M8 12v1m8-1v1m-6 3q2 2 4 0M2 14l3 1m14 0 3-1"/>');
