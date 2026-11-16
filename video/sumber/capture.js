// Tangkap skrin aplikasi Laporan Rondaan dengan data contoh (rekaan) untuk video promosi.
const { chromium } = require('playwright');
const path = require('path');
const OUT = path.resolve(process.argv[2]);
const URL = 'http://localhost:8765/';

const seed = () => {
  const mk = (id, tarikh, mula, tamat, tempat, sections, extra = {}) => ({
    id, createdAt: Date.now(), updatedAt: Date.now(), status: 'siap', tarikh, masaMula: mula, masaTamat: tamat,
    tempat, anggota: ['a6', 'a3', 'a5', 'a12'], penyedia: 'a6', sections, fileName: `Laporan_${tarikh}.docx`, ...extra
  });
  const kes = (id, premis, label, butiran, cites, jenis, tempohHari, tarikhAkhir, pemulihan) => ({ id, premis, label, butiran, cites, tindakan: { jenis, tempohHari, tarikhAkhir, pemulihan } });
  const reports = [
    mk('r1', '2026-11-13', '08:30', '10:00', 'Sekitar Bandar Serian', [{ id: 's1', type: 'premis', fields: { lokasi: 'Jalan Hospital, Serian' }, photos: [], ai: { hasil: 'x' }, kesalahan: [kes('k1', 'Kedai Makan Sri Rasa', 'Barang di kaki lima', 'x', [['K', '26(1)']], 'amaran', 5, '2026-11-18', 'Alihkan barangan')] }]),
    mk('r2', '2026-11-12', '14:00', '15:30', 'Pekan Baki-Tarat', [{ id: 's2', type: 'kenderaan', fields: { lokasi: 'Pekan Baki-Tarat' }, photos: [], ai: { hasil: 'x' }, kenderaan: [{ id: 'v1', jenis: 'Proton Wira', warna: 'Merah', noPlat: 'QSB 1182' }], tindakan: { jenis: 'larangan', tempohHari: 7, tarikhAkhir: '2026-11-19' } }]),
    mk('r3', '2026-11-11', '09:00', '11:00', 'Tarat Central', [{ id: 's3', type: 'ppw', fields: { lokasi: 'Tarat Central dan Tarat Jaya', bilangan: '16' }, photos: [], ai: { hasil: 'x' } }]),
    mk('r4', '2026-11-10', '08:15', '09:45', 'Taman Serian Jaya', [{ id: 's4', type: 'premis', fields: { lokasi: 'Taman Serian Jaya' }, photos: [], ai: { hasil: 'x' }, kesalahan: [kes('k4', 'Bengkel Maju Motor', 'Barang di kaki lima', 'x', [['K', '26(1)']], 'amaran', 5, '2026-11-15', 'Alihkan barangan')] }]),
    mk('r5', '2026-11-09', '20:00', '21:30', 'Pasar Malam Serian', [{ id: 's5', type: 'aduan', fields: { tajuk: 'Gerai menghalang laluan' }, photos: [], ai: { hasil: 'x', kesimpulan: 'x' }, kesalahan: [] }]),
    mk('r6', '2026-11-06', '08:30', '10:00', 'Bandar Serian', [{ id: 's6', type: 'kosong', fields: { lokasi: 'Bandar Serian' }, photos: [], ai: {} }]),
    mk('r7', '2026-11-05', '08:30', '10:00', 'Bandar Serian', [{ id: 's7', type: 'kosong', fields: { lokasi: 'Bandar Serian' }, photos: [], ai: {} }]),
    mk('r8', '2026-11-04', '08:30', '10:00', 'Pekan Tebedu', [{ id: 's8', type: 'premis', fields: { lokasi: 'Pekan Tebedu' }, photos: [], ai: { hasil: 'x' }, kesalahan: [kes('k8', 'Kedai Runcit Hup Seng', 'Papan tanda atau iklan tanpa permit', 'x', [['I', '4']], 'tegas', 7, '2026-11-11', 'Tanggalkan papan tanda')] }]),
    mk('r9', '2026-11-03', '14:00', '15:30', 'Bandar Serian', [{ id: 's9', type: 'aduan', fields: { tajuk: 'Sampah di tanah kosong' }, photos: [], ai: { hasil: 'x', kesimpulan: 'x' }, kesalahan: [] }]),
    mk('r10', '2026-11-02', '08:30', '10:00', 'Bandar Serian', [{ id: 's10', type: 'kosong', fields: { lokasi: 'Bandar Serian' }, photos: [], ai: {} }])
  ];
  // Laporan yang sedang ditulis (draf)
  const draft = {
    id: 'r0', createdAt: Date.now(), updatedAt: Date.now(), status: 'draf', tarikh: '2026-11-16', masaMula: '09:00', masaTamat: '10:30',
    tempat: 'Pekan Serian', anggota: ['a1', 'a3', 'a5', 'a6', 'a12'], penyedia: 'a6',
    sections: [
      { id: 'sd1', type: 'premis', fields: { perkara: 'Pemeriksaan barangan di kaki lima', lokasi: 'Kedai Runcit Sinar Jaya, Jalan Pasar' }, photos: [],
        ai: { hasil: 'Pada jam 9.15 pagi, anggota-anggota penguatkuasa telah membuat pemeriksaan di premis Kedai Runcit Sinar Jaya, Jalan Pasar, Serian. Hasil pemeriksaan mendapati pemilik premis telah meletakkan dan mempamerkan barangan jualan di atas kaki lima sehingga menghalang laluan orang awam. Satu (1) Notis Amaran telah dikeluarkan di bawah Bylaw 26(1), Undang-undang Kecil Pihak Berkuasa Tempatan (Kebersihan) 1999, dan pemilik diarahkan mengalihkan barangan tersebut dalam tempoh lima (5) hari, iaitu sebelum 21 November 2026.' },
        kesalahan: [kes('kd1', 'Kedai Runcit Sinar Jaya', 'Barang di kaki lima', 'Meletakkan, mempamerkan atau menyimpan barangan di atas kaki lima', [['K', '26(1)']], 'amaran', 5, '2026-11-21', 'Alihkan barangan dari kaki lima')] },
      { id: 'sd2', type: 'kenderaan', fields: { lokasi: 'Lorong 3, Pekan Serian' }, photos: [],
        ai: { hasil: 'Semasa rondaan di Lorong 3, Pekan Serian, anggota penguatkuasa telah menemui satu (1) buah kenderaan yang dipercayai terbiar di tempat awam. Notis Larangan telah ditampal pada kenderaan tersebut di bawah Bylaw 27(1), Undang-undang Kecil Pihak Berkuasa Tempatan (Kebersihan) 1999, dan pemilik diberi tempoh tujuh (7) hari untuk mengalihkan kenderaan berkenaan.' },
        kenderaan: [{ id: 'vd1', jenis: 'Proton Saga', warna: 'Putih', noPlat: 'QSE 4721' }], tindakan: { jenis: 'larangan', tempohHari: 7, tarikhAkhir: '2026-11-23' } }
    ]
  };
  return { reports, draft };
};

(async () => {
  const browser = await chromium.launch({ args: ['--lang=en-GB'], env: { ...process.env, LANG: 'en_GB.UTF-8', LANGUAGE: 'en_GB' } });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'en-GB', timezoneId: 'Asia/Kuching' });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date('2026-11-16T09:12:00+08:00'));
  await page.goto(URL);
  await page.waitForFunction(() => window.DB);
  const data = seed();
  await page.evaluate(async ({ reports, draft }) => {
    for (const r of reports) await DB.put('reports', r);
    await DB.put('reports', draft);
    await DB.setKv('settings', { penyedia: 'a6', apiKey: 'contoh', model: 'gemini' });
  }, data);
  const rects = {};
  const rect = async (key, sel, text) => { rects[key] = await page.evaluate(([sel, text]) => { let els = [...document.querySelectorAll(sel)]; if (text) els = els.filter(e => e.textContent.includes(text)); const e = els[0]; if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y + window.scrollY, w: b.width, h: b.height }; }, [sel, text]); };
  const shot = async (name, opts = {}) => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, name), ...opts }); console.log('ok', name); };

  await page.goto(URL + '#/'); await page.reload(); await page.waitForSelector('.hero');
  await shot('home.png');
  await rect('home_cta', '.cta');

  await page.goto(URL + '#/laporan/r0'); await page.waitForSelector('.section-card');
  await page.evaluate(() => { document.querySelector('.bottom-bar').style.display = 'none'; });
  await shot('edit_full.png', { fullPage: true });
  await rect('edit_sec1', '#sec-sd1'); await rect('edit_kes', '.kes'); await rect('edit_addkes', '[data-act="addkes"]'); await rect('edit_staff', '.staff-grid'); await rect('edit_chip_premis', '.chip.on', 'Premis');
  await page.evaluate(() => { document.querySelector('.bottom-bar').style.display = ''; });
  await shot('edit_top.png');
  await rect('bottom_bar', '.bottom-bar');
  // lembaran pilih kesalahan
  await page.click('[data-act="addkes"]'); await page.waitForTimeout(600);
  await shot('sheet.png');
  await page.locator('.sheet').screenshot({ path: path.join(OUT, 'sheet_only.png') });
  await rect('sheet', '.sheet'); await rect('sheet_item', '.sheet-body button, .sheet-body [data-short]', 'Barang di kaki lima');
  await page.keyboard.press('Escape');

  await page.goto(URL + '#/ai/r0'); await page.waitForSelector('.ai-head');
  await page.evaluate(() => { document.querySelector('.bottom-bar').style.display = 'none'; });
  await shot('ai_full.png', { fullPage: true });
  await page.evaluate(() => { document.querySelector('.bottom-bar').style.display = ''; });
  await shot('ai_top.png');
  await rect('ai_btn', '[data-act="aiall"]'); rects.ai_tas = await page.evaluate(() => [...document.querySelectorAll('textarea')].map(e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y + window.scrollY, w: b.width, h: b.height }; }));

  await page.evaluate(async () => { const r = await DB.get('reports', 'r0'); r.status = 'siap'; r.fileName = 'Laporan_16.11.2026_PAGI.docx'; await DB.put('reports', r); });
  await page.goto(URL + '#/'); await page.reload();
  await page.goto(URL + '#/siap/r0'); await page.waitForSelector('.done-head');
  await shot('done.png');
  await rect('done_file', '.file-row'); await rect('done_check', '.done-check');

  await page.goto(URL + '#/'); await page.waitForSelector('.hero');
  await page.click('[data-act="terik"]'); await page.waitForTimeout(300);
  await shot('home_terik.png');
  await page.click('[data-act="terik"]');
  require('fs').writeFileSync(path.join(OUT, 'rects.json'), JSON.stringify(rects, null, 1));
  await browser.close();
})();
