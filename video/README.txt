VIDEO PROMOSI APLIKASI LAPORAN RONDAAN
======================================

Fail: laporan-rondaan-promo.mp4
  - Menegak 9:16, 1080 x 1920, 30 fps, kira-kira 38 saat
  - Sesuai untuk TikTok, Instagram Reels, YouTube Shorts, Facebook dan Status WhatsApp
  - Muzik latar asal (dijana sendiri, bebas hak cipta)
  - Semua laporan, premis dan nombor plat dalam video ialah DATA CONTOH (rekaan)

Kandungan (babak):
  0:00  Logo MDS + "Laporan Rondaan"
  0:02  "Laporan rondaan harian, siap terus dari telefon."
  0:06  Langkah 1: Tekan "Laporan baharu"
  0:11  Langkah 2: Isi tempat & pilih jenis laporan
  0:16  Langkah 3: Pilih kesalahan dari senarai
  0:20  Langkah 4: AI tulis penerangan rasmi
  0:25  Langkah 5: Jana laporan Word. Siap!
  0:30  Ciri utama (simpan dalam telefon, peringatan susulan, imbas plat, mod cahaya terik)
  0:35  Penutup

Cara jana semula (folder sumber/):
  1. Jalankan aplikasi secara setempat:   python3 -m http.server 8765   (dari folder utama repo)
  2. Tangkap skrin dengan data contoh:   node sumber/capture.js <folder>/shots
     (kemudian potong bar bawah: bar_edit.png, bar_ai.png dan salin logo-mds.jpg ke shots/)
  3. Render bingkai:                      node sumber/render.js <folder> <folder>/frames 30
     (comp.html perlu berada dalam <folder>)
  4. Muzik:                               python3 sumber/music.py music.wav
  5. Gabung dengan ffmpeg:
     ffmpeg -framerate 30 -i frames/f%05d.jpg -i music.wav -c:v libx264 -crf 20 -pix_fmt yuv420p \
            -af "loudnorm=I=-14:TP=-2:LRA=11,alimiter=limit=0.75:level=false" -c:a aac -b:a 192k \
            -shortest -movflags +faststart laporan-rondaan-promo.mp4

Fail kulit-video.jpg: gambar kulit (thumbnail) yang boleh dipilih semasa memuat naik ke TikTok / Reels.

Teks, warna dan masa setiap babak boleh diubah dalam sumber/comp.html.
