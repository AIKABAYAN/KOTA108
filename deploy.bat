@echo off
SETLOCAL EnableDelayedExpansion

echo ============================================================
echo 🚀 KoTA108 TTS - GPU Deployment Script
echo ============================================================

:: 0. Cleanup - Kill existing processes
echo [0/4] Membersihkan sesi lama...

:: Menghentikan Docker Containers
echo    - Menghentikan Docker containers...
docker-compose -f docker-compose.gpu.yml down --remove-orphans >nul 2>&1

:: Menghentikan Ngrok (Windows taskkill)
echo    - Menghentikan proses Ngrok yang berjalan...
taskkill /F /IM ngrok.exe >nul 2>&1

echo ✅ Pembersihan selesai.

:: 1. Menjalankan Docker GPU
echo [1/4] Menjalankan Docker Containers (GPU Mode)...
docker-compose -f docker-compose.gpu.yml up -d
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Gagal menjalankan Docker. Pastikan Docker Desktop sudah aktif.
    pause
    exit /b %ERRORLEVEL%
)
echo ✅ Docker containers berhasil dijalankan.

:: 2. Konfigurasi Ngrok Authtoken
echo [2/4] Konfigurasi Ngrok Authtoken...
call npx ngrok config add-authtoken 2xIhDpF6WqLPb4m4xKp4mFWiXwO_3X4rqiVJw2MNAeGoq6k7E
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️ Gagal konfigurasi authtoken, mencoba lanjut...
) else (
    echo ✅ Authtoken berhasil dikonfigurasi.
)

:: 3. Menjalankan Ngrok Tunnel
echo [3/4] Membuka Ngrok Tunnel ke domain: thrush-clean-bass.ngrok-free.app
echo ℹ️  Membuka jendela baru untuk Ngrok...
start "Ngrok Tunnel" npx ngrok http 3000 --url thrush-clean-bass.ngrok-free.app

echo ============================================================
echo 🎉 Deployment Selesai!
echo 🌍 Akses aplikasi di: https://thrush-clean-bass.ngrok-free.app
echo 📊 Membuka log sistem di jendela baru...
echo ============================================================
start "Docker Logs" docker-compose -f docker-compose.gpu.yml logs -f
echo ✅ Selesai.
pause
