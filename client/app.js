/**
 * ISLAND OF J370 - Frontend Controller (app.js)
 * Mengatur integrasi Google Apps Script, data SMT, resume akun MGR,
 * hologram SMT terbaik di Pusat Info, dan sinkronisasi dunia 3D.
 */

const APPS_SCRIPT_URL =
  window.ISLAND_APPS_SCRIPT_URL ||
  'https://script.google.com/macros/s/REPLACE_WITH_DEPLOYMENT_ID/exec';

const VISITOR_TOKEN_KEY = 'island_j370_visitor_token_v1';

const AppState = {
  world: null,
  characters: [],
  structures: [],
  roads: [],
  smtAnalytics: [],
  topSmt: null,
  managerSummary: null,
  weeklyTargets: {},
  announcement: {
    active: false,
    message: '',
    gatherRequired: false,
    updatedAt: ''
  },
  selectedCharacter: null,
  smtAuthSession: null,
  mgrAuthSession: null,
  visitorToken: '',
  activeTab: 'sales' // 'sales' | 'target_dept'
};

(function bootstrapApp() {
  AppState.visitorToken = getOrCreateVisitorToken();
  bindGlobalUiListeners();
  loadWorldSnapshot();
})();

function getOrCreateVisitorToken() {
  try {
    const existing = window.localStorage.getItem(VISITOR_TOKEN_KEY);
    if (existing) return existing;
    const generated = 'vis_' + Math.random().toString(36).slice(2, 12) + '_' + Date.now().toString(36);
    window.localStorage.setItem(VISITOR_TOKEN_KEY, generated);
    return generated;
  } catch (_err) {
    return 'vis_mem_' + Date.now().toString(36);
  }
}

async function apiRequest(action, payload = {}, method = 'GET') {
  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('REPLACE_WITH_DEPLOYMENT_ID')) {
    return null;
  }

  const query = new URLSearchParams(
    Object.assign({ action, visitorToken: AppState.visitorToken }, method === 'GET' ? payload : {})
  );

  if (method === 'GET') {
    const res = await fetch(`${APPS_SCRIPT_URL}?${query.toString()}`, {
      method: 'GET',
      cache: 'no-store'
    });
    return await res.json();
  }

  const res = await fetch(`${APPS_SCRIPT_URL}?action=${encodeURIComponent(action)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.assign({ action, visitorToken: AppState.visitorToken }, payload))
  });
  return await res.json();
}

async function loadWorldSnapshot() {
  try {
    const resp = await apiRequest('world', {}, 'GET');
    if (resp && resp.ok && resp.world) {
      applyWorldPayload(resp.world);
      return;
    }
  } catch (err) {
    console.warn('Fallback ke snapshot lokal J370:', err);
  }

  applyWorldPayload(buildFallbackWorldData());
}

function applyWorldPayload(world) {
  AppState.world = world;
  AppState.smtAnalytics = Array.isArray(world.smtAnalytics) ? world.smtAnalytics : [];
  AppState.weeklyTargets = world.weeklyTargets || {};
  AppState.managerSummary = world.managerSummary || buildFallbackManagerSummary(AppState.smtAnalytics);
  AppState.topSmt = world.topSmt || pickTopSmt(AppState.smtAnalytics);
  AppState.announcement = world.announcement || AppState.announcement;

  AppState.characters = mergeCharacterSmtData(
    Array.isArray(world.characters) ? world.characters : buildDefaultCharacters(),
    AppState.smtAnalytics
  );
  AppState.structures = Array.isArray(world.structures) && world.structures.length
    ? world.structures
    : buildDefaultStructures();
  AppState.roads = Array.isArray(world.roads) && world.roads.length
    ? world.roads
    : buildDefaultRoads();

  renderAnnouncementBanner(AppState.announcement);
  renderManagerSummaryPanel(AppState.managerSummary);
  renderTopSmtHologramInInfoCenter(AppState.topSmt);

  syncEngineWorld();
}

function syncEngineWorld() {
  const engine = window.MeadowEngine || window.IslandEngine || null;
  if (!engine) return;

  if (typeof engine.setStructures === 'function') {
    engine.setStructures(AppState.structures);
  }
  if (typeof engine.setRoads === 'function') {
    engine.setRoads(AppState.roads);
  }
  if (typeof engine.setCharacters === 'function') {
    engine.setCharacters(AppState.characters);
  }
  if (typeof engine.setTopSmtHologram === 'function') {
    engine.setTopSmtHologram(AppState.topSmt);
  }
}

function mergeCharacterSmtData(characters, smtList) {
  return characters.map((charItem, idx) => {
    const matched =
      charItem.smtData ||
      smtList.find(
        (s) =>
          (s.code && charItem.code && String(s.code).toLowerCase() === String(charItem.code).toLowerCase()) ||
          (s.name && charItem.name && String(s.name).toLowerCase() === String(charItem.name).toLowerCase())
      ) ||
      smtList[idx] ||
      null;

    return Object.assign({}, charItem, {
      smtData: matched
    });
  });
}

function pickTopSmt(smtList) {
  if (!Array.isArray(smtList) || smtList.length === 0) return null;
  return smtList.slice().sort((a, b) => (b.compositeScore || 0) - (a.compositeScore || 0))[0];
}

/**
 * Dipanggil ketika karakter 3D diklik atau dipilih dari daftar SMT
 */
function handleCharacterSelected(characterOrId) {
  const found =
    typeof characterOrId === 'object' && characterOrId !== null
      ? characterOrId
      : AppState.characters.find(
          (c) =>
            c.id === characterOrId ||
            c.code === characterOrId ||
            c.name === characterOrId
        );

  if (!found) return;

  const merged = mergeCharacterSmtData([found], AppState.smtAnalytics)[0];
  AppState.selectedCharacter = merged;

  renderSmtHologramDetail(merged);

  const panel = document.getElementById('smt-hologram-panel');
  if (panel) {
    panel.classList.remove('hidden');
    panel.setAttribute('data-open', 'true');
  }

  const engine = window.MeadowEngine || window.IslandEngine;
  if (engine && typeof engine.focusCharacterHologram === 'function') {
    engine.focusCharacterHologram(merged);
  }
}

function renderSmtHologramDetail(character) {
  const panel = document.getElementById('smt-hologram-panel');
  if (!panel) return;

  const smt = character.smtData || {};
  const furnipro = smt.furnipro || { actual: 0, target: 40, pct: 0 };
  const comser = smt.comser || { actual: 0, target: 1000000, pct: 0 };
  const furniture = smt.furniture || { actual: 0, sharePct: 0, benchmarkPct: 80 };
  const accessorisy = smt.accessorisy || { actual: 0, sharePct: 0, benchmarkPct: 20 };
  const targetVal = smt.targetValueRange || { aa: 0, ab: 0, total: 0 };
  const weeks = Array.isArray(smt.weeks) && smt.weeks.length ? smt.weeks : buildEmptyWeeks();

  const headerTitle =
    panel.querySelector('[data-hologram-title]') ||
    panel.querySelector('.hologram-title') ||
    panel.querySelector('h2, h3');
  if (headerTitle) {
    headerTitle.textContent = `${character.code || smt.code || ''} - ${character.name || smt.name || 'SMT'}`.trim();
  }

  const bodyContainer =
    panel.querySelector('[data-hologram-body]') ||
    panel.querySelector('.hologram-body') ||
    panel;

  const salesTabHtml = `
    <div class="j370-holo-grid">
      <div class="j370-holo-card">
        <strong>Furnipro (Target 40)</strong>
        <div>Capaian: ${formatNum(furnipro.actual)} (${formatPct(furnipro.pct)})</div>
      </div>
      <div class="j370-holo-card">
        <strong>Comser (Target 1.000.000)</strong>
        <div>Capaian: ${formatCurrency(comser.actual)} (${formatPct(comser.pct)})</div>
      </div>
      <div class="j370-holo-card">
        <strong>Furniture (Kolom S)</strong>
        <div>Value: ${formatCurrency(furniture.actual)} (${formatPct(furniture.sharePct)} / Std 80%)</div>
      </div>
      <div class="j370-holo-card">
        <strong>Accessoris (Kolom T)</strong>
        <div>Value: ${formatCurrency(accessorisy.actual)} (${formatPct(accessorisy.sharePct)} / Std 20%)</div>
      </div>
    </div>
    <div class="j370-holo-badge">
      Komposisi 80/20: <strong>${smt.mix8020Status || 'Belum Tercapai'}</strong>
    </div>
    <div class="j370-weeks-list">
      ${weeks
        .map(
          (w) => `
        <div class="j370-week-row">
          <span>Week ${w.week}</span>
          <span>Actual: ${formatCurrency(w.actual)}</span>
          <span>Target: ${formatCurrency(w.target)}</span>
          <span>${formatPct(w.achievementPct)}</span>
        </div>
      `
        )
        .join('')}
    </div>
  `;

  const targetDeptTabHtml = `
    <div class="j370-holo-grid">
      <div class="j370-holo-card">
        <strong>Target Value SMT (AA3:AB6)</strong>
        <div>AA: ${formatCurrency(targetVal.aa)} | AB: ${formatCurrency(targetVal.ab)}</div>
        <div>Total Target: ${formatCurrency(targetVal.total)}</div>
      </div>
      <div class="j370-holo-card">
        <strong>Capaian vs Target</strong>
        <div>Total Actual Weekly: ${formatCurrency(smt.totalActualWeekly || 0)}</div>
        <div>Pencapaian: ${formatPct(smt.achievementPct || 0)}</div>
      </div>
    </div>
  `;

  let dynamicSlot = bodyContainer.querySelector('[data-j370-dynamic-content]');
  if (!dynamicSlot) {
    dynamicSlot = document.createElement('div');
    dynamicSlot.setAttribute('data-j370-dynamic-content', 'true');
    bodyContainer.appendChild(dynamicSlot);
  }
  dynamicSlot.innerHTML = AppState.activeTab === 'target_dept' ? targetDeptTabHtml : salesTabHtml;
}

/**
 * Menampilkan Hologram SMT Terbaik di Pusat Info
 */
function renderTopSmtHologramInInfoCenter(topSmt) {
  const infoDialog = document.getElementById('info-center-dialog');
  if (!infoDialog) return;

  let container = infoDialog.querySelector('[data-top-smt-hologram]');
  if (!container) {
    container = document.createElement('div');
    container.setAttribute('data-top-smt-hologram', 'true');
    container.className = 'j370-top-smt-hologram';
    infoDialog.prepend(container);
  }

  if (!topSmt) {
    container.innerHTML = '<p>Belum ada data hologram SMT terbaik.</p>';
    return;
  }

  const photoMarkup = topSmt.photoUrl
    ? `<img src="${escapeAttr(topSmt.photoUrl)}" alt="${escapeAttr(topSmt.name)}" class="j370-holo-photo" />`
    : `<div class="j370-holo-avatar-placeholder">${escapeHtml((topSmt.name || 'SMT').slice(0, 2).toUpperCase())}</div>`;

  container.innerHTML = `
    <div class="j370-hologram-banner">
      <div class="j370-holo-visual">${photoMarkup}</div>
      <div class="j370-holo-meta">
        <div class="j370-holo-tag">HOLOGRAM SMT TERBAIK · PENCAPAIAN TERTINGGI</div>
        <h4>${escapeHtml(topSmt.code || '')} - ${escapeHtml(topSmt.name || '')}</h4>
        <div>Skor Pencapaian: <strong>${formatPct(topSmt.achievementPct || 0)}</strong> (Skor Gabungan: ${formatNum(topSmt.compositeScore || 0)})</div>
        <div>Furnipro: <strong>${formatNum(topSmt.furnipro?.actual || 0)}</strong> | Comser: <strong>${formatCurrency(topSmt.comser?.actual || 0)}</strong></div>
        <div>Mix 80/20: <strong>${escapeHtml(topSmt.mix8020Status || 'Belum Tercapai')}</strong></div>
      </div>
    </div>
  `;
}

/**
 * Resume Akun MGR:
 * - Target store
 * - MTD Capaian Store
 * - Total Actual SMT yang memenuhi std dari tgl 1 sampai akhir bulan setiap bulannya
 * - Total Actual SMT yang mencapai di setiap Weekly dari tertinggi ke terendah
 * - Total Actual SMT yang mencapai 80% Furniture, 20% Accessoris + indikator Tercapai / Belum Tercapai
 */
function renderManagerSummaryPanel(summary) {
  if (!summary) return;

  const targetEl =
    document.querySelector('[data-mgr-target-store]') ||
    document.getElementById('mgr-target-store');
  const mtdEl =
    document.querySelector('[data-mgr-mtd-capaian]') ||
    document.getElementById('mgr-mtd-capaian');
  const monthlyEl =
    document.querySelector('[data-mgr-monthly-std]') ||
    document.getElementById('mgr-monthly-std');
  const weeklyRankEl =
    document.querySelector('[data-mgr-weekly-ranking]') ||
    document.getElementById('mgr-weekly-ranking');
  const mix8020El =
    document.querySelector('[data-mgr-mix-8020]') ||
    document.getElementById('mgr-mix-8020');

  if (targetEl) {
    targetEl.textContent = formatCurrency(summary.targetStore || 0);
  }
  if (mtdEl) {
    mtdEl.textContent = `${formatCurrency(summary.mtdCapaianStore || 0)} (${formatPct(summary.mtdAchievementPct || 0)})`;
  }

  if (monthlyEl) {
    const months = Array.isArray(summary.monthlyStdSummary) ? summary.monthlyStdSummary : [];
    monthlyEl.innerHTML = months
      .map(
        (m) => `
      <div class="j370-mgr-row">
        <strong>${escapeHtml(m.monthLabel)} (${escapeHtml(m.periodRange)})</strong>
        <div>SMT Memenuhi Std: <strong>${m.qualifiedCount} / ${m.totalSmt}</strong></div>
        <div>Total Actual SMT Memenuhi Std: <strong>${formatCurrency(m.totalActualQualifiedSmt)}</strong></div>
      </div>
    `
      )
      .join('');
  }

  if (weeklyRankEl) {
    const weeks = Array.isArray(summary.weeklyRanking) ? summary.weeklyRanking : [];
    weeklyRankEl.innerHTML = weeks
      .map((wk) => {
        const listHtml = (wk.ranking || [])
          .map(
            (r, idx) =>
              `<li>#${idx + 1} ${escapeHtml(r.name)}: <strong>${formatCurrency(r.actual)}</strong> (${formatPct(r.achievementPct)})</li>`
          )
          .join('');
        return `
        <div class="j370-mgr-week-block">
          <div><strong>${escapeHtml(wk.label)}</strong> · Total Actual SMT: <strong>${formatCurrency(wk.totalActualSmt)}</strong></div>
          <ol>${listHtml}</ol>
        </div>
      `;
      })
      .join('');
  }

  if (mix8020El) {
    const mix = summary.mix8020 || { items: [] };
    const rowsHtml = (mix.items || [])
      .map(
        (item) => `
      <div class="j370-mix-row">
        <span>${escapeHtml(item.name)} (Furn ${formatPct(item.furnitureSharePct)} / Acc ${formatPct(item.accessorisySharePct)})</span>
        <span>Actual: <strong>${formatCurrency(item.actualTotal)}</strong></span>
        <span class="j370-status-pill ${item.meets8020 ? 'is-achieved' : 'is-pending'}">${escapeHtml(item.indikator)}</span>
      </div>
    `
      )
      .join('');

    mix8020El.innerHTML = `
      <div>Total Actual SMT (80% Furniture / 20% Accessoris): <strong>${formatCurrency(mix.totalActualTercapai || 0)}</strong> (${mix.countTercapai || 0}/${mix.totalSmt || 0} SMT)</div>
      <div class="j370-mix-list">${rowsHtml}</div>
    `;
  }
}

function renderAnnouncementBanner(announcement) {
  const banner = document.getElementById('announcement-banner');
  if (!banner) return;
  if (announcement && announcement.active && announcement.message) {
    banner.textContent = announcement.gatherRequired
      ? `${announcement.message} — Harap kumpul di Area Tengah.`
      : announcement.message;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function bindGlobalUiListeners() {
  document.addEventListener('click', (ev) => {
    const tabBtn = ev.target.closest('[data-hologram-tab]');
    if (tabBtn) {
      AppState.activeTab = tabBtn.getAttribute('data-hologram-tab') || 'sales';
      if (AppState.selectedCharacter) {
        renderSmtHologramDetail(AppState.selectedCharacter);
      }
      return;
    }

    const closeBtn = ev.target.closest('[data-close-hologram]');
    if (closeBtn) {
      const panel = document.getElementById('smt-hologram-panel');
      if (panel) {
        panel.classList.add('hidden');
        panel.setAttribute('data-open', 'false');
      }
    }
  });

  window.addEventListener('j370:character-click', (ev) => {
    if (ev && ev.detail) {
      handleCharacterSelected(ev.detail);
    }
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      const panel = document.getElementById('smt-hologram-panel');
      if (panel && !panel.classList.contains('hidden')) {
        panel.classList.add('hidden');
        panel.setAttribute('data-open', 'false');
      }
    }
  });
}

function buildEmptyWeeks() {
  return [1, 2, 3, 4, 5, 6].map((w) => ({
    week: w,
    actual: 0,
    target: 0,
    achievementPct: 0
  }));
}

function buildDefaultCharacters() {
  return [
    { id: 'smt-1', code: 'SMT-01', name: 'SMT 1', role: 'SMT', x: -12, z: 6 },
    { id: 'smt-2', code: 'SMT-02', name: 'SMT 2', role: 'SMT', x: -4, z: 6 },
    { id: 'smt-3', code: 'SMT-03', name: 'SMT 3', role: 'SMT', x: 4, z: 6 },
    { id: 'smt-4', code: 'SMT-04', name: 'SMT 4', role: 'SMT', x: 12, z: 6 }
  ];
}

function buildDefaultStructures() {
  return [
    { id: 'bldg-center-info', name: 'Pusat Info J370', type: 'info_center', x: 0, z: -12, w: 12, d: 10, h: 8, color: '#2b6cb0' },
    { id: 'bldg-smt-1', name: 'Gudang SMT 01', type: 'smt_hub', x: -18, z: -4, w: 9, d: 8, h: 6.5, color: '#2f855a' },
    { id: 'bldg-smt-2', name: 'Gudang SMT 02', type: 'smt_hub', x: 18, z: -4, w: 9, d: 8, h: 6.5, color: '#b7791f' },
    { id: 'bldg-mgr-hq', name: 'Kantor Manager', type: 'mgr_hq', x: 0, z: -26, w: 14, d: 10, h: 9, color: '#4a5568' }
  ];
}

function buildDefaultRoads() {
  return [
    { id: 'road-main-ns', name: 'Jalur Utama Utara-Selatan', fromX: 0, fromZ: -32, toX: 0, toZ: 24, width: 5.2, color: '#374151' },
    { id: 'road-smt-ew', name: 'Jalur Akses SMT Timur-Barat', fromX: -26, fromZ: -4, toX: 26, toZ: -4, width: 4.4, color: '#4b5563' }
  ];
}

function buildFallbackManagerSummary(smtList) {
  const totalActual = smtList.reduce((s, x) => s + (x.totalActualWeekly || 0), 0);
  return {
    targetStore: 0,
    mtdCapaianStore: totalActual,
    mtdAchievementPct: 0,
    monthlyStdSummary: [],
    weeklyRanking: [],
    mix8020: {
      countTercapai: 0,
      totalSmt: smtList.length,
      totalActualTercapai: 0,
      items: []
    }
  };
}

function buildFallbackWorldData() {
  const smtAnalytics = [
    {
      id: 'smt-01',
      code: 'SMT-01',
      name: 'SMT 01',
      targetValueRange: { aa: 0, ab: 0, total: 0 },
      furnipro: { actual: 0, target: 40, pct: 0 },
      comser: { actual: 0, target: 1000000, pct: 0 },
      furniture: { actual: 0, sharePct: 0, benchmarkPct: 80 },
      accessorisy: { actual: 0, sharePct: 0, benchmarkPct: 20 },
      mix8020Status: 'Belum Tercapai',
      meets8020: false,
      weeks: buildEmptyWeeks(),
      totalActualWeekly: 0,
      totalTargetWeekly: 0,
      achievementPct: 0,
      compositeScore: 0
    }
  ];
  return {
    title: 'ISLAND OF J370',
    characters: buildDefaultCharacters(),
    structures: buildDefaultStructures(),
    roads: buildDefaultRoads(),
    smtAnalytics,
    topSmt: smtAnalytics[0],
    managerSummary: buildFallbackManagerSummary(smtAnalytics)
  };
}

function formatNum(n) {
  return new Intl.NumberFormat('id-ID').format(Number(n) || 0);
}

function formatCurrency(n) {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(Number(n) || 0);
}

function formatPct(n) {
  return (Number(n) || 0).toFixed(1) + '%';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, '&#39;');
}
