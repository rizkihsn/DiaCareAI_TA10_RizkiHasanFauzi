# DiaCare AI

**Prediksi Diabetes pada Pasien Perempuan Berdasarkan Hasil Pemeriksaan Medis Menggunakan K-Nearest Neighbors (KNN)**  
*Smart Diabetes Prediction for Women’s Health.*

TA-10 Pembelajaran Mesin (Modul 10) · Rizki Hasan Fauzi · 301240071 · Kelas 5B · Teknik Informatika, UNIBBA

Dataset: [Pima Indians Diabetes (Kaggle)](https://www.kaggle.com/datasets/amarzouyoussef/pima-indians-diabetes) — 768 baris, 8 fitur, target `class`.

## Struktur proyek

```
├─ api/
│  ├─ index.py                                   # backend Flask (Vercel Serverless Function)
│  └─ model/
│     ├─ knn_pipeline.joblib                     # model KNN (imputer + scaler + KNN) hasil notebook
│     └─ meta.json                               # metrik, statistik dataset, kurva K (hasil notebook)
├─ data/pima-indians-diabetes.csv                # dataset pelatihan & eksplorasi
├─ notebooks/TA10_KNN_Diabetes_DiaCareAI.ipynb   # notebook Colab/Jupyter (berisi output)
├─ public/favicon.svg                            # ikon aplikasi
├─ src/
│  ├─ components/
│  │  ├─ charts/                                 # spektrum biomarker, risk gauge, kurva K, heatmap
│  │  ├─ layout/                                 # shell navigasi, header pasien & logo
│  │  ├─ medical/                                # anatomi perempuan interaktif & drawer klinis
│  │  └─ ui/                                     # komponen kartu kaca, tombol, badge & slide drawer
│  ├─ context/AppState.jsx                       # state metadata, riwayat browser & pasien aktif
│  ├─ constants/clinicalData.js                 # referensi ambang medis & hotspot anatomi
│  ├─ pages/                                     # Dashboard, Predict, History, Performance, Dataset, About
│  └─ services/api.js                            # klien HTTP menuju endpoint /api
├─ vercel.json · requirements.txt · .python-version · .vercelignore
└─ package.json · vite.config.js · tailwind.config.js · index.html
```

## 1. Menjalankan notebook (Google Colab)

1. Buka <https://colab.research.google.com> → **File → Upload notebook** → pilih `notebooks/TA10_KNN_Diabetes_DiaCareAI.ipynb`.
2. **Runtime → Run all**. Saat sel "Load Data" meminta file, unggah `data/pima-indians-diabetes.csv`.
3. Alur sesuai TA-10: Load Data → Split (80/20) → Scale → Cari K (1–40) → Evaluasi → Prediksi baru → Ekspor model.
4. Sel terakhir membuat folder `model/` (`knn_pipeline.joblib`, `meta.json`). Salin keduanya ke `api/model/` hanya jika ingin melatih ulang model.

## 2. Menjalankan web secara lokal

Butuh Node.js 18+ dan Python 3.10+.

```bash
npm install
pip install -r requirements.txt

# terminal 1: backend (http://127.0.0.1:5001)
npm run api

# terminal 2: frontend (http://localhost:5173, otomatis meneruskan /api ke backend)
npm run dev
```

## 3. Deploy ke Vercel

1. Push proyek ke repository GitHub lalu hubungkan lewat **Add New → Project** di <https://vercel.com>.
2. Framework **Vite** terdeteksi otomatis dari `vercel.json`, dan backend Python di `api/index.py` berjalan sebagai Vercel Serverless Function.
3. Setelah deploy selesai, verifikasi endpoint `/api/health` menampilkan `{"status":"ok", ...}`.
4. Catatan: `requirements.txt` hanya memuat `flask` dan `numpy` agar ukuran fungsi serverless Vercel tetap jauh di bawah batas 225 MB (`api/index.py` menghitung KNN identik menggunakan parameter terstandar dari `api/model/meta.json`, dan otomatis memakai `knn_pipeline.joblib` bila `scikit-learn` & `joblib` terpasang secara lokal).

## Endpoint API

| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/health` | status server dan engine model |
| GET | `/api/meta` | metrik, statistik dataset, analitik kohort, batas input |
| POST | `/api/predict` | prediksi KNN dari 8 fitur medis (JSON) beserta 13 tetangga terdekat |
