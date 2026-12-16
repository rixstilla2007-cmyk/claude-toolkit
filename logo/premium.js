// Premium logo variants: beveled metallic gold, navy enamel, glowing uranium crystal.
// Usage: node logo/premium.js <path-to-Montserrat.woff2>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const font = fs.readFileSync(process.argv[2]).toString('base64');
const CX = 512, CY = 360;
const pt = (r, deg, cx = CX, cy = CY) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];
const P = (pts) => pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
const hexPts = (r, cx, cy) => [0, 1, 2, 3, 4, 5].map(i => pt(r, 60 * i - 90, cx, cy));

// mix two hex colors, t in 0..1
const mix = (a, b, t) => '#' + [0, 2, 4].map(i => {
  const x = parseInt(a.substr(i + 1, 2), 16), y = parseInt(b.substr(i + 1, 2), 16);
  return Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
}).join('');
const GOLD_D = '#6E5018', GOLD_L = '#F6E1A0';
// light comes from top-left (-135deg); facet brightness by its outward normal
const lit = (normalDeg, invert) => {
  let b = (Math.cos((normalDeg + 135) * Math.PI / 180) + 1) / 2;
  if (invert) b = 1 - b;
  return mix(GOLD_D, GOLD_L, 0.15 + 0.8 * b);
};

const defs = `
  <style>@font-face{font-family:Mont;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900}</style>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#F8E7AE"/><stop offset=".45" stop-color="#C9A04A"/>
    <stop offset=".7" stop-color="#9C7429"/><stop offset="1" stop-color="#E2C47A"/></linearGradient>
  <linearGradient id="goldText" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#D9B45E"/><stop offset="1" stop-color="#9A7228"/></linearGradient>
  <linearGradient id="navyText" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1D406B"/><stop offset="1" stop-color="#0A1D33"/></linearGradient>
  <radialGradient id="enamel" cx=".42" cy=".35" r=".75">
    <stop offset="0" stop-color="#1F4A7A"/><stop offset=".6" stop-color="#11294A"/><stop offset="1" stop-color="#081628"/></radialGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#5CF2CF" stop-opacity=".75"/>
    <stop offset="1" stop-color="#5CF2CF" stop-opacity="0"/></radialGradient>
  <linearGradient id="teal" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1E7F6A"/><stop offset="1" stop-color="#0E4A3E"/></linearGradient>
  <linearGradient id="slate" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2A527F"/><stop offset="1" stop-color="#163456"/></linearGradient>
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%">
    <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#0A1D33" flood-opacity=".28"/></filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>`;

// beveled gold hexagon ring split into 12 lit facets, with hairline gaps at the corners
function bevelHex(r1, r2) {
  const rm = (r1 + r2) / 2;
  let s = '';
  for (let i = 0; i < 6; i++) {
    const a = 60 * i - 90, b = a + 60, n = a + 30;
    s += `<polygon points="${P([pt(r1, a), pt(r1, b), pt(rm, b), pt(rm, a)])}" fill="${lit(n, false)}"/>`;
    s += `<polygon points="${P([pt(rm, a), pt(rm, b), pt(r2, b), pt(r2, a)])}" fill="${lit(n, true)}"/>`;
    s += `<line x1="${pt(r2, a)[0]}" y1="${pt(r2, a)[1]}" x2="${pt(r1, a)[0]}" y2="${pt(r1, a)[1]}" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/>`;
  }
  return s;
}

// faceted hexagonal gem with glow (uranium crystal)
function gem(cx, cy, r, stretch = 1) {
  const shades = ['#B8FFF0', '#6FEBD0', '#2FB898', '#16806A', '#239F83', '#55DDBE'];
  let s = `<ellipse cx="${cx}" cy="${cy}" rx="${r * 2.4}" ry="${r * 2.2 * Math.sqrt(stretch)}" fill="url(#glow)"/>`;
  const v = [0, 1, 2, 3, 4, 5].map(i => { const p = pt(r, 60 * i - 90, 0, 0); return [cx + p[0], cy + p[1] * stretch]; });
  const inner = v.map(p => [cx + (p[0] - cx) * .45, cy + (p[1] - cy) * .45]);
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    s += `<polygon points="${P([v[i], v[j], inner[j], inner[i]])}" fill="${shades[i]}"/>`;
  }
  s += `<polygon points="${P(inner)}" fill="#8AF5DD"/>`;
  s += `<polygon points="${P([inner[5], inner[0], [cx, cy]])}" fill="#E8FFF9" opacity=".9"/>`;
  return s;
}

const orbit = (rx, ry, rot, cx = CX, cy = 340) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="url(#gold)" stroke-width="6.5" transform="rotate(${rot} ${cx} ${cy})"/>`;
const electron = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="6.5" fill="#7CF3D8" stroke="#fff" stroke-width="2"/>`;

const title = (y) => `
  <text x="512" y="${y}" text-anchor="middle" font-family="Mont" font-weight="800" font-size="76" letter-spacing="5">
    <tspan fill="url(#navyText)">NAVOIYURAN</tspan><tspan fill="url(#goldText)"> DK</tspan></text>
  <line x1="300" y1="${y + 42}" x2="488" y2="${y + 42}" stroke="#B8923A" stroke-width="2.5"/>
  <line x1="536" y1="${y + 42}" x2="724" y2="${y + 42}" stroke="#B8923A" stroke-width="2.5"/>
  <polygon points="512,${y + 32} 522,${y + 42} 512,${y + 52} 502,${y + 42}" fill="url(#goldText)"/>
  <text x="512" y="${y + 100}" text-anchor="middle" font-family="Mont" font-weight="600" font-size="29" letter-spacing="8" fill="url(#goldText)">URAN GEOLOGIYASI MARKAZI</text>`;

const variants = {
  // A: beveled gold hexagon, navy enamel, atom with crystal nucleus above geological strata
  'p1-hex-crystal': `
    <defs><clipPath id="in"><polygon points="${P(hexPts(198, CX, CY))}"/></clipPath></defs>
    <g filter="url(#shadow)">
      ${bevelHex(252, 214)}
      <polygon points="${P(hexPts(215, CX, CY))}" fill="#E6EBF1"/>
      <polygon points="${P(hexPts(206, CX, CY))}" fill="url(#enamel)"/>
      <g clip-path="url(#in)">
        <path d="M280 478 Q400 452 512 476 T760 466 V600 H280Z" fill="url(#slate)"/>
        <path d="M280 508 Q410 486 512 508 T760 498 V600 H280Z" fill="url(#teal)"/>
        <path d="M280 536 Q420 518 512 538 T760 528 V600 H280Z" fill="#0A1D33"/>
        <path d="M280 478 Q400 452 512 476 T760 466" fill="none" stroke="url(#gold)" stroke-width="3"/>
        <path d="M280 508 Q410 486 512 508 T760 498" fill="none" stroke="url(#gold)" stroke-width="1.5" opacity=".8"/>
        <path d="M280 536 Q420 518 512 538 T760 528" fill="none" stroke="url(#gold)" stroke-width="1.5" opacity=".6"/>
      </g>
      <polygon points="${P(hexPts(198, CX, CY))}" fill="none" stroke="url(#gold)" stroke-width="2"/>
      ${orbit(132, 44, 0)}${orbit(132, 44, 60)}${orbit(132, 44, -60)}
      ${electron(644, 340)}${electron(446, 226)}${electron(446, 454)}
      ${gem(512, 340, 32)}
    </g>${title(745)}`,

  // B: gold bevel ring, navy enamel disc, tall crystal crossed by one orbit over a horizon line
  'p2-circle-crystal': `
    <defs>
      <linearGradient id="ringA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GOLD_L}"/><stop offset=".5" stop-color="#B88C3A"/><stop offset="1" stop-color="${GOLD_D}"/></linearGradient>
      <linearGradient id="ringB" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${GOLD_L}"/><stop offset=".5" stop-color="#B88C3A"/><stop offset="1" stop-color="${GOLD_D}"/></linearGradient>
      <clipPath id="disc"><circle cx="${CX}" cy="${CY}" r="200"/></clipPath>
    </defs>
    <g filter="url(#shadow)">
      <circle cx="${CX}" cy="${CY}" r="236" fill="none" stroke="url(#ringA)" stroke-width="22"/>
      <circle cx="${CX}" cy="${CY}" r="215" fill="none" stroke="url(#ringB)" stroke-width="20"/>
      <circle cx="${CX}" cy="${CY}" r="204" fill="url(#enamel)"/>
      <g clip-path="url(#disc)">
        <path d="M300 520 L400 470 L450 494 L520 452 L600 496 L640 478 L740 520 V600 H300Z" fill="url(#slate)"/>
        <path d="M300 538 Q420 520 512 538 T740 532 V600 H300Z" fill="url(#teal)"/>
        <path d="M300 520 L400 470 L450 494 L520 452 L600 496 L640 478 L740 520" fill="none" stroke="url(#gold)" stroke-width="3" stroke-linejoin="round"/>
      </g>
      <ellipse cx="512" cy="372" rx="168" ry="48" fill="none" stroke="url(#gold)" stroke-width="7" transform="rotate(-18 512 372)"/>
      ${gem(512, 320, 58, 1.55)}
      <clipPath id="front"><rect x="300" y="372" width="430" height="120"/></clipPath>
      <g transform="rotate(-18 512 372)"><ellipse cx="512" cy="372" rx="168" ry="48" fill="none" stroke="url(#gold)" stroke-width="7" clip-path="url(#front)"/></g>
      ${electron(661, 318)}
    </g>${title(745)}`,
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 2 });
  for (const [name, body] of Object.entries(variants)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
<defs>${defs}</defs><rect width="1024" height="1024" fill="#fff"/>${body}
</svg>`;
    fs.writeFileSync(path.join(__dirname, `${name}.svg`), svg);
    await page.setContent(`<body style="margin:0">${svg}</body>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(__dirname, `${name}.png`), clip: { x: 0, y: 0, width: 1024, height: 1024 } });
  }
  await browser.close();
})();
