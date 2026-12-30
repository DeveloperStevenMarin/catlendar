// Paisajes de los minijuegos: el fondo se apoya en el horizonte y el suelo nace de él, en cualquier tamaño de pantalla.
const land=(name,back,front)=>`<div class="land ${name}" aria-hidden="true"><svg class="back" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice">${back}</svg><svg class="front" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice">${front}</svg></div>`;
const fade=(id,...c)=>`<linearGradient id="${id}" x2="0" y2="1">${c.map(([at,x])=>`<stop offset="${at}" stop-color="${x}"/>`).join('')}</linearGradient>`;
const cloud=(x,y,k,o=.9)=>`<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}"><path d="M8 34a14 14 0 0 1 3-27A20 20 0 0 1 47 5a15 15 0 0 1 24 8 11 11 0 0 1 1 21Z" fill="#fff"/><path d="M10 34a13 13 0 0 1-7-6q32 7 77-4a11 11 0 0 1-8 10Z" fill="#f6dfe6"/></g>`;

// Muelle al atardecer.
const house=(x,y,c,r)=>`<path d="M${x} ${y}h20v18h-20Z" fill="${c}"/><path d="M${x-3} ${y}l13-11 13 11Z" fill="${r}"/><path d="M${x+8} ${y+9}h5v9h-5Z" fill="#fff4dc"/>`;
const pier=land('pier',
 `<defs>${fade('p-sky',[0,'#d9d3f0'],[.5,'#f8d9e1'],[1,'#ffeccf'])}${fade('p-sea',[0,'#b9ddE6'],[1,'#94c7da'])}</defs>
 <path d="M0 0h400v260H0Z" fill="url(#p-sky)"/>
 <circle cx="258" cy="168" r="66" fill="#fff3d6" opacity=".45"/><circle cx="258" cy="168" r="45" fill="#fff3d6" opacity=".75"/><circle cx="258" cy="168" r="29" fill="#ffe3b0"/>
 <g class="float">${cloud(66,72,.95)}${cloud(286,58,.7,.75)}</g><g class="float slow">${cloud(180,108,.5,.7)}</g>
 <path d="M108 122q6-6 11 0q6-6 11 0M136 134q4-5 8 0q4-5 8 0" fill="none" stroke="#a98fae" stroke-width="2" stroke-linecap="round"/>
 <path d="M0 200Q44 156 96 178T214 213H0Z" fill="#cdbfe0"/><path d="M0 208Q62 176 124 197T236 213H0Z" fill="#b6cfc0"/>
 ${house(46,180,'#fff1e4','#e39a92')}${house(70,184,'#fbdfe0','#a9b8d9')}${house(94,186,'#fff6df','#e8b27d')}
 <path d="M300 214Q340 184 400 192V214Z" fill="#c3c9e4"/>
 <path d="M0 212H400V260H0Z" fill="url(#p-sea)"/>
 <path d="M236 218h44m-36 8h30m-40 9h46m-34 9h24" stroke="#fff3d3" stroke-width="3" stroke-linecap="round" opacity=".85"/>
 <g class="glint" stroke="#e6f6fa" stroke-width="2.4" stroke-linecap="round"><path d="M44 226h26M112 238h34M318 230h30M176 224h18M350 246h22M60 250h20"/></g>
 <g class="boat"><path d="M331 208V178" stroke="#a87c6b" stroke-width="2.5"/><path d="M328 204V180Q314 192 311 204Z" fill="#fff8ec"/><path d="M334 204V184q11 9 14 20Z" fill="#f6b9ae"/><path d="M308 208h44q-4 13-13 13h-19q-9 0-12-13Z" fill="#c98f7a"/></g>`,
 `<path d="M0 0h400v110H0Z" fill="#ecc9a4"/><path d="M0 0h400v7H0Z" fill="#fbe3c4"/>
 <path d="M0 30h400M0 58h400M0 90h400" stroke="#d6a87f" stroke-width="2.5"/>
 <path d="M74 8v22M206 8v22M322 8v22M128 31v27M268 31v27M58 59v31M196 59v31M342 59v31" stroke="#d6a87f" stroke-width="2"/>
 <path d="M96 19q18-4 38 0M232 45q20 5 44 0M92 75q22-5 48 0M288 76q14 4 34 0M24 46q12-3 26 0" stroke="#dfb58d" stroke-width="2" fill="none" stroke-linecap="round"/>
 <g fill="#c08f6a"><circle cx="80" cy="19" r="1.6"/><circle cx="212" cy="19" r="1.6"/><circle cx="134" cy="44" r="1.6"/><circle cx="274" cy="44" r="1.6"/><circle cx="64" cy="74" r="1.6"/><circle cx="202" cy="74" r="1.6"/></g>`);

// Salita de tarde, con tonos claros para que el ovillo rosado se vea siempre.
const den=land('den',
 `<defs>${fade('d-wall',[0,'#e3ecdf'],[1,'#f3f1e2'])}${fade('d-out',[0,'#cfe6f0'],[1,'#f9eedb'])}<pattern id="d-paper" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M11 14q-5-6 0-9 5 3 0 9m0 0v5M33 36q-5-6 0-9 5 3 0 9m0 0v5" fill="#d3e0cd" stroke="#d3e0cd" stroke-width="1.4"/></pattern></defs>
 <path d="M0 0h400v260H0Z" fill="url(#d-wall)"/><path d="M0 0h400v212H0Z" fill="url(#d-paper)"/>
 <path d="M204 66L372 260H96L132 66Z" fill="#fffbe6" opacity=".5"/>
 <rect x="130" y="58" width="96" height="112" rx="46" fill="#fffaf0"/><path d="M138 162V104a40 40 0 0 1 80 0v58Z" fill="url(#d-out)"/>
 <circle cx="194" cy="98" r="10" fill="#fff4cd"/><path d="M138 142q24-22 46-6t34-6v32h-80Z" fill="#cfe0c1"/><path d="M138 153q30-12 80 0v9h-80Z" fill="#b9d3b1"/>
 <path d="M178 65v97M138 118h80" stroke="#fffaf0" stroke-width="5"/><path d="M122 164h112v9H122Z" fill="#fffaf0"/><path d="M122 173h112v3H122Z" fill="#e2d9c6"/>
 <path d="M112 52h132" stroke="#c9a68c" stroke-width="5" stroke-linecap="round"/><g fill="#e6daf0"><path d="M118 52h30q0 60-22 92-10-4-8-92Z"/><path d="M238 52h-30q0 60 22 92 10-4 8-92Z"/></g><path d="M126 54q0 40-3 74m13-74q0 40-10 70M230 54q0 40 3 74m-13-74q0 40 10 70" stroke="#d2c1e0" stroke-width="2" fill="none"/>
 <rect x="268" y="124" width="84" height="8" rx="4" fill="#d9b496"/><g><path d="M276 98h8v26h-8Z" fill="#f2c0b4"/><path d="M286 102h7v22h-7Z" fill="#b9cfe3"/><path d="M295 96h9v28h-9Z" fill="#f3dca6"/><path d="M322 108h20l-3 16h-14Z" fill="#eab8a2"/><path d="M332 109q-14-3-14-16 12 0 14 12 0-18 12-20 4 14-12 24Z" fill="#a9c7a2"/></g>
 <rect x="282" y="58" width="46" height="34" rx="5" fill="#fffaf0" stroke="#d9b496" stroke-width="3"/><path d="M294 85q-3-15 3-19l5 4h7l5-4q6 5 3 19Z" fill="#edcdbb"/><path d="M300 77h1m8 0h1" stroke="#8d6a5e" stroke-width="2.4" stroke-linecap="round"/>
 <path d="M66 244V136" stroke="#c9a68c" stroke-width="5"/><path d="M46 138l9-34h22l9 34Z" fill="#fbdcc6"/><path d="M46 138h40v5H46Z" fill="#f2c5aa"/><ellipse cx="66" cy="150" rx="44" ry="30" fill="#fff6d8" opacity=".5"/><ellipse cx="66" cy="246" rx="19" ry="5" fill="#c9a68c"/>
 <path d="M0 212h400v48H0Z" fill="#fbf6ea"/><path d="M0 212h400v5H0ZM0 251h400v9H0Z" fill="#eee4d1"/><path d="M50 224v20m60-20v20m60-20v20m60-20v20m60-20v20m60-20v20" stroke="#eee4d1" stroke-width="3"/>
 <g><path d="M314 226h50l-6 34h-38Z" fill="#dfb990"/><path d="M314 234h49m-47 10h45m-43 9h41" stroke="#c89c74" stroke-width="2"/><circle cx="328" cy="220" r="12" fill="#b9d6d2"/><circle cx="348" cy="218" r="13" fill="#d8c5e8"/><path d="M320 214q9 3 13 13M339 212q11 3 14 14M318 221q7 1 10 8" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/><path d="M311 224h56v7h-56Z" fill="#e9caa6"/></g>`,
 `<path d="M0 0h400v110H0Z" fill="#eacfae"/><path d="M0 18h400M0 42h400M0 74h400" stroke="#dcba95" stroke-width="2"/><path d="M90 0v18M250 0v18M160 18v24M330 18v24M60 42v32M300 42v32" stroke="#dcba95" stroke-width="2"/>
 <ellipse cx="200" cy="56" rx="186" ry="40" fill="#d8b38d" opacity=".5"/><ellipse cx="200" cy="52" rx="184" ry="39" fill="#f7e6e6"/><ellipse cx="200" cy="52" rx="170" ry="33" fill="none" stroke="#e5c6d2" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round"/><ellipse cx="200" cy="52" rx="146" ry="26" fill="#dfe9da"/><ellipse cx="200" cy="52" rx="112" ry="18" fill="#f3f0e0"/>`);

// Cocina pastel. La zona detrás del vaso queda despejada para leer bien la línea.
const kitchen=land('kitchen',
 `<defs>${fade('k-wall',[0,'#fdeadb'],[1,'#fff5e6'])}<pattern id="k-tile" width="34" height="34" patternUnits="userSpaceOnUse"><rect x="1.5" y="1.5" width="31" height="31" rx="5" fill="#fdf3ea"/></pattern></defs>
 <path d="M0 0h400v260H0Z" fill="url(#k-wall)"/><path d="M0 148h400v112H0Z" fill="#f3dfd6"/><path d="M0 148h400v112H0Z" fill="url(#k-tile)"/><path d="M0 142h400v7H0Z" fill="#fffaf2"/>
 <g fill="#f6cfc9"><path d="M51 170q-4-5-8-1-3 5 8 11 11-6 8-11-4-4-8 1Z"/><path d="M357 204q-4-5-8-1-3 5 8 11 11-6 8-11-4-4-8 1Z"/></g><g fill="#cfe0cf"><path d="M119 204q-8-9 0-15 8 6 0 15ZM357 170q-8-9 0-15 8 6 0 15Z"/></g>`,
 `<path d="M0 0h400v110H0Z" fill="#e9c3a0"/><path d="M0 0h400v13H0Z" fill="#fbe6cd"/><path d="M0 13h400v4H0Z" fill="#d8a985" opacity=".6"/><path d="M36 44v66m108-66v66m112-66v66m108-66v66" stroke="#dcb08a" stroke-width="3"/><path d="M80 58h22m84 0h22m84 0h22" stroke="#fff3df" stroke-width="5" stroke-linecap="round"/>`);
export const scenes={eat:pier,play:den,drink:kitchen};

// La jarra gira sobre su pico, que queda justo encima del vaso.
export const jug=`<svg viewBox="0 0 120 130" aria-hidden="true"><defs>${fade('j-body',[0,'#fffaf3'],[1,'#f4d5cf'])}</defs>
 <path d="M88 40q30-4 28 26t-32 30" fill="none" stroke="#d98f86" stroke-width="13" stroke-linecap="round"/><path d="M88 40q30-4 28 26t-32 30" fill="none" stroke="#f7d9d1" stroke-width="7" stroke-linecap="round"/>
 <path d="M7 10Q26 12 34 22h56q-4 16 2 34t0 46q-4 20-34 20t-34-20q-7-28 0-46 6-20-2-31Q16 18 7 10Z" fill="url(#j-body)" stroke="#d98f86" stroke-width="3.5" stroke-linejoin="round"/>
 <path d="M25 74q17-9 34 0t34 0v24q-3 20-35 20T25 98Z" fill="#a9d8e6" opacity=".75"/><path d="M25 74q17-9 34 0t34 0" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>
 <path d="M37 40q-8 24-5 52" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>
 <g fill="#e79c92"><ellipse cx="62" cy="99" rx="8" ry="6.5"/><circle cx="52" cy="90" r="3.3"/><circle cx="59" cy="85" r="3.3"/><circle cx="66" cy="85" r="3.3"/><circle cx="73" cy="90" r="3.3"/></g></svg>`;
// El agua sube por porcentajes dentro de .bowl; el cristal se dibuja encima.
export const glass=`<div class="bowl"><div class="water"><svg class="wave" viewBox="0 0 120 10" preserveAspectRatio="none"><path d="M0 6q7.5-6 15 0t15 0 15 0 15 0 15 0 15 0 15 0 15 0V10H0Z"/></svg><i></i><i></i><i></i><i></i></div></div><div class="mark"><svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="26" rx="9" ry="7"/><circle cx="8" cy="18" r="4"/><circle cx="15" cy="10" r="4"/><circle cx="25" cy="10" r="4"/><circle cx="32" cy="18" r="4"/></svg></div>
 <svg class="crystal" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2L11 184Q12 198 26 198H74Q88 198 89 184L98 2" fill="none" stroke="#8fb9cc" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linecap="round"/><path d="M2 2L11 184Q12 198 26 198H74Q88 198 89 184L98 2" fill="none" stroke="#fff" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linecap="round"/><path d="M17 26L23 150M29 26L31 70" fill="none" stroke="#fff" stroke-width="5" opacity=".8" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>`;
export const lemon='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#ffd976"/><circle cx="20" cy="20" r="15" fill="#fffbe6"/><g fill="#ffe698"><path d="M20 18L14 7q6-3 12 0ZM22 19l5-11q6 3 6 10ZM22 21l12-1q0 7-6 11ZM20 22l6 11q-6 3-12 0ZM18 21L13 32q-6-4-7-11ZM18 19L7 18q0-7 6-10Z"/></g></svg>';
// La repisa guarda los tres vasos que ya se tomó el minino.
export const shelf=`<svg viewBox="0 0 146 70" aria-hidden="true"><path d="M20 58v9m106-9v9" stroke="#c4957a" stroke-width="4" stroke-linecap="round"/><rect y="50" width="146" height="8" rx="4" fill="#d9ab8b"/><path d="M8 32h22l-3 18H11Z" fill="#e9b7a4"/><path d="M19 33Q2 30 3 15q15 1 16 14 1-20 15-22 4 17-15 26Z" fill="#a5c6a1"/>
 ${[46,78,110].map(x=>`<g transform="translate(${x} 20)"><g class="served"><path class="fill" d="M4.5 9h15L18 26q0 1-2 1H8q-2 0-2-1Z"/><path d="M3 3l2.5 23q0 2 2.5 2h8q2.5 0 2.5-2L21 3" fill="#ffffff70" stroke="#8fb9cc" stroke-width="1.8" stroke-linecap="round"/></g></g>`).join('')}</svg>`;
