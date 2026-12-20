@echo off
cd /d "%~dp0"
echo Menjalankan TIM - Teman Inspeksi Mobil di http://127.0.0.1:8080
start "" http://127.0.0.1:8080
python -m http.server 8080
