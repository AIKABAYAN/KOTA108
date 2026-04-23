
# 🎙️ Optimalisasi Sistem Text-to-Speech Berbasis Zero-Shot Voice Cloning Menggunakan XTTS-v2

![Python](https://img.shields.io/badge/Python-3.10-blue?logo=python&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?logo=docker&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100-009688?logo=fastapi&logoColor=white)

> **Proyek Tugas Akhir - D3 Teknik Informatika, Politeknik Negeri Bandung (JTK)** > Fokus Utama: Pembuatan audio berdurasi panjang  menggunakan model XTTS-v2.

---

## 👥 Anggota Kelompok (Tim TA)

| NIM | Nama |
| :--- | :--- | 
| **231511019** | **Muhamad Wahyu Maulana**
| **231511024** | **Naufal Hidayatul Fikri** 
| **231511027** | **Rasyiid Rafi Syahban** 

---

## 🚀 Tentang Proyek

Sistem ini dirancang untuk mengatasi keterbatasan durasi pada model **XTTS-v2** (Coqui AI). Secara default, XTTS hanya optimal untuk kalimat pendek. Proyek ini mengimplementasikan arsitektur *chunking* otomatis dan manajemen memori untuk memungkinkan:

1.  **Long-Form Synthesis:** Generate audio 25-30 menit dalam sekali proses.
2.  **Zero-Shot Voice Cloning:** Meniru suara siapapun hanya dengan sampel audio 6 - 10 detik.

---

## 🛠️ Teknologi yang Digunakan

### Backend (AI & API)
* **Python 3.10**
* **FastAPI**: Untuk REST API yang cepat.
* **XTTS-v2 (Coqui)**: Model Core TTS.
* **PyTorch / CUDA**: Akselerasi GPU.

### Frontend (User Interface)
* **Next.js (React)**: Framework UI modern.
* **TypeScript**: Untuk keamanan tipe data.
* **Tailwind CSS**: Styling.

### DevOps & Tools
* **Docker & Docker Compose**: Orkestrasi container.
* **Git**: Version Control.

---

## 💻 Cara Menjalankan (Installation)

Proyek ini sudah dikemas menggunakan **Docker**, sehingga tidak perlu menginstall Python atau Node.js secara manual di laptop lokal.

### Prasyarat
Pastikan aplikasi berikut sudah terinstall:
1.  **Docker Desktop** (Status: *Engine Running*).
2.  **Git**.

### Langkah-Langkah

1.  **Clone Repository**
    ```bash
    git clone [https://github.com/USERNAME/kota108-tts.git](https://github.com/USERNAME/kota108-tts.git)
    cd kota108-tts
    ```

2.  **Setup Environment (Opsional)**
    Jika ada file `.env.example`, copy menjadi `.env`:
    ```bash
    cp .env.example .env
    ```

3.  **Jalankan dengan Docker**
    Buka terminal di root folder proyek, lalu ketik:
    ```bash
    docker compose up --build
    ```
    *(Tunggu hingga proses download dan instalasi selesai. Proses pertama kali akan memakan waktu karena mendownload base image).*

4.  **Akses Aplikasi**
    Setelah muncul tulisan "Running", buka browser:
    * **Frontend (Web UI):** [http://localhost:3000](http://localhost:3000)
    * **Backend (API Docs):** [http://localhost:8000/docs](http://localhost:8000/docs)

> 💡 **Note:** Untuk deployment di environment berbeda (CPU vs GPU), lihat **[DEPLOYMENT.md](DEPLOYMENT.md)**

---

## 📂 Struktur Folder

```text
kota108-tts/
├── 📂 backend/                 # LOGIKA AI & API (Python)
│   ├── 📂 data/                # Manajemen File Audio
│   │   ├── 📂 output/          # Hasil generate audio disimpan di sini
│   │   ├── 📂 raw/             # File audio mentah
│   │   └── 📂 references/      # Sampel suara untuk cloning
│   ├── 📂 models/              # (Di-ignore) Tempat menyimpan file model XTTS (.pth)
│   ├── 📂 src/                 # Source Code Utama Backend
│   │   ├── 📂 api/             # Routing endpoint FastAPI
│   │   ├── 📂 core/            # Konfigurasi dasar sistem
│   │   ├── 📂 schemas/         # Validasi data (Pydantic models)
│   │   ├── 📂 services/        # Logika bisnis (TTS Engine, Processing)
│   │   └── 📂 utils/           # Fungsi bantuan (Helpers)
│   ├── Dockerfile              # Konfigurasi Container Backend
│   └── requirements.txt        # Daftar library Python
│
├── 📂 frontend/                # ANTARMUKA PENGGUNA (Next.js)
│   ├── 📂 public/              # Aset statis (Logo, Gambar)
│   ├── 📂 src/                 # Source Code Utama Frontend
│   │   ├── 📂 app/             # Halaman Web (App Router)
│   │   ├── 📂 components/      # Komponen UI yang bisa dipakai ulang
│   │   ├── 📂 plugins/         # Hooks & Interface custom
│   │   └── 📂 services/        # API Client (Penghubung ke Backend)
│   ├── Dockerfile              # Konfigurasi Container Frontend
│   └── package.json            # Daftar library JavaScript
│
└── docker-compose.yml          # Konfigurasi untuk menjalankan Frontend & Backend sekaligus