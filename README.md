# Alif Voice Craft

Apa bisa buat website kayak gini dan juga semua data nya tersimpan permanen dan juga untuk kunci API key dari fish audio buka pengaturan rahasia

(Desain sesuai gambar terlampir: website "Alif Voice Aks" — Text to Speech, Powered by Fish Audio. Tema gelap dengan aksen oranye neon. Navigasi: Beranda, Suara, Model, Panduan. Bagian: hero "Ubah Teks Jadi Suara AI yang Natural", kartu Suara Utama, API Key Fish Audio, Chat Uji Coba Pribadi (setiap pesan otomatis diubah jadi audio Fish Audio), pemutar audio dengan Download MP3 & Bagikan, Pilih Model (s3-pro-free / s3-pro), slider Kecepatan dan Emosi/Stabilitas, Tambah Voice ID (daftar suara Alif, Aira, Raka, Nara), tombol Generate Suara.)

API key Fish Audio harus disimpan lewat pengaturan rahasia (secret) yang aman di backend, bukan diketik di website. Buka form secret untuk Fish Audio API key secara aman dan jangan pernah menampilkan nilainya.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://alif-voice-craft.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c6763f7c-0b7d-4a5b-817b-de467a54f8fb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
