import { chromium } from 'playwright';
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await pg.goto('https://saffet-education.vercel.app/tr/programs/cmqwkgemp04xznwqocaddbxf3', { waitUntil: 'networkidle' });
const out = await pg.evaluate(() => {
  const r = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y + scrollY), Math.round(b.width), Math.round(b.height)]; };
  const hs = [...document.querySelectorAll('main h1, main h2, main h3')].map((h) => {
    let s = h.parentElement;
    const chain = [];
    for (let i = 0; i < 5 && s; i++) { chain.push(s.tagName + '.' + (s.className || '').toString().slice(0, 60) + ' ' + r(s).join(',')); s = s.parentElement; }
    return { tag: h.tagName, text: h.innerText.slice(0, 50), box: r(h), chain };
  });
  const aside = [...document.querySelectorAll('aside')].map((a) => ({ cls: a.className.slice(0, 80), box: r(a) }));
  return { hs, aside };
});
console.log(JSON.stringify(out, null, 1));
await b.close();
