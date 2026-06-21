// export.js - Export & Import Handler
// Supports: Excel (SheetJS), PDF (jsPDF), JSON

const EXPORT = {

  // ========== UTILITIES ==========
  formatRupiah(val) {
    const num = parseFloat(String(val).replace(/[^0-9.]/g, '')) || 0;
    return `Rp ${num.toLocaleString('id-ID')}`;
  },

  formatDate(iso) {
    if (!iso) return '-';
    try {
      return new Date(iso).toLocaleDateString('id-ID', {
        day: '2-digit', month: 'long', year: 'numeric'
      });
    } catch { return iso; }
  },

  formatArrayJoin(arr) {
    if (!Array.isArray(arr)) return '-';
    return arr.join(', ') || '-';
  },

  booleanLabel(val) {
    if (val === true || val === 'true' || val === 'ya') return 'Ya';
    if (val === false || val === 'false' || val === 'tidak') return 'Tidak';
    return val || '-';
  },

  getJenisUsahaLabel(key) {
    const map = {
      petani: 'Petani',
      warung: 'Warung Eceran',
      grosir: 'Warung Grosir',
      agen_sayur: 'Agen Sayur',
      toko_bangunan: 'Toko Bangunan',
      toko_obat: 'Toko Obat',
      counter_hp: 'Counter HP',
      bengkel: 'Bengkel',
      lainnya: 'Lainnya'
    };
    return map[key] || key;
  },

  getPekerjaanLabel(key) {
    const map = {
      buruh_tani: 'Buruh Tani',
      buruh_harian: 'Buruh Harian',
      karyawan_swasta: 'Karyawan Swasta',
      pns: 'PNS',
      honorer: 'Honorer',
      lainnya: 'Lainnya'
    };
    return map[key] || key;
  },

  flattenRespondent(r) {
    const jenisUsaha = Array.isArray(r.jenisUsaha)
      ? r.jenisUsaha.map(j => this.getJenisUsahaLabel(j)).join(', ')
      : '-';

    const anggota = Array.isArray(r.anggotaKeluarga)
      ? r.anggotaKeluarga.map(a => `${a.nama || '-'} (${a.hubungan || '-'})`).join('; ')
      : '-';

    const aset = Array.isArray(r.aset)
      ? r.aset.map(a => `${a.nama} x${a.jumlah || 1}`).join(', ')
      : '-';

    return {
      'ID Responden': r.id || '-',
      'Nama Kepala Keluarga': r.namaKK || '-',
      'Alamat': r.alamat || '-',
      'No. WhatsApp': r.noWA || '-',
      'Tanggal Pendataan': r.tanggalPendataan || '-',
      'Jam Pendataan': r.jamPendataan || '-',
      // Blok I
      'Hanya 1 KK': this.booleanLabel(r.hanyaSatuKK),
      'Jumlah KK dalam Rumah': r.jumlahKKDalamRumah || 1,
      'Keterangan KK Lain': r.keteranganKKLain || '-',
      'Jumlah Anggota Keluarga': r.jumlahAnggotaKeluarga || '-',
      'Anggota Keluarga': anggota,
      'Memiliki Usaha': this.booleanLabel(r.memilikiUsaha),
      'Jenis Usaha': jenisUsaha,
      'Pekerjaan Utama': r.memilikiUsaha ? '-' : (this.getPekerjaanLabel(r.pekerjaanUtama) + (r.pekerjaanLainnya ? ` (${r.pekerjaanLainnya})` : '')),
      // Blok II
      'Sejak Kapan Usaha': r.sejak || '-',
      'Luas Lahan (ha)': r.luasLahan || '-',
      'Lokasi Lahan': r.lokasiLahan || '-',
      'Status Lahan': r.statusLahan || '-',
      'Produk/Tanaman Utama': r.produkUtama || '-',
      'Kegiatan Usaha': r.kegiatanUsaha || '-',
      'Tanaman 1 Tahun': r.tanamanSetahun || '-',
      'Pekerja Keluarga': r.pekerjaDalamKeluarga || 0,
      'Pekerja Non Keluarga': r.pekerjaNonKeluarga || 0,
      'Pengeluaran Gaji/Bulan': r.pengeluaranGaji || '-',
      'Modal Produksi/Tahun': r.modalProduksi || '-',
      'Keuntungan/Tahun': r.keuntungan || '-',
      'Pendapatan Gaji/Bulan': r.pendapatanGaji || '-',
      'Memiliki Tunjangan': this.booleanLabel(r.memilikiTunjangan),
      'Nominal Tunjangan': r.nominalTunjangan || '-',
      // Blok III
      'Ada Anak Sekolah': this.booleanLabel(r.adaAnakSekolah),
      'Pekerjaan Ibu': r.pekerjaanIbu || '-',
      'Pekerjaan Anak': r.pekerjaanAnak || '-',
      'Penghasilan Ibu': r.penghasilanIbu || '-',
      'Penghasilan Anak': r.penghasilanAnak || '-',
      'Memiliki Rekening': this.booleanLabel(r.memilikiRekening),
      'Riwayat Penyakit': this.booleanLabel(r.riwayatPenyakit),
      'Jenis Penyakit': r.jenisPenyakit || '-',
      // Blok IV
      'Status Rumah': r.statusRumah || '-',
      'Bukti Kepemilikan': r.buktiKepemilikan || '-',
      'Luas Rumah (m²)': r.luasRumah || '-',
      'Gunakan Meteran Listrik': this.booleanLabel(r.gunakanMeteranListrik),
      'Nomor Meteran': r.nomorMeteran || '-',
      'Pengeluaran Listrik/Bulan': r.pengeluaranListrik || '-',
      'Pengeluaran Makan/Bulan': r.pengeluaranMakan || '-',
      'Pengeluaran Non Makan/Bulan': r.pengeluaranNonMakan || '-',
      'Memiliki Emas': this.booleanLabel(r.memilikiEmas),
      'Aset': aset,
      // Catatan
      'Catatan Petugas': r.catatanPetugas || '-',
      'Tingkat Keyakinan': r.tingkatKeyakinan || '-',
      'Status FASIH': r.statusFASIH === 'sudah' ? 'Sudah Input' : 'Belum Input',
      'Dibuat': this.formatDate(r.createdAt),
      'Diperbarui': this.formatDate(r.updatedAt)
    };
  },

  // ========== JSON EXPORT ==========
  async exportJSON() {
    try {
      UI.showLoading('Menyiapkan backup...');
      const data = await DB.exportAllData();
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SE2026_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      UI.hideLoading();
      const backupDate = new Date().toLocaleString('id-ID');
      localStorage.setItem('lastBackupDate', backupDate);
      UI.showToast(`Backup berhasil! ${data.totalRecords} data tersimpan.`, 'success');
    } catch (e) {
      UI.hideLoading();
      UI.showToast('Gagal membuat backup: ' + e.message, 'error');
    }
  },

  async importJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async e => {
        try {
          UI.showLoading('Mengimpor data...');
          const data = JSON.parse(e.target.result);

          // Validate
          if (!data.app || data.app !== 'SE2026') {
            throw new Error('File bukan backup SE2026 yang valid');
          }
          if (!Array.isArray(data.respondents)) {
            throw new Error('Data responden tidak ditemukan');
          }

          // Sembunyikan loading sementara untuk dialog
          UI.hideLoading();

          // Ask merge or replace
          const mode = await UI.showConfirmDialog(
            '📥 Mode Import',
            `Ditemukan ${data.respondents.length} data responden.\n\nPilih mode import:\n• Gabung: tambahkan data baru (ID yang sudah ada dilewati)\n• Timpa: hapus semua data lama dan ganti dengan data baru`,
            'Gabung (Merge)',
            'Timpa Semua',
            true
          );

          // Jika user membatalkan, hentikan import
          if (mode === 'cancel') {
            UI.showToast('Import dibatalkan', 'info');
            resolve(null);
            return;
          }

          // Konfirmasi jika mode timpa (replace)
          if (mode === 'alt') {
            const confirm2 = await UI.showConfirmDialog(
              '⚠️ Konfirmasi Timpa Data',
              'Semua data responden yang ada akan dihapus dan diganti!\n\nYakin ingin melanjutkan?',
              '‼️ Ya, Timpa Semua',
              'Batal'
            );
            if (confirm2 !== 'confirm') {
              UI.showToast('Import dibatalkan', 'info');
              resolve(null);
              return;
            }
          }

          UI.showLoading('Mengimpor data...');
          const importMode = mode === 'confirm' ? 'merge' : 'replace';
          const result = await DB.importData(data, importMode);
          UI.hideLoading();
          UI.showToast(`✅ Import berhasil! ${result.imported} data diimpor, ${result.skipped} dilewati.`, 'success', 5000);
          resolve(result);
        } catch (e) {
          UI.hideLoading();
          UI.showToast('Gagal import: ' + e.message, 'error');
          reject(e);
        }
      };
      reader.onerror = () => reject(new Error('Gagal membaca file'));
      reader.readAsText(file);
    });
  },

  // ========== EXCEL EXPORT ==========
  async exportExcel() {
    if (typeof XLSX === 'undefined') {
      UI.showToast('Library Excel belum dimuat. Coba lagi setelah koneksi tersedia.', 'error');
      return;
    }

    try {
      UI.showLoading('Membuat file Excel...');
      const respondents = await DB.getAllRespondents();

      if (!respondents.length) {
        UI.hideLoading();
        UI.showToast('Belum ada data untuk diekspor', 'warning');
        return;
      }

      const wb = XLSX.utils.book_new();

      // === Sheet 1: Data Lengkap ===
      const rows = respondents.map(r => this.flattenRespondent(r));
      const ws1 = XLSX.utils.json_to_sheet(rows);

      // Column widths
      const colWidths = Object.keys(rows[0] || {}).map(() => ({ wch: 22 }));
      ws1['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(wb, ws1, 'Data Responden');

      // === Sheet 2: Ringkasan ===
      const stats = await DB.getStats();
      const summaryRows = [
        ['RINGKASAN DATA SE2026', ''],
        ['Tanggal Export', new Date().toLocaleDateString('id-ID')],
        ['', ''],
        ['STATISTIK UMUM', ''],
        ['Total Target', stats.totalTarget],
        ['Total Responden', stats.total],
        ['Progress (%)', stats.progressPersen + '%'],
        ['Sudah Input FASIH', stats.sudahFASIH],
        ['Belum Input FASIH', stats.belumFASIH],
        ['Memiliki Usaha', stats.memilikiUsaha],
        ['Tidak Memiliki Usaha', stats.tidakUsaha],
        ['Total Anggota Keluarga', stats.totalAnggota],
        ['Data Hari Ini', stats.hari_ini],
        ['', ''],
        ['DISTRIBUSI JENIS USAHA', ''],
        ...Object.entries(stats.jenisUsahaMap).map(([k, v]) => [this.getJenisUsahaLabel(k), v]),
        ['', ''],
        ['DISTRIBUSI PEKERJAAN NON-USAHA', ''],
        ...Object.entries(stats.pekerjaanMap).map(([k, v]) => [this.getPekerjaanLabel(k) || k, v])
      ];

      const ws2 = XLSX.utils.aoa_to_sheet(summaryRows);
      ws2['!cols'] = [{ wch: 30 }, { wch: 20 }];
      XLSX.utils.book_append_sheet(wb, ws2, 'Ringkasan');

      // === Sheet 3: Anggota Keluarga ===
      const anggotaRows = [];
      respondents.forEach(r => {
        if (Array.isArray(r.anggotaKeluarga)) {
          r.anggotaKeluarga.forEach(a => {
            anggotaRows.push({
              'ID Responden': r.id,
              'Nama KK': r.namaKK || '-',
              'Nama Anggota': a.nama || '-',
              'Hubungan': a.hubungan || '-',
              'Pendidikan': a.pendidikan || '-',
              'Pekerjaan': a.pekerjaan || '-'
            });
          });
        }
      });
      if (anggotaRows.length) {
        const ws3 = XLSX.utils.json_to_sheet(anggotaRows);
        XLSX.utils.book_append_sheet(wb, ws3, 'Anggota Keluarga');
      }

      // Write file
      const filename = `SE2026_data_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(wb, filename);
      UI.hideLoading();
      UI.showToast(`Excel berhasil dibuat! ${respondents.length} data diekspor.`, 'success');
    } catch (e) {
      UI.hideLoading();
      UI.showToast('Gagal export Excel: ' + e.message, 'error');
      console.error(e);
    }
  },

  // ========== PDF EXPORT ==========
  async exportPDF() {
    if (typeof window.jspdf === 'undefined' && typeof jsPDF === 'undefined') {
      UI.showToast('Library PDF belum dimuat. Pastikan koneksi internet tersedia.', 'error');
      return;
    }

    try {
      UI.showLoading('Membuat laporan PDF...');
      const { jsPDF: JSPDF } = window.jspdf || { jsPDF };
      const doc = new JSPDF({ orientation: 'portrait', format: 'a4' });

      const stats = await DB.getStats();
      const respondents = await DB.getAllRespondents();
      const settings = await DB.getAllSettings();

      const pageW = doc.internal.pageSize.getWidth();
      const margin = 15;
      let y = 20;

      // === Header ===
      doc.setFillColor(22, 163, 74);
      doc.rect(0, 0, pageW, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('LAPORAN SENSUS EKONOMI 2026', pageW / 2, 16, { align: 'center' });
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text(`Asisten Lapangan - ${settings.namaPetugas || 'Petugas'}`, pageW / 2, 26, { align: 'center' });
      doc.text(`Wilayah: ${settings.wilayah || '-'}`, pageW / 2, 34, { align: 'center' });

      y = 50;
      doc.setTextColor(0, 0, 0);

      // === Info Export ===
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.text(`Tanggal cetak: ${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, margin, y);
      y += 10;

      // === Statistik Umum ===
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(22, 163, 74);
      doc.text('STATISTIK UMUM', margin, y);
      y += 6;
      doc.setDrawColor(22, 163, 74);
      doc.line(margin, y, pageW - margin, y);
      y += 8;

      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);

      const statsData = [
        ['Total Target Pendataan', stats.totalTarget],
        ['Total Responden Didata', stats.total],
        ['Progress', `${stats.progressPersen}%`],
        ['Sudah Input FASIH', stats.sudahFASIH],
        ['Belum Input FASIH', stats.belumFASIH],
        ['Memiliki Usaha', stats.memilikiUsaha],
        ['Tidak Memiliki Usaha', stats.tidakUsaha],
        ['Total Anggota Keluarga', stats.totalAnggota],
        ['Data Hari Ini', stats.hari_ini]
      ];

      const col1X = margin;
      const col2X = pageW / 2 + 10;
      let leftY = y;
      let rightY = y;

      statsData.forEach((row, i) => {
        const isLeft = i < Math.ceil(statsData.length / 2);
        if (isLeft) {
          doc.setFont('helvetica', 'bold');
          doc.text(row[0] + ':', col1X, leftY);
          doc.setFont('helvetica', 'normal');
          doc.text(String(row[1]), col1X + 70, leftY);
          leftY += 7;
        } else {
          doc.setFont('helvetica', 'bold');
          doc.text(row[0] + ':', col2X, rightY);
          doc.setFont('helvetica', 'normal');
          doc.text(String(row[1]), col2X + 70, rightY);
          rightY += 7;
        }
      });

      y = Math.max(leftY, rightY) + 8;

      // === Distribusi Usaha ===
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(22, 163, 74);
      doc.text('DISTRIBUSI JENIS USAHA', margin, y);
      y += 6;
      doc.line(margin, y, pageW - margin, y);
      y += 8;
      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);

      const usahaEntries = Object.entries(stats.jenisUsahaMap);
      if (usahaEntries.length) {
        usahaEntries.forEach(([k, v]) => {
          const label = this.getJenisUsahaLabel(k);
          const barW = (v / Math.max(...Object.values(stats.jenisUsahaMap))) * (pageW - margin * 2 - 80);
          doc.text(label, margin, y);
          doc.setFillColor(22, 163, 74);
          doc.rect(margin + 70, y - 4, barW, 5, 'F');
          doc.text(String(v), margin + 72 + barW, y);
          y += 9;
        });
      } else {
        doc.text('Tidak ada data usaha', margin, y);
        y += 9;
      }

      y += 5;

      // === Tabel Responden ===
      if (doc.internal.getCurrentPageInfo().pageNumber === 1 && y > 200) {
        doc.addPage();
        y = 20;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(22, 163, 74);
      doc.text('DAFTAR RESPONDEN', margin, y);
      y += 6;
      doc.line(margin, y, pageW - margin, y);
      y += 5;

      // Table header
      const colWidths2 = [18, 65, 30, 32, 25];
      const headers = ['ID', 'Nama KK', 'Tanggal', 'Usaha', 'FASIH'];
      let x = margin;
      doc.setFillColor(22, 163, 74);
      doc.rect(margin, y, pageW - margin * 2, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      headers.forEach((h, i) => {
        doc.text(h, x + 2, y + 5.5);
        x += colWidths2[i];
      });
      y += 8;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);

      respondents.forEach((r, idx) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        const rowH = 7;
        if (idx % 2 === 0) {
          doc.setFillColor(240, 253, 244);
          doc.rect(margin, y, pageW - margin * 2, rowH, 'F');
        }
        x = margin;
        const cells = [
          r.id || '-',
          (r.namaKK || '-').substring(0, 28),
          r.tanggalPendataan || '-',
          r.memilikiUsaha ? 'Ya' : 'Tidak',
          r.statusFASIH === 'sudah' ? '✓ Sudah' : '○ Belum'
        ];
        cells.forEach((c, i) => {
          doc.text(String(c), x + 2, y + 5);
          x += colWidths2[i];
        });
        doc.setDrawColor(220, 220, 220);
        doc.line(margin, y + rowH, pageW - margin, y + rowH);
        y += rowH;
      });

      // Footer
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(`Halaman ${i} dari ${totalPages} | Asisten Lapangan SE2026`, pageW / 2, 290, { align: 'center' });
      }

      const filename = `SE2026_laporan_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(filename);
      UI.hideLoading();
      UI.showToast('PDF laporan berhasil dibuat!', 'success');
    } catch (e) {
      UI.hideLoading();
      UI.showToast('Gagal buat PDF: ' + e.message, 'error');
      console.error(e);
    }
  },

  // ========== EXPORT SINGLE RESPONDENT PDF ==========
  async exportRespondentPDF(id) {
    try {
      const r = await DB.getRespondent(id);
      UI.showLoading('Membuat PDF...');

      const { jsPDF: JSPDF } = window.jspdf || { jsPDF };
      const doc = new JSPDF({ orientation: 'portrait', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const margin = 15;
      let y = 15;

      const addSection = (title) => {
        if (y > 250) { doc.addPage(); y = 20; }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(22, 163, 74);
        doc.text(title, margin, y);
        y += 4;
        doc.setDrawColor(22, 163, 74);
        doc.line(margin, y, pageW - margin, y);
        y += 7;
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
      };

      const addRow = (label, value) => {
        if (y > 275) { doc.addPage(); y = 20; }
        doc.setFont('helvetica', 'bold');
        doc.text(label + ':', margin, y);
        doc.setFont('helvetica', 'normal');
        const val = String(value || '-');
        const lines = doc.splitTextToSize(val, pageW - margin - 70);
        doc.text(lines, margin + 65, y);
        y += Math.max(6, lines.length * 5);
      };

      // Header
      doc.setFillColor(22, 163, 74);
      doc.rect(0, 0, pageW, 32, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('DATA RESPONDEN SENSUS EKONOMI 2026', pageW / 2, 12, { align: 'center' });
      doc.setFontSize(10);
      doc.text(`ID: ${r.id} | ${r.statusFASIH === 'sudah' ? '✓ Sudah Input FASIH' : '○ Belum Input FASIH'}`, pageW / 2, 22, { align: 'center' });
      y = 42;

      doc.setTextColor(0, 0, 0);

      addSection('IDENTITAS RESPONDEN');
      addRow('Nama KK', r.namaKK);
      addRow('Alamat', r.alamat);
      addRow('No. WhatsApp', r.noWA);
      addRow('Tanggal Pendataan', r.tanggalPendataan);
      addRow('Jam Pendataan', r.jamPendataan);

      addSection('BLOK I - KETERANGAN KELUARGA');
      addRow('Hanya 1 KK', this.booleanLabel(r.hanyaSatuKK));
      if (!r.hanyaSatuKK) {
        addRow('Jumlah KK dalam Rumah', r.jumlahKKDalamRumah);
        addRow('Keterangan KK Lain', r.keteranganKKLain);
      }
      addRow('Jumlah Anggota Keluarga', r.jumlahAnggotaKeluarga);
      addRow('Memiliki Usaha', this.booleanLabel(r.memilikiUsaha));
      if (r.memilikiUsaha) {
        const usahaLabels = Array.isArray(r.jenisUsaha)
          ? r.jenisUsaha.map(j => this.getJenisUsahaLabel(j)).join(', ')
          : '-';
        addRow('Jenis Usaha', usahaLabels);
      } else {
        addRow('Pekerjaan Utama', this.getPekerjaanLabel(r.pekerjaanUtama));
      }

      addSection('BLOK II - KETERANGAN USAHA / PEKERJAAN');
      if (r.memilikiUsaha) {
        addRow('Sejak Kapan', r.sejak);
        addRow('Luas Lahan', r.luasLahan ? r.luasLahan + ' Ha' : '-');
        addRow('Lokasi Lahan', r.lokasiLahan);
        addRow('Status Lahan', r.statusLahan);
        addRow('Produk/Tanaman Utama', r.produkUtama);
        addRow('Kegiatan Usaha', r.kegiatanUsaha);
        addRow('Pekerja Keluarga', r.pekerjaDalamKeluarga || 0);
        addRow('Pekerja Non Keluarga', r.pekerjaNonKeluarga || 0);
        addRow('Pengeluaran Gaji/Bulan', r.pengeluaranGaji);
        addRow('Modal Produksi/Tahun', r.modalProduksi);
        addRow('Keuntungan/Tahun', r.keuntungan);
      } else {
        addRow('Pendapatan Gaji/Bulan', r.pendapatanGaji);
        addRow('Memiliki Tunjangan', this.booleanLabel(r.memilikiTunjangan));
        if (r.memilikiTunjangan) addRow('Nominal Tunjangan', r.nominalTunjangan);
      }

      addSection('BLOK III - PENDIDIKAN DAN SOSIAL EKONOMI');
      addRow('Ada Anak Sekolah', this.booleanLabel(r.adaAnakSekolah));
      addRow('Pekerjaan Ibu', r.pekerjaanIbu);
      addRow('Penghasilan Ibu', r.penghasilanIbu);
      addRow('Pekerjaan Anak', r.pekerjaanAnak);
      addRow('Penghasilan Anak', r.penghasilanAnak);
      addRow('Memiliki Rekening Aktif', this.booleanLabel(r.memilikiRekening));
      addRow('Riwayat Penyakit', this.booleanLabel(r.riwayatPenyakit));
      if (r.riwayatPenyakit) addRow('Jenis Penyakit', r.jenisPenyakit);

      addSection('BLOK IV - PERUMAHAN DAN ASET');
      addRow('Status Rumah', r.statusRumah);
      addRow('Bukti Kepemilikan', r.buktiKepemilikan);
      addRow('Luas Rumah', r.luasRumah ? r.luasRumah + ' m²' : '-');
      addRow('Meteran Listrik', this.booleanLabel(r.gunakanMeteranListrik));
      if (r.gunakanMeteranListrik) addRow('Nomor Meteran', r.nomorMeteran);
      addRow('Pengeluaran Listrik/Bulan', r.pengeluaranListrik);
      addRow('Pengeluaran Makan/Bulan', r.pengeluaranMakan);
      addRow('Pengeluaran Non Makan/Bulan', r.pengeluaranNonMakan);
      addRow('Memiliki Emas', this.booleanLabel(r.memilikiEmas));
      if (Array.isArray(r.aset) && r.aset.length) {
        addRow('Aset', r.aset.map(a => `${a.nama} (${a.jumlah || 1} unit)`).join(', '));
      }

      if (r.catatanPetugas) {
        addSection('CATATAN PETUGAS');
        addRow('Catatan', r.catatanPetugas);
        addRow('Tingkat Keyakinan', r.tingkatKeyakinan);
      }

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(130);
      doc.text(`Dicetak: ${new Date().toLocaleString('id-ID')} | SE2026`, pageW / 2, 290, { align: 'center' });

      doc.save(`SE2026_${r.id}_${r.namaKK || 'responden'}.pdf`);
      UI.hideLoading();
      UI.showToast('PDF responden berhasil dibuat!', 'success');
    } catch (e) {
      UI.hideLoading();
      UI.showToast('Gagal buat PDF: ' + e.message, 'error');
      console.error(e);
    }
  }
};
