
---

## 🖥️ Deployment Multi-Environment (CPU & GPU)

Proyek ini mendukung 2 environment deployment dengan strategi hybrid untuk efisiensi:

### **Strategi Hybrid:**

| Environment | Image Size | Build Time | Model Location | Use Case |
|-------------|-----------|------------|----------------|----------|
| **CPU (Laptop)** | ~500MB | ~2 menit | Volume mount (host) | Development |
| **GPU (PC)** | ~2.5GB | ~10 menit | In-image (pre-downloaded) | Production |

---

### **1. Laptop Development (CPU Only)**

Untuk development di laptop tanpa GPU eksternal (contoh: ThinkPad T480, i5 Gen 8, 16GB RAM).

**Command:**
```bash
docker-compose up --build
```

**Karakteristik:**
- ✅ Image kecil (~500MB)
- ✅ Build cepat (~2 menit)
- ✅ Model di-mount dari host (volume)
- ✅ Cocok untuk frequent rebuild
- ⚠️ Perlu download model manual pertama kali
- 🎯 Port: `8000` (Backend), `3000` (Frontend)

**Download Model (First Time Only):**
```bash
cd backend
python download_model.py
```

Atau biarkan aplikasi mendownload otomatis saat request pertama.

**Environment Variables (Default):**
```env
TTS_MODE=REAL
PRELOAD_MODEL=false          # Lazy loading untuk hemat RAM
ENABLE_PERF_LOGGING=true     # Enable performance tracking
```

---

### **2. PC Kantor / Production (GPU Enabled)**

Untuk deployment di PC dengan NVIDIA GPU (contoh: RTX 4080 SUPER, 64GB RAM).

**Command:**
```bash
docker-compose -f docker-compose.gpu.yml up --build
```

**Karakteristik:**
- ✅ Image besar (~2.5GB) - model sudah included
- ✅ Build sekali, deploy berkali-kali
- ✅ Model pre-downloaded di image
- ✅ Startup cepat, no manual download
- ✅ Performa maksimal dengan CUDA
- ✅ Performance logging lengkap
- 🎯 Port: `8001` (Backend GPU), `3000` (Frontend)

**Environment Variables:**
```env
TTS_MODE=REAL
PRELOAD_MODEL=true           # Preload model untuk performa
ENABLE_PERF_LOGGING=true     # Enable performance tracking
NVIDIA_VISIBLE_DEVICES=all   # Akses semua GPU
```

---

## 📊 Monitoring & Logging

### **Performance Logging**

Sistem ini dilengkapi dengan logging detail untuk tracking performa:

**Contoh Output:**
```
============================================================
📊 STATISTIK GENERATE AUDIO
============================================================
⏰ Start Time: 2026-03-31 10:15:30
⏰ End Time:   2026-03-31 10:18:45
⏱️ Duration:   195.42 detik
📝 Chunks:     65 chunks diproses
🎮 Device:     NVIDIA GeForce RTX 4080 SUPER (GPU)
📊 GPU Memory: 2048.5 MB allocated / 16375.5 MB total
------------------------------------------------------------
⏱️ Per-Chunk Timing:
   [1] 2.83s | [2] 2.91s | [3] 2.78s | [4] 3.01s | [5] 2.95s | ... (60 more)
   Average: 2.89s per chunk
   Fastest: 2.45s (chunk 23)
   Slowest: 4.12s (chunk 58)
============================================================
```

### **GPU Monitoring**

**Cek GPU Usage di Dalam Container:**
```bash
# PC Kantor (GPU)
docker exec -it xtts-backend-gpu nvidia-smi
```

**Expected Output:**
```
+-----------------------------------------------------------------------------+
| NVIDIA-SMI 535.104.05   Driver Version: 535.104.05   CUDA Version: 12.1     |
|-------------------------------+----------------------+----------------------+
| GPU  Name        Persistence-M| Bus-Id        Disp.A | Volatile Uncorr. ECC |
| Fan  Temp  Perf  Pwr:Usage/Cap|         Memory-Usage | GPU-Use  Compute M.  |
|===============================+======================+======================|
|   0  NVIDIA GeForce ...  Off  | 00000000:01:00.0 Off |                  N/A |
|  0%   45C    P8    22W / 320W |   2048MiB / 16384MiB |      5%      Default |
+-------------------------------+----------------------+----------------------+
```

**Cek Log Container:**
```bash
# Laptop (CPU)
docker-compose logs -f backend

# PC (GPU)
docker-compose -f docker-compose.gpu.yml logs -f backend-gpu
```

---

## 🔧 Troubleshooting

### **1. GPU Tidak Terdeteksi di Container**

**Symptom:**
```
💻 Device: CPU
   Note: GPU tidak tersedia, inference akan berjalan di CPU
```

**Solusi:**
1. Pastikan NVIDIA Docker runtime terinstall:
   ```bash
   docker run --gpus all nvidia/cuda:12.1.0-base-ubuntu22.04 nvidia-smi
   ```
2. Pastikan container dijalankan dengan `docker-compose.gpu.yml`
3. Restart Docker Desktop / Docker service

---

### **2. Out of Memory (OOM) di GPU**

**Symptom:**
```
CUDA out of memory. Tried to allocate X MiB (GPU Y, Z total)
```

**Solusi:**
1. Kurangi `gpu_batch_size` di `tts_engine.py` (default: 16)
2. Tutup aplikasi lain yang menggunakan GPU
3. Restart container untuk clear VRAM:
   ```bash
   docker-compose -f docker-compose.gpu.yml restart
   ```

---

### **3. Model Gagal Di-Load**

**Symptom:**
```
❌ [ModelLoader] ERROR FATAL: ...
```

**Solusi:**
1. Pastikan folder `backend/models/xtts_v2` ada dan berisi file model
2. Download ulang model:
   ```bash
   cd backend
   python download_model.py
   ```
3. Set `TTS_MODE=MOCK` untuk testing tanpa model

---

### **4. Generate Audio Sangat Lambat**

**Kemungkinan Penyebab:**
- Berjalan di CPU (bukan GPU)
- Model tidak di-preload
- Terlalu banyak chunks kecil

**Solusi:**
1. Pastikan menggunakan `docker-compose.gpu.yml` di PC kantor
2. Set `PRELOAD_MODEL=true` di environment
3. Cek performance logging untuk identifikasi bottleneck

---

### **5. Container Tidak Bisa Start**

**Solusi:**
1. Cek log error:
   ```bash
   docker-compose logs
   ```
2. Pastikan port tidak bentrok:
   ```bash
   # Laptop
   lsof -i :8000
   lsof -i :3000
   
   # PC
   lsof -i :8001
   ```
3. Stop semua container dan coba lagi:
   ```bash
   docker-compose down
   docker-compose -f docker-compose.gpu.yml down
   docker-compose up --build
   ```

---

## 🎯 Tips Optimasi

### **Untuk Development (Laptop CPU):**
- Gunakan `PRELOAD_MODEL=false` untuk hemat RAM
- Test dengan teks pendek dulu (< 100 karakter)
- Gunakan `TTS_MODE=MOCK` untuk testing API tanpa generate audio

### **Untuk Production (PC GPU):**
- Gunakan `PRELOAD_MODEL=true` untuk performa maksimal
- Monitor GPU usage dengan `nvidia-smi`
- Enable `ENABLE_PERF_LOGGING=true` untuk tracking performa
- Restart container secara berkala untuk clear VRAM cache

---

## 📝 Environment Variables Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `TTS_MODE` | `REAL` | Mode TTS: `REAL` (generate audio) atau `MOCK` (testing) |
| `PRELOAD_MODEL` | `false` | Preload model saat startup (`true` untuk production) |
| `ENABLE_PERF_LOGGING` | `true` | Enable performance logging |
| `USE_GPU` | `true` | Gunakan GPU jika tersedia |
| `NVIDIA_VISIBLE_DEVICES` | `all` | GPU yang digunakan di container |

---

## 📞 Kontak & Support

Jika ada pertanyaan atau masalah:
1. Cek bagian **Troubleshooting** di atas
2. Lihat log container untuk error detail
3. Hubungi tim development TA

---

**© 2026 KoTA108 TTS - Tugas Akhir D3 Teknik Informatika Politeknik Negeri Bandung**
