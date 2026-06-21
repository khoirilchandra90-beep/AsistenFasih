// utils.js — Utilities, Demo Data Seeder, WhatsApp Share, Bulk Operations
// SE2026 Asisten Lapangan

const UTILS = {

  // ========== DEMO / SEED DATA ==========
  demoNames: [
    'Budi Santoso','Agus Raharjo','Siti Aminah','Dewi Lestari','Hendra Wijaya',
    'Suryati','Ahmad Fauzi','Rina Marlina','Bambang Prasetyo','Yuliana',
    'Muhamad Ridho','Sri Wahyuni','Darmanto','Fitri Handayani','Teguh Prasetya',
    'Ngadimin','Supriati','Wahyu Utomo','Endah Susilawati','Joko Susilo'
  ],
  demoAlamat: [
    'Jl. Mawar No. 12, RT 01/RW 02, Dusun Krajan',
    'Gg. Melati No. 5, RT 03/RW 01, Dukuh Tengah',
    'Jl. Raya Desa No. 45, RT 02/RW 04',
    'Kampung Baru No. 8, RT 05/RW 02',
    'Jl. Sawah Indah No. 21, RT 01/RW 03',
    'Dusun Ngasem RT 04/RW 01',
    'Jl. Pahlawan No. 7, RT 02/RW 02',
    'Perumahan Griya Asri Blok C/10',
    'Gg. Buntu No. 3, RT 06/RW 03',
    'Jl. Setia Budi No. 15, RT 01/RW 05'
  ],
  jenisUsahaPool: ['petani','warung','grosir','bengkel','counter_hp','toko_obat','agen_sayur','toko_bangunan'],
  pekerjaanPool: ['buruh_tani','buruh_harian','karyawan_swasta','pns','honorer'],

  getRandItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  getRandInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },
  getRandBool(chance = 0.5) { return Math.random() < chance; },
  getRandRupiah(min, max) {
    const steps = [50000, 100000, 200000, 250000, 500000, 1000000];
    const rand = this.getRandInt(min / 50000, max / 50000) * 50000;
    return rand.toLocaleString('id-ID');
  },

  generateDemoRespondent(dateStr) {
    const hasUsaha = this.getRandBool(0.55);
    const jenisUsaha = hasUsaha
      ? [this.getRandItem(this.jenisUsahaPool), ...(this.getRandBool(0.3) ? [this.getRandItem(this.jenisUsahaPool)] : [])]
          .filter((v, i, a) => a.indexOf(v) === i)
      : [];

    const jumlahAnggota = this.getRandInt(2, 7);
    const anggotaKeluarga = [
      { nama: this.getRandItem(this.demoNames), hubungan: 'Kepala Keluarga', pendidikan: this.getRandItem(['SD/Sederajat','SMP/Sederajat','SMA/Sederajat','S1']), pekerjaan: hasUsaha ? 'Petani/Pengusaha' : 'Buruh' }
    ];
    if (jumlahAnggota >= 2) anggotaKeluarga.push({ nama: this.getRandItem(this.demoNames), hubungan: 'Istri', pendidikan: this.getRandItem(['SD/Sederajat','SMP/Sederajat','SMA/Sederajat']), pekerjaan: 'Ibu Rumah Tangga' });
    for (let i = 2; i < Math.min(jumlahAnggota, 5); i++) {
      anggotaKeluarga.push({ nama: this.getRandItem(this.demoNames), hubungan: 'Anak', pendidikan: this.getRandItem(['SD/Sederajat','SMP/Sederajat','SMA/Sederajat']), pekerjaan: 'Pelajar' });
    }

    const asetPool = [];
    if (this.getRandBool(0.8)) asetPool.push({ val:'motor', nama:'🏍️ Motor', jumlah: this.getRandInt(1,3) });
    if (this.getRandBool(0.2)) asetPool.push({ val:'mobil', nama:'🚗 Mobil', jumlah: 1 });
    if (hasUsaha && jenisUsaha.includes('petani') && this.getRandBool(0.4)) asetPool.push({ val:'traktor', nama:'🚜 Traktor', jumlah: 1 });

    return {
      namaKK: this.getRandItem(this.demoNames),
      alamat: this.getRandItem(this.demoAlamat),
      noWA: `08${this.getRandInt(10,99)}${this.getRandInt(10000000,99999999)}`,
      tanggalPendataan: dateStr,
      jamPendataan: `${String(this.getRandInt(8,16)).padStart(2,'0')}:${String(this.getRandInt(0,59)).padStart(2,'0')}`,
      hanyaSatuKK: this.getRandBool(0.85),
      jumlahAnggotaKeluarga: jumlahAnggota,
      anggotaKeluarga,
      memilikiUsaha: hasUsaha,
      jenisUsaha,
      pjUsaha: hasUsaha ? Object.fromEntries(jenisUsaha.map(j => [j, this.getRandItem(this.demoNames)])) : {},
      pekerjaanUtama: !hasUsaha ? this.getRandItem(this.pekerjaanPool) : null,
      sejak: hasUsaha ? `${this.getRandInt(2010, 2022)}-0${this.getRandInt(1,9)}` : null,
      luasLahan: hasUsaha && jenisUsaha.includes('petani') ? (this.getRandInt(1, 20) * 0.25).toFixed(2) : null,
      lokasiLahan: hasUsaha ? this.getRandItem(['Dusun Krajan','Sawah Timur','Kebun Barat','Ladang Utama','Blok A']) : null,
      statusLahan: hasUsaha ? this.getRandItem(['Milik sendiri','Sewa','Bagi hasil']) : null,
      produkUtama: hasUsaha && jenisUsaha.includes('petani') ? this.getRandItem(['Padi','Jagung','Cabai','Singkong','Kedelai']) : null,
      pekerjaDalamKeluarga: hasUsaha ? this.getRandInt(1, 3) : 0,
      pekerjaNonKeluarga: hasUsaha ? this.getRandInt(0, 5) : 0,
      pengeluaranGaji: hasUsaha ? this.getRandRupiah(500000, 3000000) : null,
      modalProduksi: hasUsaha ? this.getRandRupiah(1000000, 10000000) : null,
      keuntungan: hasUsaha ? this.getRandRupiah(5000000, 50000000) : null,
      pendapatanGaji: !hasUsaha ? this.getRandRupiah(1000000, 5000000) : null,
      memilikiTunjangan: !hasUsaha ? this.getRandBool(0.3) : null,
      nominalTunjangan: !hasUsaha ? this.getRandRupiah(200000, 1000000) : null,
      adaAnakSekolah: this.getRandBool(0.6),
      pekerjaanIbu: this.getRandItem(['Ibu Rumah Tangga','Pedagang','Petani','']),
      pekerjaanAnak: this.getRandBool(0.3) ? this.getRandItem(['Pelajar','Karyawan','Wiraswasta']) : '',
      penghasilanIbu: this.getRandRupiah(0, 2000000),
      penghasilanAnak: '',
      memilikiRekening: this.getRandBool(0.55),
      riwayatPenyakit: this.getRandBool(0.25),
      jenisPenyakit: this.getRandBool(0.25) ? this.getRandItem(['Hipertensi','Diabetes','TBC','Asam Urat']) : '',
      statusRumah: this.getRandItem(['Milik Sendiri','Kontrak/Sewa','Menumpang']),
      buktiKepemilikan: this.getRandItem(['SHM','HGB','Surat Desa','Tidak Ada']),
      luasRumah: String(this.getRandInt(30, 150)),
      gunakanMeteranListrik: this.getRandBool(0.9),
      nomorMeteran: `1${this.getRandInt(1000000000, 9999999999)}`,
      pengeluaranListrik: this.getRandRupiah(50000, 300000),
      pengeluaranMakan: this.getRandRupiah(500000, 2000000),
      pengeluaranNonMakan: this.getRandRupiah(200000, 1500000),
      memilikiEmas: this.getRandBool(0.35),
      aset: asetPool,
      catatanPetugas: this.getRandBool(0.3) ? 'Data diperoleh dari wawancara langsung dengan KK.' : '',
      tingkatKeyakinan: this.getRandItem(['sangat_yakin','cukup_yakin','sangat_yakin']),
      statusFASIH: this.getRandBool(0.4) ? 'sudah' : 'belum'
    };
  },

  async seedDemoData(count = 10) {
    try {
      UI.showLoading(`Membuat ${count} data demo...`);
      const today = new Date();
      let created = 0;

      for (let i = 0; i < count; i++) {
        const daysAgo = Math.floor(i / 5);
        const d = new Date(today);
        d.setDate(d.getDate() - daysAgo);
        const dateStr = d.toISOString().split('T')[0];
        const demo = this.generateDemoRespondent(dateStr);
        await DB.saveRespondent(demo);
        created++;

        // Update loading text
        if (i % 3 === 0) {
          const loadingEl = document.getElementById('loading-text');
          if (loadingEl) loadingEl.textContent = `Membuat data ${i+1}/${count}...`;
        }
      }

      UI.hideLoading();
      UI.showToast(`✅ ${created} data demo berhasil dibuat!`, 'success', 4000);

      // Refresh current page
      if (APP.currentPage === 'dashboard') UI.renderDashboard();
      else if (APP.currentPage === 'list') UI.renderList();
      else if (APP.currentPage === 'backup') UI.renderBackup();

    } catch (e) {
      UI.hideLoading();
      UI.showToast('Gagal membuat demo data: ' + e.message, 'error');
      console.error('[UTILS] Seed error:', e);
    }
  },

  async showSeedDialog() {
    const result = await UI.showConfirmDialog(
      '🧪 Data Demo',
      'Buat data responden contoh untuk mencoba fitur aplikasi.\n\nPilih jumlah data yang ingin dibuat:',
      '10 Data',
      '25 Data',
      true
    );
    if (result === 'cancel') return;
    const count = result === 'confirm' ? 10 : 25;
    await this.seedDemoData(count);
  },

  // ========== WHATSAPP SHARE ==========
  async shareViaWhatsApp(type = 'summary') {
    try {
      const stats = await DB.getStats();
      const settings = await DB.getAllSettings();
      const petugas = settings.namaPetugas || 'Petugas';
      const wilayah = settings.wilayah || '-';
      const today = new Date().toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

      let text = '';
      if (type === 'summary') {
        text = `📊 *LAPORAN PENDATAAN SE2026*
📅 ${today}

👤 Petugas: ${petugas}
📍 Wilayah: ${wilayah}

*RINGKASAN DATA:*
🎯 Target Total: ${stats.totalTarget}
✅ Terdata: ${stats.total} (${stats.progressPersen}%)
⏳ Sisa: ${stats.sisaTarget}

*STATUS FASIH:*
✅ Sudah Input: ${stats.sudahFASIH}
📋 Belum Input: ${stats.belumFASIH}

*USAHA:*
🏢 Memiliki Usaha: ${stats.memilikiUsaha}
💼 Non-Usaha: ${stats.tidakUsaha}

📅 Target Harian: ${stats.targetHarian}
📆 Hari Ini: ${stats.hari_ini} data

_Dikirim via Asisten Lapangan SE2026_`;
      }

      const encodedText = encodeURIComponent(text);
      const waUrl = `https://wa.me/?text=${encodedText}`;
      window.open(waUrl, '_blank');
    } catch (e) {
      UI.showToast('Gagal membuka WhatsApp: ' + e.message, 'error');
    }
  },

  shareRespondentViaWA(id) {
    DB.getRespondent(id).then(r => {
      const jenisUsahaMap = {
        petani:'Petani', warung:'Warung Eceran', grosir:'Warung Grosir',
        agen_sayur:'Agen Sayur', toko_bangunan:'Toko Bangunan', toko_obat:'Toko Obat',
        counter_hp:'Counter HP', bengkel:'Bengkel', lainnya:'Lainnya'
      };
      const usaha = r.memilikiUsaha && Array.isArray(r.jenisUsaha)
        ? r.jenisUsaha.map(j => jenisUsahaMap[j]||j).join(', ')
        : (r.pekerjaanUtama || '-');
      const fasih = r.statusFASIH === 'sudah' ? '✅ Sudah Input FASIH' : '⏳ Belum Input FASIH';
      const text = `📋 *DATA RESPONDEN SE2026*

🆔 ID: ${r.id}
👤 Nama KK: ${r.namaKK || '-'}
📍 Alamat: ${r.alamat || '-'}
📅 Tanggal: ${r.tanggalPendataan || '-'}
👥 Anggota: ${r.jumlahAnggotaKeluarga || '-'} jiwa
💼 Usaha/Pekerjaan: ${usaha}
${fasih}

_Asisten Lapangan SE2026_`;
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }).catch(() => UI.showToast('Data tidak ditemukan', 'error'));
  },

  // ========== BULK FASIH OPERATIONS ==========
  async bulkToggleFASIH(ids, newStatus) {
    if (!ids || !ids.length) { UI.showToast('Tidak ada data dipilih', 'warning'); return; }
    const label = newStatus === 'sudah' ? 'Sudah Input FASIH' : 'Belum Input FASIH';
    const result = await UI.showConfirmDialog(
      'Ubah Status FASIH',
      `Ubah status ${ids.length} responden menjadi:\n"${label}"?`,
      'Ya, Ubah', 'Batal'
    );
    if (result !== 'confirm') return;

    UI.showLoading('Memperbarui status FASIH...');
    let success = 0;
    for (const id of ids) {
      try { await DB.updateFASIH(id, newStatus); success++; } catch(e) {}
    }
    UI.hideLoading();
    UI.showToast(`✅ ${success} data berhasil diubah ke "${label}"`, 'success');
    UI.renderList(APP.currentSearch, APP.currentFilters);
  },

  async markAllTodayAsFASIH() {
    const today = new Date().toISOString().split('T')[0];
    const all = await DB.searchRespondents('', { tanggal: today });
    const belum = all.filter(r => r.statusFASIH !== 'sudah');
    if (!belum.length) { UI.showToast('Semua data hari ini sudah di-FASIH-kan', 'info'); return; }
    await this.bulkToggleFASIH(belum.map(r => r.id), 'sudah');
  },

  // ========== DATE & TIME HELPERS ==========
  getTodayString() { return new Date().toISOString().split('T')[0]; },
  getCurrentTime() {
    return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  },
  formatRelativeDate(isoString) {
    if (!isoString) return '-';
    const date = new Date(isoString);
    const now = new Date();
    const diff = Math.floor((now - date) / 86400000);
    if (diff === 0) return 'Hari ini';
    if (diff === 1) return 'Kemarin';
    if (diff < 7) return `${diff} hari lalu`;
    if (diff < 30) return `${Math.floor(diff/7)} minggu lalu`;
    return date.toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' });
  },

  // ========== FORM HELPERS ==========
  formatRupiah(value) {
    if (!value) return '';
    const num = parseInt(String(value).replace(/[^0-9]/g, '')) || 0;
    return num.toLocaleString('id-ID');
  },

  parseRupiah(value) {
    if (!value) return 0;
    return parseInt(String(value).replace(/[^0-9]/g, '')) || 0;
  },

  validatePhone(phone) {
    const clean = phone.replace(/[\s\-()]/g, '');
    return /^[0-9]{10,13}$/.test(clean);
  },

  // ========== LOCAL STORAGE HELPERS ==========
  getLocal(key, defaultVal = null) {
    try { const v = localStorage.getItem('se2026_' + key); return v !== null ? JSON.parse(v) : defaultVal; }
    catch { return defaultVal; }
  },

  setLocal(key, value) {
    try { localStorage.setItem('se2026_' + key, JSON.stringify(value)); } catch(e) {}
  },

  // ========== PERFORMANCE TRACKING ==========
  trackDailyProgress() {
    const today = this.getTodayString();
    const log = this.getLocal('daily_log', {});
    return log[today] || 0;
  },

  async updateDailyLog() {
    const today = this.getTodayString();
    const all = await DB.searchRespondents('', { tanggal: today });
    const log = this.getLocal('daily_log', {});
    log[today] = all.length;
    // Keep only last 30 days
    const keys = Object.keys(log).sort().reverse().slice(0, 30);
    const pruned = {};
    keys.forEach(k => pruned[k] = log[k]);
    this.setLocal('daily_log', pruned);
    return all.length;
  },

  getDailyLog() {
    return this.getLocal('daily_log', {});
  },

  // ========== PRINT / KWITANSI ==========
  printRespondent(id) {
    DB.getRespondent(id).then(r => {
      const jenisUsahaMap = {
        petani:'🌾 Petani', warung:'🏪 Warung Eceran', grosir:'📦 Warung Grosir',
        agen_sayur:'🥬 Agen Sayur', toko_bangunan:'🔨 Toko Bangunan', toko_obat:'💊 Toko Obat',
        counter_hp:'📱 Counter HP', bengkel:'🔧 Bengkel', lainnya:'📋 Lainnya'
      };
      const usaha = r.memilikiUsaha && Array.isArray(r.jenisUsaha)
        ? r.jenisUsaha.map(j => jenisUsahaMap[j]||j).join(', ')
        : '-';

      const html = `<!DOCTYPE html><html lang="id"><head>
        <meta charset="UTF-8"><title>SE2026 - ${r.id}</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 20px auto; font-size: 12px; color: #333; }
          .header { background: #16a34a; color: white; padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; }
          .header h1 { font-size: 16px; margin: 0 0 2px; }
          .header p { margin: 0; opacity: 0.85; font-size: 11px; }
          .section { border: 1px solid #e5e7eb; border-radius: 6px; margin-bottom: 12px; overflow: hidden; }
          .section-header { background: #f0fdf4; color: #15803d; font-weight: 700; padding: 6px 12px; font-size: 11px; border-bottom: 1px solid #dcfce7; text-transform: uppercase; }
          .row { display: flex; padding: 5px 12px; border-bottom: 1px solid #f3f4f6; }
          .row:last-child { border-bottom: none; }
          .label { flex: 0 0 140px; color: #6b7280; font-size: 11px; }
          .value { flex: 1; font-weight: 600; }
          .fasih-badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; }
          .done { background: #dcfce7; color: #15803d; }
          .pending { background: #f3f4f6; color: #6b7280; }
          .footer { text-align: center; color: #9ca3af; font-size: 10px; margin-top: 16px; }
          @media print { .no-print { display: none; } }
        </style>
      </head><body>
        <div class="no-print" style="background:#fff3cd;padding:10px;border-radius:6px;margin-bottom:16px;font-size:12px">
          ⚠️ Tekan <strong>Ctrl+P</strong> atau <strong>Share → Print</strong> untuk mencetak.
          <button onclick="window.print()" style="float:right;padding:4px 12px;background:#16a34a;color:white;border:none;border-radius:4px;cursor:pointer">🖨️ Cetak</button>
        </div>
        <div class="header">
          <h1>DATA RESPONDEN SENSUS EKONOMI 2026</h1>
          <p>${r.id} • Tanggal: ${r.tanggalPendataan || '-'} • Jam: ${r.jamPendataan || '-'}</p>
        </div>
        <div class="section">
          <div class="section-header">Identitas Responden</div>
          <div class="row"><span class="label">Nama KK</span><span class="value">${r.namaKK||'-'}</span></div>
          <div class="row"><span class="label">Alamat</span><span class="value">${r.alamat||'-'}</span></div>
          <div class="row"><span class="label">No. WhatsApp</span><span class="value">${r.noWA||'-'}</span></div>
          <div class="row"><span class="label">Jml Anggota</span><span class="value">${r.jumlahAnggotaKeluarga||'-'} jiwa</span></div>
          <div class="row"><span class="label">Status FASIH</span><span class="value"><span class="fasih-badge ${r.statusFASIH==='sudah'?'done':'pending'}">${r.statusFASIH==='sudah'?'✓ Sudah Input FASIH':'○ Belum Input FASIH'}</span></span></div>
        </div>
        <div class="section">
          <div class="section-header">Blok I - Keterangan Keluarga</div>
          <div class="row"><span class="label">Memiliki Usaha</span><span class="value">${r.memilikiUsaha?'Ya':'Tidak'}</span></div>
          <div class="row"><span class="label">${r.memilikiUsaha?'Jenis Usaha':'Pekerjaan'}</span><span class="value">${r.memilikiUsaha?usaha:(EXPORT.getPekerjaanLabel(r.pekerjaanUtama)||'-')}</span></div>
        </div>
        ${r.memilikiUsaha ? `
        <div class="section">
          <div class="section-header">Blok II - Keterangan Usaha</div>
          <div class="row"><span class="label">Sejak</span><span class="value">${r.sejak||'-'}</span></div>
          <div class="row"><span class="label">Luas Lahan</span><span class="value">${r.luasLahan?r.luasLahan+' Ha':'-'}</span></div>
          <div class="row"><span class="label">Status Lahan</span><span class="value">${r.statusLahan||'-'}</span></div>
          <div class="row"><span class="label">Produk Utama</span><span class="value">${r.produkUtama||'-'}</span></div>
          <div class="row"><span class="label">Keuntungan/Thn</span><span class="value">Rp ${r.keuntungan||'0'}</span></div>
        </div>` : ''}
        <div class="section">
          <div class="section-header">Blok IV - Perumahan & Aset</div>
          <div class="row"><span class="label">Status Rumah</span><span class="value">${r.statusRumah||'-'}</span></div>
          <div class="row"><span class="label">Luas Rumah</span><span class="value">${r.luasRumah?r.luasRumah+' m²':'-'}</span></div>
          <div class="row"><span class="label">Pengeluaran Makan</span><span class="value">Rp ${r.pengeluaranMakan||'0'}/bln</span></div>
          <div class="row"><span class="label">Aset</span><span class="value">${Array.isArray(r.aset)&&r.aset.length?r.aset.map(a=>`${a.nama} x${a.jumlah||1}`).join(', '):'-'}</span></div>
        </div>
        ${r.catatanPetugas ? `
        <div class="section">
          <div class="section-header">Catatan Petugas</div>
          <div class="row"><span class="label">Catatan</span><span class="value">${r.catatanPetugas}</span></div>
          <div class="row"><span class="label">Keyakinan</span><span class="value">${r.tingkatKeyakinan||'-'}</span></div>
        </div>` : ''}
        <div class="footer">Asisten Lapangan SE2026 • Dicetak: ${new Date().toLocaleString('id-ID')}</div>
      </body></html>`;

      const w = window.open('', '_blank', 'width=700,height=900');
      if (w) { w.document.write(html); w.document.close(); }
      else UI.showToast('Popup diblokir browser. Izinkan popup untuk mencetak.', 'warning', 5000);
    }).catch(() => UI.showToast('Data tidak ditemukan', 'error'));
  },

  // ========== STORAGE QUOTA CHECK ==========
  async checkStorageQuota() {
    if (!navigator.storage || !navigator.storage.estimate) return null;
    try {
      const { usage, quota } = await navigator.storage.estimate();
      const usedMB = (usage / 1024 / 1024).toFixed(2);
      const totalMB = (quota / 1024 / 1024).toFixed(0);
      const pct = Math.round((usage / quota) * 100);
      return { usedMB, totalMB, pct };
    } catch { return null; }
  },

  // ========== DATA INTEGRITY CHECK ==========
  async validateDataIntegrity() {
    const all = await DB.getAllRespondents();
    const issues = [];
    all.forEach(r => {
      if (!r.namaKK) issues.push(`${r.id}: Nama KK kosong`);
      if (!r.tanggalPendataan) issues.push(`${r.id}: Tanggal kosong`);
      if (r.memilikiUsaha === null || r.memilikiUsaha === undefined) issues.push(`${r.id}: Status usaha tidak diisi`);
    });
    return { total: all.length, issues };
  }
};
