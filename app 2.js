// app.js - Main Application Controller

// ========== FORM HANDLER ==========
const FORM = {
  mode: 'add',
  currentStep: 1,
  totalSteps: 6,
  data: {},
  autosaveTimer: null,

  init(mode, existingData) {
    this.mode = mode;
    this.currentStep = 1;
    this.data = existingData ? JSON.parse(JSON.stringify(existingData)) : {
      tanggalPendataan: new Date().toISOString().split('T')[0],
      jamPendataan: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      hanyaSatuKK: true,
      memilikiUsaha: null,
      jenisUsaha: [],
      anggotaKeluarga: [],
      aset: [],
      statusFASIH: 'belum'
    };

    // Check draft if adding
    if (mode === 'add') {
      DB.getDraft().then(draft => {
        if (draft && draft.data && !existingData) {
          const notice = document.getElementById('draft-notice');
          if (notice) {
            notice.classList.remove('hidden');
            document.getElementById('btn-restore-draft').onclick = () => {
              this.data = draft.data;
              notice.classList.add('hidden');
              this.renderStep(this.currentStep);
              UI.showToast('Draft dipulihkan', 'success');
            };
            document.getElementById('btn-discard-draft').onclick = () => {
              DB.clearDraft();
              notice.classList.add('hidden');
            };
          }
        }
      });
    }

    this.renderStep(1);
    this.updateNav();
  },

  renderStep(step) {
    const container = document.getElementById('form-container');
    if (!container) return;

    const renders = {
      1: () => this.renderStepIdentitas(),
      2: () => this.renderStepBlokI(),
      3: () => this.renderStepBlokII(),
      4: () => this.renderStepBlokIII(),
      5: () => this.renderStepBlokIV(),
      6: () => this.renderStepCatatan()
    };

    container.innerHTML = `<div class="form-step-content">${(renders[step] || (() => ''))()}</div>`;
    container.scrollTop = 0;

    // Re-attach dynamic events
    this.attachStepEvents(step);
    // Update step indicators
    document.querySelectorAll('.form-steps .step').forEach(el => {
      const s = parseInt(el.dataset.step);
      el.className = 'step' + (s < step ? ' done' : s === step ? ' active' : '');
    });
    document.getElementById('step-label').textContent = `Langkah ${step} dari ${this.totalSteps}`;
  },

  // === STEP 1: IDENTITAS ===
  renderStepIdentitas() {
    const d = this.data;
    return `
      <div class="form-section-title">🪪 Identitas Responden</div>
      ${d.id ? `<div class="id-display"><span class="id-badge">${d.id}</span> <span class="id-auto-lbl">ID Otomatis</span></div>` : `<div class="id-display"><span class="id-badge pending">SE2026-XXXX</span> <span class="id-auto-lbl">Digenerate otomatis saat simpan</span></div>`}

      <div class="form-group">
        <label class="form-label required-label">Nama Kepala Keluarga</label>
        <input type="text" id="f-namaKK" class="form-input" value="${esc(d.namaKK)}" placeholder="Nama lengkap KK" autocomplete="name">
      </div>

      <div class="form-group">
        <label class="form-label required-label">Alamat Lengkap</label>
        <textarea id="f-alamat" class="form-input form-textarea" rows="3" placeholder="Jalan, Nomor, RT/RW, Dusun">${esc(d.alamat)}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label">Nomor WhatsApp</label>
        <div class="input-prefix-wrap">
          <span class="input-prefix">+62</span>
          <input type="tel" id="f-noWA" class="form-input with-prefix" value="${esc(d.noWA)}" placeholder="08xx-xxxx-xxxx">
        </div>
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">Tanggal Pendataan</label>
          <input type="date" id="f-tanggal" class="form-input" value="${esc(d.tanggalPendataan)}">
        </div>
        <div class="form-group">
          <label class="form-label">Jam Pendataan</label>
          <input type="time" id="f-jam" class="form-input" value="${esc(d.jamPendataan)}">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Foto Kartu Keluarga (KK)</label>
        <div class="photo-section">
          ${d.fotoKK ? `<img id="foto-preview" src="${d.fotoKK}" class="foto-preview-img" alt="Foto KK">` : `<div id="foto-preview" class="foto-placeholder">📷 Belum ada foto</div>`}
          <div class="photo-btns">
            <button type="button" class="btn btn-outline btn-sm" onclick="FORM.capturePhoto('camera')">📷 Kamera</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="FORM.capturePhoto('gallery')">🖼️ Galeri</button>
            ${d.fotoKK ? `<button type="button" class="btn btn-danger btn-sm" onclick="FORM.removePhoto()">🗑️</button>` : ''}
          </div>
        </div>
        <input type="file" id="foto-input" accept="image/*" class="hidden" onchange="FORM.handlePhotoFile(event)">
      </div>
    `;
  },

  // === STEP 2: BLOK I ===
  renderStepBlokI() {
    const d = this.data;
    return `
      <div class="form-section-title">📋 Blok I — Keterangan Keluarga</div>

      <div class="form-group">
        <label class="form-label required-label">Apakah hanya terdapat 1 KK dalam rumah ini?</label>
        <div class="radio-group">
          <label class="radio-card ${d.hanyaSatuKK !== false ? 'active' : ''}">
            <input type="radio" name="hanyaSatuKK" value="ya" ${d.hanyaSatuKK !== false ? 'checked' : ''}> Ya, 1 KK
          </label>
          <label class="radio-card ${d.hanyaSatuKK === false ? 'active' : ''}">
            <input type="radio" name="hanyaSatuKK" value="tidak" ${d.hanyaSatuKK === false ? 'checked' : ''}> Tidak, lebih dari 1
          </label>
        </div>
      </div>

      <div id="multi-kk-section" class="${d.hanyaSatuKK !== false ? 'hidden' : ''}">
        <div class="form-group">
          <label class="form-label">Jumlah KK dalam Rumah</label>
          <input type="number" id="f-jumlahKK" class="form-input" value="${d.jumlahKKDalamRumah || 2}" min="2" max="20">
        </div>
        <div class="form-group">
          <label class="form-label">Keterangan KK Lain</label>
          <textarea id="f-keteranganKK" class="form-input form-textarea" rows="2" placeholder="Nama KK lain dalam rumah">${esc(d.keteranganKKLain)}</textarea>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label required-label">Jumlah Anggota Keluarga</label>
        <input type="number" id="f-jumlahAnggota" class="form-input" value="${d.jumlahAnggotaKeluarga || 1}" min="1" max="30">
      </div>

      <!-- Tabel Anggota Keluarga -->
      <div class="form-group">
        <div class="table-section-header">
          <label class="form-label">Tabel Anggota Keluarga</label>
          <button type="button" class="btn btn-success btn-sm" onclick="FORM.addAnggota()">+ Tambah</button>
        </div>
        <div id="tabel-anggota" class="table-wrap">
          ${this.renderTabelAnggota(d.anggotaKeluarga || [])}
        </div>
      </div>

      <div class="form-divider"></div>

      <div class="form-group">
        <label class="form-label required-label">Apakah keluarga ini memiliki usaha?</label>
        <div class="radio-group">
          <label class="radio-card ${d.memilikiUsaha === true ? 'active' : ''}">
            <input type="radio" name="memilikiUsaha" value="ya" ${d.memilikiUsaha === true ? 'checked' : ''}> 🏢 Ya, Memiliki Usaha
          </label>
          <label class="radio-card ${d.memilikiUsaha === false ? 'active' : ''}">
            <input type="radio" name="memilikiUsaha" value="tidak" ${d.memilikiUsaha === false ? 'checked' : ''}> 💼 Tidak, Non-Usaha
          </label>
        </div>
      </div>

      <!-- Jika memiliki usaha -->
      <div id="usaha-section" class="${d.memilikiUsaha !== true ? 'hidden' : ''}">
        <div class="form-group">
          <label class="form-label required-label">Jenis Usaha (boleh pilih lebih dari satu)</label>
          <div class="checkbox-grid" id="jenis-usaha-grid">
            ${this.renderJenisUsahaCheckboxes()}
          </div>
        </div>
        <div id="usaha-lainnya-input" class="${!(d.jenisUsaha||[]).includes('lainnya') ? 'hidden' : ''}">
          <div class="form-group">
            <label class="form-label">Sebutkan Usaha Lainnya</label>
            <input type="text" id="f-usahaLainnya" class="form-input" value="${esc(d.usahaLainnya)}" placeholder="Jenis usaha lainnya">
          </div>
        </div>
        <div id="pj-usaha-section" class="form-group">
          ${this.renderPJUsahaFields()}
        </div>
      </div>

      <!-- Jika tidak memiliki usaha -->
      <div id="non-usaha-section" class="${d.memilikiUsaha !== false ? 'hidden' : ''}">
        <div class="form-group">
          <label class="form-label required-label">Pekerjaan Utama</label>
          <div class="radio-list" id="pekerjaan-list">
            ${this.renderPekerjaanRadios()}
          </div>
        </div>
        <div id="pekerjaan-lainnya-input" class="${d.pekerjaanUtama !== 'lainnya' ? 'hidden' : ''}">
          <div class="form-group">
            <label class="form-label">Sebutkan Pekerjaan Lainnya</label>
            <input type="text" id="f-pekerjaanLainnya" class="form-input" value="${esc(d.pekerjaanLainnya)}" placeholder="Jenis pekerjaan lainnya">
          </div>
        </div>
      </div>
    `;
  },

  renderTabelAnggota(anggota) {
    if (!anggota || !anggota.length) {
      return `<div class="table-empty">Belum ada anggota. Klik "+ Tambah" untuk menambah.</div>`;
    }
    return `
      <table class="form-table">
        <thead>
          <tr><th>Nama</th><th>Hubungan</th><th>Pendidikan</th><th>Pekerjaan</th><th></th></tr>
        </thead>
        <tbody id="anggota-tbody">
          ${anggota.map((a, i) => this.renderAnggotaRow(a, i)).join('')}
        </tbody>
      </table>
    `;
  },

  renderAnggotaRow(a, i) {
    const hubOpts = ['Kepala Keluarga','Istri','Anak','Lainnya'];
    const pendOpts = ['Tidak Sekolah','SD/Sederajat','SMP/Sederajat','SMA/Sederajat','D1-D3','S1','S2/S3'];
    return `
      <tr data-idx="${i}">
        <td><input type="text" class="form-input-sm" data-field="nama" value="${esc(a.nama)}" placeholder="Nama"></td>
        <td>
          <select class="form-select-sm" data-field="hubungan">
            ${hubOpts.map(o => `<option value="${o}" ${a.hubungan===o?'selected':''}>${o}</option>`).join('')}
          </select>
        </td>
        <td>
          <select class="form-select-sm" data-field="pendidikan">
            ${pendOpts.map(o => `<option value="${o}" ${a.pendidikan===o?'selected':''}>${o}</option>`).join('')}
          </select>
        </td>
        <td><input type="text" class="form-input-sm" data-field="pekerjaan" value="${esc(a.pekerjaan)}" placeholder="Pekerjaan"></td>
        <td><button type="button" class="btn-icon-danger" onclick="FORM.removeAnggota(${i})">✕</button></td>
      </tr>
    `;
  },

  renderJenisUsahaCheckboxes() {
    const options = [
      { val: 'petani', label: '🌾 Petani' },
      { val: 'warung', label: '🏪 Warung Eceran' },
      { val: 'grosir', label: '📦 Warung Grosir' },
      { val: 'agen_sayur', label: '🥬 Agen Sayur' },
      { val: 'toko_bangunan', label: '🔨 Toko Bangunan' },
      { val: 'toko_obat', label: '💊 Toko Obat' },
      { val: 'counter_hp', label: '📱 Counter HP' },
      { val: 'bengkel', label: '🔧 Bengkel' },
      { val: 'lainnya', label: '📋 Lainnya' }
    ];
    const selected = this.data.jenisUsaha || [];
    return options.map(o => `
      <label class="checkbox-card ${selected.includes(o.val) ? 'active' : ''}">
        <input type="checkbox" name="jenisUsaha" value="${o.val}" ${selected.includes(o.val) ? 'checked' : ''}>
        ${o.label}
      </label>
    `).join('');
  },

  renderPJUsahaFields() {
    const selected = (this.data.jenisUsaha || []);
    const pj = this.data.pjUsaha || {};
    const labels = {
      petani:'Petani', warung:'Warung Eceran', grosir:'Warung Grosir', agen_sayur:'Agen Sayur',
      toko_bangunan:'Toko Bangunan', toko_obat:'Toko Obat', counter_hp:'Counter HP', bengkel:'Bengkel', lainnya:'Lainnya'
    };
    if (!selected.length) return '';
    return `
      <label class="form-label">Nama Penanggung Jawab Usaha</label>
      ${selected.map(v => `
        <div class="pj-field">
          <span class="pj-label">${labels[v] || v}</span>
          <input type="text" class="form-input" data-pj="${v}" value="${esc(pj[v])}" placeholder="Nama PJ ${labels[v] || v}">
        </div>
      `).join('')}
    `;
  },

  renderPekerjaanRadios() {
    const options = [
      { val: 'buruh_tani', label: '🚜 Buruh Tani' },
      { val: 'buruh_harian', label: '👷 Buruh Harian' },
      { val: 'karyawan_swasta', label: '🏢 Karyawan Swasta' },
      { val: 'pns', label: '🏛️ PNS' },
      { val: 'honorer', label: '📄 Honorer' },
      { val: 'lainnya', label: '📋 Lainnya' }
    ];
    const selected = this.data.pekerjaanUtama;
    return options.map(o => `
      <label class="radio-list-item ${selected === o.val ? 'active' : ''}">
        <input type="radio" name="pekerjaanUtama" value="${o.val}" ${selected === o.val ? 'checked' : ''}>
        ${o.label}
      </label>
    `).join('');
  },

  // === STEP 3: BLOK II ===
  renderStepBlokII() {
    const d = this.data;
    const isUsaha = d.memilikiUsaha === true;
    return `
      <div class="form-section-title">${isUsaha ? '🏢 Blok II — Keterangan Usaha' : '💼 Blok II — Keterangan Pekerjaan'}</div>
      ${isUsaha ? this.renderUsahaFields() : this.renderPekerjaanFields()}
    `;
  },

  renderUsahaFields() {
    const d = this.data;
    const statusLahanOpts = ['Milik sendiri','Sewa','Bagi hasil','Garap milik orang lain'];
    return `
      <div class="form-group">
        <label class="form-label">Sejak Kapan Usaha Dijalankan</label>
        <input type="month" id="f-sejak" class="form-input" value="${esc(d.sejak)}">
      </div>
      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">Luas Lahan Usaha (Ha)</label>
          <input type="number" id="f-luasLahan" class="form-input" value="${esc(d.luasLahan)}" placeholder="0.00" step="0.01" min="0">
        </div>
        <div class="form-group">
          <label class="form-label">Lokasi Lahan</label>
          <input type="text" id="f-lokasiLahan" class="form-input" value="${esc(d.lokasiLahan)}" placeholder="Desa/dusun">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Status Lahan</label>
        <div class="radio-list">
          ${statusLahanOpts.map(o => `
            <label class="radio-list-item ${d.statusLahan===o?'active':''}">
              <input type="radio" name="statusLahan" value="${o}" ${d.statusLahan===o?'checked':''}> ${o}
            </label>`).join('')}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Produk / Tanaman Utama</label>
        <input type="text" id="f-produkUtama" class="form-input" value="${esc(d.produkUtama)}" placeholder="Mis: padi, jagung, cabai">
      </div>
      <div class="form-group">
        <label class="form-label">Kegiatan Usaha</label>
        <textarea id="f-kegiatanUsaha" class="form-input form-textarea" rows="2" placeholder="Deskripsikan kegiatan usaha">${esc(d.kegiatanUsaha)}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Tanaman Selama 1 Tahun Terakhir</label>
        <input type="text" id="f-tanamanSetahun" class="form-input" value="${esc(d.tanamanSetahun)}" placeholder="Jenis tanaman yang ditanam">
      </div>
      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">Pekerja Keluarga</label>
          <input type="number" id="f-pekerjaDalam" class="form-input" value="${d.pekerjaDalamKeluarga||0}" min="0">
        </div>
        <div class="form-group">
          <label class="form-label">Pekerja Non-Keluarga</label>
          <input type="number" id="f-pekerjaNon" class="form-input" value="${d.pekerjaNonKeluarga||0}" min="0">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Pengeluaran Gaji per Bulan</label>
        <div class="input-prefix-wrap">
          <span class="input-prefix">Rp</span>
          <input type="text" id="f-pengeluaranGaji" class="form-input with-prefix currency" value="${esc(d.pengeluaranGaji)}" placeholder="0" inputmode="numeric">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Modal / Biaya Produksi per Tahun</label>
        <div class="input-prefix-wrap">
          <span class="input-prefix">Rp</span>
          <input type="text" id="f-modalProduksi" class="form-input with-prefix currency" value="${esc(d.modalProduksi)}" placeholder="0" inputmode="numeric">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Keuntungan per Tahun</label>
        <div class="input-prefix-wrap">
          <span class="input-prefix">Rp</span>
          <input type="text" id="f-keuntungan" class="form-input with-prefix currency" value="${esc(d.keuntungan)}" placeholder="0" inputmode="numeric">
        </div>
      </div>
    `;
  },

  renderPekerjaanFields() {
    const d = this.data;
    return `
      <div class="form-group">
        <label class="form-label">Pendapatan Gaji per Bulan</label>
        <div class="input-prefix-wrap">
          <span class="input-prefix">Rp</span>
          <input type="text" id="f-pendapatanGaji" class="form-input with-prefix currency" value="${esc(d.pendapatanGaji)}" placeholder="0" inputmode="numeric">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Apakah memiliki tunjangan?</label>
        <div class="radio-group">
          <label class="radio-card ${d.memilikiTunjangan===true?'active':''}">
            <input type="radio" name="memilikiTunjangan" value="ya" ${d.memilikiTunjangan===true?'checked':''}> Ya
          </label>
          <label class="radio-card ${d.memilikiTunjangan===false?'active':''}">
            <input type="radio" name="memilikiTunjangan" value="tidak" ${d.memilikiTunjangan===false?'checked':''}> Tidak
          </label>
        </div>
      </div>
      <div id="tunjangan-section" class="${d.memilikiTunjangan!==true?'hidden':''}">
        <div class="form-group">
          <label class="form-label">Nominal Tunjangan</label>
          <div class="input-prefix-wrap">
            <span class="input-prefix">Rp</span>
            <input type="text" id="f-nominalTunjangan" class="form-input with-prefix currency" value="${esc(d.nominalTunjangan)}" placeholder="0" inputmode="numeric">
          </div>
        </div>
      </div>
    `;
  },

  // === STEP 4: BLOK III ===
  renderStepBlokIII() {
    const d = this.data;
    const anggota = d.anggotaKeluarga || [];
    const pendidikanList = anggota.length
      ? `<div class="info-table-wrap"><table class="detail-table"><thead><tr><th>Nama</th><th>Hubungan</th><th>Pendidikan</th></tr></thead><tbody>
          ${anggota.map(a=>`<tr><td>${esc(a.nama)}</td><td>${esc(a.hubungan)}</td><td>${esc(a.pendidikan)}</td></tr>`).join('')}
        </tbody></table></div>`
      : `<p class="info-note">Belum ada anggota keluarga diinput di Blok I</p>`;

    return `
      <div class="form-section-title">🎓 Blok III — Pendidikan & Sosial Ekonomi</div>

      <div class="form-group">
        <label class="form-label">Data Pendidikan Anggota Keluarga</label>
        ${pendidikanList}
      </div>

      <div class="form-group">
        <label class="form-label">Ada anak yang masih sekolah?</label>
        <div class="radio-group">
          <label class="radio-card ${d.adaAnakSekolah===true?'active':''}">
            <input type="radio" name="adaAnakSekolah" value="ya" ${d.adaAnakSekolah===true?'checked':''}> Ya
          </label>
          <label class="radio-card ${d.adaAnakSekolah===false?'active':''}">
            <input type="radio" name="adaAnakSekolah" value="tidak" ${d.adaAnakSekolah===false?'checked':''}> Tidak
          </label>
        </div>
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">Pekerjaan Ibu</label>
          <input type="text" id="f-pekerjaanIbu" class="form-input" value="${esc(d.pekerjaanIbu)}" placeholder="Pekerjaan ibu">
        </div>
        <div class="form-group">
          <label class="form-label">Pekerjaan Anak</label>
          <input type="text" id="f-pekerjaanAnak" class="form-input" value="${esc(d.pekerjaanAnak)}" placeholder="Pekerjaan anak (jika ada)">
        </div>
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">Penghasilan Ibu / Bulan</label>
          <div class="input-prefix-wrap">
            <span class="input-prefix">Rp</span>
            <input type="text" id="f-penghasilanIbu" class="form-input with-prefix currency" value="${esc(d.penghasilanIbu)}" placeholder="0" inputmode="numeric">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Penghasilan Anak / Bulan</label>
          <div class="input-prefix-wrap">
            <span class="input-prefix">Rp</span>
            <input type="text" id="f-penghasilanAnak" class="form-input with-prefix currency" value="${esc(d.penghasilanAnak)}" placeholder="0" inputmode="numeric">
          </div>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Memiliki rekening bank aktif?</label>
        <div class="radio-group">
          <label class="radio-card ${d.memilikiRekening===true?'active':''}">
            <input type="radio" name="memilikiRekening" value="ya" ${d.memilikiRekening===true?'checked':''}> Ya
          </label>
          <label class="radio-card ${d.memilikiRekening===false?'active':''}">
            <input type="radio" name="memilikiRekening" value="tidak" ${d.memilikiRekening===false?'checked':''}> Tidak
          </label>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Memiliki riwayat penyakit kronis?</label>
        <div class="radio-group">
          <label class="radio-card ${d.riwayatPenyakit===true?'active':''}">
            <input type="radio" name="riwayatPenyakit" value="ya" ${d.riwayatPenyakit===true?'checked':''}> Ya
          </label>
          <label class="radio-card ${d.riwayatPenyakit===false?'active':''}">
            <input type="radio" name="riwayatPenyakit" value="tidak" ${d.riwayatPenyakit===false?'checked':''}> Tidak
          </label>
        </div>
      </div>

      <div id="penyakit-section" class="${d.riwayatPenyakit!==true?'hidden':''}">
        <div class="form-group">
          <label class="form-label">Jenis Penyakit</label>
          <input type="text" id="f-jenisPenyakit" class="form-input" value="${esc(d.jenisPenyakit)}" placeholder="Mis: diabetes, hipertensi, TBC">
        </div>
      </div>
    `;
  },

  // === STEP 5: BLOK IV ===
  renderStepBlokIV() {
    const d = this.data;
    const statusRumahOpts = ['Milik Sendiri','Kontrak/Sewa','Menumpang','Rumah Dinas','Lainnya'];
    const buktiOpts = ['SHM','HGB','Surat Desa','Tidak Ada','Lainnya'];
    const asetOpts = [
      {val:'motor', label:'🏍️ Motor'},
      {val:'mobil', label:'🚗 Mobil'},
      {val:'komputer', label:'💻 Komputer/Laptop'},
      {val:'traktor', label:'🚜 Traktor'},
      {val:'mesin_pertanian', label:'⚙️ Mesin Pertanian'},
      {val:'lainnya', label:'📦 Lainnya'}
    ];
    const selectedAset = d.aset || [];

    return `
      <div class="form-section-title">🏠 Blok IV — Perumahan & Aset</div>

      <div class="form-group">
        <label class="form-label">Status Rumah</label>
        <select id="f-statusRumah" class="form-input form-select">
          <option value="">-- Pilih Status --</option>
          ${statusRumahOpts.map(o=>`<option value="${o}" ${d.statusRumah===o?'selected':''}>${o}</option>`).join('')}
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Bukti Kepemilikan</label>
        <select id="f-buktiKepemilikan" class="form-input form-select">
          <option value="">-- Pilih Bukti --</option>
          ${buktiOpts.map(o=>`<option value="${o}" ${d.buktiKepemilikan===o?'selected':''}>${o}</option>`).join('')}
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Luas Rumah (m²)</label>
        <input type="number" id="f-luasRumah" class="form-input" value="${esc(d.luasRumah)}" placeholder="Luas dalam m²" min="0">
      </div>

      <div class="form-group">
        <label class="form-label">Menggunakan meteran listrik?</label>
        <div class="radio-group">
          <label class="radio-card ${d.gunakanMeteranListrik===true?'active':''}">
            <input type="radio" name="gunakanMeteranListrik" value="ya" ${d.gunakanMeteranListrik===true?'checked':''}> Ya
          </label>
          <label class="radio-card ${d.gunakanMeteranListrik===false?'active':''}">
            <input type="radio" name="gunakanMeteranListrik" value="tidak" ${d.gunakanMeteranListrik===false?'checked':''}> Tidak
          </label>
        </div>
      </div>

      <div id="meteran-section" class="${d.gunakanMeteranListrik!==true?'hidden':''}">
        <div class="form-group">
          <label class="form-label">Nomor Meteran</label>
          <input type="text" id="f-nomorMeteran" class="form-input" value="${esc(d.nomorMeteran)}" placeholder="No. meteran PLN">
        </div>
      </div>

      <div class="form-row-3">
        <div class="form-group">
          <label class="form-label">Pengeluaran Listrik/Bulan</label>
          <div class="input-prefix-wrap">
            <span class="input-prefix">Rp</span>
            <input type="text" id="f-pengeluaranListrik" class="form-input with-prefix currency" value="${esc(d.pengeluaranListrik)}" placeholder="0" inputmode="numeric">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Pengeluaran Makan/Bulan</label>
          <div class="input-prefix-wrap">
            <span class="input-prefix">Rp</span>
            <input type="text" id="f-pengeluaranMakan" class="form-input with-prefix currency" value="${esc(d.pengeluaranMakan)}" placeholder="0" inputmode="numeric">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Non-Makan/Bulan</label>
          <div class="input-prefix-wrap">
            <span class="input-prefix">Rp</span>
            <input type="text" id="f-pengeluaranNonMakan" class="form-input with-prefix currency" value="${esc(d.pengeluaranNonMakan)}" placeholder="0" inputmode="numeric">
          </div>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Memiliki emas / perhiasan?</label>
        <div class="radio-group">
          <label class="radio-card ${d.memilikiEmas===true?'active':''}">
            <input type="radio" name="memilikiEmas" value="ya" ${d.memilikiEmas===true?'checked':''}> Ya
          </label>
          <label class="radio-card ${d.memilikiEmas===false?'active':''}">
            <input type="radio" name="memilikiEmas" value="tidak" ${d.memilikiEmas===false?'checked':''}> Tidak
          </label>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Aset yang Dimiliki</label>
        <div class="aset-grid" id="aset-grid">
          ${asetOpts.map(o => {
            const existing = selectedAset.find(a=>a.val===o.val);
            const checked = !!existing;
            const jumlah = existing ? existing.jumlah : 1;
            return `
              <div class="aset-item ${checked?'active':''}" data-val="${o.val}">
                <label class="aset-check">
                  <input type="checkbox" class="aset-checkbox" name="aset" value="${o.val}" ${checked?'checked':''}>
                  <span>${o.label}</span>
                </label>
                <div class="aset-qty ${!checked?'hidden':''}" id="qty-${o.val}">
                  <input type="number" class="form-input-sm qty-input" data-aset="${o.val}" value="${jumlah}" min="1" max="99" placeholder="Jml">
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  // === STEP 6: CATATAN ===
  renderStepCatatan() {
    const d = this.data;
    const keyakinanOpts = [
      {val:'sangat_yakin', label:'✅ Sangat Yakin', desc:'Data lengkap dan dapat dipercaya'},
      {val:'cukup_yakin', label:'⚠️ Cukup Yakin', desc:'Data cukup lengkap, minor ketidakpastian'},
      {val:'perlu_verifikasi', label:'❓ Perlu Verifikasi', desc:'Ada data yang perlu dikonfirmasi ulang'}
    ];
    return `
      <div class="form-section-title">📝 Catatan & Status FASIH</div>

      <div class="form-group">
        <label class="form-label">Catatan Petugas Lapangan</label>
        <textarea id="f-catatan" class="form-input form-textarea" rows="5"
          placeholder="Catatan lapangan, data yang perlu diverifikasi, rencana kunjungan ulang, informasi tambahan...">${esc(d.catatanPetugas)}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label required-label">Tingkat Keyakinan Data</label>
        <div class="keyakinan-list">
          ${keyakinanOpts.map(o=>`
            <label class="keyakinan-card ${d.tingkatKeyakinan===o.val?'active':''}">
              <input type="radio" name="tingkatKeyakinan" value="${o.val}" ${d.tingkatKeyakinan===o.val?'checked':''}>
              <div class="keyakinan-content">
                <div class="keyakinan-label">${o.label}</div>
                <div class="keyakinan-desc">${o.desc}</div>
              </div>
            </label>
          `).join('')}
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Status Input FASIH</label>
        <div class="radio-group">
          <label class="radio-card ${d.statusFASIH!=='sudah'?'active':''}">
            <input type="radio" name="statusFASIH" value="belum" ${d.statusFASIH!=='sudah'?'checked':''}> ⏳ Belum Input FASIH
          </label>
          <label class="radio-card success ${d.statusFASIH==='sudah'?'active':''}">
            <input type="radio" name="statusFASIH" value="sudah" ${d.statusFASIH==='sudah'?'checked':''}> ✅ Sudah Input FASIH
          </label>
        </div>
      </div>

      <div class="form-summary-box">
        <div class="summary-title">📋 Ringkasan Data</div>
        <div class="summary-row"><span>Nama KK</span><strong>${esc(d.namaKK) || '-'}</strong></div>
        <div class="summary-row"><span>Alamat</span><strong>${esc(d.alamat) || '-'}</strong></div>
        <div class="summary-row"><span>Jumlah Anggota</span><strong>${d.jumlahAnggotaKeluarga || '-'}</strong></div>
        <div class="summary-row"><span>Memiliki Usaha</span><strong>${d.memilikiUsaha===true?'Ya':'Tidak'}</strong></div>
        ${d.memilikiUsaha && d.jenisUsaha?.length ? `<div class="summary-row"><span>Jenis Usaha</span><strong>${d.jenisUsaha.join(', ')}</strong></div>` : ''}
      </div>

      <button type="button" class="btn btn-success w-full mt-16 btn-lg" onclick="FORM.save()">
        💾 ${this.mode === 'add' ? 'Simpan Data Responden' : 'Perbarui Data Responden'}
      </button>
    `;
  },

  // ========== STEP NAVIGATION ==========
  collectCurrentStep() {
    const d = this.data;
    const step = this.currentStep;

    if (step === 1) {
      d.namaKK = val('f-namaKK');
      d.alamat = val('f-alamat');
      d.noWA = val('f-noWA');
      d.tanggalPendataan = val('f-tanggal');
      d.jamPendataan = val('f-jam');
    }
    else if (step === 2) {
      d.hanyaSatuKK = radioVal('hanyaSatuKK') !== 'tidak';
      if (!d.hanyaSatuKK) {
        d.jumlahKKDalamRumah = intVal('f-jumlahKK') || 2;
        d.keteranganKKLain = val('f-keteranganKK');
      }
      d.jumlahAnggotaKeluarga = intVal('f-jumlahAnggota') || 1;

      // Collect anggota from table
      const tbody = document.getElementById('anggota-tbody');
      if (tbody) {
        d.anggotaKeluarga = Array.from(tbody.querySelectorAll('tr')).map(tr => {
          const inputs = tr.querySelectorAll('[data-field]');
          const obj = {};
          inputs.forEach(el => { obj[el.dataset.field] = el.value; });
          return obj;
        }).filter(a => a.nama);
      }

      const usahaRadio = radioVal('memilikiUsaha');
      if (usahaRadio === 'ya') d.memilikiUsaha = true;
      else if (usahaRadio === 'tidak') d.memilikiUsaha = false;

      if (d.memilikiUsaha === true) {
        d.jenisUsaha = Array.from(document.querySelectorAll('input[name="jenisUsaha"]:checked')).map(el => el.value);
        d.usahaLainnya = val('f-usahaLainnya');
        d.pjUsaha = {};
        document.querySelectorAll('[data-pj]').forEach(el => { d.pjUsaha[el.dataset.pj] = el.value; });
      } else if (d.memilikiUsaha === false) {
        d.pekerjaanUtama = radioVal('pekerjaanUtama');
        d.pekerjaanLainnya = val('f-pekerjaanLainnya');
      }
    }
    else if (step === 3) {
      if (d.memilikiUsaha) {
        d.sejak = val('f-sejak');
        d.luasLahan = val('f-luasLahan');
        d.lokasiLahan = val('f-lokasiLahan');
        d.statusLahan = radioVal('statusLahan');
        d.produkUtama = val('f-produkUtama');
        d.kegiatanUsaha = val('f-kegiatanUsaha');
        d.tanamanSetahun = val('f-tanamanSetahun');
        d.pekerjaDalamKeluarga = intVal('f-pekerjaDalam');
        d.pekerjaNonKeluarga = intVal('f-pekerjaNon');
        d.pengeluaranGaji = val('f-pengeluaranGaji');
        d.modalProduksi = val('f-modalProduksi');
        d.keuntungan = val('f-keuntungan');
      } else {
        d.pendapatanGaji = val('f-pendapatanGaji');
        const tj = radioVal('memilikiTunjangan');
        d.memilikiTunjangan = tj === 'ya' ? true : tj === 'tidak' ? false : null;
        if (d.memilikiTunjangan) d.nominalTunjangan = val('f-nominalTunjangan');
      }
    }
    else if (step === 4) {
      const anak = radioVal('adaAnakSekolah');
      d.adaAnakSekolah = anak === 'ya' ? true : anak === 'tidak' ? false : null;
      d.pekerjaanIbu = val('f-pekerjaanIbu');
      d.pekerjaanAnak = val('f-pekerjaanAnak');
      d.penghasilanIbu = val('f-penghasilanIbu');
      d.penghasilanAnak = val('f-penghasilanAnak');
      const rek = radioVal('memilikiRekening');
      d.memilikiRekening = rek === 'ya' ? true : rek === 'tidak' ? false : null;
      const peny = radioVal('riwayatPenyakit');
      d.riwayatPenyakit = peny === 'ya' ? true : peny === 'tidak' ? false : null;
      if (d.riwayatPenyakit) d.jenisPenyakit = val('f-jenisPenyakit');
    }
    else if (step === 5) {
      d.statusRumah = val('f-statusRumah');
      d.buktiKepemilikan = val('f-buktiKepemilikan');
      d.luasRumah = val('f-luasRumah');
      const met = radioVal('gunakanMeteranListrik');
      d.gunakanMeteranListrik = met === 'ya' ? true : met === 'tidak' ? false : null;
      if (d.gunakanMeteranListrik) d.nomorMeteran = val('f-nomorMeteran');
      d.pengeluaranListrik = val('f-pengeluaranListrik');
      d.pengeluaranMakan = val('f-pengeluaranMakan');
      d.pengeluaranNonMakan = val('f-pengeluaranNonMakan');
      const emas = radioVal('memilikiEmas');
      d.memilikiEmas = emas === 'ya' ? true : emas === 'tidak' ? false : null;
      // Collect aset
      d.aset = [];
      document.querySelectorAll('.aset-checkbox:checked').forEach(el => {
        const asetVal = el.value;
        const qtyEl = document.querySelector(`.qty-input[data-aset="${asetVal}"]`);
        d.aset.push({ val: asetVal, nama: el.parentElement.querySelector('span').textContent.trim(), jumlah: qtyEl ? parseInt(qtyEl.value)||1 : 1 });
      });
    }
    else if (step === 6) {
      d.catatanPetugas = val('f-catatan');
      d.tingkatKeyakinan = radioVal('tingkatKeyakinan');
      d.statusFASIH = radioVal('statusFASIH') || 'belum';
    }
  },

  validateStep(step) {
    const d = this.data;
    if (step === 1) {
      if (!d.namaKK?.trim()) { UI.showToast('Nama Kepala Keluarga wajib diisi', 'error'); return false; }
      if (!d.alamat?.trim()) { UI.showToast('Alamat wajib diisi', 'error'); return false; }
    }
    if (step === 2) {
      if (d.memilikiUsaha === null || d.memilikiUsaha === undefined) { UI.showToast('Pilih apakah memiliki usaha atau tidak', 'error'); return false; }
      if (d.memilikiUsaha && (!d.jenisUsaha || !d.jenisUsaha.length)) { UI.showToast('Pilih minimal 1 jenis usaha', 'error'); return false; }
    }
    return true;
  },

  nextStep() {
    this.collectCurrentStep();
    if (!this.validateStep(this.currentStep)) return;
    this.triggerAutosave();
    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
      this.renderStep(this.currentStep);
      this.updateNav();
      window.scrollTo(0, 0);
    }
  },

  prevStep() {
    this.collectCurrentStep();
    if (this.currentStep > 1) {
      this.currentStep--;
      this.renderStep(this.currentStep);
      this.updateNav();
      window.scrollTo(0, 0);
    } else {
      APP.navigateTo('list');
    }
  },

  updateNav() {
    const prevBtn = document.getElementById('btn-prev');
    const nextBtn = document.getElementById('btn-next');
    if (prevBtn) prevBtn.textContent = this.currentStep === 1 ? '✕ Batal' : '← Kembali';
    if (nextBtn) {
      nextBtn.textContent = this.currentStep === this.totalSteps ? '✓ Selesai' : 'Lanjut →';
      nextBtn.style.display = this.currentStep === this.totalSteps ? 'none' : '';
    }
  },

  // ========== EVENTS ==========
  attachStepEvents(step) {
    // Radio cards
    document.querySelectorAll('.radio-card input[type=radio]').forEach(inp => {
      inp.addEventListener('change', () => {
        const name = inp.name;
        document.querySelectorAll(`.radio-card input[name="${name}"]`).forEach(i => {
          i.closest('.radio-card').classList.toggle('active', i === inp);
        });
        this.handleRadioChange(inp.name, inp.value);
      });
    });

    // Radio list items
    document.querySelectorAll('.radio-list-item input[type=radio]').forEach(inp => {
      inp.addEventListener('change', () => {
        document.querySelectorAll(`.radio-list-item input[name="${inp.name}"]`).forEach(i => {
          i.closest('.radio-list-item').classList.toggle('active', i === inp);
        });
        this.handleRadioChange(inp.name, inp.value);
      });
    });

    // Keyakinan cards
    document.querySelectorAll('.keyakinan-card input[type=radio]').forEach(inp => {
      inp.addEventListener('change', () => {
        document.querySelectorAll('.keyakinan-card').forEach(c => c.classList.remove('active'));
        inp.closest('.keyakinan-card').classList.add('active');
      });
    });

    // Checkboxes for usaha
    document.querySelectorAll('input[name="jenisUsaha"]').forEach(inp => {
      inp.addEventListener('change', () => {
        inp.closest('.checkbox-card').classList.toggle('active', inp.checked);
        const selected = Array.from(document.querySelectorAll('input[name="jenisUsaha"]:checked')).map(i => i.value);
        this.data.jenisUsaha = selected;
        const lainnyaInput = document.getElementById('usaha-lainnya-input');
        if (lainnyaInput) lainnyaInput.classList.toggle('hidden', !selected.includes('lainnya'));
        const pjSection = document.getElementById('pj-usaha-section');
        if (pjSection) pjSection.innerHTML = this.renderPJUsahaFields();
      });
    });

    // Aset checkboxes
    document.querySelectorAll('.aset-checkbox').forEach(inp => {
      inp.addEventListener('change', () => {
        const item = inp.closest('.aset-item');
        item.classList.toggle('active', inp.checked);
        const qty = document.getElementById(`qty-${inp.value}`);
        if (qty) qty.classList.toggle('hidden', !inp.checked);
      });
    });

    // Currency inputs
    document.querySelectorAll('.currency').forEach(inp => {
      inp.addEventListener('input', () => {
        let raw = inp.value.replace(/[^0-9]/g, '');
        if (raw) inp.value = parseInt(raw).toLocaleString('id-ID');
      });
    });

    // Autosave on any input
    document.querySelectorAll('.form-input, .form-textarea, .form-select').forEach(inp => {
      inp.addEventListener('change', () => this.triggerAutosave());
    });
  },

  handleRadioChange(name, value) {
    if (name === 'hanyaSatuKK') {
      const sec = document.getElementById('multi-kk-section');
      if (sec) sec.classList.toggle('hidden', value !== 'tidak');
    }
    if (name === 'memilikiUsaha') {
      document.getElementById('usaha-section')?.classList.toggle('hidden', value !== 'ya');
      document.getElementById('non-usaha-section')?.classList.toggle('hidden', value !== 'tidak');
    }
    if (name === 'memilikiTunjangan') {
      document.getElementById('tunjangan-section')?.classList.toggle('hidden', value !== 'ya');
    }
    if (name === 'riwayatPenyakit') {
      document.getElementById('penyakit-section')?.classList.toggle('hidden', value !== 'ya');
    }
    if (name === 'gunakanMeteranListrik') {
      document.getElementById('meteran-section')?.classList.toggle('hidden', value !== 'ya');
    }
    if (name === 'pekerjaanUtama') {
      document.getElementById('pekerjaan-lainnya-input')?.classList.toggle('hidden', value !== 'lainnya');
    }
  },

  addAnggota() {
    this.collectCurrentStep();
    if (!this.data.anggotaKeluarga) this.data.anggotaKeluarga = [];
    this.data.anggotaKeluarga.push({ nama:'', hubungan:'Anak', pendidikan:'SMA/Sederajat', pekerjaan:'' });
    const tbl = document.getElementById('tabel-anggota');
    if (tbl) tbl.innerHTML = this.renderTabelAnggota(this.data.anggotaKeluarga);
    this.attachStepEvents(this.currentStep);
  },

  removeAnggota(idx) {
    this.data.anggotaKeluarga.splice(idx, 1);
    const tbl = document.getElementById('tabel-anggota');
    if (tbl) tbl.innerHTML = this.renderTabelAnggota(this.data.anggotaKeluarga);
    this.attachStepEvents(this.currentStep);
  },

  capturePhoto(source) {
    const input = document.getElementById('foto-input');
    if (input) {
      if (source === 'camera') input.setAttribute('capture', 'environment');
      else input.removeAttribute('capture');
      input.click();
    }
  },

  handlePhotoFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { UI.showToast('Foto terlalu besar. Maksimal 5MB.', 'error'); return; }
    const reader = new FileReader();
    reader.onload = e => {
      this.data.fotoKK = e.target.result;
      const preview = document.getElementById('foto-preview');
      if (preview) {
        preview.outerHTML = `<img id="foto-preview" src="${e.target.result}" class="foto-preview-img" alt="Foto KK">`;
      }
      UI.showToast('Foto berhasil dimuat', 'success');
    };
    reader.readAsDataURL(file);
  },

  removePhoto() {
    this.data.fotoKK = null;
    const preview = document.getElementById('foto-preview');
    if (preview) preview.outerHTML = `<div id="foto-preview" class="foto-placeholder">📷 Belum ada foto</div>`;
    UI.showToast('Foto dihapus', 'info');
  },

  triggerAutosave() {
    clearTimeout(this.autosaveTimer);
    this.autosaveTimer = setTimeout(async () => {
      try {
        this.collectCurrentStep();
        await DB.saveDraft(this.data);
        const indicator = document.getElementById('autosave-indicator');
        if (indicator) {
          indicator.classList.remove('hidden');
          setTimeout(() => indicator.classList.add('hidden'), 2000);
        }
      } catch(e) { console.error('[FORM] Autosave failed:', e); }
    }, 1500);
  },

  async save() {
    this.collectCurrentStep();
    if (!this.data.namaKK?.trim()) { UI.showToast('Nama KK wajib diisi (Langkah 1)', 'error'); return; }
    if (!this.data.tingkatKeyakinan) { UI.showToast('Pilih tingkat keyakinan data', 'error'); return; }

    try {
      UI.showLoading('Menyimpan data...');
      const saved = await DB.saveRespondent(this.data);
      await DB.clearDraft();
      UI.hideLoading();
      UI.showToast(`Data ${saved.id} berhasil disimpan! ✅`, 'success', 4000);
      APP.navigateTo('list');
    } catch(e) {
      UI.hideLoading();
      UI.showToast('Gagal menyimpan: ' + e.message, 'error');
      console.error('[FORM] Save error:', e);
    }
  }
};

// ========== MAIN APPLICATION ==========
const APP = {
  currentPage: 'dashboard',
  currentSearch: '',
  currentFilters: {},
  editingId: null,

  async init() {
    try {
      UI.showLoading('Memuat aplikasi...');
      await DB.init();

      // Set default settings if not set
      const namaPetugas = await DB.getSetting('namaPetugas');
      const isFirstLaunch = !namaPetugas;
      if (isFirstLaunch) {
        await DB.saveSettings({ targetTotal: 100, targetHarian: 10 });
      }

      UI.hideLoading();

      // Small delay for splash animation
      await new Promise(r => setTimeout(r, 1200));
      this.hideSplash();
      this.setupNavigation();

      // First launch: go to settings to complete setup
      if (isFirstLaunch) {
        this.navigateTo('dashboard');
        setTimeout(() => this.showWelcomeModal(), 600);
      } else {
        this.navigateTo(window.location.hash.replace('#', '') || 'dashboard');
      }

    } catch(e) {
      UI.hideLoading();
      console.error('[APP] Init error:', e);
      document.body.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;padding:24px;text-align:center;background:#f0fdf4">
          <div style="font-size:56px;margin-bottom:16px">⚠️</div>
          <h2 style="color:#15803d;margin-bottom:8px">Gagal Memuat Aplikasi</h2>
          <p style="color:#6b7280;margin-bottom:24px">${e.message}</p>
          <button onclick="location.reload()" style="padding:12px 28px;background:#16a34a;color:white;border:none;border-radius:10px;font-size:15px;font-weight:700;cursor:pointer">🔄 Coba Lagi</button>
        </div>`;
    }
  },

  showWelcomeModal() {
    UI.showModal('👋 Selamat Datang!', `
      <div class="welcome-content">
        <div class="welcome-logo">
          <svg width="64" height="64" viewBox="0 0 192 192" xmlns="http://www.w3.org/2000/svg">
            <rect width="192" height="192" rx="40" fill="#16a34a"/>
            <rect x="40" y="32" width="100" height="128" rx="10" fill="white" opacity="0.95"/>
            <rect x="40" y="32" width="100" height="36" rx="10" fill="#dcfce7"/>
            <rect x="40" y="54" width="100" height="14" fill="#dcfce7"/>
            <rect x="52" y="40" width="64" height="8" rx="4" fill="#16a34a"/>
            <rect x="52" y="82" width="76" height="6" rx="3" fill="#d1fae5"/>
            <rect x="52" y="96" width="56" height="6" rx="3" fill="#d1fae5"/>
            <rect x="52" y="128" width="12" height="22" rx="3" fill="#16a34a" opacity="0.8"/>
            <rect x="68" y="120" width="12" height="30" rx="3" fill="#16a34a"/>
            <rect x="84" y="124" width="12" height="26" rx="3" fill="#16a34a" opacity="0.85"/>
            <rect x="100" y="116" width="12" height="34" rx="3" fill="#16a34a"/>
          </svg>
        </div>
        <h3 class="welcome-title">Asisten Lapangan SE2026</h3>
        <p class="welcome-desc">Aplikasi pendataan Sensus Ekonomi 2026 yang bekerja sepenuhnya <strong>offline</strong> di perangkat Anda.</p>
        <div class="welcome-features">
          <div class="welcome-feat">✅ Simpan data tanpa internet</div>
          <div class="welcome-feat">📊 Dashboard & statistik real-time</div>
          <div class="welcome-feat">📱 Install ke layar utama HP</div>
          <div class="welcome-feat">📤 Export Excel, PDF & JSON</div>
        </div>
        <div class="welcome-cta">
          <p>Atur identitas petugas terlebih dahulu sebelum memulai pendataan.</p>
        </div>
      </div>
    `, `
      <button class="btn btn-outline" onclick="UI.closeModal()">Lewati</button>
      <button class="btn btn-primary" onclick="UI.closeModal(); APP.navigateTo('settings')">⚙️ Atur Profil</button>
    `);
  },

  hideSplash() {
    const splash = document.getElementById('splash');
    const app = document.getElementById('app');
    if (splash) { splash.style.opacity = '0'; setTimeout(() => splash.remove(), 500); }
    if (app) app.classList.remove('hidden');
  },

  setupNavigation() {
    // Bottom nav clicks
    document.querySelectorAll('.bottom-nav .nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const page = btn.dataset.page;
        this.navigateTo(page);
      });
    });

    // FAB
    const fab = document.getElementById('fab');
    if (fab) fab.onclick = () => this.navigateTo('add');

    // Hash change
    window.addEventListener('hashchange', () => {
      const page = window.location.hash.replace('#', '') || 'dashboard';
      if (page !== this.currentPage) this.navigateTo(page, true);
    });
  },

  // Navigation history stack
  history: [],
  prevPage: 'dashboard',

  navigateTo(page, fromHash = false) {
    // Track previous page for back navigation
    if (this.currentPage !== page) {
      this.history.push(this.currentPage);
      if (this.history.length > 20) this.history.shift();
      this.prevPage = this.currentPage;
    }
    this.currentPage = page;
    if (!fromHash) window.location.hash = '#' + page;

    // Sub-pages: detail, edit, add
    const isSubPage = page.startsWith('detail-') || page.startsWith('edit-') || page === 'add';

    // Update header: back button vs logo
    const backBtn = document.getElementById('btn-header-back');
    const logo = document.getElementById('header-logo');
    if (backBtn) backBtn.classList.toggle('hidden', !isSubPage);
    if (logo) logo.classList.toggle('hidden', isSubPage);

    // Update bottom nav active state
    const navPageMap = {
      'dashboard': 'dashboard',
      'list': 'list',
      'backup': 'backup',
      'settings': 'settings',
      'add': 'add'
    };
    const activeNav = isSubPage && page !== 'add' ? 'list' : (navPageMap[page] || '');
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === activeNav);
    });

    // Hide FAB on sub-pages and add page
    const fab = document.getElementById('fab');
    if (fab) fab.style.display = isSubPage ? 'none' : '';

    // Scroll to top
    const content = document.getElementById('page-content');
    if (content) content.scrollTop = 0;

    // Page routing
    const routes = {
      'dashboard': () => UI.renderDashboard(),
      'add': () => { this.editingId = null; UI.renderFormPage('add', null); },
      'list': () => UI.renderList(this.currentSearch, this.currentFilters),
      'backup': () => UI.renderBackup(),
      'settings': () => UI.renderSettings()
    };

    const route = routes[page];
    if (route) {
      route();
    } else if (page.startsWith('detail-')) {
      const id = page.replace('detail-', '');
      UI.renderDetail(id);
    } else if (page.startsWith('edit-')) {
      const id = page.replace('edit-', '');
      this.editingId = id;
      DB.getRespondent(id)
        .then(data => UI.renderFormPage('edit', data))
        .catch(() => { UI.showToast('Data tidak ditemukan', 'error'); this.navigateTo('list'); });
    } else {
      UI.renderDashboard();
    }
  },

  goBack() {
    if (this.history.length > 0) {
      const prev = this.history.pop();
      this.navigateTo(prev);
    } else {
      this.navigateTo('list');
    }
  },

  viewRespondent(id) {
    this.navigateTo(`detail-${id}`);
  },

  editRespondent(id) {
    this.navigateTo(`edit-${id}`);
  },

  async deleteRespondent(id) {
    const result = await UI.showConfirmDialog(
      'Hapus Responden',
      `Yakin ingin menghapus data responden ${id}?\n\nData yang dihapus tidak dapat dikembalikan.`,
      '🗑️ Hapus', 'Batal'
    );
    if (result !== 'confirm') return;

    try {
      await DB.deleteRespondent(id);
      UI.showToast(`Data ${id} berhasil dihapus`, 'success');
      this.navigateTo('list');
    } catch(e) {
      UI.showToast('Gagal menghapus: ' + e.message, 'error');
    }
  },

  async toggleFASIH(id, currentStatus) {
    const newStatus = currentStatus === 'sudah' ? 'belum' : 'sudah';
    try {
      await DB.updateFASIH(id, newStatus);
      UI.showToast(newStatus === 'sudah' ? `✅ ${id} ditandai Sudah FASIH` : `↩ ${id} dikembalikan ke Belum FASIH`, 'success');
      UI.renderDetail(id);
    } catch(e) {
      UI.showToast('Gagal update status: ' + e.message, 'error');
    }
  },

  showFilterDialog() {
    const filters = this.currentFilters;
    const content = `
      <div class="form-group">
        <label class="form-label">Status FASIH</label>
        <div class="radio-list">
          ${[['all','Semua'],['belum','Belum Input'],['sudah','Sudah Input']].map(([v,l])=>`
            <label class="radio-list-item ${filters.fasih===v||(!filters.fasih&&v==='all')?'active':''}">
              <input type="radio" name="f-fasih" value="${v}" ${filters.fasih===v||(!filters.fasih&&v==='all')?'checked':''}> ${l}
            </label>`).join('')}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Status Usaha</label>
        <div class="radio-list">
          ${[['all','Semua'],['ya','Memiliki Usaha'],['tidak','Non-Usaha']].map(([v,l])=>`
            <label class="radio-list-item ${filters.usaha===v||(!filters.usaha&&v==='all')?'active':''}">
              <input type="radio" name="f-usaha" value="${v}" ${filters.usaha===v||(!filters.usaha&&v==='all')?'checked':''}> ${l}
            </label>`).join('')}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Tanggal Pendataan</label>
        <input type="date" id="f-filter-tanggal" class="form-input" value="${filters.tanggal||''}">
      </div>
    `;

    UI.showModal('⚙️ Filter Data', content, `
      <button class="btn btn-outline" onclick="APP.resetFilters()">Reset</button>
      <button class="btn btn-primary" onclick="APP.applyFilters()">Terapkan</button>
    `);

    // Attach radio events
    document.querySelectorAll('.radio-list-item input[type=radio]').forEach(inp => {
      inp.addEventListener('change', () => {
        document.querySelectorAll(`.radio-list-item input[name="${inp.name}"]`).forEach(i => {
          i.closest('.radio-list-item').classList.toggle('active', i === inp);
        });
      });
    });
  },

  applyFilters() {
    const fasih = radioVal('f-fasih');
    const usaha = radioVal('f-usaha');
    const tanggal = document.getElementById('f-filter-tanggal')?.value;
    this.currentFilters = {};
    if (fasih && fasih !== 'all') this.currentFilters.fasih = fasih;
    if (usaha && usaha !== 'all') this.currentFilters.usaha = usaha;
    if (tanggal) this.currentFilters.tanggal = tanggal;
    UI.closeModal();
    UI.renderList(this.currentSearch, this.currentFilters);
  },

  resetFilters() {
    this.currentFilters = {};
    UI.closeModal();
    UI.renderList(this.currentSearch, {});
  },

  async handleImportFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    const result = await EXPORT.importJSON(file);
    // Reset file input
    event.target.value = '';
    // Refresh backup page stats if import succeeded
    if (result && result.imported > 0) {
      setTimeout(() => UI.renderBackup(), 400);
    }
  },

  async resetAllData() {
    const r1 = await UI.showConfirmDialog('⚠️ Reset Data', 'PERHATIAN: Semua data responden akan dihapus permanen!\n\nDisarankan backup JSON terlebih dahulu.', '🗑️ Reset Semua', 'Batal');
    if (r1 !== 'confirm') return;

    const r2 = await UI.showConfirmDialog('Konfirmasi Akhir', 'Anda benar-benar yakin?\n\nSemua data responden SE2026 akan hilang selamanya.', '‼️ Ya, Hapus Semua', 'Batal');
    if (r2 !== 'confirm') return;

    try {
      UI.showLoading('Menghapus data...');
      await DB.clear('respondents');
      await DB.clear('counters');
      await DB.clearDraft();
      UI.hideLoading();
      UI.showToast('Semua data berhasil dihapus', 'success');
      UI.renderBackup();
    } catch(e) {
      UI.hideLoading();
      UI.showToast('Gagal reset: ' + e.message, 'error');
    }
  },

  async saveSettings() {
    const settings = {
      namaPetugas: val('s-namaPetugas'),
      nip: val('s-nip'),
      wilayah: val('s-wilayah'),
      satuan: val('s-satuan'),
      targetTotal: intVal('s-targetTotal') || 100,
      targetHarian: intVal('s-targetHarian') || 10,
      tanggalMulai: val('s-tanggalMulai')
    };
    if (!settings.namaPetugas?.trim()) { UI.showToast('Nama petugas wajib diisi', 'error'); return; }
    if (!settings.wilayah?.trim()) { UI.showToast('Wilayah tugas wajib diisi', 'error'); return; }
    try {
      await DB.saveSettings(settings);
      UI.showToast('Pengaturan berhasil disimpan ✅', 'success');
    } catch(e) {
      UI.showToast('Gagal simpan pengaturan: ' + e.message, 'error');
    }
  }
};

// ========== HELPER FUNCTIONS ==========
function val(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function intVal(id) {
  return parseInt(val(id)) || 0;
}

function radioVal(name) {
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : null;
}

function esc(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ========== STARTUP ==========
document.addEventListener('DOMContentLoaded', () => {
  APP.init();
  PWA.init();
});
