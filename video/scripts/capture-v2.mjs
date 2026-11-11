// Extra footage for v2. Usage: node scripts/capture-v2.mjs <lang> <outDir>
//  1) search-panel filter states  2) results page  3) "steps" cutouts + backplate
//  4) field cards without their drawings (drawings are re-animated in Remotion) + home backplate
//  5) program page: left-column sections + price card as cutouts + backplate without them
import { chromium } from 'playwright';
import fs from 'fs';

const [lang, out] = process.argv.slice(2);
const base = `https://saffet-education.vercel.app/${lang}`;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
const HIDE = `[class*="fixed"][class*="bottom-"][class*="right-"]{display:none!important}`;
const lay = {};
const log = (...a) => console.log('·', ...a);

async function open(p, fullHeight = true) {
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
  await pg.evaluate(() => document.fonts.ready);
  if (fullHeight) {
    const full = await pg.evaluate(() => document.body.scrollHeight);
    await pg.setViewportSize({ width: 1920, height: full });
  }
  await pg.waitForTimeout(3500);
  return pg;
}
const pageBox = (pg, handle) =>
  handle.evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
  });

// 1) Search-panel states
let pg = await open('', false);
const clip = { x: 250, y: 520, width: 1420, height: 300 };
lay.search = {
  clip,
  sel: await pg.evaluate(() =>
    Object.fromEntries(
      [...document.querySelectorAll('form select')].map((s) => {
        const r = s.getBoundingClientRect();
        return [s.name, { x: r.x, y: r.y, w: r.width, h: r.height }];
      }),
    ),
  ),
  btn: await pg.evaluate(() => {
    const bt = [...document.querySelectorAll('form button')].pop();
    const r = bt.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }),
  options: await pg.evaluate(() =>
    Object.fromEntries([...document.querySelectorAll('form select')].map((s) => [s.name, [...s.options].map((o) => o.text)])),
  ),
};
const states = [
  {},
  { field: 'Medicine & Health' },
  { field: 'Medicine & Health', degree: "Bachelor's Degree" },
  { field: 'Medicine & Health', degree: "Bachelor's Degree", language: 'English' },
];
for (let i = 0; i < states.length; i++) {
  await pg.evaluate((vals) => {
    for (const s of document.querySelectorAll('form select')) {
      s.value = vals[s.name] ?? '';
      s.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, states[i]);
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: `${out}/search-s${i}.png`, clip });
}
await pg.close();
log('search states');

// 2) Results page
const q = new URLSearchParams({ field: 'Medicine & Health', degree: "Bachelor's Degree", language: 'English' }).toString();
pg = await open(`/programs?${q}`);
lay.results = {
  pageH: await pg.evaluate(() => document.body.scrollHeight),
  h1: await pg.evaluate(() => {
    const r = document.querySelector('h1').getBoundingClientRect();
    return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
  }),
  rows: await pg.evaluate(() =>
    [...new Set([...document.querySelectorAll('a[href*="/programs/c"]')].map((a) => a.closest('article, li') || a))]
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 500 && r.height > 60)
      .slice(0, 6)
      .map((r) => ({ x: r.x, y: r.y + scrollY, w: r.width, h: r.height })),
  ),
};
await pg.screenshot({ path: `${out}/results.png`, fullPage: true });
await pg.close();
log('results');

// 3+4) Home: steps cutouts, field cards without drawings, backplates
pg = await open('');
const lis = await pg.$$('section#how ol > li');
lay.steps = { items: [] };
for (let i = 0; i < lis.length; i++) {
  lay.steps.items.push(await pageBox(pg, lis[i]));
  await lis[i].screenshot({ path: `${out}/step${i}.png` });
}
lay.steps.section = await pg.evaluate(() => {
  const r = document.querySelector('section#how').getBoundingClientRect();
  return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
});
// field cards: the 4 big tiles that hold a drawing
const tiles = [];
for (const a of await pg.$$('a[href*="/study/"]')) {
  const has = await a.evaluate((e) => !!e.querySelector('svg[viewBox="0 0 200 160"]'));
  if (has) tiles.push(a);
}
await pg.addStyleTag({ content: 'svg[viewBox="0 0 200 160"]{visibility:hidden!important}' });
await pg.waitForTimeout(200);
lay.fields = [];
for (let i = 0; i < tiles.length; i++) {
  const card = await pageBox(pg, tiles[i]);
  const art = await tiles[i].evaluate((e) => {
    const r = e.querySelector('svg[viewBox="0 0 200 160"]').getBoundingClientRect();
    return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
  });
  const href = await tiles[i].evaluate((e) => e.getAttribute('href'));
  lay.fields.push({ href, card, art });
  await tiles[i].screenshot({ path: `${out}/field${i}.png` });
}
lay.homeH = await pg.evaluate(() => document.body.scrollHeight);
await pg.screenshot({ path: `${out}/home-noart.png`, fullPage: true });
await pg.addStyleTag({ content: 'section#how ol > li{visibility:hidden!important}' });
await pg.waitForTimeout(200);
await pg.screenshot({ path: `${out}/home-nosteps.png`, fullPage: true });
await pg.close();
log('home');

// 5) Program page blocks
pg = await open('/programs/cmqwkgemp04xznwqocaddbxf3');
lay.program = { pageH: await pg.evaluate(() => document.body.scrollHeight), blocks: [] };
const secs = await pg.$$('div.min-w-0.space-y-14 > section');
for (let i = 0; i < Math.min(secs.length, 5); i++) {
  const bx = await pageBox(pg, secs[i]);
  const title = await secs[i].evaluate((e) => e.querySelector('h2')?.innerText ?? '');
  lay.program.blocks.push({ ...bx, title });
  await secs[i].screenshot({ path: `${out}/pblock${i}.png` });
}
const priceHandle = await pg.evaluateHandle(() => {
  const els = [...document.querySelectorAll('aside div')].filter((d) => /WhatsApp/.test(d.innerText) && /\$/.test(d.innerText));
  els.sort((a, b) => a.innerText.length - b.innerText.length);
  let e = els[0];
  // climb to the visual card (the first ancestor with a border radius + background)
  while (e && getComputedStyle(e).borderRadius === '0px') e = e.parentElement;
  e.setAttribute('data-vid', 'price');
  return e;
});
lay.program.price = await pageBox(pg, priceHandle);
await priceHandle.screenshot({ path: `${out}/pprice.png` });
await pg.addStyleTag({ content: 'div.min-w-0.space-y-14 > section:nth-child(-n+5), [data-vid="price"]{visibility:hidden!important}' });
await pg.waitForTimeout(200);
await pg.screenshot({ path: `${out}/program-bare.png`, fullPage: true });
await pg.close();
log('program');

fs.writeFileSync(`${out}/layout-v2.json`, JSON.stringify(lay, null, 1));
console.log(JSON.stringify(lay, null, 1));
await b.close();
