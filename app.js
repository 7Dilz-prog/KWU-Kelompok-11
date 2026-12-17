(() => {
  'use strict';

  /* =========================================================
     CONSTANTS & CATALOG METADATA (UI Display)
     ========================================================= */
  const WASTE_CATEGORIES = {
    kardus: {
      id: 'kardus',
      name: 'Kardus',
      shortDesc: 'Dus paket, karton tebal kering & dilipat rapi',
      pointRate: 1500,
      buyerRate: 2200,
      icon: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`
    },
    plastik: {
      id: 'plastik',
      name: 'Botol Plastik PET',
      shortDesc: 'Botol air mineral & minuman kosong tanpa cairan',
      pointRate: 2000,
      buyerRate: 3200,
      icon: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2h4"/><path d="M10 2v3l-2 2.5V20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V7.5L14 5V2"/><path d="M8 12h8"/></svg>`
    },
    kertas: {
      id: 'kertas',
      name: 'Kertas HVS Bekas',
      shortDesc: 'Print tugas, catatan kuliah & buku tanpa kawat',
      pointRate: 1800,
      buyerRate: 2700,
      icon: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`
    }
  };

  const FACULTIES = {
    teknik: { id: 'teknik', short: 'Teknik', name: 'Fakultas Teknik', members: 142 },
    feb: { id: 'feb', short: 'FEB', name: 'Fakultas Ekonomi & Bisnis', members: 128 },
    fikom: { id: 'fikom', short: 'Ilmu Komunikasi', name: 'Fakultas Ilmu Komunikasi', members: 96 },
    hukum: { id: 'hukum', short: 'Hukum', name: 'Fakultas Hukum', members: 84 },
    fasilkom: { id: 'fasilkom', short: 'Ilmu Komputer', name: 'Fakultas Ilmu Komputer', members: 79 }
  };

  const REWARD_CATALOG = [
    {
      id: 'knt-makan-5k',
      category: 'kantin',
      categoryLabel: 'Kantin Kampus',
      name: 'Voucher Makan Rp5.000',
      merchant: 'Berlaku di seluruh tenant Kantin Utama',
      cost: 5000,
      prefix: 'KNT'
    },
    {
      id: 'knt-esteh-2k',
      category: 'kantin',
      categoryLabel: 'Kantin Kampus',
      name: 'Gratis Es Teh / Kopi',
      merchant: 'Tenant Minuman Bu Sari & Kedai Pojok',
      cost: 2000,
      prefix: 'MIN'
    },
    {
      id: 'knt-geprek-8k',
      category: 'kantin',
      categoryLabel: 'Kantin Kampus',
      name: 'Paket Nasi Ayam Geprek',
      merchant: 'Kantin Teknik & Kantin Utama',
      cost: 8500,
      prefix: 'GPK'
    },
    {
      id: 'fkp-print-10',
      category: 'fotokopi',
      categoryLabel: 'Fotokopi & Print',
      name: 'Gratis Print / Fotokopi 10 Lembar',
      merchant: 'Fotokopi FEB & Sentra Print Gerbang',
      cost: 2500,
      prefix: 'PRT'
    },
    {
      id: 'fkp-jilid-4k',
      category: 'fotokopi',
      categoryLabel: 'Fotokopi & Print',
      name: 'Jilid Softcover / Print Warna 5 Lbr',
      merchant: 'Fotokopi FEB (Gedung B Lt. 1)',
      cost: 4000,
      prefix: 'JLD'
    },
    {
      id: 'ew-gopay-10k',
      category: 'ewallet',
      categoryLabel: 'E-Wallet',
      name: 'Saldo GoPay Rp10.000',
      merchant: 'Transfer instan ke nomor terdaftar',
      cost: 10000,
      prefix: 'GPY'
    },
    {
      id: 'ew-dana-10k',
      category: 'ewallet',
      categoryLabel: 'E-Wallet',
      name: 'Saldo DANA Rp10.000',
      merchant: 'Bebas biaya admin, cair otomatis',
      cost: 10000,
      prefix: 'DNA'
    },
    {
      id: 'ew-spay-10k',
      category: 'ewallet',
      categoryLabel: 'E-Wallet',
      name: 'Saldo ShopeePay Rp10.000',
      merchant: 'Proses otomatis maks. 1 menit',
      cost: 10000,
      prefix: 'SPY'
    }
  ];

  const MISSIONS = [
    {
      id: 'weekly-5kg',
      title: 'Setor 5 kg Minggu Ini',
      desc: 'Kumpulkan total 5 kg sampah kering di pos kampus mana saja.',
      target: 5.0,
      unit: 'kg',
      bonus: 500,
      getProgress: (st) => st.user.weeklyKg
    },
    {
      id: 'three-types',
      title: 'Pilah 3 Jenis Sampah Berbeda',
      desc: 'Setor Kardus, Botol Plastik PET, dan Kertas HVS minimal sekali.',
      target: 3,
      unit: 'jenis',
      bonus: 300,
      getProgress: (st) => st.user.depositedCategories.length
    },
    {
      id: 'local-merchant',
      title: 'Dukung Merchant Kampus',
      desc: 'Tukar minimal 1 voucher Kantin Kampus atau Fotokopi & Print.',
      target: 1,
      unit: 'voucher',
      bonus: 200,
      getProgress: (st) => st.user.merchantRedemptionsCount
    }
  ];

  /* =========================================================
     CLIENT STATE (Synced from SQLite Backend)
     ========================================================= */
  let state = {
    isLoggedIn: false,
    mode: 'student',
    activeTab: 'beranda',
    rewardFilter: 'all',
    user: null,
    facultyKg: {},
    facultyMembers: {},
    scheduledDeposits: [],
    vouchers: [],
    studentTransactions: [],
    adminData: null
  };

  let activeVoucherInModal = null;
  let isWeighingBusy = false;

  function isAdminAccount() {
    return Boolean(state.user && state.user.role === 'admin');
  }

  function applyServerPayload(payload, preferredMode = null) {
    if (!payload || !payload.authenticated || !payload.state) {
      state.isLoggedIn = false;
      state.user = null;
      state.adminData = null;
      state.mode = 'student';
      return;
    }

    const srv = payload.state;
    const isAdmin = srv.user.role === 'admin';

    state.isLoggedIn = true;
    state.user = srv.user;
    state.facultyKg = srv.facultyKg || {};
    state.facultyMembers = srv.facultyMembers || {};
    state.scheduledDeposits = srv.scheduledDeposits || [];
    state.vouchers = srv.vouchers || [];
    state.studentTransactions = srv.studentTransactions || [];
    state.adminData = isAdmin ? (payload.adminData || { students: [], posLedger: [] }) : null;

    if (!isAdmin) {
      state.mode = 'student';
    } else if (preferredMode === 'admin' || preferredMode === 'student') {
      state.mode = preferredMode;
    }
  }

  /* =========================================================
     API CLIENT HELPER
     ========================================================= */
  async function apiRequest(url, options = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Permintaan gagal (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  /* =========================================================
     FORMATTERS & VISUAL GENERATORS
     ========================================================= */
  const numFmt = new Intl.NumberFormat('id-ID');
  const kgFmt = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const scaleFmt = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function formatNumber(n) {
    return numFmt.format(Math.round(n));
  }

  function formatRupiah(n) {
    return `Rp${formatNumber(n)}`;
  }

  function formatKg(n) {
    return `${kgFmt.format(n)} kg`;
  }

  function getInitials(name) {
    const parts = (name || 'SP').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function generateQrSvg(seedText) {
    const size = 21;
    const grid = Array.from({ length: size }, () => Array(size).fill(null));

    function drawFinder(ox, oy) {
      for (let y = -1; y <= 7; y++) {
        for (let x = -1; x <= 7; x++) {
          const gx = ox + x;
          const gy = oy + y;
          if (gx < 0 || gy < 0 || gx >= size || gy >= size) continue;
          if (x === -1 || x === 7 || y === -1 || y === 7) {
            grid[gy][gx] = 0;
          } else {
            const onOuter = x === 0 || x === 6 || y === 0 || y === 6;
            const onInner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
            grid[gy][gx] = (onOuter || onInner) ? 1 : 0;
          }
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(size - 7, 0);
    drawFinder(0, size - 7);

    for (let i = 8; i < size - 8; i++) {
      grid[6][i] = i % 2 === 0 ? 1 : 0;
      grid[i][6] = i % 2 === 0 ? 1 : 0;
    }

    let h = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      h ^= seedText.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    let rng = h >>> 0 || 1337;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (grid[y][x] !== null) continue;
        rng ^= rng << 13;
        rng ^= rng >>> 17;
        rng ^= rng << 5;
        grid[y][x] = (rng >>> 0) % 100 < 48 ? 1 : 0;
      }
    }

    let rects = '';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (grid[y][x] === 1) {
          rects += `<rect x="${x + 1}" y="${y + 1}" width="1" height="1" rx="0.12" fill="#14221B"/>`;
        }
      }
    }

    return `<svg viewBox="0 0 ${size + 2} ${size + 2}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="QR Code ${escapeHtml(seedText)}">
      <rect width="${size + 2}" height="${size + 2}" fill="#FFFFFF"/>
      ${rects}
    </svg>`;
  }

  function generateBarcodeSvg(code) {
    let x = 2;
    let bars = '';
    for (let i = 0; i < code.length; i++) {
      const charCode = code.charCodeAt(i);
      for (let b = 0; b < 5; b++) {
        const bit = (charCode >> b) & 1;
        const w = bit ? 3 : 1.5;
        if (b % 2 === 0) {
          bars += `<rect x="${x}" y="0" width="${w}" height="36" fill="#14221B"/>`;
        }
        x += w + 1.5;
      }
    }
    return `<svg viewBox="0 0 ${Math.ceil(x + 2)} 36" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${bars}</svg>`;
  }

  /* =========================================================
     TOAST NOTIFICATIONS
     ========================================================= */
  function showToast({ title, message = '', variant = 'default', actionLabel = '', onAction = null, duration = 3600 }) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    container.innerHTML = '';

    const toast = document.createElement('div');
    toast.className = `toast ${variant !== 'default' ? `toast--${variant}` : ''}`;

    const iconSvg = variant === 'error'
      ? `<svg class="toast-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`
      : `<svg class="toast-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;

    toast.innerHTML = `
      ${iconSvg}
      <div class="toast-content">
        <strong>${escapeHtml(title)}</strong>
        ${message ? `<p>${escapeHtml(message)}</p>` : ''}
      </div>
      <button type="button" class="toast-close" aria-label="Tutup notifikasi">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;

    const dismiss = () => {
      if (!toast.isConnected) return;
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
      window.setTimeout(() => toast.remove(), 190);
    };

    toast.querySelector('.toast-close').addEventListener('click', dismiss);

    if (actionLabel && typeof onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action';
      btn.textContent = actionLabel;
      btn.addEventListener('click', () => {
        onAction();
        toast.remove();
      });
      toast.querySelector('.toast-content').appendChild(btn);
    }

    container.appendChild(toast);
    window.setTimeout(dismiss, duration);
  }

  /* =========================================================
     CORE DOMAIN ACTIONS (API -> SQLite)
     ========================================================= */
  function runWeighingSimulation({ category = 'kardus', weight = 2.0, dropPoint = 'Pos Kantin Utama', scheduleIdToRemove = null }) {
    if (isWeighingBusy || !state.isLoggedIn) return;
    isWeighingBusy = true;

    closeModal('qr-modal');

    const cat = WASTE_CATEGORIES[category] || WASTE_CATEGORIES.kardus;
    const modal = document.getElementById('weighing-modal');
    const titleEl = document.getElementById('weighing-status-title');
    const subEl = document.getElementById('weighing-status-sub');
    const counterEl = document.getElementById('weighing-counter');
    const barEl = document.getElementById('weighing-progress-bar');

    titleEl.textContent = 'Menimbang di Pos...';
    subEl.textContent = `${dropPoint} · Kategori ${cat.name}`;
    counterEl.textContent = '0,00 kg';
    barEl.style.width = '0%';
    modal.classList.remove('is-hidden');

    const duration = 1150;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const currentVal = weight * eased;
      counterEl.textContent = `${scaleFmt.format(currentVal)} kg`;
      barEl.style.width = `${Math.round(eased * 100)}%`;

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        titleEl.textContent = 'Menyimpan ke Database...';
        window.setTimeout(async () => {
          try {
            const payload = await apiRequest('/api/deposits/simulate', {
              method: 'POST',
              body: JSON.stringify({ category, weight, dropPoint, scheduleIdToRemove })
            });

            applyServerPayload(payload, state.mode);
            renderAll();

            const result = payload.result;
            const shouldOfferRedeem = state.mode === 'student' && state.activeTab !== 'tukar';
            showToast({
              title: `+${formatNumber(result.pointsEarned)} poin masuk otomatis`,
              message: `${formatKg(result.cleanWeight)} ${result.catName} tersimpan di SQLite. Saldo Anda kini ${formatNumber(state.user.points)} poin.`,
              variant: 'success',
              actionLabel: shouldOfferRedeem ? 'Tukar Poin Sekarang' : '',
              onAction: shouldOfferRedeem ? () => setActiveTab('tukar') : null,
              duration: 5500
            });
          } catch (err) {
            showToast({
              title: 'Gagal mencatat timbangan',
              message: err.message,
              variant: 'error'
            });
          } finally {
            modal.classList.add('is-hidden');
            isWeighingBusy = false;
          }
        }, 240);
      }
    }

    requestAnimationFrame(step);
  }

  async function redeemReward(rewardId) {
    const reward = REWARD_CATALOG.find((item) => item.id === rewardId);
    if (!reward || !state.user) return;

    if (state.user.points < reward.cost) {
      const diff = reward.cost - state.user.points;
      const neededCardboardKg = Math.ceil((diff / WASTE_CATEGORIES.kardus.pointRate) * 10) / 10;
      showToast({
        title: 'Saldo poin belum mencukupi',
        message: `Kurang ${formatNumber(diff)} poin lagi (sekitar ${formatKg(neededCardboardKg)} kardus) untuk menukar ${reward.name}.`,
        variant: 'error',
        actionLabel: 'Simulasi 2 kg Kardus',
        onAction: () => runWeighingSimulation({ category: 'kardus', weight: 2.0, dropPoint: 'Pos Kantin Utama' }),
        duration: 5500
      });
      return;
    }

    try {
      const payload = await apiRequest('/api/rewards/redeem', {
        method: 'POST',
        body: JSON.stringify({ rewardId })
      });

      applyServerPayload(payload, state.mode);
      renderAll();
      openVoucherModal(payload.voucher);

      showToast({
        title: 'Voucher berhasil ditukar',
        message: `${reward.name} aktif. Sisa saldo Anda ${formatNumber(state.user.points)} poin.`,
        variant: 'success'
      });
    } catch (err) {
      showToast({
        title: 'Gagal menukar poin',
        message: err.message,
        variant: 'error'
      });
    }
  }

  async function claimMissionBonus(missionId) {
    try {
      const payload = await apiRequest('/api/missions/claim', {
        method: 'POST',
        body: JSON.stringify({ missionId })
      });

      applyServerPayload(payload, state.mode);
      renderAll();

      showToast({
        title: `Bonus +${formatNumber(payload.mission.bonus)} poin diklaim`,
        message: `Misi "${payload.mission.title}" selesai. Saldo Anda kini ${formatNumber(state.user.points)} poin.`,
        variant: 'success'
      });
    } catch (err) {
      showToast({
        title: 'Gagal mengklaim bonus',
        message: err.message,
        variant: 'error'
      });
    }
  }

  /* =========================================================
     MODALS
     ========================================================= */
  function openQrModal() {
    if (!state.user) return;
    const faculty = FACULTIES[state.user.facultyId] || FACULTIES.feb;
    document.getElementById('modal-qr-large').innerHTML = generateQrSvg(`${state.user.id}|${state.user.name}`);
    document.getElementById('modal-qr-id').textContent = state.user.id;
    document.getElementById('modal-qr-name').textContent = state.user.name;
    document.getElementById('modal-qr-meta').textContent = `${faculty.name} · Siap Dipindai Petugas Pos`;
    document.getElementById('qr-modal').classList.remove('is-hidden');
  }

  function openVoucherModal(voucher) {
    activeVoucherInModal = voucher;
    const modal = document.getElementById('voucher-modal');
    const card = modal.querySelector('.voucher-modal-card');
    card.classList.remove('is-cashier-mode');
    document.getElementById('btn-show-cashier').textContent = 'Tunjukkan ke Kasir (Mode Layar Terang)';

    document.getElementById('voucher-modal-category').textContent = voucher.categoryLabel;
    document.getElementById('voucher-modal-name').textContent = voucher.name;
    document.getElementById('voucher-modal-merchant').textContent = voucher.merchant;
    document.getElementById('voucher-modal-code').textContent = voucher.code;
    document.getElementById('voucher-modal-barcode').innerHTML = generateBarcodeSvg(voucher.code);
    document.getElementById('voucher-modal-cost').textContent = `Ditukar dengan ${formatNumber(voucher.cost)} poin`;
    document.getElementById('voucher-modal-expiry').textContent = `Terbit: ${voucher.issuedAt}`;

    modal.classList.remove('is-hidden');
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return;
    el.classList.add('is-hidden');
    if (modalId === 'voucher-modal') {
      const card = el.querySelector('.voucher-modal-card');
      if (card) card.classList.remove('is-cashier-mode');
    }
  }

  function copyVoucherCode() {
    if (!activeVoucherInModal) return;
    const code = activeVoucherInModal.code;

    const onSuccess = () => {
      showToast({
        title: `Kode ${code} tersalin`,
        message: 'Tempel atau tunjukkan langsung ke kasir merchant.',
        variant: 'success',
        duration: 2800
      });
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(code).then(onSuccess).catch(() => fallbackCopy(code, onSuccess));
    } else {
      fallbackCopy(code, onSuccess);
    }
  }

  function fallbackCopy(text, callback) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      callback();
    } catch (_err) {
      showToast({
        title: 'Salin manual',
        message: `Kode voucher Anda: ${text}`
      });
    }
    ta.remove();
  }

  /* =========================================================
     NAVIGATION & VIEW SWITCHING (RBAC Enforced)
     ========================================================= */
  async function setMode(mode) {
    // Only admin accounts can switch to admin view
    if (mode === 'admin' && !isAdminAccount()) {
      state.mode = 'student';
      showToast({
        title: 'Akses ditolak',
        message: 'Mode Admin hanya dapat diakses oleh akun Admin.',
        variant: 'error'
      });
      renderShellAndMode();
      return;
    }

    state.mode = mode === 'admin' ? 'admin' : 'student';
    renderShellAndMode();

    if (state.mode === 'admin') {
      try {
        const fresh = await apiRequest('/api/admin/overview');
        applyServerPayload(fresh, 'admin');
      } catch (_err) {
        // Fallback to cached adminData if network hiccup
      }
      renderAdminView();
    }
  }

  function setActiveTab(tabId) {
    state.activeTab = tabId;
    if (state.mode !== 'student') {
      state.mode = 'student';
    }
    renderShellAndMode();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* =========================================================
     RENDERING FUNCTIONS
     ========================================================= */
  function renderAll() {
    renderAuthVisibility();
    if (!state.isLoggedIn || !state.user) return;
    renderShellAndMode();
    renderDashboard();
    renderDepositTab();
    renderRewardsTab();
    renderMissionsAndLeaderboard();
    if (isAdminAccount()) {
      renderAdminView();
    }
  }

  function renderAuthVisibility() {
    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');
    if (state.isLoggedIn) {
      loginScreen.classList.add('is-hidden');
      appShell.classList.remove('is-hidden');
    } else {
      loginScreen.classList.remove('is-hidden');
      appShell.classList.add('is-hidden');
    }
  }

  function renderShellAndMode() {
    const adminAllowed = isAdminAccount();
    if (!adminAllowed && state.mode === 'admin') {
      state.mode = 'student';
    }
    const isAdminView = adminAllowed && state.mode === 'admin';
    const faculty = FACULTIES[state.user.facultyId] || FACULTIES.feb;

    // Mode Switcher & Reset Demo button ONLY visible to Admin accounts
    const modeSwitcher = document.getElementById('mode-switcher');
    if (modeSwitcher) {
      modeSwitcher.classList.toggle('is-hidden', !adminAllowed);
    }
    const resetBtn = document.getElementById('btn-reset-demo');
    if (resetBtn) {
      resetBtn.classList.toggle('is-hidden', !adminAllowed);
    }

    document.getElementById('switch-mode-student').classList.toggle('is-active', !isAdminView);
    document.getElementById('switch-mode-admin').classList.toggle('is-active', isAdminView);

    // Topbar user identity
    const avatarEl = document.getElementById('topbar-avatar');
    const nameEl = document.getElementById('topbar-user-name');
    const subEl = document.getElementById('topbar-user-sub');

    if (adminAllowed) {
      avatarEl.textContent = getInitials(state.user.name);
      nameEl.textContent = state.user.name;
      subEl.textContent = isAdminView
        ? `Admin · ${state.user.id}`
        : `Admin (Pratinjau Mahasiswa) · ${state.user.id}`;
    } else {
      avatarEl.textContent = getInitials(state.user.name);
      nameEl.textContent = state.user.name;
      subEl.textContent = `${faculty.short} · ${state.user.id}`;
    }

    // Student vs Admin containers
    document.getElementById('student-sidebar').classList.toggle('is-hidden', isAdminView);
    document.getElementById('mobile-nav').classList.toggle('is-hidden', isAdminView);
    document.getElementById('student-views').classList.toggle('is-hidden', isAdminView);
    document.getElementById('admin-view').classList.toggle('is-hidden', !isAdminView);
    document.getElementById('workspace-frame').classList.toggle('is-admin', isAdminView);
    document.querySelector('.app-footer').classList.toggle('is-admin', isAdminView);

    // Active student tab highlighting
    document.querySelectorAll('.view-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `view-${state.activeTab}`);
    });
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === state.activeTab);
    });

    // Sidebar badges
    const voucherBadge = document.getElementById('nav-voucher-count');
    if (voucherBadge) voucherBadge.textContent = String(state.vouchers.length);

    const hasClaimableMission = MISSIONS.some(
      (m) => !state.user.claimedMissions.includes(m.id) && m.getProgress(state) >= m.target
    );
    const missionDot = document.getElementById('nav-mission-dot');
    if (missionDot) missionDot.classList.toggle('is-hidden', !hasClaimableMission);
  }

  function renderDashboard() {
    const firstName = state.user.name.trim().split(/\s+/)[0] || 'Mahasiswa';
    const faculty = FACULTIES[state.user.facultyId] || FACULTIES.feb;

    document.getElementById('greeting-name').textContent = firstName;
    document.getElementById('balance-points').textContent = formatNumber(state.user.points);
    document.getElementById('balance-rupiah').textContent = formatRupiah(state.user.points);
    document.getElementById('user-total-kg').textContent = formatKg(state.user.totalKg);
    document.getElementById('streak-text').textContent = `${state.user.streakWeeks} Minggu Beruntun`;

    document.getElementById('qr-card-student-id').textContent = state.user.id;
    document.getElementById('qr-card-student-name').textContent = state.user.name;
    document.getElementById('qr-card-student-faculty').textContent = faculty.name;
    document.getElementById('dashboard-qr-thumb').innerHTML = generateQrSvg(`${state.user.id}|${state.user.name}`);

    const ratesContainer = document.getElementById('daily-rates-list');
    ratesContainer.innerHTML = Object.values(WASTE_CATEGORIES)
      .map(
        (cat) => `
        <div class="rate-row">
          <div class="rate-row-left">
            <span class="rate-icon" aria-hidden="true">${cat.icon}</span>
            <div>
              <strong>${escapeHtml(cat.name)}</strong>
              <span>${escapeHtml(cat.shortDesc)}</span>
            </div>
          </div>
          <div class="rate-row-right tabular">
            <strong>${formatNumber(cat.pointRate)} poin/kg</strong>
            <span>Setara ${formatRupiah(cat.pointRate)}/kg</span>
          </div>
        </div>
      `
      )
      .join('');

    const activityContainer = document.getElementById('recent-activity-list');
    const recent = state.studentTransactions.slice(0, 5);
    if (recent.length === 0) {
      activityContainer.innerHTML = `
        <div class="empty-state">
          <strong>Belum ada aktivitas transaksi</strong>
          Mulai setor sampah kering untuk melihat riwayat poin Anda di sini.
        </div>
      `;
    } else {
      activityContainer.innerHTML = recent
        .map((tx) => {
          const isPositive = tx.pointsDelta >= 0;
          const sign = isPositive ? '+' : '';
          return `
            <div class="activity-item">
              <div class="activity-main">
                <strong>${escapeHtml(tx.title)}</strong>
                <span>${escapeHtml(tx.meta)}</span>
              </div>
              <span class="activity-delta tabular ${isPositive ? 'activity-delta--in' : 'activity-delta--out'}">
                ${sign}${formatNumber(tx.pointsDelta)} poin
              </span>
            </div>
          `;
        })
        .join('');
    }
  }

  function updateDepositEstimate() {
    const selectedRadio = document.querySelector('input[name="wasteType"]:checked');
    const catId = selectedRadio ? selectedRadio.value : 'kardus';
    const cat = WASTE_CATEGORIES[catId];
    const weightInput = document.getElementById('deposit-weight');
    const weight = parseFloat(weightInput.value) || 0;
    const estPoints = Math.max(0, Math.round(weight * cat.pointRate));

    document.getElementById('deposit-estimate-formula').textContent =
      `${formatKg(Math.max(0, weight))} × ${formatNumber(cat.pointRate)} poin/kg`;
    document.getElementById('deposit-estimate-points').textContent = `+${formatNumber(estPoints)} poin`;

    document.querySelectorAll('[data-set-weight]').forEach((chip) => {
      const chipVal = parseFloat(chip.dataset.setWeight);
      chip.classList.toggle('is-selected', Math.abs(chipVal - weight) < 0.01);
    });
  }

  function renderDepositTab() {
    updateDepositEstimate();

    const listEl = document.getElementById('scheduled-deposits-list');
    if (state.scheduledDeposits.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <strong>Belum ada jadwal setor aktif</strong>
          Isi form di sebelah kiri untuk menjadwalkan setor sampah ke pos kampus.
        </div>
      `;
      return;
    }

    listEl.innerHTML = state.scheduledDeposits
      .map((item) => {
        const cat = WASTE_CATEGORIES[item.category] || WASTE_CATEGORIES.kardus;
        const estPts = Math.round(item.weight * cat.pointRate);
        return `
          <article class="schedule-item">
            <div class="schedule-top">
              <div>
                <strong>${formatKg(item.weight)} ${escapeHtml(cat.name)}</strong>
                <span>${escapeHtml(item.dropPoint)} · ${escapeHtml(item.schedule)}</span>
              </div>
              <span class="id-chip tabular">${escapeHtml(item.id)}</span>
            </div>
            <div class="schedule-bottom">
              <span class="schedule-pts tabular">Estimasi +${formatNumber(estPts)} poin</span>
              <button
                type="button"
                class="btn btn-outline btn-sm"
                data-complete-schedule="${escapeHtml(item.id)}"
              >
                Simulasikan Timbang
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderRewardsTab() {
    document.getElementById('redeem-balance-display').textContent = `${formatNumber(state.user.points)} poin`;

    document.querySelectorAll('[data-reward-cat]').forEach((btn) => {
      const active = btn.dataset.rewardCat === state.rewardFilter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const filtered = state.rewardFilter === 'all'
      ? REWARD_CATALOG
      : REWARD_CATALOG.filter((item) => item.category === state.rewardFilter);

    const catalogEl = document.getElementById('rewards-catalog');
    catalogEl.innerHTML = filtered
      .map((item) => {
        const canAfford = state.user.points >= item.cost;
        const shortfall = item.cost - state.user.points;
        return `
          <article class="reward-card">
            <div class="reward-body">
              <div class="reward-top">
                <span class="reward-cat-pill reward-cat-pill--${item.category}">${escapeHtml(item.categoryLabel)}</span>
              </div>
              <h3>${escapeHtml(item.name)}</h3>
              <p>${escapeHtml(item.merchant)}</p>
            </div>
            <div class="reward-footer">
              <div class="reward-cost">
                <strong class="tabular">${formatNumber(item.cost)} poin</strong>
                ${
                  canAfford
                    ? '<span>Poin mencukupi</span>'
                    : `<span class="reward-shortfall tabular">Kurang ${formatNumber(shortfall)} poin</span>`
                }
              </div>
              <button
                type="button"
                class="btn ${canAfford ? 'btn-primary' : 'btn-outline'} btn-sm"
                data-redeem-id="${escapeHtml(item.id)}"
              >
                Tukar
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    const vouchersEl = document.getElementById('my-vouchers-list');
    if (state.vouchers.length === 0) {
      vouchersEl.innerHTML = `
        <div class="empty-state">
          <strong>Belum ada voucher yang ditukar</strong>
          Pilih reward di atas dan klik "Tukar" untuk menerbitkan voucher digital siap pakai.
        </div>
      `;
    } else {
      vouchersEl.innerHTML = state.vouchers
        .map(
          (v) => `
          <div class="voucher-row-card">
            <div class="voucher-row-info">
              <strong>${escapeHtml(v.name)}</strong>
              <span>${escapeHtml(v.categoryLabel)} · ${escapeHtml(v.issuedAt)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="voucher-row-code">${escapeHtml(v.code)}</span>
              <button type="button" class="btn btn-outline btn-sm" data-open-voucher="${escapeHtml(v.id)}">
                Buka Voucher
              </button>
            </div>
          </div>
        `
        )
        .join('');
    }
  }

  function renderMissionsAndLeaderboard() {
    const missionsEl = document.getElementById('missions-list');
    missionsEl.innerHTML = MISSIONS.map((m) => {
      const current = m.getProgress(state);
      const capped = Math.min(current, m.target);
      const pct = Math.min(100, Math.round((capped / m.target) * 100));
      const claimed = state.user.claimedMissions.includes(m.id);
      const ready = !claimed && current >= m.target;
      const progressText = m.unit === 'kg'
        ? `${kgFmt.format(capped)} / ${kgFmt.format(m.target)} kg`
        : `${capped} / ${m.target} ${m.unit}`;

      let statusControl = `<span class="tabular">${pct}% selesai</span>`;
      if (claimed) {
        statusControl = `<span class="status-tag status-tag--green">Bonus Diklaim</span>`;
      } else if (ready) {
        statusControl = `<button type="button" class="btn btn-amber btn-sm" data-claim-mission="${escapeHtml(m.id)}">Klaim +${formatNumber(m.bonus)} Poin</button>`;
      }

      return `
        <article class="mission-item ${ready ? 'is-ready' : ''} ${claimed ? 'is-claimed' : ''}">
          <div class="mission-head">
            <div>
              <strong>${escapeHtml(m.title)}</strong>
              <p>${escapeHtml(m.desc)}</p>
            </div>
            <span class="mission-bonus tabular">+${formatNumber(m.bonus)} poin</span>
          </div>
          <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="mission-foot">
            <span class="tabular">${progressText}</span>
            ${statusControl}
          </div>
        </article>
      `;
    }).join('');

    const ranked = Object.values(FACULTIES)
      .map((f) => ({
        ...f,
        kg: state.facultyKg[f.id] || 0,
        members: state.facultyMembers[f.id] || f.members
      }))
      .sort((a, b) => b.kg - a.kg);

    const maxKg = Math.max(ranked[0]?.kg || 1, 1);
    const campusTotalKg = ranked.reduce((sum, f) => sum + f.kg, 0);

    document.getElementById('leaderboard-total-kg').textContent = `Total ${formatKg(campusTotalKg)}`;

    const boardEl = document.getElementById('faculty-leaderboard');
    boardEl.innerHTML = ranked
      .map((fac, idx) => {
        const rank = idx + 1;
        const pct = Math.max(8, Math.round((fac.kg / maxKg) * 100));
        const isUserFac = fac.id === state.user.facultyId;
        const badgeClass = rank === 1 ? 'rank-badge--1' : rank === 2 ? 'rank-badge--2' : '';

        return `
          <div class="leader-row ${isUserFac ? 'is-user-faculty' : ''}">
            <div class="leader-top">
              <div class="leader-identity">
                <span class="rank-badge ${badgeClass} tabular">${rank}</span>
                <div class="leader-name">
                  <strong>
                    ${escapeHtml(fac.name)}
                    ${isUserFac ? '<span class="faculty-self-tag">Fakultasmu</span>' : ''}
                  </strong>
                  <small class="tabular">${fac.members} mahasiswa aktif berpartisipasi</small>
                </div>
              </div>
              <span class="leader-kg tabular">${formatKg(fac.kg)}</span>
            </div>
            <div class="leader-bar-track">
              <div class="leader-bar-fill" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function updateAdminPreview() {
    const catId = document.getElementById('admin-category').value;
    const cat = WASTE_CATEGORIES[catId] || WASTE_CATEGORIES.kardus;
    const weight = Math.max(0, parseFloat(document.getElementById('admin-weight').value) || 0);

    const pts = Math.round(weight * cat.pointRate);
    const rev = Math.round(weight * cat.buyerRate);
    const margin = rev - pts;

    document.getElementById('admin-preview-points').textContent = `+${formatNumber(pts)} poin (${formatRupiah(pts)})`;
    document.getElementById('admin-preview-rev').textContent = formatRupiah(rev);
    document.getElementById('admin-preview-margin').textContent = `+${formatRupiah(margin)}`;

    const readout = document.getElementById('admin-scale-readout');
    if (readout && readout.dataset.busy !== 'true') {
      readout.querySelector('span').textContent = 'Terbaca';
      readout.querySelector('strong').textContent = `${scaleFmt.format(weight)} kg`;
    }
  }

  function renderAdminView() {
    if (!isAdminAccount() || !state.adminData) return;

    const students = state.adminData.students || [];
    const posLedger = state.adminData.posLedger || [];

    // Populate student selector from SQLite students list
    const selectEl = document.getElementById('admin-student-select');
    const prevValue = selectEl.value;

    const options = students.map((st) => {
      const fac = FACULTIES[st.facultyId] || FACULTIES.feb;
      return {
        id: st.id,
        label: `${st.id} — ${st.name} (${fac.short}) · ${formatNumber(st.points)} poin`
      };
    });

    selectEl.innerHTML = options.length
      ? options.map((opt) => `<option value="${escapeHtml(opt.id)}">${escapeHtml(opt.label)}</option>`).join('')
      : '<option value="">Belum ada mahasiswa terdaftar</option>';

    if (prevValue && options.some((o) => o.id === prevValue)) {
      selectEl.value = prevValue;
    }

    // Aggregate P&L across posLedger
    let totalKg = 0;
    let totalRev = 0;
    let totalPayout = 0;
    const byCat = {
      kardus: { kg: 0, rev: 0, payout: 0, margin: 0 },
      plastik: { kg: 0, rev: 0, payout: 0, margin: 0 },
      kertas: { kg: 0, rev: 0, payout: 0, margin: 0 }
    };

    posLedger.forEach((tx) => {
      totalKg += tx.weight;
      totalRev += tx.revenueRp;
      totalPayout += tx.pointsIssued;
      if (byCat[tx.category]) {
        byCat[tx.category].kg += tx.weight;
        byCat[tx.category].rev += tx.revenueRp;
        byCat[tx.category].payout += tx.pointsIssued;
        byCat[tx.category].margin += tx.marginRp;
      }
    });

    const grossMargin = totalRev - totalPayout;
    const marginPct = totalRev > 0 ? Math.round((grossMargin / totalRev) * 100) : 0;

    document.getElementById('admin-total-kg').textContent = formatKg(totalKg);
    document.getElementById('admin-total-tx').textContent = `${posLedger.length} transaksi timbang`;
    document.getElementById('admin-total-revenue').textContent = formatRupiah(totalRev);
    document.getElementById('admin-total-payout').textContent = formatRupiah(totalPayout);
    document.getElementById('admin-gross-margin').textContent = formatRupiah(grossMargin);
    document.getElementById('admin-margin-pct').textContent = `Margin kotor ${marginPct}% dari penjualan pengepul`;

    const catBody = document.getElementById('admin-category-tbody');
    catBody.innerHTML = Object.values(WASTE_CATEGORIES)
      .map((cat) => {
        const agg = byCat[cat.id];
        return `
          <tr>
            <td><strong>${escapeHtml(cat.name)}</strong></td>
            <td class="num">${formatKg(agg.kg)}</td>
            <td class="num">${formatRupiah(cat.pointRate)}</td>
            <td class="num">${formatRupiah(cat.buyerRate)}</td>
            <td class="num margin-positive">+${formatRupiah(agg.margin)}</td>
          </tr>
        `;
      })
      .join('');

    const logBody = document.getElementById('admin-log-tbody');
    const rows = posLedger.slice(0, 10);
    logBody.innerHTML = rows
      .map((tx) => {
        const cat = WASTE_CATEGORIES[tx.category] || WASTE_CATEGORIES.kardus;
        return `
          <tr>
            <td>
              <strong>${escapeHtml(tx.studentName)}</strong>
              <span class="td-sub">${escapeHtml(tx.studentId)} · ${escapeHtml(tx.time)}</span>
            </td>
            <td>
              ${escapeHtml(cat.name)}
              <span class="td-sub">${escapeHtml(tx.dropPoint)}</span>
            </td>
            <td class="num">${formatKg(tx.weight)}</td>
            <td class="num">${formatNumber(tx.pointsIssued)}</td>
            <td class="num margin-positive">+${formatRupiah(tx.marginRp)}</td>
          </tr>
        `;
      })
      .join('');

    updateAdminPreview();
  }

  /* =========================================================
     EVENT LISTENERS
     ========================================================= */
  function bindEvents() {
    // 1. Auth Mode Switcher (Masuk vs Daftar Mahasiswa)
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const loginErrorEl = document.getElementById('login-form-error');
    const regErrorEl = document.getElementById('reg-form-error');
    const authTitle = document.getElementById('auth-card-title');
    const authSub = document.getElementById('auth-card-subtitle');

    function setAuthTab(tab) {
      const isRegister = tab === 'register';
      document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
        const active = btn.dataset.authTab === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      loginForm.classList.toggle('is-hidden', isRegister);
      registerForm.classList.toggle('is-hidden', !isRegister);
      loginErrorEl.classList.add('is-hidden');
      regErrorEl.classList.add('is-hidden');

      if (isRegister) {
        authTitle.textContent = 'Daftar Akun Mahasiswa';
        authSub.textContent = 'Buat akun baru untuk mulai setor sampah dan kumpulkan poin.';
      } else {
        authTitle.textContent = 'Masuk ke SetorPoin';
        authSub.textContent = 'Masuk menggunakan akun Mahasiswa atau Admin yang terdaftar.';
      }
    }

    document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setAuthTab(btn.dataset.authTab));
    });

    // Register Method Toggle (Email Kampus vs Nomor WhatsApp)
    let selectedRegMethod = 'email';
    const regIdInput = document.getElementById('reg-identifier');
    const regIdLabel = document.getElementById('reg-identifier-label');

    document.querySelectorAll('[data-reg-method]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRegMethod = btn.dataset.regMethod;
        document.querySelectorAll('[data-reg-method]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        regErrorEl.classList.add('is-hidden');

        if (selectedRegMethod === 'wa') {
          regIdLabel.textContent = 'Nomor WhatsApp';
          regIdInput.placeholder = '0812-3456-7890';
        } else {
          regIdLabel.textContent = 'Email Kampus';
          regIdInput.placeholder = 'nama@mahasiswa.ac.id';
        }
      });
    });

    // 2. Login Form Submit (Mahasiswa atau Admin)
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const identifier = document.getElementById('login-identifier').value.trim();
      const password = document.getElementById('login-password').value;
      const submitBtn = document.getElementById('btn-login-submit');

      loginErrorEl.classList.add('is-hidden');

      if (!identifier || !password) {
        loginErrorEl.textContent = 'Masukkan email/nomor WhatsApp dan password Anda.';
        loginErrorEl.classList.remove('is-hidden');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Memeriksa akun...';

      try {
        const payload = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ identifier, password })
        });

        const defaultMode = payload.state.user.role === 'admin' ? 'admin' : 'student';
        state.activeTab = 'beranda';
        applyServerPayload(payload, defaultMode);
        loginForm.reset();
        renderAll();

        showToast({
          title: `Selamat datang, ${state.user.name}`,
          message: state.user.role === 'admin'
            ? 'Masuk sebagai Admin. Anda dapat mengelola Pos Timbang dan memantau tampilan Mahasiswa.'
            : 'Akun mahasiswa aktif. Anda siap menyetor sampah & menukar poin.',
          variant: 'success'
        });
      } catch (err) {
        loginErrorEl.textContent = err.message;
        loginErrorEl.classList.remove('is-hidden');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Masuk';
      }
    });

    // 3. Register Form Submit (Mahasiswa Only)
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const identifier = regIdInput.value.trim();
      const name = document.getElementById('reg-name').value.trim();
      const facultyId = document.getElementById('reg-faculty').value;
      const password = document.getElementById('reg-password').value;
      const submitBtn = document.getElementById('btn-register-submit');

      regErrorEl.classList.add('is-hidden');

      submitBtn.disabled = true;
      submitBtn.textContent = 'Mendaftarkan akun...';

      try {
        const payload = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            loginMethod: selectedRegMethod,
            identifier,
            name,
            facultyId,
            password
          })
        });

        state.activeTab = 'beranda';
        applyServerPayload(payload, 'student');
        registerForm.reset();
        renderAll();

        showToast({
          title: `Akun ${state.user.id} berhasil dibuat`,
          message: `Selamat datang, ${state.user.name}! Akun Anda sudah tersimpan di SQLite.`,
          variant: 'success'
        });
      } catch (err) {
        regErrorEl.textContent = err.message;
        regErrorEl.classList.remove('is-hidden');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Daftar sebagai Mahasiswa';
      }
    });

    // 4. Logout
    document.getElementById('btn-logout').addEventListener('click', async () => {
      try {
        await apiRequest('/api/auth/logout', { method: 'POST' });
      } catch (_err) {
        // Ignore network errors on logout
      }
      applyServerPayload({ authenticated: false });
      setAuthTab('login');
      renderAuthVisibility();
      showToast({ title: 'Anda telah keluar', message: 'Silakan masuk kembali dengan akun Anda.' });
    });

    // 5. Navbar Mode Switcher (Admin Only)
    document.getElementById('switch-mode-student').addEventListener('click', () => setMode('student'));
    document.getElementById('switch-mode-admin').addEventListener('click', () => setMode('admin'));

    document.getElementById('brand-home-link').addEventListener('click', (e) => {
      e.preventDefault();
      if (isAdminAccount() && state.mode === 'admin') {
        setMode('admin');
      } else {
        setActiveTab('beranda');
      }
    });

    // 6. Student Tab Navigation & Delegated Clicks
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
    });

    document.addEventListener('click', (e) => {
      const gotoBtn = e.target.closest('[data-goto-tab]');
      if (gotoBtn) {
        setActiveTab(gotoBtn.dataset.gotoTab);
        return;
      }

      const openQrBtn = e.target.closest('[data-action="open-qr"]');
      if (openQrBtn) {
        openQrModal();
        return;
      }

      const simDemoBtn = e.target.closest('[data-action="simulate-demo"]');
      if (simDemoBtn) {
        runWeighingSimulation({
          category: 'kardus',
          weight: 2.0,
          dropPoint: 'Pos Kantin Utama'
        });
        return;
      }

      const closeModalBtn = e.target.closest('[data-close-modal]');
      if (closeModalBtn) {
        closeModal(closeModalBtn.dataset.closeModal);
        return;
      }

      const completeScheduleBtn = e.target.closest('[data-complete-schedule]');
      if (completeScheduleBtn) {
        const schId = completeScheduleBtn.dataset.completeSchedule;
        const item = state.scheduledDeposits.find((s) => s.id === schId);
        if (item) {
          runWeighingSimulation({
            category: item.category,
            weight: item.weight,
            dropPoint: item.dropPoint,
            scheduleIdToRemove: item.id
          });
        }
        return;
      }

      const redeemBtn = e.target.closest('[data-redeem-id]');
      if (redeemBtn) {
        redeemReward(redeemBtn.dataset.redeemId);
        return;
      }

      const openVoucherBtn = e.target.closest('[data-open-voucher]');
      if (openVoucherBtn) {
        const v = state.vouchers.find((item) => item.id === openVoucherBtn.dataset.openVoucher);
        if (v) openVoucherModal(v);
        return;
      }

      const claimMissionBtn = e.target.closest('[data-claim-mission]');
      if (claimMissionBtn) {
        claimMissionBonus(claimMissionBtn.dataset.claimMission);
        return;
      }
    });

    document.getElementById('btn-modal-sim-demo').addEventListener('click', () => {
      runWeighingSimulation({
        category: 'kardus',
        weight: 2.0,
        dropPoint: 'Pos Kantin Utama'
      });
    });

    ['qr-modal', 'voucher-modal'].forEach((id) => {
      const backdrop = document.getElementById(id);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(id);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('qr-modal');
        closeModal('voucher-modal');
      }
    });

    document.getElementById('btn-copy-voucher').addEventListener('click', copyVoucherCode);
    document.getElementById('btn-show-cashier').addEventListener('click', (e) => {
      const card = document.querySelector('.voucher-modal-card');
      const isCashier = card.classList.toggle('is-cashier-mode');
      e.currentTarget.textContent = isCashier
        ? 'Keluar dari Mode Layar Terang'
        : 'Tunjukkan ke Kasir (Mode Layar Terang)';
    });

    // 7. Deposit Form Interactions
    document.querySelectorAll('input[name="wasteType"]').forEach((radio) => {
      radio.addEventListener('change', updateDepositEstimate);
    });

    const depositWeightInput = document.getElementById('deposit-weight');
    const depositWeightError = document.getElementById('deposit-weight-error');

    depositWeightInput.addEventListener('input', () => {
      depositWeightError.textContent = '';
      depositWeightInput.classList.remove('is-invalid');
      updateDepositEstimate();
    });

    document.querySelectorAll('[data-set-weight]').forEach((chip) => {
      chip.addEventListener('click', () => {
        depositWeightInput.value = chip.dataset.setWeight;
        depositWeightError.textContent = '';
        depositWeightInput.classList.remove('is-invalid');
        updateDepositEstimate();
      });
    });

    function readDepositFormValues() {
      const category = document.querySelector('input[name="wasteType"]:checked')?.value || 'kardus';
      const weight = parseFloat(depositWeightInput.value);
      const dropPoint = document.getElementById('deposit-point').value;
      const schedule = document.getElementById('deposit-schedule').value;

      if (!Number.isFinite(weight) || weight < 0.2 || weight > 50) {
        depositWeightError.textContent = 'Masukkan perkiraan berat antara 0,2 kg sampai 50 kg.';
        depositWeightInput.classList.add('is-invalid');
        depositWeightInput.focus();
        return null;
      }

      return { category, weight, dropPoint, schedule };
    }

    document.getElementById('deposit-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const vals = readDepositFormValues();
      if (!vals) return;

      try {
        const payload = await apiRequest('/api/schedules', {
          method: 'POST',
          body: JSON.stringify(vals)
        });
        applyServerPayload(payload, state.mode);
        renderDepositTab();

        showToast({
          title: `Jadwal setor ${payload.scheduleId} tersimpan`,
          message: `Bawa ${formatKg(vals.weight)} ${WASTE_CATEGORIES[vals.category].name} ke ${vals.dropPoint} (${vals.schedule}).`,
          variant: 'success'
        });
      } catch (err) {
        showToast({
          title: 'Gagal menyimpan jadwal',
          message: err.message,
          variant: 'error'
        });
      }
    });

    document.getElementById('btn-deposit-instant').addEventListener('click', () => {
      const vals = readDepositFormValues();
      if (!vals) return;
      runWeighingSimulation({
        category: vals.category,
        weight: vals.weight,
        dropPoint: vals.dropPoint
      });
    });

    // 8. Rewards Filter Tabs
    document.querySelectorAll('[data-reward-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.rewardFilter = btn.dataset.rewardCat;
        renderRewardsTab();
      });
    });

    // 9. Admin Pos Timbang Interactions
    const adminCategoryEl = document.getElementById('admin-category');
    const adminWeightEl = document.getElementById('admin-weight');
    const adminWeightError = document.getElementById('admin-weight-error');

    adminCategoryEl.addEventListener('change', updateAdminPreview);
    adminWeightEl.addEventListener('input', () => {
      adminWeightError.textContent = '';
      adminWeightEl.classList.remove('is-invalid');
      updateAdminPreview();
    });

    document.getElementById('btn-sim-scale').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const readout = document.getElementById('admin-scale-readout');
      if (readout.dataset.busy === 'true') return;

      readout.dataset.busy = 'true';
      btn.disabled = true;
      readout.querySelector('span').textContent = 'Menimbang...';

      const sampleWeights = [1.5, 2.0, 2.4, 2.8, 3.2, 1.8];
      const target = sampleWeights[Math.floor(Math.random() * sampleWeights.length)];
      const start = performance.now();
      const dur = 750;

      function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        const jitter = p < 0.85 ? (Math.sin(p * 24) * 0.12) : 0;
        const val = Math.max(0.1, target * p + jitter);
        readout.querySelector('strong').textContent = `${scaleFmt.format(val)} kg`;

        if (p < 1) {
          requestAnimationFrame(tick);
        } else {
          readout.dataset.busy = 'false';
          btn.disabled = false;
          adminWeightEl.value = target.toFixed(1);
          readout.querySelector('span').textContent = 'Stabil';
          readout.querySelector('strong').textContent = `${scaleFmt.format(target)} kg`;
          updateAdminPreview();
          showToast({
            title: `Timbangan pintar membaca ${formatKg(target)}`,
            message: 'Periksa kategori sampah lalu klik Konfirmasi & Kirim Poin.',
            duration: 2800
          });
        }
      }

      requestAnimationFrame(tick);
    });

    document.getElementById('admin-weigh-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!isAdminAccount()) return;

      const studentId = document.getElementById('admin-student-select').value;
      const dropPoint = document.getElementById('admin-drop-point').value;
      const category = adminCategoryEl.value;
      const weight = parseFloat(adminWeightEl.value);

      if (!Number.isFinite(weight) || weight < 0.1 || weight > 100) {
        adminWeightError.textContent = 'Masukkan berat aktual valid antara 0,1 kg sampai 100 kg.';
        adminWeightEl.classList.add('is-invalid');
        adminWeightEl.focus();
        return;
      }

      adminWeightError.textContent = '';
      adminWeightEl.classList.remove('is-invalid');

      try {
        const payload = await apiRequest('/api/admin/weigh', {
          method: 'POST',
          body: JSON.stringify({ studentId, dropPoint, category, weight })
        });

        applyServerPayload(payload, 'admin');
        renderAll();

        const result = payload.result;
        showToast({
          title: `Poin terkirim ke ${result.studentName}`,
          message: `+${formatNumber(result.pointsEarned)} poin (${formatKg(result.cleanWeight)} ${result.catName}). Margin pos bertambah +${formatRupiah(result.marginRp)}.`,
          variant: 'success',
          duration: 5000
        });
      } catch (err) {
        showToast({
          title: 'Gagal menyimpan timbangan',
          message: err.message,
          variant: 'error'
        });
      }
    });

    // 10. Reset Data Demo (Admin Only)
    document.getElementById('btn-reset-demo').addEventListener('click', async () => {
      if (!isAdminAccount()) return;

      try {
        const payload = await apiRequest('/api/admin/reset-demo', { method: 'POST' });
        applyServerPayload(payload, state.mode);
        state.activeTab = 'beranda';
        renderAll();

        showToast({
          title: 'Database demo direset ke kondisi awal',
          message: 'Data SQLite kembali ke seed awal.',
          variant: 'success'
        });
      } catch (err) {
        showToast({
          title: 'Gagal mereset database',
          message: err.message,
          variant: 'error'
        });
      }
    });
  }

  /* =========================================================
     INIT (Restore Session from Server)
     ========================================================= */
  async function initApp() {
    bindEvents();
    try {
      const payload = await apiRequest('/api/auth/me');
      if (payload.authenticated) {
        const defaultMode = payload.state.user.role === 'admin' ? 'admin' : 'student';
        applyServerPayload(payload, defaultMode);
      }
    } catch (_err) {
      applyServerPayload({ authenticated: false });
    }
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', initApp);
})();
