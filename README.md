# Asisten Lapangan SE2026 — PWA Offline

Aplikasi web mobile **Progressive Web App (PWA)** untuk petugas lapangan Sensus Ekonomi 2026.  
Berjalan **100% offline** tanpa backend atau server.

---

## 🚀 Deploy ke GitHub Pages

### Langkah 1 — Buat Repository baru di GitHub
### Langkah 2 — Upload semua file berikut ke **root** repository:

```
index.html         ← App shell utama
style.css          ← Seluruh styling (1051 baris)
app.js             ← Logika aplikasi & router (1394 baris)
db.js              ← IndexedDB layer (406 baris)
ui.js              ← Render semua halaman (987 baris)
utils.js           ← Demo data, WA share, print (432 baris)
export.js          ← Excel, PDF, JSON export (650 baris)
pwa.js             ← Service Worker registration (132 baris)
service-worker.js  ← Offline cache (108 baris)
manifest.json      ← PWA manifest
icons/
  icon-192.svg
  icon-512.svg
```

### Langkah 3 — Aktifkan GitHub Pages
**Settings → Pages → Source: main / (root) → Save**

### Langkah 4 — Akses
`https://<username>.github.io/<repo>/`

---

## 📱 Install ke HP

| Platform | Caranya |
|----------|---------|
| **Android Chrome** | Menu ⋮ → *Add to Home Screen* |
| **iPhone Safari** | 🔗 Share → *Add to Home Screen* |

---

## ✨ Fitur Lengkap

### 📊 Dashboard
- Statistik: total target, total responden, progress %, anggota keluarga
- Status FASIH: sudah vs belum
- Statistik usaha vs non-usaha
- **Grafik distribusi** jenis usaha dan pekerjaan (canvas)
- **Statistik Petani** khusus: jumlah, total ha, rata-rata, status lahan
- Progress harian: target/hari, data hari ini, estimasi selesai
- Identitas petugas & wilayah tugas

### 📝 Form Pendataan (6 Langkah)
| Langkah | Konten |
|---------|--------|
| **1 - Identitas** | ID otomatis SE2026-xxxx, nama KK, alamat, WA, tanggal, jam, foto KK (kamera/galeri) |
| **2 - Blok I** | Status KK, tabel anggota keluarga dinamis, jenis usaha multi-pilih, PJ usaha, pekerjaan |
| **3 - Blok II** | Keterangan usaha (lahan, produk, modal, keuntungan) atau pekerjaan (gaji, tunjangan) |
| **4 - Blok III** | Pendidikan, pekerjaan ibu & anak, rekening, riwayat penyakit |
| **5 - Blok IV** | Status rumah, aset (motor/mobil/dll dengan jumlah unit), pengeluaran |
| **6 - Catatan** | Catatan lapangan, tingkat keyakinan, status FASIH |

- ✅ **Autosave** setiap perubahan (debounce 1.5 detik)
- ✅ **Draft Recovery** — data tidak hilang saat keluar mendadak
- ✅ **Format Rupiah** otomatis di semua field keuangan
- ✅ **Validasi** setiap langkah sebelum pindah

### 📋 Daftar Responden
- **Quick stats** di atas: total, sudah FASIH, belum FASIH
- **Pencarian real-time** (nama, ID, alamat, WA)
- **Filter**: status FASIH, status usaha, tanggal pendataan
- Kartu responden lengkap dengan tag usaha/pekerjaan

### 🔍 Detail Responden
- Semua data tampil terstruktur per blok
- Aksi: Edit, Toggle FASIH, Export PDF, **Share WA**, **Cetak**
- Foto KK ditampilkan jika ada
- Link WA langsung ke nomor responden

### 💾 Backup & Restore
- **Backup JSON** — backup seluruh data (track tanggal terakhir)
- **Export Excel** — 3 sheet: data lengkap, ringkasan, anggota keluarga
- **Export PDF** — laporan dengan grafik dan daftar responden
- **Share WhatsApp** — kirim ringkasan progress ke koordinator
- **Import JSON** — merge atau replace (dengan konfirmasi)
- **Tandai Semua Hari Ini → FASIH** (bulk action)
- **Data Demo** — buat 10 atau 25 data contoh untuk uji coba
- **Log Harian** — mini chart 7 hari terakhir
- **Info Penyimpanan** — quota usage meter

### ⚙️ Pengaturan
- Nama petugas, NIP, wilayah, satuan tugas
- Target total dan target harian
- Tanggal mulai pendataan

---

## 🧑‍💻 Teknologi
| Teknologi | Fungsi |
|-----------|--------|
| HTML5 + CSS3 + JS ES6+ | Antarmuka & logika |
| **IndexedDB** | Penyimpanan data offline |
| **SheetJS (xlsx)** | Export ke Excel |
| **jsPDF** | Export ke PDF |
| **Service Worker** | Cache offline |
| **Web App Manifest** | Install ke home screen |
| Canvas API | Grafik distribusi |

> Tidak ada React, Vue, Angular, Firebase, atau backend apapun.

---

## 📁 Struktur Kode

```
db.js        → Database layer (CRUD, search, stats, draft, backup)
export.js    → Export: JSON, Excel, PDF (per responden & semua)
ui.js        → Render: dashboard, list, form, detail, backup, settings
utils.js     → Demo data, WA share, print, daily log, storage check
app.js       → Router, form handler 6 langkah, CRUD actions, autosave
pwa.js       → SW registration, install prompt, update handler
```

---

**BPS-RI | Sensus Ekonomi 2026 | Asisten Lapangan**
