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

  function formatPct(val) {
    const num = Number(val || 0);
    if (!isFinite(num)) return '0,0%';
    return num.toFixed(1).replace('.', ',') + '%';
  }

  const engine = new window.MeadowEngine(els.canvas, {
    onSelectCreation(creation) {
      if (!creation) return;
      if (creation.type === 'hub' || creation.nik === 'HUB-J370') {
        switchRole('mgr');
        return;
      }
      const match = (state.world && state.world.smtList || []).find(s => String(s.nik) === String(creation.nik));
      if (match) {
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
    renderSmtHologramPanel();
  }

  function populateSmtDropdown(smtList) {
    if (!els.smtSelect) return;
    els.smtSelect.innerHTML = '';
    smtList.forEach((smt) => {
      const opt = document.createElement('option');
      opt.value = smt.nik;
      opt.textContent = `${smt.name} (${smt.nik}) — ${smt.cluster}`;
      els.smtSelect.appendChild(opt);
    });
  }

  /**
   * Render Hologram Data SMT:
   * - Capaian Weekly SMT (DATA AKUN: W1 H-L, W2 N-R, W3 S-W, W4 X-AB, W5 AC-AG, W6 AH-AL)
   * - Target Weekly (TARGET WEEKLY: C-H)
   * - Target Value SMT (API_MASTER: AA & AB baris 3-6)
   * - Capaian Furnipro & Comser (API_MASTER: Q & R)
   * - Capaian Furniture & Accessoris (API_MASTER: S & T)
   */
  function renderSmtHologramPanel() {
    if (!els.hologramPanel) return;
    const smt = state.selectedSmt;
    const meta = (state.world && state.world.meta) || {};
    const smtValueTargets = Array.isArray(meta.smtValueTargets) ? meta.smtValueTargets : [];

    if (!smt) {
      els.hologramPanel.innerHTML = `<div class="holo-empty">Memuat data SMT dari DASHBOARD SMT J370...</div>`;
      return;
    }

    const weeklyActual = Array.isArray(smt.weeklyActual) ? smt.weeklyActual : [0, 0, 0, 0, 0, 0];
    const weeklyTarget = Array.isArray(smt.weeklyTarget) ? smt.weeklyTarget : [0, 0, 0, 0, 0, 0];

    const weekRowsHtml = [0, 1, 2, 3, 4, 5].map((idx) => {
      const act = Number(weeklyActual[idx] || 0);
      const tgt = Number(weeklyTarget[idx] || 0);
      const pct = tgt > 0 ? Math.min(100, (act / tgt) * 100) : 0;
      const done = tgt > 0 && act >= tgt;
      return `
        <div class="holo-week-row">
          <div class="holo-week-head">
            <span>WEEK ${idx + 1}</span>
            <span class="${done ? 'badge-ok' : 'badge-warn'}">${done ? 'TERCAPAI' : formatPct(tgt > 0 ? (act / tgt) * 100 : 0)}</span>
          </div>
          <div class="holo-week-vals">
            <span>Capaian: <strong>${formatIdr(act)}</strong></span>
            <span>Target: ${formatIdr(tgt)}</span>
          </div>
          <div class="holo-bar-track">
            <div class="holo-bar-fill" style="width:${pct.toFixed(1)}%"></div>
          </div>
        </div>
      `;
    }).join('');

    const targetValueListHtml = smtValueTargets.length
      ? smtValueTargets.map(t => `
          <div class="holo-kv">
            <span>${t.parameter}</span>
            <strong>${formatIdr(t.value)}</strong>
          </div>
        `).join('')
      : `<div class="holo-kv"><span>Target Value SMT</span><strong>${formatIdr(smt.smtTargetValue)}</strong></div>`;

    els.hologramPanel.innerHTML = `
      <div class="holo-header">
        <div>
          <div class="holo-tag">HOLOGRAM DATA SMT • ${smt.cluster}</div>
          <h3 class="holo-title">${smt.name}</h3>
          <div class="holo-sub">NIK: ${smt.nik} • Periode: ${meta.targetPeriod || 'Aktif'}</div>
        </div>
        <div class="holo-ach-box">
          <div class="holo-ach-label">ACH TARGET SMT</div>
          <div class="holo-ach-val">${formatPct(smt.clusterAchPct)}</div>
        </div>
      </div>

      <div class="holo-kpi-grid">
        <div class="holo-kpi">
          <span class="kpi-label">FURNIPRO (Q)</span>
          <strong class="kpi-val">${Number(smt.furnipro || 0).toLocaleString('id-ID')}</strong>
        </div>
        <div class="holo-kpi">
          <span class="kpi-label">COMMSER (R)</span>
          <strong class="kpi-val">${Number(smt.commser || 0).toLocaleString('id-ID')}</strong>
        </div>
        <div class="holo-kpi">
          <span class="kpi-label">FURNITURE (S)</span>
          <strong class="kpi-val">${formatIdr(smt.furniture)}</strong>
        </div>
        <div class="holo-kpi">
          <span class="kpi-label">ACCESSORIS (T)</span>
          <strong class="kpi-val">${formatIdr(smt.accessoris)}</strong>
        </div>
      </div>

      <div class="holo-section">
        <div class="holo-section-title">TARGET VALUE SMT (API_MASTER AA–AB Baris 3–6)</div>
        <div class="holo-target-box">
          <div class="holo-kv">
            <span>Target Value SMT (${smt.cluster})</span>
            <strong>${formatIdr(smt.smtTargetValue)}</strong>
          </div>
          ${targetValueListHtml}
        </div>
      </div>

      <div class="holo-section">
        <div class="holo-section-title">CAPAIAN WEEKLY SMT VS TARGET WEEKLY</div>
        <div class="holo-weeks-grid">${weekRowsHtml}</div>
      </div>
    `;
  }

  /**
   * Render Info Akun MGR:
   * - Target Store & MTD Capaian Store
   * - Total Actual SMT yang memenuhi STD (tgl 1 s.d. akhir bulan)
   * - Total Actual SMT yang mencapai di setiap Weekly (tertinggi ke terendah)
   * - Total Actual SMT yang mencapai 80% Furniture, 20% Accessoris ("Tercapai" / "Belum Tercapai")
   */
  function renderMgrInfoPanel() {
    if (!els.mgrPanel) return;
    const mgr = state.world && state.world.mgrSummary;
    if (!mgr) {
      els.mgrPanel.innerHTML = `<div class="holo-empty">Memuat ringkasan Akun MGR...</div>`;
      return;
    }

    const weeklyRankHtml = (mgr.weeklyRanking || []).map((w, idx) => `
      <div class="mgr-rank-row">
        <div>
          <strong>#${idx + 1} ${w.weekLabel}</strong>
          <div class="mgr-muted">Actual Weekly: ${formatIdr(w.totalActualWeek)} / Target: ${formatIdr(w.totalTargetWeek)}</div>
        </div>
        <div class="mgr-count-pill">${w.achievedCount} / ${w.totalSmt} SMT</div>
      </div>
    `).join('');

    const status8020Html = (mgr.smt8020StatusList || []).map((item) => {
      const isOk = item.status === 'Tercapai';
      return `
        <div class="mgr-8020-row">
          <div>
            <strong>${item.name}</strong>
            <div class="mgr-muted">Furn: ${item.furnitureShare}% (${formatIdr(item.furniture)}) • Acc: ${item.accessorisShare}% (${formatIdr(item.accessoris)})</div>
          </div>
          <span class="${isOk ? 'status-tercapai' : 'status-belum'}">${item.status}</span>
        </div>
      `;
    }).join('');

    els.mgrPanel.innerHTML = `
      <div class="holo-header">
        <div>
          <div class="holo-tag">RINGKASAN INFO AKUN MGR</div>
          <h3 class="holo-title">Performa Store & Tim SMT</h3>
        </div>
      </div>

      <div class="holo-kpi-grid">
        <div class="holo-kpi">
          <span class="kpi-label">TARGET STORE</span>
          <strong class="kpi-val">${formatIdr(mgr.targetStore)}</strong>
        </div>
        <div class="holo-kpi">
          <span class="kpi-label">MTD CAPAIAN STORE</span>
          <strong class="kpi-val">${formatIdr(mgr.mtdStore)} (${formatPct(mgr.storeAchPct)})</strong>
        </div>
        <div class="holo-kpi">
          <span class="kpi-label">SMT MEMENUHI STD</span>
          <strong class="kpi-val">${mgr.totalSmtMeetStd} / ${mgr.totalSmtCount} SMT</strong>
        </div>
        <div class="holo-kpi">
          <span class="kpi-label">CAPAI 80% FURN / 20% ACC</span>
          <strong class="kpi-val">${mgr.achieved8020Count} / ${mgr.totalSmtCount} SMT Tercapai</strong>
        </div>
      </div>

      <div class="holo-note">${mgr.dailyHistoryNote || ''}</div>

      <div class="holo-section">
        <div class="holo-section-title">ACTUAL SMT MENCAPAI WEEKLY (TERTINGGI KE TERENDAH)</div>
        <div class="mgr-list">${weeklyRankHtml}</div>
      </div>

      <div class="holo-section">
        <div class="holo-section-title">INDIKATOR 80% FURNITURE & 20% ACCESSORIS PER SMT</div>
        <div class="mgr-list">${status8020Html}</div>
      </div>
    `;
  }

  function renderActiveView() {
    renderSmtHologramPanel();
    renderMgrInfoPanel();
  }

  async function loadWorldData() {
    if (els.statusBadge) {
      els.statusBadge.textContent = 'Sinkronisasi...';
    }
    try {
      const res = await fetch(`${APPS_SCRIPT_URL}?mode=world&t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!data || data.ok === false) {
        throw new Error((data && data.error) || 'Gagal memuat payload');
      }

      state.world = data;
      populateSmtDropdown(data.smtList || []);
      if (!state.selectedSmt && (data.smtList || []).length > 0) {
        state.selectedSmt = data.smtList[0];
      } else if (state.selectedSmt) {
        const updated = (data.smtList || []).find(s => String(s.nik) === String(state.selectedSmt.nik));
        state.selectedSmt = updated || (data.smtList && data.smtList[0]) || null;
      }

      engine.applyWorldSnapshot(data);
      renderActiveView();

      if (els.statusBadge) {
        els.statusBadge.textContent = `Live • ${new Date().toLocaleTimeString('id-ID')}`;
      }
    } catch (err) {
      console.error('Load world error:', err);
      if (els.statusBadge) {
        els.statusBadge.textContent = 'Offline / Fallback';
      }
      renderActiveView();
    }
  }

  if (els.smtSelect) {
    els.smtSelect.addEventListener('change', (e) => selectSmt(e.target.value));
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
