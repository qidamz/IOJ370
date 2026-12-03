(function () {
  'use strict';

  const cfg = window.__ISLAND_J370_CONFIG__ || {};
  const APPS_SCRIPT_URL = cfg.appsScriptUrl || 'https://script.google.com/macros/s/AKfycbx_PLACEHOLDER/exec';

  const state = {
    world: null,
    selectedSmt: null,
    viewRole: 'smt' // 'smt' | 'mgr'
  };

  const els = {
    canvas: document.getElementById('island-canvas'),
    hologramPanel: document.getElementById('smt-hologram-panel'),
    mgrPanel: document.getElementById('mgr-info-panel'),
    smtSelect: document.getElementById('smt-selector'),
    roleToggleBtn: document.getElementById('toggle-role-btn'),
    refreshBtn: document.getElementById('refresh-data-btn'),
    statusBadge: document.getElementById('sync-status')
  };

  function formatIdr(val) {
    const num = Number(val || 0);
    if (!isFinite(num)) return 'Rp 0';
    return 'Rp ' + Math.round(num).toLocaleString('id-ID');
  }

  function formatNum(val) {
    const num = Number(val || 0);
    if (!isFinite(num)) return '0';
    return Math.round(num).toLocaleString('id-ID');
  }

  function formatPct(val) {
    const num = Number(val || 0);
    if (!isFinite(num)) return '0,0%';
    return num.toFixed(1).replace('.', ',') + '%';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const engine = new window.MeadowEngine(els.canvas, {
    onSelectCreation(creation) {
      if (!creation) return;
      if (creation.type === 'hub' || creation.nik === 'HUB-J370') {
        switchRole('mgr');
        return;
      }
      const match = ((state.world && state.world.smtList) || []).find(s => String(s.nik) === String(creation.nik));
      if (match) {
        switchRole('smt');
        selectSmt(match.nik);
      }
    }
  });

  function switchRole(role) {
    state.viewRole = role === 'mgr' ? 'mgr' : 'smt';
    if (els.roleToggleBtn) {
      els.roleToggleBtn.textContent = state.viewRole === 'mgr'
        ? 'Mode: Info Akun MGR (Klik untuk Data SMT)'
        : 'Mode: Hologram Data SMT (Klik untuk Info MGR)';
    }
    if (els.hologramPanel) {
      els.hologramPanel.style.display = state.viewRole === 'smt' ? 'block' : 'none';
    }
    if (els.mgrPanel) {
      els.mgrPanel.style.display = state.viewRole === 'mgr' ? 'block' : 'none';
    }
    renderActiveView();
  }

  function selectSmt(nik) {
    const list = (state.world && state.world.smtList) || [];
    const found = list.find(item => String(item.nik) === String(nik)) || list[0] || null;
    state.selectedSmt = found;
    if (els.smtSelect && found) {
      els.smtSelect.value = found.nik;
    }
    engine.setSelectedNik(found ? found.nik : null);
    renderSmtHologramPanel();
  }

  function populateSmtDropdown(smtList) {
    if (!els.smtSelect) return;
    const prevNik = state.selectedSmt ? state.selectedSmt.nik : '';
    els.smtSelect.innerHTML = '';

    if (!smtList || smtList.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Tidak ada data SMT';
      els.smtSelect.appendChild(opt);
      return;
    }

    smtList.forEach((smt) => {
      const opt = document.createElement('option');
      opt.value = smt.nik;
      opt.textContent = `${smt.namaSmt} (${smt.nik})`;
      els.smtSelect.appendChild(opt);
    });

    const targetNik = smtList.some(s => String(s.nik) === String(prevNik)) ? prevNik : smtList[0].nik;
    selectSmt(targetNik);
  }

  function renderSmtHologramPanel() {
    if (!els.hologramPanel) return;
    const smt = state.selectedSmt;
    const targets = (state.world && state.world.smtTargets) || [];

    if (!smt) {
      els.hologramPanel.innerHTML = `
        <div class="holo-header">
          <div>
            <div class="holo-tag">Hologram Data SMT</div>
            <div class="holo-title">Menunggu Data SMT</div>
          </div>
        </div>
        <div class="empty-note">Belum ada data SMT yang dimuat.</div>
      `;
      return;
    }

    const furniproPct = smt.furniproTarget > 0 ? (smt.furnipro / smt.furniproTarget) * 100 : 0;
    const commserPct = smt.commserTarget > 0 ? (smt.commser / smt.commserTarget) * 100 : 0;

    const targetRowsHtml = targets.length
      ? targets.map(t => `
          <div class="kpi-card">
            <div class="kpi-label">${escapeHtml(t.label)} (Baris ${t.rowNumber})</div>
            <div class="kpi-value">${formatIdr(t.targetValue)}</div>
            <div class="kpi-sub">API_MASTER AA–AB</div>
          </div>
        `).join('')
      : `<div class="empty-note">Target Value SMT pada API_MASTER AA3:AB6 belum terisi.</div>`;

    const weekRowsHtml = (smt.weeklyActuals || []).map(w => `
      <tr>
        <td><strong>${escapeHtml(w.label)}</strong></td>
        <td>${formatIdr(w.actual)}</td>
        <td>${formatIdr(w.target)}</td>
        <td>${formatPct(w.achievementPct)}</td>
      </tr>
    `).join('');

    els.hologramPanel.innerHTML = `
      <div class="holo-header">
        <div>
          <div class="holo-tag">Hologram Data SMT</div>
          <div class="holo-title">${escapeHtml(smt.namaSmt)}</div>
          <div class="holo-sub">NIK: ${escapeHtml(smt.nik)} • Dept: ${escapeHtml(smt.dept)}</div>
        </div>
        <span class="${smt.meets8020 ? 'badge-ok' : 'badge-warn'}">
          ${smt.meets8020 ? '80/20 Tercapai' : '80/20 Belum Tercapai'}
        </span>
      </div>

      <div class="holo-section-title">Capaian Furnipro &amp; Comser (API_MASTER Q–R)</div>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Furnipro (Target ${formatNum(smt.furniproTarget)})</div>
          <div class="kpi-value">${formatNum(smt.furnipro)}</div>
          <div class="kpi-sub">Pencapaian: ${formatPct(furniproPct)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Comser (Target ${formatIdr(smt.commserTarget)})</div>
          <div class="kpi-value">${formatIdr(smt.commser)}</div>
          <div class="kpi-sub">Pencapaian: ${formatPct(commserPct)}</div>
        </div>
      </div>

      <div class="holo-section-title">Capaian Value Furniture &amp; Accessoris (API_MASTER S–T)</div>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Value Furniture</div>
          <div class="kpi-value">${formatIdr(smt.furniture)}</div>
          <div class="kpi-sub">Porsi: ${formatPct(smt.furnitureRatio)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Value Accessoris</div>
          <div class="kpi-value">${formatIdr(smt.accessoris)}</div>
          <div class="kpi-sub">Porsi: ${formatPct(smt.accessorisRatio)}</div>
        </div>
      </div>

      <div class="holo-section-title">Target Value SMT (API_MASTER AA3:AB6)</div>
      <div class="kpi-grid">
        ${targetRowsHtml}
      </div>

      <div class="holo-section-title">Capaian Weekly SMT (DATA AKUN) vs Target Weekly (C–H)</div>
      <table class="week-table">
        <thead>
          <tr>
            <th>Minggu</th>
            <th>Actual SMT</th>
            <th>Target Wk</th>
            <th>% Capai</th>
          </tr>
        </thead>
        <tbody>${weekRowsHtml}</tbody>
      </table>
    `;
  }

  function renderMgrInfoPanel() {
    if (!els.mgrPanel) return;
    const mgr = (state.world && state.world.mgrSummary) || {};
    const ranking = mgr.weeklyRanking || [];

    const rankHtml = ranking.length
      ? ranking.map(item => `
          <div class="rank-row">
            <span><strong>#${item.rank} — ${escapeHtml(item.label)}</strong></span>
            <span><strong>${formatIdr(item.actual)}</strong></span>
          </div>
        `).join('')
      : `<div class="empty-note">Belum ada data ranking weekly.</div>`;

    els.mgrPanel.innerHTML = `
      <div class="holo-header">
        <div>
          <div class="holo-tag">Info Akun MGR</div>
          <div class="holo-title">${escapeHtml(mgr.mgrName || 'Account MGR')}</div>
          <div class="holo-sub">Periode: ${escapeHtml(mgr.periodLabel || 'Tgl 1 s.d. Akhir Bulan')}</div>
        </div>
        <span class="${mgr.is8020Achieved ? 'badge-ok' : 'badge-warn'}">
          ${escapeHtml(mgr.composition8020Status || 'Belum tercapai')}
        </span>
      </div>

      <div class="holo-section-title">Performa Store &amp; Standar Bulanan</div>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Target Store</div>
          <div class="kpi-value">${formatIdr(mgr.targetStore)}</div>
          <div class="kpi-sub">Target Bulanan</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">MTD Capaian Store</div>
          <div class="kpi-value">${formatIdr(mgr.mtdCapaianStore)}</div>
          <div class="kpi-sub">Capaian: ${formatPct(mgr.mtdAchievementPct)}</div>
        </div>
      </div>

      <div class="kpi-grid" style="margin-top:8px;">
        <div class="kpi-card">
          <div class="kpi-label">Total Actual SMT (Tgl 1–Akhir Bulan)</div>
          <div class="kpi-value">${formatIdr(mgr.totalActualSmtStandard)}</div>
          <div class="kpi-sub">${escapeHtml(mgr.monthlyStandardStatus || '')}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Komposisi 80% Furniture &amp; 20% Accessoris</div>
          <div class="kpi-value">${escapeHtml(mgr.composition8020Status || 'Belum tercapai')}</div>
          <div class="kpi-sub">Furn: ${formatPct(mgr.furniturePct)} • Acc: ${formatPct(mgr.accessorisPct)}</div>
        </div>
      </div>

      <div class="holo-section-title">Total Actual SMT per Weekly (Tertinggi ke Terendah)</div>
      <div class="rank-list">
        ${rankHtml}
      </div>
    `;
  }

  function renderActiveView() {
    if (state.viewRole === 'mgr') {
      renderMgrInfoPanel();
    } else {
      renderSmtHologramPanel();
    }
  }

  function getFallbackWorld() {
    const sampleSmt = [
      {
        nik: 'SMT-001',
        namaSmt: 'SMT Alpha J370',
        dept: 'SMT',
        furnipro: 42,
        furniproTarget: 40,
        commser: 1150000,
        commserTarget: 1000000,
        furniture: 160000000,
        accessoris: 40000000,
        totalActualSmt: 200000000,
        totalTargetWeekly: 180000000,
        furnitureRatio: 80,
        accessorisRatio: 20,
        meets8020: true,
        weeklyActuals: [
          { week: 1, label: 'Week 1', actual: 32000000, target: 30000000, achievementPct: 106.7 },
          { week: 2, label: 'Week 2', actual: 41000000, target: 30000000, achievementPct: 136.7 },
          { week: 3, label: 'Week 3', actual: 38000000, target: 30000000, achievementPct: 126.7 },
          { week: 4, label: 'Week 4', actual: 45000000, target: 30000000, achievementPct: 150.0 },
          { week: 5, label: 'Week 5', actual: 26000000, target: 30000000, achievementPct: 86.7 },
          { week: 6, label: 'Week 6', actual: 18000000, target: 30000000, achievementPct: 60.0 }
        ]
      }
    ];

    return {
      smtList: sampleSmt,
      smtTargets: [
        { rowNumber: 3, label: 'Target SMT Tier 1', targetValue: 150000000 },
        { rowNumber: 4, label: 'Target SMT Tier 2', targetValue: 200000000 },
        { rowNumber: 5, label: 'Target SMT Tier 3', targetValue: 250000000 },
        { rowNumber: 6, label: 'Target SMT Tier 4', targetValue: 300000000 }
      ],
      mgrSummary: {
        mgrName: 'Manager J370',
        periodLabel: '01 - Akhir Bulan Berjalan',
        targetStore: 1200000000,
        mtdCapaianStore: 985000000,
        mtdAchievementPct: 82.1,
        totalActualSmtStandard: 200000000,
        monthlyStandardStatus: 'Memenuhi Standar',
        furniturePct: 80,
        accessorisPct: 20,
        composition8020Status: 'Tercapai',
        is8020Achieved: true,
        weeklyRanking: [
          { rank: 1, week: 4, label: 'Week 4', actual: 45000000 },
          { rank: 2, week: 2, label: 'Week 2', actual: 41000000 },
          { rank: 3, week: 3, label: 'Week 3', actual: 38000000 },
          { rank: 4, week: 1, label: 'Week 1', actual: 32000000 },
          { rank: 5, week: 5, label: 'Week 5', actual: 26000000 },
          { rank: 6, week: 6, label: 'Week 6', actual: 18000000 }
        ]
      },
      creations: [
        { id: 'pusat-informasi-j370', nik: 'HUB-J370', name: 'Pusat Informasi J370', type: 'hub' },
        { id: 'smt-building-SMT-001', nik: 'SMT-001', name: 'SMT Alpha J370', type: 'smt', smtAccount: sampleSmt[0] }
      ]
    };
  }

  async function loadWorldData() {
    if (els.statusBadge) els.statusBadge.textContent = 'Menyinkronkan data sheet...';

    const hasValidUrl = APPS_SCRIPT_URL && !APPS_SCRIPT_URL.includes('AKfycbx_PLACEHOLDER');
    if (!hasValidUrl) {
      state.world = getFallbackWorld();
      engine.applyWorldSnapshot(state.world);
      populateSmtDropdown(state.world.smtList);
      renderActiveView();
      if (els.statusBadge) els.statusBadge.textContent = 'Mode Pratinjau Lokal (Atur URL Apps Script)';
      return;
    }

    try {
      const resp = await fetch(`${APPS_SCRIPT_URL}?mode=world&_t=${Date.now()}`, { cache: 'no-store' });
      const data = await resp.json();
      if (!data || data.ok === false) {
        throw new Error((data && data.error) || 'Gagal mengambil data dari Apps Script');
      }
      state.world = data;
      engine.applyWorldSnapshot(data);
      populateSmtDropdown(data.smtList || []);
      renderActiveView();
      if (els.statusBadge) {
        els.statusBadge.textContent = 'Sinkron: ' + new Date().toLocaleTimeString('id-ID');
      }
    } catch (err) {
      if (!state.world) {
        state.world = getFallbackWorld();
        engine.applyWorldSnapshot(state.world);
        populateSmtDropdown(state.world.smtList);
      }
      renderActiveView();
      if (els.statusBadge) {
        els.statusBadge.textContent = 'Offline / Fallback: ' + (err && err.message ? err.message : 'Error');
      }
    }
  }

  if (els.smtSelect) {
    els.smtSelect.addEventListener('change', (e) => {
      switchRole('smt');
      selectSmt(e.target.value);
    });
  }

  if (els.roleToggleBtn) {
    els.roleToggleBtn.addEventListener('click', () => {
      switchRole(state.viewRole === 'smt' ? 'mgr' : 'smt');
    });
  }

  if (els.refreshBtn) {
    els.refreshBtn.addEventListener('click', () => loadWorldData());
  }

  switchRole('smt');
  loadWorldData();
})();
