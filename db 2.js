// db.js - IndexedDB Database Layer for SE2026
// Handles all persistent storage operations offline

const DB = {
  name: 'SE2026_DB',
  version: 1,
  instance: null,

  // ========== INITIALIZATION ==========
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.name, this.version);

      request.onerror = () => {
        console.error('[DB] Failed to open:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.instance = request.result;
        console.log('[DB] Opened successfully');

        // Handle unexpected close
        this.instance.onversionchange = () => {
          this.instance.close();
          alert('Database diperbarui. Harap refresh halaman.');
        };
        resolve(this.instance);
      };

      request.onupgradeneeded = event => {
        const db = event.target.result;
        console.log('[DB] Upgrading schema...');

        // === Respondents Store ===
        if (!db.objectStoreNames.contains('respondents')) {
          const store = db.createObjectStore('respondents', { keyPath: 'id' });
          store.createIndex('by_nama', 'namaKK', { unique: false });
          store.createIndex('by_tanggal', 'tanggalPendataan', { unique: false });
          store.createIndex('by_fasih', 'statusFASIH', { unique: false });
          store.createIndex('by_usaha', 'memilikiUsaha', { unique: false });
          store.createIndex('by_created', 'createdAt', { unique: false });
          console.log('[DB] Created respondents store');
        }

        // === Settings Store ===
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
          console.log('[DB] Created settings store');
        }

        // === Drafts Store ===
        if (!db.objectStoreNames.contains('drafts')) {
          db.createObjectStore('drafts', { keyPath: 'key' });
          console.log('[DB] Created drafts store');
        }

        // === Counters Store ===
        if (!db.objectStoreNames.contains('counters')) {
          db.createObjectStore('counters', { keyPath: 'key' });
          console.log('[DB] Created counters store');
        }
      };
    });
  },

  // ========== GENERIC HELPERS ==========
  _tx(storeName, mode = 'readonly') {
    return this.instance.transaction(storeName, mode);
  },

  _store(storeName, mode = 'readonly') {
    return this._tx(storeName, mode).objectStore(storeName);
  },

  _wrap(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  async getAll(storeName) {
    return this._wrap(this._store(storeName).getAll());
  },

  async get(storeName, key) {
    return this._wrap(this._store(storeName).get(key));
  },

  async put(storeName, data) {
    return this._wrap(this._store(storeName, 'readwrite').put(data));
  },

  async delete(storeName, key) {
    return this._wrap(this._store(storeName, 'readwrite').delete(key));
  },

  async count(storeName) {
    return this._wrap(this._store(storeName).count());
  },

  async clear(storeName) {
    return this._wrap(this._store(storeName, 'readwrite').clear());
  },

  // ========== ID GENERATION ==========
  async generateId() {
    // Use counter store for reliable sequential IDs
    try {
      const counter = await this.get('counters', 'respondent_seq');
      const next = counter ? counter.value + 1 : 1;
      await this.put('counters', { key: 'respondent_seq', value: next });
      return `SE2026-${String(next).padStart(4, '0')}`;
    } catch {
      // Fallback: scan existing records
      const all = await this.getAll('respondents');
      if (!all.length) {
        await this.put('counters', { key: 'respondent_seq', value: 1 });
        return 'SE2026-0001';
      }
      const max = Math.max(...all.map(r => {
        const n = parseInt(r.id.replace('SE2026-', ''), 10);
        return isNaN(n) ? 0 : n;
      }));
      const next = max + 1;
      await this.put('counters', { key: 'respondent_seq', value: next });
      return `SE2026-${String(next).padStart(4, '0')}`;
    }
  },

  // ========== RESPONDENTS CRUD ==========
  async saveRespondent(data) {
    const now = new Date().toISOString();

    if (!data.id) {
      // New record
      data.id = await this.generateId();
      data.createdAt = now;
      data.statusFASIH = data.statusFASIH || 'belum';
    }
    data.updatedAt = now;

    await this.put('respondents', data);
    return data;
  },

  async getRespondent(id) {
    const r = await this.get('respondents', id);
    if (!r) throw new Error(`Responden ${id} tidak ditemukan`);
    return r;
  },

  async getAllRespondents() {
    return this.getAll('respondents');
  },

  async deleteRespondent(id) {
    return this.delete('respondents', id);
  },

  async updateFASIH(id, status) {
    const r = await this.getRespondent(id);
    r.statusFASIH = status;
    r.updatedAt = new Date().toISOString();
    return this.put('respondents', r);
  },

  // ========== SEARCH & FILTER ==========
  async searchRespondents(query = '', filters = {}) {
    const all = await this.getAllRespondents();
    let result = all;

    // Text search
    if (query && query.trim()) {
      const q = query.toLowerCase().trim();
      result = result.filter(r =>
        (r.namaKK || '').toLowerCase().includes(q) ||
        (r.id || '').toLowerCase().includes(q) ||
        (r.alamat || '').toLowerCase().includes(q) ||
        (r.noWA || '').includes(q)
      );
    }

    // Filter by status FASIH
    if (filters.fasih && filters.fasih !== 'all') {
      result = result.filter(r => r.statusFASIH === filters.fasih);
    }

    // Filter by usaha
    if (filters.usaha !== undefined && filters.usaha !== 'all') {
      const hasUsaha = filters.usaha === 'ya';
      result = result.filter(r => !!r.memilikiUsaha === hasUsaha);
    }

    // Filter by date
    if (filters.tanggal) {
      result = result.filter(r => r.tanggalPendataan === filters.tanggal);
    }

    // Sort by latest first (by createdAt)
    result.sort((a, b) => {
      const da = new Date(b.createdAt || 0);
      const db2 = new Date(a.createdAt || 0);
      return da - db2;
    });

    return result;
  },

  // ========== STATISTICS ==========
  async getStats() {
    const all = await this.getAllRespondents();
    const settings = await this.getAllSettings();
    const today = new Date().toISOString().split('T')[0];

    const totalTarget = parseInt(settings.targetTotal || 100);
    const total = all.length;
    const sudahFASIH = all.filter(r => r.statusFASIH === 'sudah').length;
    const belumFASIH = all.filter(r => r.statusFASIH !== 'sudah').length;
    const memilikiUsaha = all.filter(r => r.memilikiUsaha === true || r.memilikiUsaha === 'true').length;
    const tidakUsaha = total - memilikiUsaha;
    const hari_ini = all.filter(r => r.tanggalPendataan === today).length;

    // Total anggota keluarga
    let totalAnggota = 0;
    all.forEach(r => {
      totalAnggota += parseInt(r.jumlahAnggotaKeluarga || 1);
    });

    // Distribusi jenis usaha
    const jenisUsahaMap = {};
    all.forEach(r => {
      if (r.memilikiUsaha && Array.isArray(r.jenisUsaha)) {
        r.jenisUsaha.forEach(j => {
          jenisUsahaMap[j] = (jenisUsahaMap[j] || 0) + 1;
        });
      }
    });

    // Distribusi pekerjaan non usaha
    const pekerjaanMap = {};
    all.forEach(r => {
      if (!r.memilikiUsaha && r.pekerjaanUtama) {
        const p = r.pekerjaanUtama === 'lainnya' ? (r.pekerjaanLainnya || 'Lainnya') : r.pekerjaanUtama;
        pekerjaanMap[p] = (pekerjaanMap[p] || 0) + 1;
      }
    });

    // Petani stats
    const petani = all.filter(r =>
      r.memilikiUsaha && Array.isArray(r.jenisUsaha) && r.jenisUsaha.includes('petani')
    );
    const petaniStats = {
      jumlah: petani.length,
      totalLahan: petani.reduce((s, r) => s + (parseFloat(r.luasLahan) || 0), 0),
      statusLahan: {}
    };
    if (petaniStats.jumlah > 0) {
      petaniStats.rataLahan = (petaniStats.totalLahan / petaniStats.jumlah).toFixed(2);
      petani.forEach(r => {
        const sl = r.statusLahan || 'Tidak diketahui';
        petaniStats.statusLahan[sl] = (petaniStats.statusLahan[sl] || 0) + 1;
      });
    }

    // Daily progress
    const targetHarian = parseInt(settings.targetHarian || 10);
    const sisaTarget = Math.max(0, totalTarget - total);
    const hariKerja = sisaTarget > 0 && targetHarian > 0 ? Math.ceil(sisaTarget / targetHarian) : 0;

    return {
      totalTarget,
      total,
      sudahFASIH,
      belumFASIH,
      memilikiUsaha,
      tidakUsaha,
      totalAnggota,
      hari_ini,
      targetHarian,
      sisaTarget,
      hariKerja,
      jenisUsahaMap,
      pekerjaanMap,
      petaniStats,
      progressPersen: totalTarget > 0 ? Math.min(100, Math.round((total / totalTarget) * 100)) : 0
    };
  },

  // ========== SETTINGS ==========
  async getSetting(key, defaultValue = null) {
    try {
      const result = await this.get('settings', key);
      return result ? result.value : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  async setSetting(key, value) {
    return this.put('settings', { key, value });
  },

  async getAllSettings() {
    const all = await this.getAll('settings');
    const map = {};
    all.forEach(s => { map[s.key] = s.value; });
    return map;
  },

  async saveSettings(settings) {
    const promises = Object.entries(settings).map(([k, v]) => this.setSetting(k, v));
    return Promise.all(promises);
  },

  // ========== DRAFT ==========
  async saveDraft(data) {
    return this.put('drafts', {
      key: 'current_form',
      data,
      savedAt: new Date().toISOString()
    });
  },

  async getDraft() {
    return this.get('drafts', 'current_form');
  },

  async clearDraft() {
    return this.delete('drafts', 'current_form');
  },

  // ========== BACKUP & RESTORE ==========
  async exportAllData() {
    const [respondents, settingsArr] = await Promise.all([
      this.getAll('respondents'),
      this.getAll('settings')
    ]);

    const settings = {};
    settingsArr.forEach(s => { settings[s.key] = s.value; });

    return {
      version: '1.0',
      app: 'SE2026',
      exportedAt: new Date().toISOString(),
      totalRecords: respondents.length,
      settings,
      respondents
    };
  },

  async importData(jsonData, mode = 'merge') {
    if (!jsonData || !jsonData.respondents) {
      throw new Error('Format data tidak valid');
    }

    if (mode === 'replace') {
      await this.clear('respondents');
      await this.clear('counters');
    }

    let imported = 0;
    let skipped = 0;

    for (const r of jsonData.respondents) {
      try {
        if (!r.id) {
          r.id = await this.generateId();
        }
        if (mode === 'merge') {
          const existing = await this.get('respondents', r.id);
          if (existing) {
            skipped++;
            continue;
          }
        }
        await this.put('respondents', r);
        imported++;
      } catch (e) {
        console.error('[DB] Import error for', r.id, e);
        skipped++;
      }
    }

    // Recalculate counter
    const all = await this.getAllRespondents();
    if (all.length > 0) {
      const max = Math.max(...all.map(r => {
        const n = parseInt(r.id.replace('SE2026-', ''), 10);
        return isNaN(n) ? 0 : n;
      }));
      await this.put('counters', { key: 'respondent_seq', value: max });
    }

    // Import settings too if present
    if (jsonData.settings && mode === 'replace') {
      for (const [k, v] of Object.entries(jsonData.settings)) {
        await this.setSetting(k, v);
      }
    }

    return { imported, skipped };
  }
};
