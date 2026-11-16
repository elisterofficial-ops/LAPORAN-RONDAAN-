// Render komposisi HTML kepada bingkai JPEG. Guna: node render.js <dirVideo> <outDir> [fps] [masa,masa,...]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const DIR = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]);
const FPS = Number(process.argv[4] || 30);
const ONLY = process.argv[5] ? process.argv[5].split(',').map(Number) : null;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const rects = JSON.parse(fs.readFileSync(path.join(DIR, 'shots/rects.json')));
  rects.aiH = 3303 / 3;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.addInitScript(r => { window.RECTS = r; }, rects);
  await page.goto('file://' + path.join(DIR, 'comp.html'));
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); });
  const dur = await page.evaluate(() => window.DURATION);
  const times = ONLY || Array.from({ length: Math.round(dur * FPS) }, (_, i) => i / FPS);
  let i = 0;
  for (const t of times) {
    await page.evaluate(t => window.render(t), t);
    const name = ONLY ? `t_${t.toFixed(2)}.jpg` : `f${String(i).padStart(5, '0')}.jpg`;
    await page.screenshot({ path: path.join(OUT, name), type: 'jpeg', quality: 93 });
    i++;
    if (!ONLY && i % 150 === 0) console.log(`${i}/${times.length}`);
  }
  console.log('siap', times.length, 'bingkai');
  await browser.close();
})();
