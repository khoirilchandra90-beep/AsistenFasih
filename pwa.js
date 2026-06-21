// pwa.js - PWA Registration & Install Prompt Handler

const PWA = {
  deferredPrompt: null,
  swRegistration: null,

  async init() {
    await this.registerServiceWorker();
    this.setupInstallPrompt();
    this.detectStandalone();
  },

  async registerServiceWorker() {
    if (!('serviceWorker' in navigator)) {
      console.warn('[PWA] Service Worker not supported');
      return;
    }

    try {
      this.swRegistration = await navigator.serviceWorker.register('./service-worker.js', {
        scope: './'
      });
      console.log('[PWA] SW registered:', this.swRegistration.scope);

      // Check for updates
      this.swRegistration.addEventListener('updatefound', () => {
        const newWorker = this.swRegistration.installing;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            this.showUpdateAvailable();
          }
        });
      });

      // Listen for controller change (new SW activated)
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('[PWA] New SW controller activated');
      });

    } catch (err) {
      console.error('[PWA] SW registration failed:', err);
    }
  },

  setupInstallPrompt() {
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallButton();
    });

    window.addEventListener('appinstalled', () => {
      console.log('[PWA] App installed');
      this.deferredPrompt = null;
      this.hideInstallButton();
      if (window.UI) UI.showToast('Aplikasi berhasil diinstall! 🎉', 'success');
    });
  },

  async promptInstall() {
    if (!this.deferredPrompt) {
      UI.showToast('Gunakan browser Chrome atau Safari untuk menginstall aplikasi', 'info');
      return;
    }
    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    console.log('[PWA] Install prompt outcome:', outcome);
    this.deferredPrompt = null;
    if (outcome === 'accepted') {
      UI.showToast('Menginstall aplikasi...', 'success');
    }
  },

  showInstallButton() {
    const btn = document.getElementById('btn-install-pwa');
    if (btn) btn.classList.remove('hidden');
  },

  hideInstallButton() {
    const btn = document.getElementById('btn-install-pwa');
    if (btn) btn.classList.add('hidden');
  },

  detectStandalone() {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;

    if (isStandalone) {
      document.body.classList.add('pwa-standalone');
      console.log('[PWA] Running in standalone mode');
    }
  },

  showUpdateAvailable() {
    const updateBanner = document.createElement('div');
    updateBanner.id = 'update-banner';
    updateBanner.innerHTML = `
      <div class="update-banner">
        <span>🔄 Update tersedia</span>
        <button onclick="PWA.applyUpdate()" class="btn-update">Perbarui</button>
      </div>
    `;
    document.body.prepend(updateBanner);
  },

  applyUpdate() {
    if (this.swRegistration && this.swRegistration.waiting) {
      this.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
    window.location.reload();
  },

  async checkOnlineStatus() {
    const indicator = document.getElementById('online-indicator');
    if (!indicator) return;

    const updateStatus = () => {
      if (navigator.onLine) {
        indicator.textContent = '';
        indicator.className = 'online-badge online';
      } else {
        indicator.textContent = '📵 Offline';
        indicator.className = 'online-badge offline';
      }
    };

    updateStatus();
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
  }
};
