import { chromium } from 'playwright';
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await pg.goto('https://saffet-education.vercel.app/tr', { waitUntil: 'networkidle' });
const info = await pg.evaluate(() =>
  [...document.querySelectorAll('select')].map((s) => {
    const r = s.getBoundingClientRect();
    return { name: s.name, box: [r.x, r.y, r.width, r.height], opts: [...s.options].slice(0, 40).map((o) => o.value + '=' + o.text) };
  }),
);
console.log(JSON.stringify(info, null, 1));
const form = await pg.evaluate(() => { const f = document.querySelector('form'); return f && { action: f.action, html: f.outerHTML.length }; });
console.log(form);
await b.close();
