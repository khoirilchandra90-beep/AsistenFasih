// ui.js - UI Rendering, Components & Interactions

const UI = {
  // ========== TOAST NOTIFICATIONS ==========
  showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ️'}</span><span class="toast-msg">${message}</span>`;
    container.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('visible'));

    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 350);
    }, duration);
  },

  // ========== LOADING ==========
  showLoading(text = 'Memuat...') {
    const overlay = document.getElementById('loading-overlay');
    const txt = document.getElementById('loading-text');
    if (overlay) overlay.classList.remove('hidden');
    if (txt) txt.textContent = text;
  },

  hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) overlay.classList.add('hidden');
  },

  // ========== MODAL DIALOGS ==========
  async showConfirmDialog(title, message, confirmText = 'Ya', cancelText = 'Batal', triState = false) {
    return new Promise(resolve => {
      const overlay = document.getElementById('modal-overlay');
      const modal = document.getElementById('modal-content');
      if (!overlay || !modal) { resolve('cancel'); return; }

      modal.innerHTML = `
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
        </div>
        <div class="modal-body">
          <p style="white-space:pre-line;line-height:1.6">${message}</p>
        </div>
        <div class="modal-footer">
          ${triState ? `<button class="btn btn-outline" id="modal-alt">${cancelText}</button>` : ''}
          <button class="btn btn-secondary" id="modal-cancel">${triState ? 'Batal' : cancelText}</button>
          <button class="btn btn-primary" id="modal-confirm">${confirmText}</button>
        </div>
      `;

      overlay.classList.remove('hidden');

      const close = (result) => {
        overlay.classList.add('hidden');
        resolve(result);
      };

      document.getElementById('modal-confirm').onclick = () => close('confirm');
      document.getElementById('modal-cancel').onclick = () => close('cancel');
      if (triState) document.getElementById('modal-alt').onclick = () => close('alt');
      overlay.addEventListener('click', e => { if (e.target === overlay) close('cancel'); }, { once: true });
    });
  },

  showModal(title, htmlContent, footerHtml = '') {
    const overlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('modal-content');
    if (!overlay || !modal) return;

    modal.innerHTML = `
      <div class="modal-header">
        <h3 class="modal-title">${title}</h3>
        <button class="modal-close" onclick="UI.closeModal()">✕</button>
      </div>
      <div class="modal-body">${htmlContent}</div>
      ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
    `;
    overlay.classList.remove('hidden');

    overlay.addEventListener('click', e => {
      if (e.target === overlay) this.closeModal();
    }, { once: true });
  },

  closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.add('hidden');
  },

  // ========== PAGE HEADER ==========
  setPageTitle(title, subtitle = '') {
    const el = document.getElementById('page-title');
    const sub = document.getElementById('page-subtitle');
    if (el) el.textContent = title;
    if (sub) sub.textContent = subtitle;
  },

  // ========== SKELETON LOADING ==========
  skeletonCards(count = 3) {
    return Array(count).fill(0).map(() => `
      <div class="card skeleton-card">
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text short"></div>
      </div>
    `).join('');
  },

  // ========== EMPTY STATE ==========
  emptyState(icon, title, message, actionHtml = '') {
    return `
      <div class="empty-state">
        <div class="empty-icon">${icon}</div>
        <h3 class="empty-title">${title}</h3>
        <p class="empty-msg">${message}</p>
        ${actionHtml}
      </div>
    `;
  },

  // ========== DASHBOARD PAGE ==========
  async renderDashboard() {
    this.setPageTitle('Dashboard', 'Ringkasan Pendataan');
    const container = document.getElementById('page-content');
    container.innerHTML = `<div class="page-inner">${this.skeletonCards(4)}</div>`;

    const stats = await DB.getStats();
    const settings = await DB.getAllSettings();

    const jenisUsahaLabels = {
      petani: 'Petani', warung: 'Warung Eceran', grosir: 'Warung Grosir',
      agen_sayur: 'Agen Sayur', toko_bangunan: 'Toko Bangunan', toko_obat: 'Toko Obat',
      counter_hp: 'Counter HP', bengkel: 'Bengkel', lainnya: 'Lainnya'
    };
    const pekerjaanLabels = {
      buruh_tani: 'Buruh Tani', buruh_harian: 'Buruh Harian', karyawan_swasta: 'Karyawan Swasta',
      pns: 'PNS', honorer: 'Honorer', lainnya: 'Lainnya'
    };

    const progressColor = stats.progressPersen >= 80 ? '#16a34a' : stats.progressPersen >= 50 ? '#d97706' : '#ef4444';

    let petaniSection = '';
    if (stats.petaniStats.jumlah > 0) {
      const statusLahanRows = Object.entries(stats.petaniStats.statusLahan)
        .map(([k, v]) => `<span class="badge badge-green">${k}: ${v}</span>`).join(' ');
      petaniSection = `
        <div class="card section-card">
          <div class="section-card-header">🌾 Statistik Petani</div>
          <div class="stat-grid-3">
            <div class="stat-mini"><div class="stat-mini-val">${stats.petaniStats.jumlah}</div><div class="stat-mini-lbl">Jumlah</div></div>
            <div class="stat-mini"><div class="stat-mini-val">${parseFloat(stats.petaniStats.totalLahan).toFixed(1)}</div><div class="stat-mini-lbl">Total Ha</div></div>
            <div class="stat-mini"><div class="stat-mini-val">${stats.petaniStats.rataLahan || 0}</div><div class="stat-mini-lbl">Rata-rata Ha</div></div>
          </div>
          <div class="mt-8">${statusLahanRows}</div>
        </div>
      `;
    }

    // Estimasi penyelesaian
    let estimasiHtml = '';
    if (stats.sisaTarget > 0 && stats.hariKerja > 0) {
      const estDate = new Date();
      estDate.setDate(estDate.getDate() + stats.hariKerja);
      estimasiHtml = `<div class="estimasi-note">📅 Estimasi selesai: <strong>${estDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</strong></div>`;
    } else if (stats.sisaTarget === 0) {
      estimasiHtml = `<div class="estimasi-note success">🎉 Target tercapai!</div>`;
    }

    container.innerHTML = `
      <div class="page-inner">
        <!-- Petugas Info -->
        <div class="petugas-banner">
          <div class="petugas-info">
            <div class="petugas-avatar">👤</div>
            <div>
              <div class="petugas-name">${settings.namaPetugas || 'Petugas SE2026'}</div>
              <div class="petugas-detail">${settings.wilayah || 'Wilayah belum diset'} • ${settings.nip || '-'}</div>
            </div>
          </div>
          <div class="online-badge-dash" id="dash-online-badge"></div>
        </div>

        <!-- Main Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card stat-primary">
            <div class="stat-icon">🎯</div>
            <div class="stat-val">${stats.total}</div>
            <div class="stat-lbl">Total Responden</div>
            <div class="stat-sub">dari ${stats.totalTarget} target</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">👨‍👩‍👧‍👦</div>
            <div class="stat-val">${stats.totalAnggota}</div>
            <div class="stat-lbl">Anggota Keluarga</div>
            <div class="stat-sub">total jiwa terdata</div>
          </div>
          <div class="stat-card stat-success">
            <div class="stat-icon">🏢</div>
            <div class="stat-val">${stats.memilikiUsaha}</div>
            <div class="stat-lbl">Memiliki Usaha</div>
          </div>
          <div class="stat-card stat-warning">
            <div class="stat-icon">💼</div>
            <div class="stat-val">${stats.tidakUsaha}</div>
            <div class="stat-lbl">Non-Usaha</div>
          </div>
          <div class="stat-card stat-success">
            <div class="stat-icon">✅</div>
            <div class="stat-val">${stats.sudahFASIH}</div>
            <div class="stat-lbl">Sudah FASIH</div>
          </div>
          <div class="stat-card stat-danger">
            <div class="stat-icon">⏳</div>
            <div class="stat-val">${stats.belumFASIH}</div>
            <div class="stat-lbl">Belum FASIH</div>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="card progress-card">
          <div class="progress-header">
            <span class="progress-label">Progress Pendataan</span>
            <span class="progress-pct" style="color:${progressColor}">${stats.progressPersen}%</span>
          </div>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width:${stats.progressPersen}%;background:${progressColor}"></div>
          </div>
          <div class="progress-detail">
            <span>${stats.total} terdata</span><span>${stats.sisaTarget} tersisa</span>
          </div>
        </div>

        <!-- Progress Harian -->
        <div class="card section-card">
          <div class="section-card-header">📅 Progress Harian</div>
          <div class="stat-grid-3">
            <div class="stat-mini"><div class="stat-mini-val">${stats.targetHarian}</div><div class="stat-mini-lbl">Target/Hari</div></div>
            <div class="stat-mini primary"><div class="stat-mini-val">${stats.hari_ini}</div><div class="stat-mini-lbl">Hari Ini</div></div>
            <div class="stat-mini"><div class="stat-mini-val">${stats.sisaTarget}</div><div class="stat-mini-lbl">Sisa Total</div></div>
          </div>
          ${estimasiHtml}
        </div>

        ${petaniSection}

        <!-- Chart: Jenis Usaha -->
        <div class="card section-card">
          <div class="section-card-header">🏪 Distribusi Jenis Usaha</div>
          ${Object.keys(stats.jenisUsahaMap).length > 0
          ? `<canvas id="chart-usaha" height="200"></canvas>`
          : `<p class="chart-empty">Belum ada data usaha</p>`}
        </div>

        <!-- Chart: Pekerjaan -->
        <div class="card section-card">
          <div class="section-card-header">👷 Distribusi Pekerjaan Non-Usaha</div>
          ${Object.keys(stats.pekerjaanMap).length > 0
          ? `<canvas id="chart-pekerjaan" height="180"></canvas>`
          : `<p class="chart-empty">Belum ada data pekerjaan</p>`}
        </div>
      </div>
    `;

    // Draw charts
    if (Object.keys(stats.jenisUsahaMap).length > 0) {
      const keys = Object.keys(stats.jenisUsahaMap);
      const labels = keys.map(k => jenisUsahaLabels[k] || k);
      const values = keys.map(k => stats.jenisUsahaMap[k]);
      this.drawBarChart('chart-usaha', labels, values, '#16a34a');
    }
    if (Object.keys(stats.pekerjaanMap).length > 0) {
      const labels = Object.keys(stats.pekerjaanMap).map(k => pekerjaanLabels[k] || k);
      const values = Object.values(stats.pekerjaanMap);
      this.drawBarChart('chart-pekerjaan', labels, values, '#2563eb');
    }

    // Online status (header)
    PWA.checkOnlineStatus();
    // Update dashboard online badge
    const dashBadge = document.getElementById('dash-online-badge');
    if (dashBadge) {
      const updateDashBadge = () => {
        dashBadge.textContent = navigator.onLine ? '🟢 Online' : '📵 Offline';
        dashBadge.className = `online-badge-dash ${navigator.onLine ? 'online' : 'offline'}`;
      };
      updateDashBadge();
      window.addEventListener('online', updateDashBadge);
      window.addEventListener('offline', updateDashBadge);
    }
  },

  // ========== SIMPLE HORIZONTAL BAR CHART ==========
  drawBarChart(canvasId, labels, values, color = '#16a34a') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const displayH = canvas.offsetHeight || 200;
    const displayW = canvas.offsetWidth || 300;
    canvas.width = displayW * dpr;
    canvas.height = displayH * dpr;
    ctx.scale(dpr, dpr);

    const max = Math.max(...values);
    const barH = 22;
    const gap = 10;
    const labelW = 110;
    const padL = labelW + 8;
    const padR = 40;
    const padT = 10;
    const totalH = padT + labels.length * (barH + gap);
    canvas.height = totalH * dpr;
    canvas.style.height = totalH + 'px';
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, displayW, totalH);
    ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';

    labels.forEach((label, i) => {
      const y = padT + i * (barH + gap);
      const barW = max > 0 ? ((values[i] / max) * (displayW - padL - padR)) : 0;

      // Label
      ctx.fillStyle = '#374151';
      ctx.textAlign = 'right';
      ctx.fillText(label.length > 14 ? label.substring(0, 13) + '…' : label, labelW, y + barH / 2 + 4);

      // Bar background
      ctx.fillStyle = '#f3f4f6';
      ctx.beginPath();
      ctx.roundRect(padL, y, displayW - padL - padR, barH, 4);
      ctx.fill();

      // Bar fill
      if (barW > 0) {
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.roundRect(padL, y, barW, barH, 4);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Value
      ctx.fillStyle = '#1f2937';
      ctx.textAlign = 'left';
      ctx.font = 'bold 11px -apple-system, sans-serif';
      ctx.fillText(values[i], padL + barW + 6, y + barH / 2 + 4);
      ctx.font = '12px -apple-system, sans-serif';
    });
  },

  // ========== RESPONDENT LIST PAGE ==========
  async renderList(query = '', filters = {}) {
    this.setPageTitle('Daftar Responden', '');
    const container = document.getElementById('page-content');
    container.innerHTML = `<div class="page-inner">${this.skeletonCards(5)}</div>`;

    const [respondents, allStats] = await Promise.all([
      DB.searchRespondents(query, filters),
      DB.getStats()
    ]);

    let filterBadge = '';
    if (filters.fasih && filters.fasih !== 'all') {
      filterBadge += `<span class="filter-badge" data-filter="fasih">FASIH: ${filters.fasih === 'sudah' ? 'Sudah' : 'Belum'} ✕</span>`;
    }
    if (filters.usaha && filters.usaha !== 'all') {
      filterBadge += `<span class="filter-badge" data-filter="usaha">Usaha: ${filters.usaha === 'ya' ? 'Ya' : 'Tidak'} ✕</span>`;
    }
    if (filters.tanggal) {
      filterBadge += `<span class="filter-badge" data-filter="tanggal">Tgl: ${filters.tanggal} ✕</span>`;
    }

    // Quick stats only on main list (no query/filter)
    const showQuickStats = !query && !Object.keys(filters).length;

    container.innerHTML = `
      <div class="page-inner">
        <!-- Quick Stats (only on main list) -->
        ${showQuickStats ? `
        <div class="list-quick-stats">
          <div class="list-qs-item">
            <span class="list-qs-val">${allStats.total}</span>
            <span class="list-qs-lbl">Total</span>
          </div>
          <div class="list-qs-item" style="border-color:#dcfce7;background:#f0fdf4">
            <span class="list-qs-val" style="color:#16a34a">${allStats.sudahFASIH}</span>
            <span class="list-qs-lbl">✅ FASIH</span>
          </div>
          <div class="list-qs-item" style="border-color:#fde68a;background:#fef9c3">
            <span class="list-qs-val" style="color:#d97706">${allStats.belumFASIH}</span>
            <span class="list-qs-lbl">⏳ Belum</span>
          </div>
        </div>
        ` : ''}

        <!-- Search Bar -->
        <div class="search-sticky">
          <div class="search-bar-wrap">
            <div class="search-bar">
              <span class="search-icon">🔍</span>
              <input type="text" id="search-input" placeholder="Cari nama, ID, alamat, WA..." value="${query || ''}" autocomplete="off" spellcheck="false">
              ${query ? `<button class="search-clear" id="btn-clear-search">✕</button>` : ''}
            </div>
            <button class="btn-filter ${Object.keys(filters).length ? 'active' : ''}" id="btn-filter" title="Filter">
              ${Object.keys(filters).length ? '⚙️·' : '⚙️'}
            </button>
          </div>
          ${filterBadge ? `<div class="filter-badges">${filterBadge}</div>` : ''}
        </div>

        <div class="list-meta">
          <span>${respondents.length} responden${query ? ` — "<em>${query}</em>"` : ''}</span>
          <button class="btn-link-sm" onclick="APP.showFilterDialog()">
            ${Object.keys(filters).length ? '🔴 Filter Aktif' : 'Filter & Urutkan'}
          </button>
        </div>

        <div id="respondent-list">
          ${respondents.length === 0
            ? this.emptyState(
                query ? '🔍' : '📋',
                query ? 'Tidak Ditemukan' : 'Belum Ada Data',
                query
                  ? `Tidak ada responden yang cocok dengan "<strong>${query}</strong>"`
                  : 'Mulai tambahkan responden baru dengan tombol <strong>＋</strong> di bawah',
                query
                  ? `<button class="btn btn-outline mt-16" onclick="APP.currentSearch=''; APP.currentFilters={}; UI.renderList('',{})">Hapus Pencarian</button>`
                  : `<button class="btn btn-primary mt-16" onclick="APP.navigateTo('add')">＋ Tambah Responden</button>`
              )
            : respondents.map(r => this.respondentCard(r)).join('')
          }
        </div>
      </div>
    `;

    // Event: search input (debounced)
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      let searchTimeout;
      searchInput.addEventListener('input', e => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
          APP.currentSearch = e.target.value;
          this.renderList(e.target.value, APP.currentFilters);
        }, 280);
      });
      // Focus only on desktop (on mobile keyboard pops up which is annoying)
      if (window.innerWidth > 480) searchInput.focus();
    }

    const clearBtn = document.getElementById('btn-clear-search');
    if (clearBtn) clearBtn.onclick = () => {
      APP.currentSearch = '';
      this.renderList('', APP.currentFilters);
    };

    const filterBtn = document.getElementById('btn-filter');
    if (filterBtn) filterBtn.onclick = () => APP.showFilterDialog();

    // Filter badge clicks
    document.querySelectorAll('.filter-badge').forEach(badge => {
      badge.addEventListener('click', () => {
        const type = badge.dataset.filter;
        delete APP.currentFilters[type];
        this.renderList(APP.currentSearch, APP.currentFilters);
      });
    });
  },

  respondentCard(r) {
    const usahaTags = r.memilikiUsaha && Array.isArray(r.jenisUsaha)
      ? r.jenisUsaha.slice(0, 2).map(j => {
          const map = { petani: '🌾', warung: '🏪', grosir: '📦', agen_sayur: '🥬', toko_bangunan: '🔨', toko_obat: '💊', counter_hp: '📱', bengkel: '🔧', lainnya: '📋' };
          return `<span class="tag tag-green">${map[j] || '🏢'} ${EXPORT.getJenisUsahaLabel(j)}</span>`;
        }).join('')
      : !r.memilikiUsaha && r.pekerjaanUtama
        ? `<span class="tag tag-blue">💼 ${EXPORT.getPekerjaanLabel(r.pekerjaanUtama)}</span>`
        : '';

    const fasihBadge = r.statusFASIH === 'sudah'
      ? `<span class="badge-fasih done">✓ FASIH</span>`
      : `<span class="badge-fasih pending">○ Belum</span>`;

    const anggota = parseInt(r.jumlahAnggotaKeluarga) || 1;

    return `
      <div class="respondent-card" data-id="${r.id}" onclick="APP.viewRespondent('${r.id}')">
        <div class="rc-header">
          <div class="rc-id-wrap">
            <span class="rc-id">${r.id}</span>
            ${fasihBadge}
          </div>
          <div class="rc-actions" onclick="event.stopPropagation()">
            <button class="rc-btn" onclick="APP.editRespondent('${r.id}')" title="Edit">✏️</button>
            <button class="rc-btn danger" onclick="APP.deleteRespondent('${r.id}')" title="Hapus">🗑️</button>
          </div>
        </div>
        <div class="rc-name">${r.namaKK || 'Tanpa Nama'}</div>
        <div class="rc-address">📍 ${r.alamat || '-'}</div>
        <div class="rc-meta">
          <span>📅 ${r.tanggalPendataan || '-'}</span>
          <span>👥 ${anggota} jiwa</span>
          ${r.noWA ? `<span>📱 ${r.noWA}</span>` : ''}
        </div>
        <div class="rc-tags">${usahaTags}</div>
      </div>
    `;
  },

  // ========== RESPONDENT FORM ==========
  renderFormPage(mode = 'add', data = null) {
    this.setPageTitle(mode === 'add' ? 'Tambah Responden' : 'Edit Responden', '');
    const container = document.getElementById('page-content');

    container.innerHTML = `
      <div class="page-inner form-page">
        <!-- Step indicator -->
        <div class="form-steps" id="form-steps">
          <div class="step active" data-step="1">ID</div>
          <div class="step-line"></div>
          <div class="step" data-step="2">I</div>
          <div class="step-line"></div>
          <div class="step" data-step="3">II</div>
          <div class="step-line"></div>
          <div class="step" data-step="4">III</div>
          <div class="step-line"></div>
          <div class="step" data-step="5">IV</div>
          <div class="step-line"></div>
          <div class="step" data-step="6">📝</div>
        </div>

        <!-- Draft recovery notice -->
        <div id="draft-notice" class="draft-notice hidden">
          <span>📄 Ada draft tersimpan</span>
          <div>
            <button class="btn-link" id="btn-restore-draft">Pulihkan</button>
            <button class="btn-link danger" id="btn-discard-draft">Abaikan</button>
          </div>
        </div>

        <!-- Autosave indicator -->
        <div id="autosave-indicator" class="autosave-indicator hidden">
          <span>💾 Tersimpan otomatis</span>
        </div>

        <!-- Form container -->
        <div id="form-container">
          <!-- Steps rendered dynamically -->
        </div>

        <!-- Navigation buttons -->
        <div class="form-nav">
          <button class="btn btn-outline" id="btn-prev" onclick="FORM.prevStep()">← Kembali</button>
          <div class="form-step-label" id="step-label">Langkah 1 dari 6</div>
          <button class="btn btn-primary" id="btn-next" onclick="FORM.nextStep()">Lanjut →</button>
        </div>
      </div>
    `;

    // Init form handler
    FORM.init(mode, data);
  },

  // ========== DETAIL PAGE ==========
  async renderDetail(id) {
    this.setPageTitle('Detail Responden', '');
    const container = document.getElementById('page-content');
    container.innerHTML = `<div class="page-inner">${this.skeletonCards(4)}</div>`;

    try {
      const r = await DB.getRespondent(id);

      const jenisUsahaMap = {
        petani: '🌾 Petani', warung: '🏪 Warung Eceran', grosir: '📦 Warung Grosir',
        agen_sayur: '🥬 Agen Sayur', toko_bangunan: '🔨 Toko Bangunan', toko_obat: '💊 Toko Obat',
        counter_hp: '📱 Counter HP', bengkel: '🔧 Bengkel', lainnya: '📋 Lainnya'
      };

      const fasihClass = r.statusFASIH === 'sudah' ? 'done' : 'pending';
      const fasihLabel = r.statusFASIH === 'sudah' ? '✓ Sudah Input FASIH' : '○ Belum Input FASIH';
      const relDate = UTILS.formatRelativeDate(r.createdAt || r.tanggalPendataan);

      container.innerHTML = `
        <div class="page-inner">
          <!-- Identity Hero Card -->
          <div class="detail-hero">
            <div class="detail-id-row">
              <span class="detail-id">${r.id}</span>
              <span class="badge-fasih lg ${fasihClass}">${fasihLabel}</span>
            </div>
            <h2 class="detail-name">${r.namaKK || '-'}</h2>
            <p class="detail-address">📍 ${r.alamat || '-'}</p>
            <div class="detail-meta-row">
              ${r.noWA ? `<a href="https://wa.me/62${r.noWA.replace(/^0/, '')}" class="wa-link" target="_blank">📱 ${r.noWA}</a>` : ''}
              <span>📅 ${r.tanggalPendataan || '-'}</span>
              <span>🕐 ${r.jamPendataan || '-'}</span>
              <span class="detail-rel-date">${relDate}</span>
            </div>
          </div>

          ${r.fotoKK ? `
            <div class="card">
              <div class="detail-section-title">📷 Foto Kartu Keluarga</div>
              <img src="${r.fotoKK}" alt="Foto KK" style="max-height:220px;width:100%;object-fit:cover;border-radius:8px;margin-top:4px">
            </div>
          ` : ''}

          <!-- Primary Actions -->
          <div class="detail-actions">
            <button class="btn btn-primary flex-1" onclick="APP.editRespondent('${r.id}')">✏️ Edit</button>
            <button class="btn ${r.statusFASIH === 'sudah' ? 'btn-warning' : 'btn-success'} flex-1"
              onclick="APP.toggleFASIH('${r.id}', '${r.statusFASIH}')">
              ${r.statusFASIH === 'sudah' ? '↩ Batal FASIH' : '✓ FASIH'}
            </button>
          </div>

          <!-- Secondary Actions -->
          <div class="detail-extra-actions">
            <button class="btn btn-outline btn-sm" onclick="EXPORT.exportRespondentPDF('${r.id}')">📄 PDF</button>
            <button class="btn btn-wa btn-sm" onclick="UTILS.shareRespondentViaWA('${r.id}')">💬 WA Share</button>
            <button class="btn btn-print btn-sm" onclick="UTILS.printRespondent('${r.id}')">🖨️ Cetak</button>
            <button class="btn btn-danger btn-sm" onclick="APP.deleteRespondent('${r.id}')">🗑️</button>
          </div>

          ${this.detailBlock('🪪 IDENTITAS', [
            ['ID Responden', r.id],
            ['Tanggal Pendataan', r.tanggalPendataan],
            ['Jam Pendataan', r.jamPendataan],
            ['No. WhatsApp', r.noWA || '-'],
            ['Diinput', relDate]
          ])}

          ${this.detailBlock('BLOK I - KETERANGAN KELUARGA', [
            ['Hanya 1 KK', r.hanyaSatuKK ? 'Ya' : 'Tidak'],
            ...(!r.hanyaSatuKK ? [
              ['Jumlah KK dalam Rumah', r.jumlahKKDalamRumah || '-'],
              ['Keterangan KK Lain', r.keteranganKKLain || '-']
            ] : []),
            ['Jumlah Anggota Keluarga', r.jumlahAnggotaKeluarga || '-'],
            ['Memiliki Usaha', r.memilikiUsaha ? 'Ya' : 'Tidak'],
            r.memilikiUsaha
              ? ['Jenis Usaha', Array.isArray(r.jenisUsaha) ? r.jenisUsaha.map(j => jenisUsahaMap[j] || j).join(', ') : '-']
              : ['Pekerjaan Utama', EXPORT.getPekerjaanLabel(r.pekerjaanUtama) + (r.pekerjaanLainnya ? ` (${r.pekerjaanLainnya})` : '')]
          ])}

          ${Array.isArray(r.anggotaKeluarga) && r.anggotaKeluarga.length ? `
            <div class="card detail-block">
              <div class="detail-section-title">👨‍👩‍👧 Anggota Keluarga</div>
              <div class="table-wrap">
                <table class="detail-table">
                  <thead><tr><th>Nama</th><th>Hubungan</th><th>Pendidikan</th><th>Pekerjaan</th></tr></thead>
                  <tbody>
                    ${r.anggotaKeluarga.map(a => `
                      <tr>
                        <td>${a.nama || '-'}</td>
                        <td>${a.hubungan || '-'}</td>
                        <td>${a.pendidikan || '-'}</td>
                        <td>${a.pekerjaan || '-'}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}

          ${r.memilikiUsaha ? this.detailBlock('BLOK II - KETERANGAN USAHA', [
            ['Sejak Kapan', r.sejak || '-'],
            ['Luas Lahan', r.luasLahan ? r.luasLahan + ' Ha' : '-'],
            ['Lokasi Lahan', r.lokasiLahan || '-'],
            ['Status Lahan', r.statusLahan || '-'],
            ['Produk/Tanaman Utama', r.produkUtama || '-'],
            ['Kegiatan Usaha', r.kegiatanUsaha || '-'],
            ['Tanaman 1 Tahun', r.tanamanSetahun || '-'],
            ['Pekerja Keluarga', r.pekerjaDalamKeluarga || 0],
            ['Pekerja Non Keluarga', r.pekerjaNonKeluarga || 0],
            ['Pengeluaran Gaji/Bln', r.pengeluaranGaji || '-'],
            ['Modal Produksi/Thn', r.modalProduksi || '-'],
            ['Keuntungan/Thn', r.keuntungan || '-']
          ]) : this.detailBlock('BLOK II - KETERANGAN PEKERJAAN', [
            ['Pendapatan Gaji/Bln', r.pendapatanGaji || '-'],
            ['Memiliki Tunjangan', r.memilikiTunjangan ? 'Ya' : 'Tidak'],
            ...(r.memilikiTunjangan ? [['Nominal Tunjangan', r.nominalTunjangan || '-']] : [])
          ])}

          ${this.detailBlock('BLOK III - PENDIDIKAN & SOSIAL EKONOMI', [
            ['Ada Anak Sekolah', r.adaAnakSekolah ? 'Ya' : 'Tidak'],
            ['Pekerjaan Ibu', r.pekerjaanIbu || '-'],
            ['Penghasilan Ibu', r.penghasilanIbu || '-'],
            ['Pekerjaan Anak', r.pekerjaanAnak || '-'],
            ['Penghasilan Anak', r.penghasilanAnak || '-'],
            ['Memiliki Rekening', r.memilikiRekening ? 'Ya' : 'Tidak'],
            ['Riwayat Penyakit', r.riwayatPenyakit ? 'Ya' : 'Tidak'],
            ...(r.riwayatPenyakit ? [['Jenis Penyakit', r.jenisPenyakit || '-']] : [])
          ])}

          ${this.detailBlock('BLOK IV - PERUMAHAN & ASET', [
            ['Status Rumah', r.statusRumah || '-'],
            ['Bukti Kepemilikan', r.buktiKepemilikan || '-'],
            ['Luas Rumah', r.luasRumah ? r.luasRumah + ' m²' : '-'],
            ['Meteran Listrik', r.gunakanMeteranListrik ? 'Ya' : 'Tidak'],
            ...(r.gunakanMeteranListrik ? [['Nomor Meteran', r.nomorMeteran || '-']] : []),
            ['Pengeluaran Listrik/Bln', r.pengeluaranListrik || '-'],
            ['Pengeluaran Makan/Bln', r.pengeluaranMakan || '-'],
            ['Pengeluaran Non Makan/Bln', r.pengeluaranNonMakan || '-'],
            ['Memiliki Emas', r.memilikiEmas ? 'Ya' : 'Tidak'],
            ...(Array.isArray(r.aset) && r.aset.length ? [['Aset', r.aset.map(a => `${a.nama} (${a.jumlah||1})`).join(', ')]] : [])
          ])}

          ${r.catatanPetugas ? `
            ${this.detailBlock('📝 CATATAN PETUGAS', [
              ['Catatan', r.catatanPetugas],
              ['Tingkat Keyakinan', r.tingkatKeyakinan || '-']
            ])}
          ` : ''}

          <!-- Divider bottom -->
          <div style="height:8px"></div>
        </div>
      `;
    } catch (e) {
      container.innerHTML = `<div class="page-inner">${this.emptyState('⚠️', 'Data tidak ditemukan', e.message, `<button class="btn btn-primary mt-16" onclick="APP.navigateTo('list')">Kembali ke Daftar</button>`)}</div>`;
    }
  },

  detailBlock(title, rows) {
    return `
      <div class="card detail-block">
        <div class="detail-section-title">${title}</div>
        ${rows.map(([label, val]) => `
          <div class="detail-row">
            <span class="detail-label">${label}</span>
            <span class="detail-value">${val || '-'}</span>
          </div>
        `).join('')}
      </div>
    `;
  },

  // ========== BACKUP PAGE ==========
  async renderBackup() {
    this.setPageTitle('Backup & Restore', '');
    const container = document.getElementById('page-content');
    const stats = await DB.getStats();
    const quota = await UTILS.checkStorageQuota();
    const dailyLog = UTILS.getDailyLog();
    const logEntries = Object.entries(dailyLog).sort().reverse().slice(0, 7);

    container.innerHTML = `
      <div class="page-inner">
        <!-- Header Stats -->
        <div class="card backup-info">
          <div class="backup-stat">
            <span class="backup-num">${stats.total}</span>
            <span class="backup-lbl">Total Data</span>
          </div>
          <div class="backup-stat">
            <span class="backup-num">${stats.sudahFASIH}</span>
            <span class="backup-lbl">Sudah FASIH</span>
          </div>
          <div class="backup-stat">
            <span class="backup-num">${stats.progressPersen}%</span>
            <span class="backup-lbl">Progress</span>
          </div>
        </div>

        <!-- Progress bar -->
        <div class="card" style="padding:12px 16px">
          <div class="progress-header">
            <span style="font-size:13px;font-weight:600;color:#374151">Progress Keseluruhan</span>
            <span style="font-size:13px;font-weight:700;color:#16a34a">${stats.total}/${stats.totalTarget}</span>
          </div>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width:${stats.progressPersen}%"></div>
          </div>
        </div>

        <!-- Storage Info -->
        ${quota ? `
        <div class="storage-info-bar">
          <span class="storage-icon">💾</span>
          <div class="storage-text">
            <span>Penyimpanan: <strong>${quota.usedMB} MB</strong> dari ${quota.totalMB} MB</span>
          </div>
          <div class="storage-bar-mini">
            <div class="storage-bar-fill" style="width:${quota.pct}%;background:${quota.pct>80?'#ef4444':quota.pct>60?'#d97706':'#16a34a'}"></div>
          </div>
        </div>
        ` : ''}

        <!-- Daily Log (mini chart) -->
        ${logEntries.length > 0 ? `
        <div class="card section-card">
          <div class="section-card-header">📅 Log Harian (7 Hari Terakhir)</div>
          <div class="daily-log-list">
            ${logEntries.map(([date, count]) => {
              const max = Math.max(...logEntries.map(([,c]) => c), 1);
              const pct = Math.round((count / max) * 100);
              const label = new Date(date + 'T00:00:00').toLocaleDateString('id-ID', { weekday:'short', day:'numeric', month:'short' });
              return `
                <div class="daily-log-row">
                  <span class="daily-log-date">${label}</span>
                  <div class="daily-log-bar-wrap">
                    <div class="daily-log-bar" style="width:${pct}%"></div>
                  </div>
                  <span class="daily-log-count">${count}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        ` : ''}

        <!-- Export Section -->
        <div class="backup-section">
          <h3 class="backup-section-title">📤 Ekspor Data</h3>

          <button class="backup-btn" onclick="EXPORT.exportJSON()">
            <div class="backup-btn-icon">📦</div>
            <div class="backup-btn-content">
              <div class="backup-btn-title">Backup JSON</div>
              <div class="backup-btn-desc">Simpan semua data ke file JSON untuk backup</div>
            </div>
            <div class="backup-btn-arrow">→</div>
          </button>

          <button class="backup-btn" onclick="EXPORT.exportExcel()">
            <div class="backup-btn-icon">📊</div>
            <div class="backup-btn-content">
              <div class="backup-btn-title">Export Excel (.xlsx)</div>
              <div class="backup-btn-desc">Data lengkap dalam format spreadsheet</div>
            </div>
            <div class="backup-btn-arrow">→</div>
          </button>

          <button class="backup-btn" onclick="EXPORT.exportPDF()">
            <div class="backup-btn-icon">📄</div>
            <div class="backup-btn-content">
              <div class="backup-btn-title">Export PDF Laporan</div>
              <div class="backup-btn-desc">Ringkasan dan daftar responden dalam PDF</div>
            </div>
            <div class="backup-btn-arrow">→</div>
          </button>

          <button class="backup-btn" onclick="UTILS.shareViaWhatsApp('summary')">
            <div class="backup-btn-icon">💬</div>
            <div class="backup-btn-content">
              <div class="backup-btn-title">Kirim ke WhatsApp</div>
              <div class="backup-btn-desc">Bagikan ringkasan progress ke koordinator</div>
            </div>
            <div class="backup-btn-arrow">→</div>
          </button>
        </div>

        <!-- Import Section -->
        <div class="backup-section">
          <h3 class="backup-section-title">📥 Impor Data</h3>

          <button class="backup-btn" onclick="document.getElementById('import-file').click()">
            <div class="backup-btn-icon">📂</div>
            <div class="backup-btn-content">
              <div class="backup-btn-title">Import dari JSON</div>
              <div class="backup-btn-desc">Pulihkan data dari file backup JSON</div>
            </div>
            <div class="backup-btn-arrow">→</div>
          </button>
          <input type="file" id="import-file" accept=".json" class="hidden" onchange="APP.handleImportFile(event)">
        </div>

        <!-- Management Section -->
        <div class="backup-section">
          <h3 class="backup-section-title">⚙️ Manajemen Aplikasi</h3>

          <button class="backup-btn" id="btn-install-pwa" onclick="PWA.promptInstall()">
            <div class="backup-btn-icon">📲</div>
            <div class="backup-btn-content">
              <div class="backup-btn-title">Install Aplikasi</div>
              <div class="backup-btn-desc">Pasang ke layar utama ponsel Android/iPhone</div>
            </div>
            <div class="backup-btn-arrow">→</div>
          </button>

          <button class="backup-btn" onclick="UTILS.markAllTodayAsFASIH()">
            <div class="backup-btn-icon">✅</div>
            <div class="backup-btn-content">
              <div class="backup-btn-title">Tandai Semua Hari Ini → FASIH</div>
              <div class="backup-btn-desc">Semua data hari ini diubah jadi "Sudah Input FASIH"</div>
            </div>
            <div class="backup-btn-arrow">→</div>
          </button>

          <button class="backup-btn" onclick="UTILS.showSeedDialog()">
            <div class="backup-btn-icon">🧪</div>
            <div class="backup-btn-content">
              <div class="backup-btn-title">Buat Data Demo</div>
              <div class="backup-btn-desc">Isi contoh data untuk uji coba fitur aplikasi</div>
            </div>
            <div class="backup-btn-arrow">→</div>
          </button>

          <button class="backup-btn danger" onclick="APP.resetAllData()">
            <div class="backup-btn-icon">🗑️</div>
            <div class="backup-btn-content">
              <div class="backup-btn-title">Reset Semua Data</div>
              <div class="backup-btn-desc" style="color:#ef4444">Hapus semua data responden. Tidak bisa dikembalikan!</div>
            </div>
            <div class="backup-btn-arrow">→</div>
          </button>
        </div>

        <div class="backup-info-note">
          <p>ℹ️ Data tersimpan secara <strong>offline</strong> di perangkat Anda. Lakukan backup JSON secara rutin.</p>
          <p class="mt-8">🕐 Terakhir backup: <strong>${localStorage.getItem('lastBackupDate') || 'Belum pernah'}</strong></p>
        </div>
      </div>
    `;

    // Update daily log async
    UTILS.updateDailyLog().catch(()=>{});
  },

  // ========== SETTINGS PAGE ==========
  async renderSettings() {
    this.setPageTitle('Pengaturan', '');
    const container = document.getElementById('page-content');
    const settings = await DB.getAllSettings();

    container.innerHTML = `
      <div class="page-inner">
        <div class="card">
          <h3 class="settings-section-title">👤 Identitas Petugas</h3>
          <div class="form-group">
            <label class="form-label">Nama Petugas <span class="required">*</span></label>
            <input type="text" id="s-namaPetugas" class="form-input" value="${settings.namaPetugas || ''}" placeholder="Masukkan nama petugas">
          </div>
          <div class="form-group">
            <label class="form-label">NIP / Kode Petugas</label>
            <input type="text" id="s-nip" class="form-input" value="${settings.nip || ''}" placeholder="NIP atau kode petugas">
          </div>
          <div class="form-group">
            <label class="form-label">Wilayah Tugas <span class="required">*</span></label>
            <input type="text" id="s-wilayah" class="form-input" value="${settings.wilayah || ''}" placeholder="Nama desa/kelurahan/kecamatan">
          </div>
          <div class="form-group">
            <label class="form-label">Satuan Tugas / Tim</label>
            <input type="text" id="s-satuan" class="form-input" value="${settings.satuan || ''}" placeholder="Nama satuan atau tim">
          </div>
        </div>

        <div class="card">
          <h3 class="settings-section-title">🎯 Target Pendataan</h3>
          <div class="form-group">
            <label class="form-label">Target Total Responden <span class="required">*</span></label>
            <input type="number" id="s-targetTotal" class="form-input" value="${settings.targetTotal || 100}" min="1" max="99999">
          </div>
          <div class="form-group">
            <label class="form-label">Target Harian</label>
            <input type="number" id="s-targetHarian" class="form-input" value="${settings.targetHarian || 10}" min="1" max="1000">
          </div>
          <div class="form-group">
            <label class="form-label">Tanggal Mulai Pendataan</label>
            <input type="date" id="s-tanggalMulai" class="form-input" value="${settings.tanggalMulai || ''}">
          </div>
        </div>

        <div class="card">
          <h3 class="settings-section-title">ℹ️ Tentang Aplikasi</h3>
          <div class="about-row"><span>Nama Aplikasi</span><span>Asisten Lapangan SE2026</span></div>
          <div class="about-row"><span>Versi</span><span>1.0.0</span></div>
          <div class="about-row"><span>Sensus</span><span>Ekonomi 2026</span></div>
          <div class="about-row"><span>BPS-RI</span><span>Badan Pusat Statistik</span></div>
        </div>

        <button class="btn btn-primary w-full mt-16" onclick="APP.saveSettings()">💾 Simpan Pengaturan</button>
      </div>
    `;
  }
};
