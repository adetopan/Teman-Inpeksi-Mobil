# TIM - Teman Inspeksi Mobil

Aplikasi lokal untuk mengisi laporan inspeksi kendaraan seperti sheet Excel, lalu mencetak Report Inspeksi PDF.

## Cara menjalankan

1. Buka `start.bat`, atau jalankan:

```bat
python -m http.server 8080
```

2. Buka [http://127.0.0.1:8080](http://127.0.0.1:8080)

## Alur pakai

1. Buat **Inspeksi Baru**, atau buka contoh Nissan Grand Livina 2015.
2. Isi Detail Mobil, Dokumen, Rangka, temuan, kesimpulan, dan foto.
3. Geser foto agar bagian yang tampil di kolom laporan sesuai.
4. Klik **Simpan**. Inspeksi baru tidak masuk daftar sebelum disimpan.
5. Klik **Lihat Report**, lalu **Cetak / Simpan PDF** atau **Kirim WhatsApp**.
   Di HP, pilih WhatsApp pada menu berbagi supaya PDF dan foto laporan langsung masuk chat. Di komputer, file PDF/foto terunduh lalu WhatsApp terbuka.

Data tersimpan di browser (IndexedDB) pada komputer ini.

## Isi laporan

Report mengikuti format TIM:

- Header tanggal, logo, grade
- Detail mobil dan foto kendaraan
- Dokumen dan foto dokumen
- Rangka, fitur interior, interior, eksterior, kaki-kaki, mesin, performa
- Kesimpulan, total estimasi, catatan khusus
- Foto wajib tabrak, banjir, mesin, transmisi, kelistrikan

Total estimasi dihitung otomatis dari biaya pajak yang harus dibayar plus seluruh kolom harga temuan.
