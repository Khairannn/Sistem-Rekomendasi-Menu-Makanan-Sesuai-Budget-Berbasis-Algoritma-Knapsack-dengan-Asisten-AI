# Sistem Rekomendasi Menu Makanan Sesuai Budget Berbasis Algoritma Knapsack dengan Asisten AI

Nama aplikasi: NutriKnap. Express, EJS, Sequelize (SQLite), Multiple-Choice Knapsack, Gemini API.

## Instalasi
Butuh Node.js 20.12 atau lebih baru.

1. `git clone [https://github.com/Khairannn/Sistem-Rekomendasi-Menu-Makanan-Sesuai-Budget-Berbasis-Algoritma-Knapsack-dengan-Asisten-AI]` lalu masuk ke folder proyek
2. `npm install`
3. Salin `.env.example` menjadi `.env`. Isi `SESSION_SECRET` dan `GEMINI_API_KEY` (dari Google AI Studio).
4. `npm run seed` (membuat database dan data contoh; menghapus data lama)
5. `npm start`, buka http://localhost:3000

Login admin contoh: `demo@kos.id` / `demo1234`

## Tes
`npm test` membandingkan hasil knapsack dengan brute force.

## Struktur folder
- `src/config`, `src/models`, `src/seeders`: database
- `src/services`: optimizer, asisten AI, rekomendasi (OOP)
- `src/controllers`, `src/routes`, `src/views`: alur web dan EJS
- `public`: CSS dan JavaScript

Data harga dan gizi hanya contoh. Tanpa API key, perintah dibaca dengan pembaca sederhana.
