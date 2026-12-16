// Builds 3 minimalist logo variants (SVG + PNG) on a white background.
// Usage: node logo/build.js <path-to-Montserrat.woff2>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const NAVY = '#0E2A47', GOLD = '#B8923A', GREEN = '#1F6B57';
const font = fs.readFileSync(process.argv[2]).toString('base64');
const out = __dirname;

const hex = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => {
  const a = Math.PI / 180 * (60 * i - 90);
  return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
}).join(' ');

const text = `
  <text x="512" y="760" text-anchor="middle" font-family="Mont" font-weight="800" font-size="74" letter-spacing="4" fill="${NAVY}">NAVOIYURAN DK</text>
  <line x1="262" y1="805" x2="762" y2="805" stroke="${GOLD}" stroke-width="3"/>
  <text x="512" y="858" text-anchor="middle" font-family="Mont" font-weight="600" font-size="30" letter-spacing="7" fill="${GOLD}">URAN GEOLOGIYASI MARKAZI</text>`;

const atom = (cx, cy, s, c1, c2) => `
  <g transform="translate(${cx} ${cy}) scale(${s})">
    <ellipse rx="120" ry="42" fill="none" stroke="${c1}" stroke-width="9" transform="rotate(-30)"/>
    <ellipse rx="120" ry="42" fill="none" stroke="${c2}" stroke-width="9" transform="rotate(30)"/>
    <circle r="22" fill="${GOLD}"/>
    <circle cx="104" cy="-60" r="11" fill="${GREEN}"/>
  </g>`;

const variants = {
  // 1. Hexagon outline: atom above, geological strata below
  'v1-hex-strata': `
    <defs><clipPath id="c"><polygon points="${hex(512, 360, 214)}"/></clipPath></defs>
    <polygon points="${hex(512, 360, 236)}" fill="none" stroke="${NAVY}" stroke-width="18" stroke-linejoin="round"/>
    <polygon points="${hex(512, 360, 214)}" fill="none" stroke="${GOLD}" stroke-width="3"/>
    <g clip-path="url(#c)">
      <path d="M250 450 Q380 420 512 450 T780 440 V700 H250Z" fill="${GOLD}"/>
      <path d="M250 482 Q390 456 512 484 T780 474 V700 H250Z" fill="${NAVY}"/>
      <path d="M250 530 Q400 506 512 532 T780 520 V700 H250Z" fill="${GREEN}"/>
    </g>
    ${atom(512, 300, 1, NAVY, GOLD)}`,

  // 2. Solid navy hexagon: gold mountain peak crossed by an orbit
  'v2-hex-mountain': `
    <polygon points="${hex(512, 360, 236)}" fill="${NAVY}" stroke="${NAVY}" stroke-width="18" stroke-linejoin="round"/>
    <polygon points="${hex(512, 360, 212)}" fill="none" stroke="${GOLD}" stroke-width="3"/>
    <path d="M372 450 L486 280 L540 352 L574 312 L652 450Z" fill="${GOLD}"/>
    <path d="M486 280 L510 316 L492 328 L472 301Z" fill="#fff"/>
    <ellipse cx="512" cy="392" rx="160" ry="44" fill="none" stroke="#fff" stroke-width="7" transform="rotate(-14 512 392)"/>
    <circle cx="660" cy="350" r="12" fill="${GREEN}" stroke="#fff" stroke-width="4"/>
    <line x1="400" y1="476" x2="624" y2="476" stroke="${GOLD}" stroke-width="4"/>`,

  // 3. Circle: drill-core strata column with atom on top
  'v3-circle-core': `
    <circle cx="512" cy="360" r="232" fill="none" stroke="${NAVY}" stroke-width="16"/>
    <circle cx="512" cy="360" r="210" fill="none" stroke="${GOLD}" stroke-width="3"/>
    <rect x="477" y="352" width="70" height="34" rx="4" fill="${GOLD}"/>
    <rect x="477" y="391" width="70" height="50" rx="4" fill="${NAVY}"/>
    <rect x="477" y="446" width="70" height="26" rx="4" fill="${GREEN}"/>
    <path d="M477 477 H547 V496 L512 528 L477 496Z" fill="${NAVY}"/>
    ${atom(512, 260, 0.85, NAVY, GOLD)}`,
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 2 });
  for (const [name, body] of Object.entries(variants)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <style>@font-face{font-family:Mont;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900}</style>
  <rect width="1024" height="1024" fill="#fff"/>${body}${text}
</svg>`;
    fs.writeFileSync(path.join(out, `${name}.svg`), svg);
    await page.setContent(`<body style="margin:0">${svg}</body>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, `${name}.png`), clip: { x: 0, y: 0, width: 1024, height: 1024 } });
  }
  await browser.close();
})();
