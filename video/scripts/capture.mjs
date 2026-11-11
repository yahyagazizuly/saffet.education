// Captures full-page 2x textures, element cutouts and layout.json for one locale.
// Usage: node scripts/capture.mjs <lang> <outDir>
import { chromium } from 'playwright';
import fs from 'fs';

const [lang, out] = process.argv.slice(2);
const base = `https://saffet-education.vercel.app/${lang}`;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
const layout = {};
// hide the floating WhatsApp button so it doesn't bake into textures
const HIDE = `[class*="fixed"][class*="bottom-"][class*="right-"]{display:none!important}`;

async function open(p) {
  const pg = await ctx.newPage();
  await pg.goto(base + p, { waitUntil: 'networkidle', timeout: 90000 });
  await pg.addStyleTag({ content: HIDE });
  const H = await pg.evaluate(() => document.body.scrollHeight);
  await pg.mouse.move(900, 500);
  for (let y = 0; y < H + 1000; y += 300) {
    await pg.mouse.wheel(0, 300);
    await pg.waitForTimeout(140);
  }
  await pg.waitForTimeout(1200);
  await pg.evaluate(() => window.scrollTo(0, 0));
  // freeze scroll-triggered draw-on animations at their end state so full-page shots aren't mid-animation
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(900);
  // grow the viewport to the full page so every scroll-triggered draw-on finishes before the shot
  const full = await pg.evaluate(() => document.body.scrollHeight);
  await pg.setViewportSize({ width: 1920, height: full });
  await pg.waitForTimeout(3500);
  return pg;
}

const rect = (e) => {
  const r = e.getBoundingClientRect();
  return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
};

const box = (pg, sel) =>
  pg.evaluate((sel) => {
    const e = document.querySelector(sel);
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
  }, sel);

const sectionByText = (pg, src) =>
  pg.evaluate((src) => {
    const re = new RegExp(src, 'i');
    const h = [...document.querySelectorAll('h1,h2,h3')].find((h) => re.test(h.innerText));
    if (!h) return null;
    const s = h.closest('section') || h.parentElement.parentElement;
    const r = s.getBoundingClientRect();
    const hr = h.getBoundingClientRect();
    return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height, hy: hr.y + scrollY, text: h.innerText };
  }, src);

// HOME
let pg = await open('');
layout.home = { pageH: await pg.evaluate(() => document.body.scrollHeight) };
layout.home.h1 = await box(pg, 'h1');
layout.home.search = await pg.evaluate(() => {
  let e = [...document.querySelectorAll('a,button,span')].find((d) => /Расширенный поиск|Gelişmiş arama/i.test(d.innerText));
  while (e && e.getBoundingClientRect().width < 1100) e = e.parentElement;
  const r = e.getBoundingClientRect();
  return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
});
layout.home.cities = await sectionByText(pg, 'Где учиться|Nerede okumal');
layout.home.fields = await sectionByText(pg, 'Что изучать|Ne okumal');
layout.home.unis = await sectionByText(pg, 'Популярные|Popüler');
layout.home.steps = await sectionByText(pg, 'От поиска|İlk aramadan');
await pg.screenshot({ path: `${out}/home.png`, fullPage: true });
let ci = 0;
for (const l of await pg.$$('a[href*="/study/"]')) {
  const bb = await l.boundingBox();
  if (bb && bb.width > 200 && bb.height > 200 && ci < 5) {
    await l.screenshot({ path: `${out}/city${ci}.png` });
    ci++;
  }
}
layout.cityCards = ci;
await pg.close();

// UNIVERSITIES – card cutouts
pg = await open('/universities');
const seen = new Set();
let n = 0;
for (const c of await pg.$$('a[href*="/universities/"]')) {
  const el = await c.evaluateHandle((e) => e.closest('article') || e.closest('li') || e);
  const bb = await el.boundingBox();
  if (!bb || bb.width < 300 || bb.height < 300) continue;
  const key = Math.round(bb.x) + ':' + Math.round(bb.y);
  if (seen.has(key)) continue;
  seen.add(key);
  await el.screenshot({ path: `${out}/uni${n}.png` });
  n++;
  if (n >= 12) break;
}
layout.uniCards = n;
await pg.close();

// PROGRAM detail
pg = await open('/programs/cmqwkgemp04xznwqocaddbxf3');
layout.program = { pageH: await pg.evaluate(() => document.body.scrollHeight) };
layout.program.h1 = await box(pg, 'h1');
layout.program.price = await pg.evaluate(() => {
  const els = [...document.querySelectorAll('aside, div')].filter(
    (d) => /\$3[,.]?000/.test(d.innerText) && /WhatsApp/.test(d.innerText),
  );
  els.sort((a, b) => a.innerText.length - b.innerText.length);
  const r = els[0].getBoundingClientRect();
  return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
});
await pg.screenshot({ path: `${out}/program.png`, fullPage: true });
await pg.close();

fs.writeFileSync(`${out}/layout.json`, JSON.stringify(layout, null, 1));
console.log(JSON.stringify(layout, null, 1));
await b.close();
