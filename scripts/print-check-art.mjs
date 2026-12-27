/**
 * "Bosmaxonaga berishdan oldin" chek-listi chizmalari: har savolga bittadan SVG, 320 × 170.
 * Chizmadagi so'zlar `art` maydonidan olinadi (src/locales/resources/print-check-pdf.json).
 * 2-chizmadagi yorliq hamma tilda o'zbekcha: qonun talab qiladigan matn aynan shunday ko'rinadi.
 */
const INK = '#0A0B0E', BLUE = '#2554FF', MUTE = '#6B7280', LINE = '#D1D5DB', RED = '#DC2626', TINT = '#DBE4FF';

const t = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.size ?? 9}" font-weight="${o.w ?? 600}" fill="${o.fill ?? INK}" text-anchor="${o.a ?? 'start'}">${s}</text>`;
const bar = (x, y, w, h = 3, fill = LINE) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>`;
const ok = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="${BLUE}"/><path d="M${x - 4.5} ${y + 0.5}l3.2 3.4 6-7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
const no = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="${RED}"/><path d="M${x - 3.6} ${y - 3.6}l7.2 7.2m0-7.2l-7.2 7.2" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`;
const sheet = (x, y, w, h, r = 5, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fff" stroke="${INK}" stroke-width="1.4" ${extra}/>`;
/** O'lcham chizig'i: gorizontal yoki vertikal, uchlarida tirnoqcha. */
const dim = (x1, y1, x2, y2, c = BLUE) => {
  const v = x1 === x2;
  const tick = (x, y) => (v ? `M${x - 3} ${y}h6` : `M${x} ${y - 3}v6`);
  return `<path d="M${x1} ${y1}L${x2} ${y2}${tick(x1, y1)}${tick(x2, y2)}" stroke="${c}" stroke-width="1.3" fill="none"/>`;
};

/** EAN-13 chiziqlari. 952 — GS1 namunalar uchun ajratgan prefiks, haqiqiy mahsulotga tegishli emas. */
const CODE = '952123456788';
function ean(x, y, w, h, color) {
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const P = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  const inv = (s) => s.replace(/./g, (c) => (c === '0' ? '1' : '0'));
  const sum = [...CODE].reduce((a, d, i) => a + Number(d) * (i % 2 ? 3 : 1), 0);
  const full = CODE + ((10 - (sum % 10)) % 10);
  const parity = P[Number(full[0])];
  let bits = '101';
  for (let i = 1; i <= 6; i += 1) bits += parity[i - 1] === 'L' ? L[full[i]] : [...inv(L[full[i]])].reverse().join('');
  bits += '01010';
  for (let i = 7; i <= 12; i += 1) bits += inv(L[full[i]]);
  bits += '101';
  const m = w / bits.length;
  let d = '';
  for (const run of bits.matchAll(/1+/g)) d += `M${(x + run.index * m).toFixed(2)} ${y}h${(run[0].length * m).toFixed(2)}v${h}h-${(run[0].length * m).toFixed(2)}z`;
  return `<path d="${d}" fill="${color}"/>`;
}

/** Quti yoyilmasi: yon, old, yon, orqa panel va yelim qanoti. s — yon eni, f — old eni, h — bo'yi, k — qopqoq, g — qanot. */
const box = (x, y, s, f, h, k, g) => {
  const lid = `v-${k - 5}q0-5 5-5h${f - 10}q5 0 5 5v${k - 5}`;
  const base = `v${k - 5}q0 5-5 5h-${f - 10}q-5 0-5-5v-${k - 5}`;
  return `M${x} ${y}h${s}${lid}h${s}${lid}l${g} 5v${h - 10}l-${g} 5${base}h-${s}${base}h-${s}z`;
};
/** Yelim yoki zaxira joyi: qiya shtrix. */
const hatch = (id, x, y, w, h, d) =>
  `<defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v5" stroke="#93A7E8" stroke-width="1.6"/></pattern></defs>${d ? `<path d="${d}" fill="url(#${id})"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`}`;

const ART = [
  // 1. Hujjatdagi og'irlik bilan maketdagisi mos emas.
  (a) => `${sheet(34, 16, 96, 138)}${bar(46, 32, 52, 5, INK)}${bar(46, 46, 70)}${bar(46, 55, 62)}${bar(46, 64, 70)}
    ${t(46, 95, `250 ${a.g}`, { size: 17, w: 700 })}${bar(46, 108, 70)}${bar(46, 117, 44)}${bar(46, 134, 58)}
    <path d="M190 30h84l14 14v96a10 10 0 0 1-10 10h-88a10 10 0 0 1-10-10V40a10 10 0 0 1 10-10z" fill="${INK}"/><path d="M180 44h108" stroke="#fff" stroke-opacity=".25"/>
    ${bar(196, 60, 60, 7, '#fff')}${bar(196, 74, 40, 3, '#6B7280')}<circle cx="213" cy="106" r="17" fill="${BLUE}"/>
    ${t(240, 112, `200 ${a.g}`, { size: 14, w: 700, fill: '#fff' })}${bar(196, 134, 76, 3, '#6B7280')}
    <ellipse cx="71" cy="89" rx="35" ry="15" fill="none" stroke="${RED}" stroke-width="2.2"/><ellipse cx="260" cy="107" rx="27" ry="14" fill="none" stroke="${RED}" stroke-width="2.2"/>
    <path d="M107 89C140 74 196 74 233 104" fill="none" stroke="${RED}" stroke-width="2" stroke-dasharray="4 4"/>${no(166, 80)}`,
  // 2. O'zbekcha matn birinchi va to'liq, boshqa tillar qo'shimcha.
  () => {
    const rows = ['Mahsulot nomi', 'Ishlab chiqaruvchi va manzili', 'Ishlangan davlat', 'Saqlash va ishlatish', 'Yaroqlilik muddati'];
    return `${sheet(34, 14, 252, 142, 8)}<rect x="46" y="26" width="158" height="118" rx="6" fill="${TINT}"/>
    ${rows.map((r, i) => `<circle cx="59" cy="${44 + i * 21}" r="5" fill="${BLUE}"/><path d="M56.8 ${44.2 + i * 21}l1.6 1.7 3-3.5" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>${t(70, 47.4 + i * 21, r, { size: 9.6 })}`).join('')}
    ${t(216, 38, 'RU', { fill: MUTE })}${[0, 1, 2, 3].map((i) => bar(216, 45 + i * 7, i === 3 ? 34 : 58)).join('')}
    ${t(216, 97, 'EN', { fill: MUTE })}${[0, 1, 2, 3].map((i) => bar(216, 104 + i * 7, i === 3 ? 28 : 58)).join('')}`;
  },
  // 3. To'q chiziq o'qiladi, qizil chiziq o'qilmaydi. Eng kichik o'lcham.
  () => `${sheet(40, 22, 128, 90, 6)}${ean(56, 34, 96, 66, INK)}${dim(40, 126, 168, 126)}${t(104, 142, '30 mm', { a: 'middle', size: 11, fill: BLUE })}
    ${dim(28, 34, 28, 100)}${`<g transform="translate(20 67) rotate(-90)">${t(0, 0, '18 mm', { a: 'middle', size: 11, fill: BLUE })}</g>`}${ok(168, 22)}
    ${sheet(206, 36, 90, 64, 6)}${ean(217, 45, 68, 46, RED)}${no(296, 36)}`,
  // 4. Yoyilma: qora kesish, ko'k uzuq buklash chizig'i; yig'ilgan quti.
  (a) => `<path d="${box(30, 52, 30, 40, 58, 22, 10)}" fill="#fff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>${hatch('h4', 170, 53, 10, 56)}
    <path d="M60 52v58M100 52v58M130 52v58M170 52v58M60 52h40M130 52h40M60 110h40M130 110h40" stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="4 3"/>
    <circle cx="80" cy="76" r="9" fill="${BLUE}"/>${bar(69, 92, 22, 3, INK)}
    <path d="M194 81h20m-6-6l6 6-6 6" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M230 52l34-10 24 8-34 11z" fill="${BLUE}"/><path d="M230 52l24 9v68l-24-10z" fill="${INK}"/><path d="M254 61l34-11v66l-34 13z" fill="#fff" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="271" cy="83" r="7" fill="${BLUE}"/><path d="M262 106l18-6" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M30 155h18" stroke="${INK}" stroke-width="1.8"/>${t(53, 158, a.cut, { size: 9 })}<path d="M160 155h18" stroke="${BLUE}" stroke-width="1.8" stroke-dasharray="4 3"/>${t(183, 158, a.fold, { size: 9 })}`,
  // 5. Burchak kattalashtirilgan: fon tashqariga, yozuv ichkariga 3 mm.
  (a) => `<path d="M40 170V30q0-6 6-6h274v146z" fill="${TINT}"/>${hatch('h5', 40, 24, 280, 146, 'M40 170V30q0-6 6-6h274v32H72v114z')}
    <rect x="77" y="33" width="${a.bleedW}" height="15" rx="3" fill="${TINT}"/><path d="M72 170V56h248" fill="none" stroke="${INK}" stroke-width="1.8"/>
    <path d="M104 170V88h216" fill="none" stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="5 4"/><rect x="252" y="33" width="37" height="15" rx="3" fill="${TINT}"/>
    ${dim(292, 24, 292, 56)}${t(286, 44, '3 mm', { a: 'end', size: 11, fill: BLUE })}${dim(292, 56, 292, 88)}${t(286, 76, '3 mm', { a: 'end', size: 11, fill: BLUE })}
    ${t(80, 44, a.bleed, { size: 9 })}${t(80, 76, a.cut, { size: 9 })}
    ${t(114, 106, a.safe, { size: 9, fill: BLUE })}<circle cx="128" cy="134" r="14" fill="${INK}"/>${bar(152, 124, 90, 7, INK)}${bar(152, 138, 62, 4, '#A9B8E8')}${bar(114, 157, 128, 4, '#A9B8E8')}`,
  // 6. Ekrandagi va qog'ozdagi rang farqi.
  () => `<rect x="30" y="24" width="124" height="86" rx="7" fill="${INK}"/><rect x="36" y="30" width="112" height="74" rx="3" fill="#fff"/><path d="M80 110h24l5 20H75z" fill="${INK}"/><rect x="64" y="129" width="56" height="5" rx="2.5" fill="${INK}"/>
    <circle cx="92" cy="67" r="25" fill="${BLUE}"/>${t(92, 154, 'RGB', { a: 'middle', size: 11 })}
    <path d="M166 67h16m-5-5l5 5-5 5" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    ${sheet(194, 18, 92, 118, 4)}<circle cx="240" cy="67" r="25" fill="#3F54A5"/>
    ${['#00A0DF', '#D6007F', '#F6E500', INK].map((c, i) => `<rect x="${206 + i * 18}" y="112" width="13" height="13" fill="${c}"/>`).join('')}${t(240, 154, 'CMYK', { a: 'middle', size: 11 })}`,
  // 7. Bitta bo'yoqdagi mayda matn va to'rt bo'yoqda siljigan matn.
  () => `<circle cx="92" cy="76" r="54" fill="#fff" stroke="${INK}" stroke-width="2.4"/>${t(92, 95, 'Aa', { a: 'middle', size: 52, w: 700 })}${ok(132, 34)}${t(92, 154, 'K100 · 6 pt', { a: 'middle', size: 11 })}
    <circle cx="228" cy="76" r="54" fill="#fff" stroke="${INK}" stroke-width="2.4"/><g style="mix-blend-mode:multiply">${t(224.5, 93, 'Aa', { a: 'middle', size: 52, w: 700, fill: '#00A0DF' })}</g><g style="mix-blend-mode:multiply">${t(231, 97, 'Aa', { a: 'middle', size: 52, w: 700, fill: '#D6007F' })}</g><g style="mix-blend-mode:multiply">${t(228, 91, 'Aa', { a: 'middle', size: 52, w: 700, fill: '#F6E500' })}</g>${no(268, 34)}${t(228, 154, 'C+M+Y+K', { a: 'middle', size: 11 })}`,
  // 8. Imzolangan namuna va shu bilan solishtiriladigan tiraj.
  () => `${sheet(38, 18, 104, 134, 5)}<rect x="50" y="30" width="80" height="58" rx="3" fill="${BLUE}"/><circle cx="90" cy="59" r="13" fill="#fff"/>
    <path d="M52 124c6-16 12-18 11-7s-6 13-2 8 8-14 11-9-3 12 2 8 7-9 10-5 5 4 14-2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><path d="M50 132h80" stroke="${LINE}"/>${t(50, 144, '15.03.2027', { size: 7.6, fill: MUTE })}${ok(142, 18)}
    <path d="M160 80h18M160 90h18" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    ${[3, 2, 1, 0].map((i) => `<g transform="translate(${196 + i * 6} ${32 + i * 7})"><rect width="72" height="92" rx="4" fill="#fff" stroke="${INK}" stroke-width="1.4"/>${i === 0 ? `<rect x="8" y="9" width="56" height="42" rx="2" fill="${BLUE}"/><circle cx="36" cy="30" r="9" fill="#fff"/>${bar(8, 62, 50, 4, INK)}${bar(8, 72, 38)}` : ''}</g>`).join('')}`,
];

export const art = (index, labels) =>
  `<svg viewBox="0 0 320 170" ${index === 4 ? 'preserveAspectRatio="xMaxYMax meet"' : ''} aria-hidden="true" font-family="'Inter Tight','WenQuanYi Zen Hei',sans-serif">${ART[index](labels)}</svg>`;

const dot = (n, x, y) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${BLUE}" stroke="#fff" stroke-width="1.6"/>${t(x, y + 3.2, n, { a: 'middle', fill: '#fff', w: 700 })}`;

/** Bitta qutida 8 ta savolning joyi: raqamlar savollar raqami bilan bir xil. */
export const map = () => `<svg viewBox="0 0 322 158" aria-hidden="true" font-family="'Inter Tight',sans-serif">
  <path d="${box(12, 40, 50, 70, 80, 28, 14)}" fill="${TINT}" stroke="${TINT}" stroke-width="11" stroke-linejoin="round"/>
  <path d="${box(12, 40, 50, 70, 80, 28, 14)}" fill="#fff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>${hatch('hm', 252, 43, 12, 74)}
  <path d="M62 40v80M132 40v80M182 40v80M252 40v80M62 40h70M182 40h70M62 120h70M182 120h70" stroke="${BLUE}" stroke-width="1.4" stroke-dasharray="4 3"/>
  <circle cx="97" cy="67" r="15" fill="${BLUE}"/>${bar(75, 92, 44, 6, INK)}${bar(83, 104, 28)}
  ${[0, 1, 2, 3, 4, 5].map((i) => bar(141, 74 + i * 6, i === 5 ? 18 : 32, 1.8, '#9CA3AF')).join('')}
  <rect x="189" y="47" width="56" height="28" rx="3" fill="${TINT}"/>${[0, 1, 2].map((i) => bar(194, 53 + i * 7, i === 2 ? 26 : 38, 2.6, INK)).join('')}
  ${ean(200, 88, 34, 23, INK)}
  ${sheet(282, 56, 32, 46, 3)}<rect x="287" y="61" width="22" height="16" rx="1.5" fill="${BLUE}"/><path d="M288 93c3-8 6-8 5-3s2 3 4 0 3 2 5 0 3-1 5-1" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
  ${dot(1, 124, 90)}${dot(2, 248, 50)}${dot(3, 240, 112)}${dot(4, 157, 40)}${dot(5, 12, 100)}${dot(6, 114, 58)}${dot(7, 175, 98)}${dot(8, 314, 56)}</svg>`;
