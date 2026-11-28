# Nakano AI: paket web publik + APK + EXE

## 1. Ambil API key GRATIS (pilih satu)
Anthropic (Claude) dan OpenAI TIDAK punya API gratis. Yang punya paket gratis (ada batas, tanpa kartu kredit di sebagian besar):
- **Google Gemini**: https://aistudio.google.com/apikey  (PROVIDER=gemini). Salin ID model dari AI Studio ke MODEL, karena nama model sering berganti.
- **Groq**: https://console.groq.com  (PROVIDER=groq). Cepat, tersedia model open-source.
- **OpenRouter**: https://openrouter.ai/keys  (PROVIDER=openrouter, MODEL=openrouter/free atau model berakhiran :free). Kuota harian paling kecil.
- **Mistral**: https://console.mistral.ai  (PROVIDER=mistral, isi MODEL sendiri).
Batas gratis berubah-ubah; cek halaman limit masing-masing sebelum dipakai banyak orang.

## 2. Web publik
1. Repo ini sudah di GitHub. Deploy ke Render / Railway / Fly.io sebagai Web Service Node:
   - Build: `npm install`   Start: `npm start`
2. Environment variables:
   - `PROVIDER` (gemini / groq / openrouter / mistral)
   - `API_KEY` (key dari langkah 1, RAHASIA, jangan ditaruh di kode atau di GitHub)
   - `MODEL` (wajib untuk gemini dan mistral)
   - Opsional: `RPM=6` (permintaan/menit/IP), `DAILY=40` (pesan/hari/IP), `ALLOW_ORIGIN=https://domain-anda`
3. Buka URL yang diberikan. Web sudah publik.

## 3. APK dan EXE (otomatis oleh GitHub Actions)
1. GitHub: Settings > Secrets and variables > Actions > Variables > New variable
   `API_URL` = URL server dari langkah 2 (tanpa garis miring di akhir).
2. Buat rilis: `git tag v1.0.0 && git push --tags` (atau jalankan workflow manual di tab Actions).
3. Hasil: `Nakano-AI.apk` dan `Nakano-AI-Setup.exe` di halaman Releases.
4. Edit `public/config.js`: ganti elagya43/my-project dengan repo Anda, commit, deploy ulang.

## Catatan
- Model gratis umumnya lebih lemah dalam membuat gambar SVG; hasil gambar bisa kurang rapi atau gagal.
- Baca gambar lampiran tidak aktif; file teks tetap bisa dibaca.
- Pada paket gratis, sebagian provider boleh memakai data prompt untuk melatih model. Baca syaratnya.
- APK debug perlu izin sumber tidak dikenal; EXE belum bertanda tangan, jadi SmartScreen bisa memperingatkan.
- Karakter Nakano milik pemegang hak cipta; jangan dijual atau diberi iklan tanpa izin.
