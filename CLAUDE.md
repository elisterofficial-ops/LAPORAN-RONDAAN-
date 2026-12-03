# Memori projek: Laporan Rondaan

Fail ini dibaca secara automatik oleh Claude Code pada setiap sesi baharu. Ia menyimpan konteks daripada sesi-sesi lepas.
Kemas kini fail ini apabila ada keputusan atau kerja penting yang perlu diingat.

## Pengguna
- Pengguna berkomunikasi dalam **Bahasa Melayu**. Jawab dalam Bahasa Melayu.
- Pada sesi pertama, pengguna menolak dialog soalan (AskUserQuestion). Lebih baik teruskan kerja dengan andaian yang munasabah, kemudian nyatakan andaian itu dalam jawapan.

## Tentang aplikasi
- PWA "Laporan Rondaan" untuk Bahagian Penguatkuasa, Majlis Daerah Serian (MDS). Ia menjana laporan rondaan harian dalam format Word (.docx).
- Aplikasi statik tanpa langkah build. Ia dihoskan di GitHub Pages dari branch `main` (folder root). Panduan pasang: `PANDUAN-PASANG.txt`.
- Fail utama:
  - `index.html`
  - `app.js` (UI dan penghala hash: `#/`, `#/senarai`, `#/tetapan`, `#/laporan/<id>`, `#/ai/<id>`, `#/siap/<id>`)
  - `data.js` (undang-undang, senarai kesalahan, senarai anggota asal, jenis laporan, templat teks)
  - `bylaws.js`
  - `db.js` (IndexedDB `laporan-rondaan` dengan stor `reports`, `photos`, `files`, `kv`)
  - `word.js` (penjana .docx)
  - `ai.js` (Gemini; pengguna menampal kunci API dalam Tetapan)
  - `sw.js`
- Semua data disimpan dalam telefon pengguna. Tiada pelayan.
- `sw.js` menyimpan senarai fail (`FILES`) dalam cache bernama `rondaan-v1`. Jika fail aplikasi ditambah atau diubah, kemas kini senarai itu dan naikkan versi cache supaya telefon menerima versi baharu.
- Uji secara setempat: `python3 -m http.server 8765`. Playwright dan Chromium sudah dipasang dalam sesi awan.

## Branch
- `main`: aplikasi yang sedang digunakan. Komit terakhir: "Tambah jenis laporan: Pemantauan harian (tiada penemuan)".
- `android-app`: pembungkus Android (Capacitor, dalam folder `native/`) dan pembetulan AI untuk PPW dan kenderaan terbiar. **Branch ini bercabang sebelum komit "tiada penemuan" dalam `main`**, jadi kedua-dua branch perlu digabungkan dengan teliti.
- `claude/nifty-franklin-ljcypx`: kerja video promosi (lihat di bawah) dan fail memori ini.

## Kerja lepas: video promosi (Nov 2026)
- Folder `video/` mengandungi:
  - `laporan-rondaan-promo.mp4`: menegak 9:16, 1080x1920, 30 fps, 38.4 saat, sekitar -14 LUFS.
  - `kulit-video.jpg`: gambar kulit video.
  - `README.txt`: susunan babak dan cara menjana semula video.
  - `sumber/`: skrip penjana video.
- Video dibuat dari awal kerana tiada fail video diberi. Babak: intro logo MDS, ayat pembuka, Langkah 1 hingga 5 (Laporan baharu, isi tempat dan jenis, pilih kesalahan, AI tulis penerangan, jana Word), ciri-ciri utama, dan penutup "Isi. Tekan. Jana."
- Cara ia dibina:
  - `sumber/capture.js`: Playwright menangkap skrin aplikasi dengan **data contoh rekaan**.
  - `sumber/comp.html`: komposisi animasi. Fungsi `render(t)` mengikut masa dan diselaraskan dengan muzik 100 BPM (1 bar = 2.4 s).
  - `sumber/render.js`: menjana bingkai JPEG.
  - `sumber/music.py`: muzik latar asal, sintesis numpy (tiada isu hak cipta).
  - ffmpeg menggabungkan bingkai dan muzik, dengan loudnorm dan alimiter.
- Warna jenama: hijau `#0E4D3A`, emas `#E8B931`. Fon: Plus Jakarta Sans.
- Perkara yang perlu diingat: video memaparkan nama anggota sebenar daripada `data.js`, iaitu "Elister" pada salam di skrin utama dan nama pertama rakan sekerja pada skrin "Anggota terlibat". Pengguna dinasihatkan mendapatkan persetujuan mereka sebelum video disiarkan secara umum.
- Cadangan yang belum dibuat: suara latar (voiceover), versi melintang 16:9, ubah teks atau tempoh, atau sunting video lain jika pengguna memuat naiknya.
