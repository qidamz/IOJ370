import { createMeadowWorldEngine } from "./voxel/meadow_engine.js";
import { createCharacterBuilderController } from "./character_builder.js";
import { createMultiplayerClient } from "./multiplayer_client.js";

const urlParams = new URLSearchParams(location.search);
const isOgCapture = urlParams.get("og") === "1";
if (isOgCapture) {
  document.body.dataset.ogCapture = "1";
}

const worldCanvas = document.getElementById("world-canvas");
const islandBrandSub = document.getElementById("island-brand-sub");

const hoverCard = document.getElementById("hover-card");
const hoverName = document.getElementById("hover-name");
const hoverFeed = document.getElementById("hover-feed");
const hoverStatus = document.getElementById("hover-status");
const weaveToast = document.getElementById("weave-toast");

const camPanBtn = document.getElementById("cam-pan-btn");
const camOrbitBtn = document.getElementById("cam-orbit-btn");
const camWalkBtn = document.getElementById("cam-walk-btn");
const recenterBtn = document.getElementById("recenter-btn");
const recenterCompass = document.getElementById("recenter-compass");
const infoCenterBtn = document.getElementById("info-center-btn");
const managerInfoBtn = document.getElementById("manager-info-btn");
const mgrResumeBtn = document.getElementById("mgr-resume-btn");
const avatarBtn = document.getElementById("avatar-btn");
const avatarBtnLabel = document.getElementById("avatar-btn-label");
const avatarSwatchDot = document.getElementById("avatar-swatch-dot");
const accountSwitchBtn = document.getElementById("account-switch-btn");
const accountSwitchLabel = document.getElementById("account-switch-label");
const onlinePill = document.getElementById("online-pill");
const onlineCountEl = document.getElementById("online-count");
const interactPromptBtn = document.getElementById("interact-prompt");
const interactKeyEl = document.getElementById("interact-key");
const interactLabelEl = document.getElementById("interact-label");
const walkEscHintBtn = document.getElementById("walk-esc-hint");
const avatarDialog = document.getElementById("avatar-dialog");

// Player Emote & Info Download Bar DOM
const playerActionBar = document.getElementById("player-action-bar");
const actionWaveBtn = document.getElementById("action-wave-btn");
const actionJumpBtn = document.getElementById("action-jump-btn");
const actionDownloadInfoBtn = document.getElementById("action-download-info-btn");

// Gather Alert Banner DOM
const gatherAlertBanner = document.getElementById("gather-alert-banner");
const gatherAlertBadge = document.getElementById("gather-alert-badge");
const gatherAlertTitle = document.getElementById("gather-alert-title");
const gatherAlertMsg = document.getElementById("gather-alert-msg");
const gatherAlertBtn = document.getElementById("gather-alert-btn");

const walkJoystick = document.getElementById("walk-joystick");
const walkJoystickKnob = document.getElementById("walk-joystick-knob");
const walkJoyUp = document.getElementById("walk-joy-up");
const walkJoyDown = document.getElementById("walk-joy-down");
const walkJoyLeft = document.getElementById("walk-joy-left");
const walkJoyRight = document.getElementById("walk-joy-right");

// Hologram Inspector DOM
const holoPanel = document.getElementById("smt-hologram-panel");
const holoPrevBtn = document.getElementById("holo-prev-btn");
const holoNextBtn = document.getElementById("holo-next-btn");
const holoBuildingBtn = document.getElementById("holo-building-btn");
const holoCloseBtn = document.getElementById("holo-close-btn");
const holoAvatarWrap = document.getElementById("holo-avatar-wrap");
const holoNik = document.getElementById("holo-nik");
const holoName = document.getElementById("holo-name");
const holoSummarySub = document.getElementById("holo-summary-sub");
const holoEditCharBtn = document.getElementById("holo-edit-char-btn");
const holoTabSales = document.getElementById("holo-tab-sales");
const holoTabTargets = document.getElementById("holo-tab-targets");
const holoViewSales = document.getElementById("holo-view-sales");
const holoViewTargets = document.getElementById("holo-view-targets");
const holoKpiGrid = document.getElementById("holo-kpi-grid");
const holoMainTargets = document.getElementById("holo-main-targets");
const holoWeeklyTotal = document.getElementById("holo-weekly-total");
const holoWeeklyBars = document.getElementById("holo-weekly-bars");
const holoTargetFoot = document.getElementById("holo-target-foot");
const holoTargetsSummary = document.getElementById("holo-targets-summary");
const holoTargetsTbody = document.getElementById("holo-targets-tbody");

// Pre-World Auth Gate DOM
const authGateOverlay = document.getElementById("auth-gate-overlay");
const gateLoginStep = document.getElementById("gate-login-step");
const gateCharStep = document.getElementById("gate-char-step");
const gateTabSmt = document.getElementById("gate-tab-smt");
const gateTabManager = document.getElementById("gate-tab-manager");
const smtNamesDatalist = document.getElementById("smt-names-datalist");
const gateSmtForm = document.getElementById("gate-smt-form");
const gateSmtUsername = document.getElementById("gate-smt-username");
const gateSmtPassword = document.getElementById("gate-smt-password");
const gateSmtTogglePw = document.getElementById("gate-smt-toggle-pw");
const gateSmtError = document.getElementById("gate-smt-error");
const gateSmtSubmitBtn = document.getElementById("gate-smt-submit-btn");
const gateManagerForm = document.getElementById("gate-manager-form");
const gateManagerSetupNote = document.getElementById("gate-manager-setup-note");
const gateManagerUsername = document.getElementById("gate-manager-username");
const gateManagerPwLabel = document.getElementById("gate-manager-pw-label");
const gateManagerPassword = document.getElementById("gate-manager-password");
const gateManagerTogglePw = document.getElementById("gate-manager-toggle-pw");
const gateManagerError = document.getElementById("gate-manager-error");
const gateManagerSubmitBtn = document.getElementById("gate-manager-submit-btn");
const gateWelcomeRole = document.getElementById("gate-welcome-role");
const gateWelcomeName = document.getElementById("gate-welcome-name");
const gateWelcomeSub = document.getElementById("gate-welcome-sub");
const gateOpenBuilderBtn = document.getElementById("gate-open-builder-btn");
const gateEnterDirectBtn = document.getElementById("gate-enter-direct-btn");
const gateSwitchBackBtn = document.getElementById("gate-switch-back-btn");

// Pusat Informasi J370 Dialog DOM
const infoCenterDialog = document.getElementById("info-center-dialog");
const infoCenterCloseBtn = document.getElementById("info-center-close-btn");
const infoAnnGatherPill = document.getElementById("info-ann-gather-pill");
const infoAnnActive = document.getElementById("info-ann-active");
const infoAnnTitle = document.getElementById("info-ann-title");
const infoAnnMessage = document.getElementById("info-ann-message");
const infoAnnMeta = document.getElementById("info-ann-meta");
const infoAnnEmpty = document.getElementById("info-ann-empty");
const infoDownloadBtn = document.getElementById("info-download-btn");
const infoGotoPlazaBtn = document.getElementById("info-goto-plaza-btn");
const infoTop3List = document.getElementById("info-top3-list");
const infoManagerPanel = document.getElementById("info-manager-panel");
const infoManagerForm = document.getElementById("info-manager-form");
const infoMgrResumeSection = document.getElementById("info-mgr-resume-section");
const infoMgrResumeBody = document.getElementById("info-mgr-resume-body");
const mgrAnnTitle = document.getElementById("mgr-ann-title");
const mgrAnnMessage = document.getElementById("mgr-ann-message");
const mgrAnnGather = document.getElementById("mgr-ann-gather");
const mgrAnnError = document.getElementById("mgr-ann-error");
const mgrAnnClearBtn = document.getElementById("mgr-ann-clear-btn");
const mgrAnnSaveBtn = document.getElementById("mgr-ann-save-btn");

// SMT Login Dialog DOM (quick re-login / switch SMT)
const smtLoginDialog = document.getElementById("smt-login-dialog");
const smtLoginForm = document.getElementById("smt-login-form");
const smtLoginUsername = document.getElementById("smt-login-username");
const smtLoginPassword = document.getElementById("smt-login-password");
const smtLoginTogglePw = document.getElementById("smt-login-toggle-pw");
const smtLoginError = document.getElementById("smt-login-error");
const smtLoginCloseBtn = document.getElementById("smt-login-close-btn");
const smtLoginCancelBtn = document.getElementById("smt-login-cancel-btn");
const smtLoginSubmitBtn = document.getElementById("smt-login-submit-btn");

// Directory Dock DOM
const smtDirectory = document.getElementById("smt-directory");
const smtSearchInput = document.getElementById("smt-search-input");
const smtDirCloseBtn = document.getElementById("smt-dir-close-btn");
const smtDirectoryList = document.getElementById("smt-directory-list");
const smtDockToggleBtn = document.getElementById("smt-dock-toggle-btn");
const smtDockLabel = document.getElementById("smt-dock-label");

const NUM_ID = new Intl.NumberFormat("id-ID");

function formatRp(val) {
  if (val === null || val === undefined || !Number.isFinite(val)) return "-";
  const sign = val < 0 ? "-" : "";
  return `${sign}Rp ${NUM_ID.format(Math.abs(Math.round(val)))}`;
}

function formatDateTimeId(isoStr) {
  if (!isoStr) return "";
  try {
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return "";
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(dt);
  } catch {
    return "";
  }
}

function getInitials(name) {
  const parts = String(name || "SMT").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

let worldData = null;
let selectedVillagerData = null;
let activeHoloTab = "sales";
// Session token lives strictly in JS memory (never written to localStorage/sessionStorage)
let smtAuthSession = null;
let enteredWorld = isOgCapture;
let gateTabMode = "smt";
let pendingGateBuilderEntry = false;
let lastAvatarSavedFlag = false;
let lastAnnouncementKey = "";
let hoveringChar = false;
let toastTimer = null;

if (isOgCapture && authGateOverlay) {
  authGateOverlay.hidden = true;
}

const VISITOR_STORAGE_KEY = "island_j370_visitor_token_v1";
let cachedVisitorToken = (() => {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem(VISITOR_STORAGE_KEY) : null;
  } catch {
    return null;
  }
})();

const CLIENT_TIMEZONE = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
})();

function storeVisitorToken(token) {
  if (typeof token !== "string" || !token.includes(".")) return;
  cachedVisitorToken = token;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(VISITOR_STORAGE_KEY, token);
    }
  } catch {
    // ignore storage limits inside iframes
  }
}

function buildVisitorHeaders(extra = {}) {
  const headers = { ...extra };
  if (cachedVisitorToken) {
    headers["x-meadow-visitor"] = cachedVisitorToken;
  }
  if (CLIENT_TIMEZONE) {
    headers["x-meadow-tz"] = CLIENT_TIMEZONE;
  }
  return headers;
}
window.__geminIslandVisitorHeaders = buildVisitorHeaders;

function showToast(text, durationMs = 3800) {
  if (!text || isOgCapture || !weaveToast) return;
  weaveToast.textContent = text;
  weaveToast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    weaveToast.hidden = true;
  }, durationMs);
}

let engine = null;
let characterBuilder = null;
let mpClient = null;
let activeInteractionPrompt = null;
let lastAvatarDialogCloseMs = -1000;
let currentCamMode = "pan";
let sawTouchInput = false;
let joyPointerId = null;

function syncAvatarSwatchDot(app) {
  if (!avatarSwatchDot || !app || typeof app !== "object") return;
  const swatchColor =
    (typeof app.topColor === "string" && app.topColor) ||
    (typeof app.hatColor === "string" && app.hatColor) ||
    "#4c82d4";
  avatarSwatchDot.style.backgroundColor = swatchColor;
}

function updateOnlinePill(count) {
  if (!onlinePill) return;
  if (isOgCapture || typeof count !== "number" || !Number.isFinite(count) || count < 1) {
    onlinePill.hidden = true;
    return;
  }
  const clean = Math.max(1, Math.trunc(count));
  if (onlineCountEl) {
    onlineCountEl.textContent = String(clean);
  }
  onlinePill.hidden = false;
}

function isMobileWalkViewport() {
  if (sawTouchInput) return true;
  if (window.matchMedia?.("(pointer: coarse)")?.matches) return true;
  return window.innerWidth <= 768;
}

function resetWalkJoystick() {
  joyPointerId = null;
  walkJoystick?.classList.remove("is-active");
  walkJoystickKnob?.setAttribute("transform", "translate(0 0)");
  walkJoyUp?.classList.remove("is-lit");
  walkJoyDown?.classList.remove("is-lit");
  walkJoyLeft?.classList.remove("is-lit");
  walkJoyRight?.classList.remove("is-lit");
  engine?.setJoystickInput(0, 0);
}

function syncWalkJoystickVisibility() {
  const show =
    !isOgCapture &&
    enteredWorld &&
    isMobileWalkViewport() &&
    (currentCamMode === "walk" || Boolean(smtAuthSession));
  if (walkJoystick) {
    walkJoystick.hidden = !show;
  }
  if (show) {
    document.body.dataset.walkMobile = "1";
  } else {
    delete document.body.dataset.walkMobile;
    resetWalkJoystick();
  }
}

function syncCameraModeUI(mode) {
  currentCamMode = mode;
  const isPan = mode === "pan";
  const isOrbit = mode === "orbit";
  const isWalk = mode === "walk";
  if (camPanBtn) {
    camPanBtn.classList.toggle("is-active", isPan);
    camPanBtn.setAttribute("aria-pressed", isPan ? "true" : "false");
  }
  if (camOrbitBtn) {
    camOrbitBtn.classList.toggle("is-active", isOrbit);
    camOrbitBtn.setAttribute("aria-pressed", isOrbit ? "true" : "false");
  }
  if (camWalkBtn) {
    camWalkBtn.classList.toggle("is-active", isWalk);
    camWalkBtn.setAttribute("aria-pressed", isWalk ? "true" : "false");
  }
  syncWalkJoystickVisibility();
  if (walkEscHintBtn) {
    walkEscHintBtn.hidden = isOgCapture || !isWalk || isMobileWalkViewport();
  }
}

const demoClickTimers = new WeakMap();

function triggerCameraButtonClickFX(mode) {
  syncCameraModeUI(mode);
  const btn = mode === "walk" ? camWalkBtn : mode === "orbit" ? camOrbitBtn : camPanBtn;
  if (!btn || isOgCapture) return;
  const prevTimer = demoClickTimers.get(btn);
  if (prevTimer) clearTimeout(prevTimer);
  btn.classList.remove("is-demo-click");
  void btn.offsetWidth;
  btn.classList.add("is-demo-click");
  demoClickTimers.set(
    btn,
    setTimeout(() => {
      btn.classList.remove("is-demo-click");
    }, 740),
  );
}

function getAnnouncementKey(ann) {
  if (!ann) return "";
  return `${ann.updatedAt || ""}|${ann.title || ""}|${ann.message || ""}|${ann.gatherRequired ? "1" : "0"}`;
}

function syncManagerAnnouncementForm(force = false) {
  if (!infoManagerPanel) return;
  const isMgr = smtAuthSession?.role === "manager";
  infoManagerPanel.hidden = !isMgr;
  if (!isMgr) return;
  const ann = worldData?.announcement || null;
  if (force || !infoCenterDialog?.open) {
    if (mgrAnnTitle) mgrAnnTitle.value = ann?.title || "";
    if (mgrAnnMessage) mgrAnnMessage.value = ann?.message || "";
    if (mgrAnnGather) mgrAnnGather.checked = ann ? Boolean(ann.gatherRequired) : true;
    if (mgrAnnError) {
      mgrAnnError.textContent = "";
      mgrAnnError.hidden = true;
    }
  }
}

function syncAnnouncementUI(prevKey = null) {
  const ann = worldData?.announcement || null;
  const nextKey = getAnnouncementKey(ann);

  if (gatherAlertBanner) {
    const showBanner = !isOgCapture && enteredWorld && Boolean(ann);
    gatherAlertBanner.hidden = !showBanner;
    if (showBanner && ann) {
      gatherAlertBanner.classList.toggle("is-gather-urgent", Boolean(ann.gatherRequired));
      if (gatherAlertBadge) {
        gatherAlertBadge.textContent = ann.gatherRequired
          ? "KUMPUL AREA TENGAH"
          : "INFO MANAGER J370";
      }
      if (gatherAlertTitle) {
        gatherAlertTitle.textContent = ann.title || "Informasi J370";
      }
      if (gatherAlertMsg) {
        gatherAlertMsg.textContent = ann.message || "";
      }
      if (gatherAlertBtn) {
        gatherAlertBtn.textContent = ann.gatherRequired
          ? "Kumpul di Area Tengah & Baca"
          : "Baca di Pusat Info J370";
      }
    }
  }

  if (infoAnnActive && infoAnnEmpty) {
    if (ann) {
      infoAnnActive.hidden = false;
      infoAnnEmpty.hidden = true;
      if (infoAnnTitle) infoAnnTitle.textContent = ann.title || "Informasi J370";
      if (infoAnnMessage) infoAnnMessage.textContent = ann.message || "";
      if (infoAnnGatherPill) infoAnnGatherPill.hidden = !ann.gatherRequired;
      if (infoAnnMeta) {
        const when = formatDateTimeId(ann.updatedAt);
        const by = ann.updatedBy || "MANAGER J370";
        infoAnnMeta.textContent = when ? `Dikirim oleh ${by} · ${when}` : `Dikirim oleh ${by}`;
      }
    } else {
      infoAnnActive.hidden = true;
      infoAnnEmpty.hidden = false;
      if (infoAnnGatherPill) infoAnnGatherPill.hidden = true;
    }
  }

  syncManagerAnnouncementForm(false);

  if (prevKey !== null && nextKey && nextKey !== prevKey && enteredWorld && !isOgCapture) {
    showToast(
      ann?.gatherRequired
        ? `Info Manager: "${ann.title}" — Harap kumpul di Area Tengah!`
        : `Info baru Manager: "${ann?.title || "Informasi J370"}"`,
      4800,
    );
  }
  lastAnnouncementKey = nextKey;
}

function renderTop3Performers() {
  if (!infoTop3List) return;
  const list = Array.isArray(worldData?.topPerformers) ? worldData.topPerformers : [];
  infoTop3List.innerHTML = "";
  if (list.length === 0) {
    const empty = document.createElement("div");
    empty.className = "info-ann-empty";
    empty.textContent = "Data pencapaian SMT belum tersedia.";
    infoTop3List.appendChild(empty);
    return;
  }

  list.slice(0, 3).forEach((item, idx) => {
    const rank = item.rank || idx + 1;
    const card = document.createElement("div");
    card.className = `info-top3-card${rank === 1 ? " is-rank-1" : ""}`;

    const rankEl = document.createElement("div");
    rankEl.className = "info-top3-rank";
    rankEl.textContent = `JUARA #${rank}`;

    const photoWrap = document.createElement("div");
    photoWrap.className = "info-top3-photo-wrap";
    const fallbackEl = document.createElement("span");
    fallbackEl.className = "info-top3-initials";
    fallbackEl.textContent = getInitials(item.name);

    if (item.photoUrl) {
      const img = document.createElement("img");
      img.className = "info-top3-photo";
      img.alt = item.name;
      img.referrerPolicy = "no-referrer";
      img.src = item.photoUrl;
      img.addEventListener("error", () => {
        photoWrap.innerHTML = "";
        photoWrap.appendChild(fallbackEl);
      });
      photoWrap.appendChild(img);
    } else {
      photoWrap.appendChild(fallbackEl);
    }

    const nameEl = document.createElement("div");
    nameEl.className = "info-top3-name";
    nameEl.textContent = item.name || "-";

    const nikEl = document.createElement("div");
    nikEl.className = "info-top3-nik";
    nikEl.textContent = `NIK ${item.nik || "-"}`;

    const salesEl = document.createElement("div");
    salesEl.className = "info-top3-sales";
    salesEl.textContent = formatRp(item.totalSales || 0);

    card.append(rankEl, photoWrap, nameEl, nikEl, salesEl);
    infoTop3List.appendChild(card);
  });
}

function renderManagerResume() {
  if (!infoMgrResumeSection || !infoMgrResumeBody) return;
  const isMgr = smtAuthSession?.role === "manager";
  const mr = worldData?.managerResume;
  if (!isMgr || !mr) {
    infoMgrResumeSection.hidden = true;
    infoMgrResumeBody.innerHTML = "";
    return;
  }
  infoMgrResumeSection.hidden = false;
  infoMgrResumeBody.innerHTML = "";

  // 1. Target Store, MTD Store, Total Actual SMT Memenuhi STD
  const storePct = mr.targetStore > 0 ? Math.round((mr.mtdStore / mr.targetStore) * 100) : 0;
  const kpiGrid = document.createElement("div");
  kpiGrid.className = "mgr-resume-kpi-grid";

  const kpis = [
    {
      lbl: "TARGET STORE",
      val: formatRp(mr.targetStore || 0),
      sub: `Std/SMT: ${formatRp(mr.stdTargetPerSmt || 0)}`,
    },
    {
      lbl: "MTD CAPAIAN STORE",
      val: formatRp(mr.mtdStore || 0),
      sub: mr.targetStore > 0 ? `${storePct}% dari Target Store` : "Akumulasi Aktual",
    },
    {
      lbl: "SMT MEMENUHI STD",
      val: `${mr.stdCompliantCount || 0} / ${mr.totalSmtCount || 0} SMT`,
      sub: `Aktual: ${formatRp(mr.stdCompliantActualTotal || 0)}`,
    },
  ];
  for (const k of kpis) {
    const box = document.createElement("div");
    box.className = "mgr-resume-kpi";
    const lbl = document.createElement("div");
    lbl.className = "mgr-resume-kpi-lbl";
    lbl.textContent = k.lbl;
    const val = document.createElement("div");
    val.className = "mgr-resume-kpi-val";
    val.textContent = k.val;
    const sub = document.createElement("div");
    sub.className = "mgr-resume-kpi-sub";
    sub.textContent = k.sub;
    box.append(lbl, val, sub);
    kpiGrid.appendChild(box);
  }
  infoMgrResumeBody.appendChild(kpiGrid);

  // 2. SMT yang Memenuhi Standar (Tgl 1 s/d Akhir Bulan)
  const stdBlock = document.createElement("div");
  stdBlock.className = "mgr-resume-block";
  const stdTitle = document.createElement("div");
  stdTitle.className = "mgr-resume-block-title";
  stdTitle.textContent = `Total Actual SMT Memenuhi STD Tgl 1 – Akhir Bulan (${mr.stdCompliantCount}/${mr.totalSmtCount})`;
  stdBlock.appendChild(stdTitle);
  const stdList = document.createElement("div");
  stdList.className = "mgr-resume-list";
  const stdItems = Array.isArray(mr.stdCompliantList) ? mr.stdCompliantList : [];
  if (stdItems.length === 0) {
    const emptyRow = document.createElement("div");
    emptyRow.className = "mgr-resume-row";
    emptyRow.textContent = "Belum ada SMT yang memenuhi standar target bulanan.";
    stdList.appendChild(emptyRow);
  } else {
    for (const st of stdItems) {
      const row = document.createElement("div");
      row.className = "mgr-resume-row";
      const main = document.createElement("div");
      main.className = "mgr-resume-row-main";
      const t = document.createElement("div");
      t.className = "mgr-resume-row-title";
      t.textContent = `${st.name} (NIK ${st.nik})`;
      main.appendChild(t);
      const badge = document.createElement("span");
      badge.className = "mgr-status-badge is-hit";
      badge.textContent = formatRp(st.actual);
      row.append(main, badge);
      stdList.appendChild(row);
    }
  }
  stdBlock.appendChild(stdList);
  infoMgrResumeBody.appendChild(stdBlock);

  // 3. Total Actual SMT Mencapai di Setiap Weekly (Tertinggi -> Terendah)
  const wkBlock = document.createElement("div");
  wkBlock.className = "mgr-resume-block";
  const wkTitle = document.createElement("div");
  wkTitle.className = "mgr-resume-block-title";
  wkTitle.textContent = "Capaian Weekly SMT (Tertinggi → Terendah · TARGET WEEKLY C–H)";
  wkBlock.appendChild(wkTitle);
  const wkList = document.createElement("div");
  wkList.className = "mgr-resume-list";
  const wkRankings = Array.isArray(mr.weeklyRankings) ? mr.weeklyRankings : [];
  for (const wk of wkRankings) {
    const row = document.createElement("div");
    row.className = "mgr-resume-row";
    const main = document.createElement("div");
    main.className = "mgr-resume-row-main";
    const t = document.createElement("div");
    t.className = "mgr-resume-row-title";
    const top1 = Array.isArray(wk.ranking) && wk.ranking[0] ? ` · #1 ${wk.ranking[0].name}` : "";
    t.textContent = `${wk.label} — Total ${formatRp(wk.totalActual)}${top1}`;
    const sub = document.createElement("div");
    sub.className = "mgr-resume-row-sub";
    sub.textContent = `Target/SMT: ${wk.target > 0 ? formatRp(wk.target) : "-"} · Capai Target: ${wk.achieversCount} SMT`;
    main.append(t, sub);
    const badge = document.createElement("span");
    badge.className = `mgr-status-badge${wk.totalActual > 0 ? " is-hit" : " is-miss"}`;
    badge.textContent = `${wk.achieversCount} Capai`;
    row.append(main, badge);
    wkList.appendChild(row);
  }
  wkBlock.appendChild(wkList);
  infoMgrResumeBody.appendChild(wkBlock);

  // 4. Mix 80% Furniture & 20% Accessoris (Tercapai / Belum Tercapai)
  const mixBlock = document.createElement("div");
  mixBlock.className = "mgr-resume-block";
  const mix = mr.mix8020 || { achievedCount: 0, notAchievedCount: 0, achievedActualTotal: 0, items: [] };
  const mixTitle = document.createElement("div");
  mixTitle.className = "mgr-resume-block-title";
  mixTitle.textContent = `80% Furniture & 20% Accessoris · Tercapai: ${mix.achievedCount} | Belum Tercapai: ${mix.notAchievedCount} (Aktual ${formatRp(mix.achievedActualTotal)})`;
  mixBlock.appendChild(mixTitle);
  const mixList = document.createElement("div");
  mixList.className = "mgr-resume-list";
  const mixItems = Array.isArray(mix.items) ? mix.items : [];
  for (const item of mixItems) {
    const row = document.createElement("div");
    row.className = "mgr-resume-row";
    const main = document.createElement("div");
    main.className = "mgr-resume-row-main";
    const t = document.createElement("div");
    t.className = "mgr-resume-row-title";
    t.textContent = `${item.name} (${item.furnPct}% Furn / ${item.accPct}% Acc)`;
    const sub = document.createElement("div");
    sub.className = "mgr-resume-row-sub";
    sub.textContent = `Furn: ${formatRp(item.furniture)} · Acc: ${formatRp(item.accessoris)}`;
    main.append(t, sub);
    const badge = document.createElement("span");
    const isHit = item.status === "Tercapai";
    badge.className = `mgr-status-badge${isHit ? " is-hit" : " is-miss"}`;
    badge.textContent = item.status;
    row.append(main, badge);
    mixList.appendChild(row);
  }
  mixBlock.appendChild(mixList);
  infoMgrResumeBody.appendChild(mixBlock);
}

function downloadManagerInfoFile() {
  const ann = worldData?.announcement || null;
  const top3 = Array.isArray(worldData?.topPerformers) ? worldData.topPerformers : [];
  const mr = worldData?.managerResume || null;
  const lines = [
    "============================================================",
    "ISLAND OF J370 - INFORMASI MANAGER & RINGKASAN PENCAPAIAN",
    `Diunduh: ${new Date().toLocaleString("id-ID")}`,
    "============================================================",
    "",
    "[INFORMASI MANAGER J370]",
  ];

  if (ann) {
    lines.push(`Judul   : ${ann.title}`);
    lines.push(`Oleh    : ${ann.updatedBy || "MANAGER J370"}`);
    lines.push(`Waktu   : ${formatDateTimeId(ann.updatedAt) || "-"}`);
    lines.push(`Kumpul  : ${ann.gatherRequired ? "YA (Diminta Kumpul di Area Tengah)" : "Tidak"}`);
    lines.push("Pesan   :");
    lines.push(ann.message);
  } else {
    lines.push("Belum ada pengumuman aktif dari Manager.");
  }

  lines.push("", "[TOP 3 SMT PENCAPAIAN TERTINGGI]");
  if (top3.length === 0) {
    lines.push("- Data belum tersedia");
  } else {
    top3.slice(0, 3).forEach((t, idx) => {
      lines.push(
        `#${t.rank || idx + 1} ${t.name} (NIK ${t.nik}) | Total Sales: ${formatRp(t.totalSales)} | Furnipro: ${t.furnipro ?? 0}`,
      );
    });
  }

  if (mr) {
    lines.push("", "[RESUME AKUN MANAGER]");
    lines.push(`Target Store         : ${formatRp(mr.targetStore || 0)}`);
    lines.push(`MTD Capaian Store    : ${formatRp(mr.mtdStore || 0)}`);
    lines.push(
      `SMT Memenuhi STD     : ${mr.stdCompliantCount || 0} / ${mr.totalSmtCount || 0} SMT (Actual: ${formatRp(mr.stdCompliantActualTotal || 0)})`,
    );
    lines.push("", "Capaian Weekly (Tertinggi -> Terendah):");
    for (const wk of mr.weeklyRankings || []) {
      lines.push(
        `- ${wk.label}: Total ${formatRp(wk.totalActual)} | Target/SMT ${formatRp(wk.target)} | Capai Target: ${wk.achieversCount} SMT`,
      );
    }
    const mix = mr.mix8020 || { achievedCount: 0, notAchievedCount: 0, achievedActualTotal: 0, items: [] };
    lines.push(
      "",
      `Mix 80% Furniture / 20% Accessoris (Tercapai: ${mix.achievedCount}, Belum Tercapai: ${mix.notAchievedCount}, Actual Tercapai: ${formatRp(mix.achievedActualTotal)}):`,
    );
    for (const item of mix.items || []) {
      lines.push(
        `- ${item.name} (NIK ${item.nik}): ${item.status} (${item.furnPct}% Furn / ${item.accPct}% Acc | Furn ${formatRp(item.furniture)}, Acc ${formatRp(item.accessoris)})`,
      );
    }
  }

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const dlUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = dlUrl;
  a.download = `Info_Manager_J370_${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(dlUrl), 1000);
  showToast("Informasi Manager berhasil diunduh.");
}

function openInfoCenterDialog(focusResume = false) {
  if (isOgCapture || !infoCenterDialog) return;
  hoverCard.hidden = true;
  resetWalkJoystick();
  engine?.releaseWalkPointerLock?.();
  syncAnnouncementUI(null);
  syncManagerAnnouncementForm(true);
  renderTop3Performers();
  renderManagerResume();
  if (!infoCenterDialog.open) {
    if (typeof infoCenterDialog.showModal === "function") {
      infoCenterDialog.showModal();
    } else {
      infoCenterDialog.setAttribute("open", "");
    }
  }
  if (focusResume && infoMgrResumeSection && !infoMgrResumeSection.hidden) {
    queueMicrotask(() => {
      infoMgrResumeSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

function closeInfoCenterDialog() {
  if (!infoCenterDialog?.open) return;
  if (typeof infoCenterDialog.close === "function") {
    infoCenterDialog.close();
  } else {
    infoCenterDialog.removeAttribute("open");
  }
}

function setHoloTab(tab) {
  activeHoloTab = tab === "targets" ? "targets" : "sales";
  const isTargets = activeHoloTab === "targets";
  if (holoTabSales) {
    holoTabSales.classList.toggle("is-active", !isTargets);
    holoTabSales.setAttribute("aria-selected", isTargets ? "false" : "true");
  }
  if (holoTabTargets) {
    holoTabTargets.classList.toggle("is-active", isTargets);
    holoTabTargets.setAttribute("aria-selected", isTargets ? "true" : "false");
  }
  if (holoViewSales) holoViewSales.hidden = isTargets;
  if (holoViewTargets) holoViewTargets.hidden = !isTargets;
}

function renderHoloTargetsTable(targets, acct) {
  if (!holoTargetsTbody) return;
  const rows = Array.isArray(targets) ? targets : [];
  const deptSalesMap =
    acct?.deptSales && typeof acct.deptSales === "object" ? acct.deptSales : {};
  const hasDeptSalesData =
    Boolean(worldData?.masterPenjualanSynced) || Object.keys(deptSalesMap).length > 0;
  const furniproTarget = Number(worldData?.furniproTarget || 40);
  const commserTarget = Number(worldData?.commserTarget || 1_000_000);

  const seenCodes = new Set();
  const displayRows = [];
  for (const t of rows) {
    const code = String(t?.code || "-").trim().toUpperCase();
    seenCodes.add(code);
    displayRows.push({ code, targetPerSmt: Number(t?.targetPerSmt || 0), isExtra: false });
  }
  const extraCodes = Object.keys(deptSalesMap)
    .map((k) => String(k || "").trim().toUpperCase())
    .filter((code) => code && !seenCodes.has(code) && Number(deptSalesMap[code] || 0) !== 0)
    .sort();
  for (const code of extraCodes) {
    displayRows.push({ code, targetPerSmt: 0, isExtra: true });
  }

  holoTargetsTbody.innerHTML = "";
  let totalAchieved = 0;
  let totalPerSmt = 0;

  for (const t of displayRows) {
    const code = t.code;
    const achieved = Number(deptSalesMap[code] || 0);
    const perSmt = t.targetPerSmt;
    totalAchieved += achieved;
    totalPerSmt += perSmt;

    const tr = document.createElement("tr");
    if (achieved === 0 && perSmt === 0) tr.className = "is-zero";

    const tdCode = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "dept-code-badge";
    badge.textContent = code;
    tdCode.appendChild(badge);

    const tdAch = document.createElement("td");
    tdAch.className = "is-num dept-ach-cell";
    tdAch.textContent = hasDeptSalesData ? formatRp(achieved) : "-";

    const tdSmt = document.createElement("td");
    tdSmt.className = "is-num dept-target-cell";
    tdSmt.textContent = formatRp(perSmt);

    const tdPct = document.createElement("td");
    tdPct.className = "is-num";
    const pctSpan = document.createElement("span");
    if (perSmt > 0 && hasDeptSalesData) {
      const rawPct = (achieved / perSmt) * 100;
      const pctLabel =
        rawPct > 0 && rawPct < 10 ? rawPct.toFixed(1) : String(Math.round(rawPct));
      pctSpan.className = `dept-pct-badge${rawPct >= 100 ? " is-hit" : rawPct <= 0 ? " is-muted" : ""}`;
      pctSpan.textContent = `${pctLabel}%`;
    } else {
      pctSpan.className = "dept-pct-badge is-muted";
      pctSpan.textContent = "-";
    }
    tdPct.appendChild(pctSpan);

    tr.append(tdCode, tdAch, tdSmt, tdPct);
    holoTargetsTbody.appendChild(tr);
  }

  if (holoTargetsSummary) {
    const baseLine = `Furnipro Target ${furniproTarget} · Comser Target ${formatRp(commserTarget)}`;
    const totalPct = totalPerSmt > 0 ? Math.round((totalAchieved / totalPerSmt) * 100) : 0;
    holoTargetsSummary.textContent = hasDeptSalesData
      ? `${baseLine} · Capaian ${formatRp(totalAchieved)} / ${formatRp(totalPerSmt)} (${totalPct}%)`
      : `${baseLine} · Total ${rows.length} Dept: ${formatRp(totalPerSmt)} / SMT`;
  }
  if (holoTabTargets) {
    holoTabTargets.textContent = `Target & Dept (${rows.length})`;
  }
}

function renderSmtHologramPanel(villagerData) {
  selectedVillagerData = villagerData || null;
  if (!holoPanel) return;

  if (!villagerData || !villagerData.smtAccount || isOgCapture) {
    holoPanel.hidden = true;
    renderSmtDirectoryList(smtSearchInput?.value || "");
    return;
  }

  const acct = villagerData.smtAccount;
  const furniproTarget = Number(worldData?.furniproTarget || 40);
  const commserTarget = Number(worldData?.commserTarget || 1_000_000);
  holoPanel.hidden = false;
  if (smtDirectory) smtDirectory.hidden = true;
  setHoloTab(activeHoloTab);

  holoAvatarWrap.innerHTML = "";
  const fallbackSpan = document.createElement("span");
  fallbackSpan.className = "holo-avatar-fallback";
  fallbackSpan.textContent = getInitials(acct.name);

  if (acct.photoUrl) {
    const img = document.createElement("img");
    img.className = "holo-avatar-img";
    img.alt = acct.name;
    img.referrerPolicy = "no-referrer";
    img.src = acct.photoUrl;
    img.addEventListener("error", () => {
      holoAvatarWrap.innerHTML = "";
      holoAvatarWrap.appendChild(fallbackSpan);
    });
    holoAvatarWrap.appendChild(img);
  } else {
    holoAvatarWrap.appendChild(fallbackSpan);
  }

  holoNik.textContent = `NIK ${acct.nik}`;
  holoName.textContent = acct.name;
  holoSummarySub.textContent = acct.bestWeekLabel
    ? `${acct.activeWeeksCount}/6 minggu aktif · Puncak ${acct.bestWeekLabel}`
    : `${acct.activeWeeksCount}/6 minggu aktif`;

  if (holoEditCharBtn) {
    const isSameSigned = Boolean(
      smtAuthSession && smtAuthSession.role === "smt" && smtAuthSession.nik === acct.nik,
    );
    holoEditCharBtn.textContent = isSameSigned ? "Edit Karakter Saya" : "Ubah Karakter";
  }

  const furniproVal = acct.furnipro ?? 0;
  const commserVal = acct.commser ?? 0;
  const kpis = [
    {
      label: "FURNIPRO",
      text: acct.furnipro !== null ? NUM_ID.format(acct.furnipro) : "-",
      isNeg: furniproVal < 0,
      targetText: `Target: ${NUM_ID.format(furniproTarget)}`,
      pct: furniproTarget > 0 ? Math.round((furniproVal / furniproTarget) * 100) : null,
    },
    {
      label: "COMMSER",
      text: formatRp(acct.commser),
      isNeg: commserVal < 0,
      targetText: `Target: ${formatRp(commserTarget)}`,
      pct: commserTarget > 0 ? Math.round((commserVal / commserTarget) * 100) : null,
    },
    {
      label: "FURNITURE",
      text: formatRp(acct.furniture),
      isNeg: (acct.furniture ?? 0) < 0,
      targetText: null,
      pct: null,
    },
    {
      label: "ACCESSORIS",
      text: formatRp(acct.accessoris),
      isNeg: (acct.accessoris ?? 0) < 0,
      targetText: null,
      pct: null,
    },
  ];
  holoKpiGrid.innerHTML = "";
  for (const k of kpis) {
    const card = document.createElement("div");
    card.className = `holo-kpi-card${k.isNeg ? " is-neg" : ""}`;
    const lbl = document.createElement("div");
    lbl.className = "holo-kpi-label";
    lbl.textContent = k.label;
    const val = document.createElement("div");
    val.className = "holo-kpi-value";
    val.textContent = k.text;
    card.append(lbl, val);

    if (k.targetText !== null && k.pct !== null) {
      const targetRow = document.createElement("div");
      targetRow.className = "holo-kpi-target-row";
      const tLbl = document.createElement("span");
      tLbl.textContent = k.targetText;
      const pctBadge = document.createElement("span");
      pctBadge.className = `holo-kpi-pct${k.pct >= 100 ? " is-hit" : ""}`;
      pctBadge.textContent = `${k.pct}%`;
      targetRow.append(tLbl, pctBadge);

      const track = document.createElement("div");
      track.className = "holo-kpi-track";
      const fill = document.createElement("div");
      fill.className = `holo-kpi-fill${k.pct >= 100 ? " is-hit" : ""}`;
      fill.style.width = `${Math.max(0, Math.min(100, k.pct))}%`;
      track.appendChild(fill);
      card.append(targetRow, track);
    }

    holoKpiGrid.appendChild(card);
  }

  // API_MASTER AA3:AB6 Target Value SMT + 80% Furniture / 20% Accessoris status pill
  if (holoMainTargets) {
    const mainList = Array.isArray(worldData?.smtMainTargets) ? worldData.smtMainTargets : [];
    const furnVal = Number(acct.furniture || 0);
    const accVal = Number(acct.accessoris || 0);
    const mainFurn = mainList.find((t) => /FURN/i.test(t.label) && !/PRO/i.test(t.label));
    const mainAcc = mainList.find((t) => /ACC/i.test(t.label));
    const mixMet =
      mainFurn?.value > 0 && mainAcc?.value > 0
        ? furnVal >= mainFurn.value && accVal >= mainAcc.value
        : furnVal > 0 && accVal > 0 && (furnVal / (furnVal + accVal) >= 0.8 || accVal / (furnVal + accVal) >= 0.2);

    holoMainTargets.innerHTML = "";
    for (const mt of mainList) {
      const chip = document.createElement("span");
      chip.className = "holo-main-chip";
      chip.textContent = `${mt.label}: ${formatRp(mt.value)}`;
      holoMainTargets.appendChild(chip);
    }
    const mixPill = document.createElement("span");
    mixPill.className = `holo-mix-pill ${mixMet ? "is-hit" : "is-miss"}`;
    mixPill.textContent = `80% Furn / 20% Acc: ${mixMet ? "Tercapai" : "Belum Tercapai"}`;
    holoMainTargets.appendChild(mixPill);
    holoMainTargets.hidden = false;
  }

  holoWeeklyTotal.textContent = formatRp(acct.totalWeeklySales || 0);
  holoWeeklyBars.innerHTML = "";
  const weekly = Array.isArray(acct.weeks)
    ? acct.weeks
    : Array.isArray(acct.weeklySales)
      ? acct.weeklySales
      : [];
  const weeklyTargets = Array.isArray(worldData?.weeklyTargets) ? worldData.weeklyTargets : [];
  const perSmtWeeklyTargets = Array.isArray(acct?.weeklyTargets) && acct.weeklyTargets.length >= 6
    ? acct.weeklyTargets
    : null;
  let maxWeekVal = 1;
  weekly.forEach((w, idx) => {
    const s = w?.sales || 0;
    const wt = Number(perSmtWeeklyTargets?.[idx] || weeklyTargets[idx] || 0);
    if (s > maxWeekVal) maxWeekVal = s;
    if (wt > maxWeekVal) maxWeekVal = wt;
  });

  weekly.forEach((w, idx) => {
    const sales = w?.sales || 0;
    const wTarget = Number(perSmtWeeklyTargets?.[idx] || weeklyTargets[idx] || 0);
    const pct = sales > 0 ? Math.max(4, Math.round((sales / maxWeekVal) * 100)) : 0;
    const isHit = wTarget > 0 ? sales >= wTarget : Boolean(acct.bestWeekLabel && w.label === acct.bestWeekLabel && sales > 0);

    const row = document.createElement("div");
    row.className = `holo-week-row${isHit ? " is-best" : ""}${sales === 0 ? " is-zero" : ""}`;

    const lbl = document.createElement("span");
    lbl.className = "holo-week-lbl";
    lbl.textContent = wTarget > 0 ? `${w.label} (${Math.round((sales / wTarget) * 100)}%)` : w.label;

    const track = document.createElement("div");
    track.className = "holo-week-track";
    const fill = document.createElement("div");
    fill.className = "holo-week-fill";
    fill.style.width = `${pct}%`;
    track.appendChild(fill);

    const val = document.createElement("span");
    val.className = "holo-week-val";
    val.textContent = sales > 0 ? formatRp(sales) : "Rp 0";

    row.append(lbl, track, val);
    holoWeeklyBars.appendChild(row);
  });

  const targets = Array.isArray(worldData?.smtTargets) ? worldData.smtTargets : [];
  renderHoloTargetsTable(targets, acct);
  if (targets.length > 0) {
    const totalTargetPerSmt = targets.reduce((sum, t) => sum + Number(t?.targetPerSmt || 0), 0);
    const deptSalesEntries = Object.values(acct.deptSales || {});
    const totalDeptAch = deptSalesEntries.reduce((sum, v) => sum + (Number(v) || 0), 0);
    const hasDeptSync = Boolean(worldData?.masterPenjualanSynced) || deptSalesEntries.length > 0;
    holoTargetFoot.textContent = hasDeptSync
      ? `Capaian Dept (MASTER PENJUALAN SMT): ${formatRp(totalDeptAch)} / Target ${formatRp(totalTargetPerSmt)} · Target Furnipro ${furniproTarget} · Comser ${formatRp(commserTarget)}.`
      : `Target ${targets.length} Dept (AC10:AC36): ${formatRp(totalTargetPerSmt)} / SMT · Target Furnipro ${furniproTarget} · Comser ${formatRp(commserTarget)}.`;
    holoTargetFoot.hidden = false;
  } else {
    holoTargetFoot.hidden = true;
  }

  renderSmtDirectoryList(smtSearchInput?.value || "");
}

holoTabSales?.addEventListener("click", () => setHoloTab("sales"));
holoTabTargets?.addEventListener("click", () => setHoloTab("targets"));

function populateSmtDatalist() {
  if (!smtNamesDatalist) return;
  const seen = new Set();
  const names = [];
  const addName = (raw) => {
    const clean = String(raw || "").trim();
    if (!clean) return;
    const key = clean.toUpperCase();
    if (seen.has(key)) return;
    seen.add(key);
    names.push(clean);
  };
  const loginNames = Array.isArray(worldData?.smtLoginNames) ? worldData.smtLoginNames : [];
  for (const n of loginNames) addName(n);
  const villagers = Array.isArray(worldData?.villagers) ? worldData.villagers : [];
  for (const v of villagers) {
    addName(v?.smtAccount?.name || v?.name);
    if (Array.isArray(v?.smtAccount?.aliases)) {
      for (const a of v.smtAccount.aliases) addName(a);
    }
  }
  smtNamesDatalist.innerHTML = "";
  for (const name of names) {
    const opt = document.createElement("option");
    opt.value = name;
    smtNamesDatalist.appendChild(opt);
  }
}

function renderSmtDirectoryList(query = "") {
  if (!smtDirectoryList) return;
  const q = String(query || "").trim().toLowerCase();
  const villagers = Array.isArray(worldData?.villagers) ? worldData.villagers : [];
  const filtered = villagers.filter((v) => {
    if (!q) return true;
    const acct = v.smtAccount;
    return (
      String(v.name || "").toLowerCase().includes(q) ||
      String(acct?.nik || "").toLowerCase().includes(q)
    );
  });

  smtDirectoryList.innerHTML = "";
  for (const v of filtered) {
    const acct = v.smtAccount;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `smt-dir-item${selectedVillagerData?.id === v.id ? " is-active" : ""}`;

    const main = document.createElement("div");
    main.className = "smt-dir-main";
    const nameEl = document.createElement("div");
    nameEl.className = "smt-dir-name";
    nameEl.textContent = acct ? `${acct.nik} · ${acct.name}` : v.name;
    const metaEl = document.createElement("div");
    metaEl.className = "smt-dir-meta";
    metaEl.textContent = acct
      ? `Furnipro ${acct.furnipro ?? 0} · ${acct.activeWeeksCount} minggu aktif`
      : "Akun SMT";
    main.append(nameEl, metaEl);

    const salesEl = document.createElement("div");
    salesEl.className = "smt-dir-sales";
    salesEl.textContent = acct ? formatRp(acct.totalWeeklySales) : "-";

    btn.append(main, salesEl);
    btn.addEventListener("click", () => {
      hoverCard.hidden = true;
      engine?.selectCharacterById?.(v.id, true);
    });
    smtDirectoryList.appendChild(btn);
  }
}

function stepSelectedCharacter(delta) {
  const villagers = Array.isArray(worldData?.villagers) ? worldData.villagers : [];
  if (villagers.length === 0) return;
  const curIdx = selectedVillagerData
    ? villagers.findIndex((v) => v.id === selectedVillagerData.id)
    : -1;
  const nextIdx =
    curIdx < 0 ? 0 : (curIdx + delta + villagers.length) % villagers.length;
  engine?.selectCharacterById?.(villagers[nextIdx].id, true);
}

holoPrevBtn?.addEventListener("click", () => stepSelectedCharacter(-1));
holoNextBtn?.addEventListener("click", () => stepSelectedCharacter(1));
holoCloseBtn?.addEventListener("click", () => {
  engine?.clearCharacterSelection?.();
});
holoBuildingBtn?.addEventListener("click", () => {
  const bId = selectedVillagerData?.smtAccount?.buildingId;
  if (bId) {
    engine?.focusCreationById?.(bId);
    showToast(`Gedung ${selectedVillagerData.smtAccount.displayName}`);
  }
});

smtDockToggleBtn?.addEventListener("click", () => {
  if (!smtDirectory) return;
  const willOpen = smtDirectory.hidden;
  smtDirectory.hidden = !willOpen;
  if (willOpen) {
    renderSmtDirectoryList(smtSearchInput?.value || "");
    if (window.innerWidth > 640) {
      smtSearchInput?.focus({ preventScroll: true });
    }
  }
});

smtDirCloseBtn?.addEventListener("click", () => {
  if (smtDirectory) smtDirectory.hidden = true;
});

smtSearchInput?.addEventListener("input", () => {
  renderSmtDirectoryList(smtSearchInput.value);
});

engine = createMeadowWorldEngine(
  worldCanvas,
  {
    onHoverCharacter(villager, clientX, clientY) {
      if (!villager || isOgCapture || (activeInteractionPrompt && engine?.isFirstPerson?.())) {
        hoveringChar = false;
        return;
      }
      hoveringChar = true;
      const acct = villager.smtAccount;
      hoverName.textContent = acct ? `${acct.nik} · ${acct.name}` : villager.name;
      if (acct) {
        hoverFeed.textContent = `Sales W1–W6: ${formatRp(acct.totalWeeklySales)}`;
        hoverFeed.hidden = false;
        hoverStatus.textContent = "Klik karakter untuk tampilkan 3D Hologram";
      } else {
        hoverFeed.hidden = true;
        hoverStatus.textContent = "Klik karakter";
      }
      hoverCard.style.left = `${clientX}px`;
      hoverCard.style.top = `${clientY}px`;
      hoverCard.hidden = false;
    },
    onHoverCreation(creation, clientX, clientY, reading) {
      if (hoveringChar) return;
      if (
        !creation ||
        isOgCapture ||
        (activeInteractionPrompt && engine?.isFirstPerson?.())
      ) {
        hoverCard.hidden = true;
        return;
      }
      hoverName.textContent = creation.name;
      if (reading?.summary) {
        hoverFeed.textContent = reading.summary;
        hoverFeed.hidden = false;
      } else if (creation.smtAccount) {
        hoverFeed.textContent = `Furnipro ${creation.smtAccount.furnipro ?? 0} · W1–W6 ${formatRp(creation.smtAccount.totalWeeklySales)}`;
        hoverFeed.hidden = false;
      } else {
        hoverFeed.hidden = true;
      }
      hoverStatus.textContent = creation.description || creation.behavior?.statusLine || "";
      hoverCard.style.left = `${clientX}px`;
      hoverCard.style.top = `${clientY}px`;
      hoverCard.hidden = false;
    },
    onSelectCharacter(villagerData) {
      renderSmtHologramPanel(villagerData);
    },
    onSelectCreation(creation, reading) {
      if (!creation || isOgCapture) return;
      if (creation.id === "pusat-informasi-j370") {
        openInfoCenterDialog();
        return;
      }
      if (creation.smtAccount && worldData?.villagers) {
        const matchChar = worldData.villagers.find(
          (v) => v.smtAccount?.nik === creation.smtAccount.nik || v.id === creation.smtAccount.villagerId,
        );
        if (matchChar) {
          engine?.selectCharacterById?.(matchChar.id, false);
        }
      }
      const baseDesc = creation.description || creation.behavior?.statusLine || "";
      const detail = reading?.summary
        ? baseDesc
          ? `${reading.summary} · ${baseDesc}`
          : reading.summary
        : baseDesc;
      showToast(detail ? `${creation.name} — ${detail}` : creation.name);
    },
    onOpenInfoCenter() {
      openInfoCenterDialog();
    },
    onInteractiveEvent(_creation, message) {
      if (!message || isOgCapture) return;
      showToast(message);
    },
    onDragModeChange(mode) {
      syncCameraModeUI(mode);
    },
    onIntroDemoStep(mode) {
      triggerCameraButtonClickFX(mode);
    },
    onCameraChange(camState) {
      if (recenterCompass && typeof camState?.azDeltaFromHome === "number") {
        const deg = ((camState.azDeltaFromHome * 180) / Math.PI).toFixed(1);
        recenterCompass.setAttribute("transform", `rotate(${deg} 12 12)`);
      }
    },
    onInteractionPromptChange(promptInfo) {
      activeInteractionPrompt = promptInfo || null;
      if (!interactPromptBtn) return;
      if (!promptInfo || isOgCapture) {
        interactPromptBtn.hidden = true;
        return;
      }
      if (interactKeyEl) {
        interactKeyEl.textContent = promptInfo.keyHint || "E";
      }
      if (interactLabelEl) {
        interactLabelEl.textContent = promptInfo.label || "Interaksi";
      }
      interactPromptBtn.hidden = false;
      if (engine?.isFirstPerson?.()) {
        hoverCard.hidden = true;
      }
    },
    onLocalEmote(kind) {
      mpClient?.sendEmote(kind);
    },
    onInteriorChange(roomInfo) {
      if (roomInfo) {
        document.body.dataset.inInterior = "1";
      } else {
        delete document.body.dataset.inInterior;
      }
      hoverCard.hidden = true;
      mpClient?.forcePoseSync();
    },
  },
  { ogMode: isOgCapture },
);

window.__geminIslandCam = () => engine.getCameraState();
window.__geminIslandEngine = engine;
window.__geminIslandAuthSession = () => smtAuthSession;

interactPromptBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  engine?.triggerActiveInteraction?.();
  interactPromptBtn.blur();
});

function syncAuthButtonUI() {
  if (avatarBtnLabel) {
    if (smtAuthSession?.name) {
      const first = String(smtAuthSession.name).trim().split(/\s+/)[0] || "SMT";
      avatarBtnLabel.textContent = `Karakter: ${first}`;
    } else {
      avatarBtnLabel.textContent = "Ubah Karakter";
    }
  }
  if (managerInfoBtn) {
    managerInfoBtn.hidden = smtAuthSession?.role !== "manager";
  }
  if (mgrResumeBtn) {
    mgrResumeBtn.hidden = smtAuthSession?.role !== "manager";
  }
  if (playerActionBar) {
    playerActionBar.hidden = isOgCapture || !enteredWorld || !smtAuthSession;
  }
  if (accountSwitchBtn) {
    accountSwitchBtn.hidden = !smtAuthSession || isOgCapture;
    if (accountSwitchLabel && smtAuthSession) {
      accountSwitchLabel.textContent =
        smtAuthSession.role === "manager" ? "Keluar Manager" : "Ganti Akun";
    }
  }
  if (smtAuthSession?.avatar) {
    syncAvatarSwatchDot(smtAuthSession.avatar);
  }
  if (holoEditCharBtn && selectedVillagerData?.smtAccount) {
    const isSame =
      smtAuthSession &&
      smtAuthSession.role === "smt" &&
      smtAuthSession.nik === selectedVillagerData.smtAccount.nik;
    holoEditCharBtn.textContent = isSame ? "Edit Karakter Saya" : "Ubah Karakter";
  }
  syncManagerAnnouncementForm(false);
  renderManagerResume();
  syncWalkJoystickVisibility();
}

function getVillagerSavedAvatar(villagerId) {
  if (!villagerId) return smtAuthSession?.avatar || null;
  const v = (worldData?.villagers || []).find((item) => item.id === villagerId);
  return v?.avatar || smtAuthSession?.avatar || null;
}

function applyAuthSessionToEngine() {
  if (!engine) return;
  if (!smtAuthSession) {
    engine.setControlledAccount?.(null);
    mpClient?.sendProfile({
      ...(engine.getLocalAppearance?.() || {}),
      villagerId: null,
    });
    return;
  }
  const effectiveApp = {
    ...(smtAuthSession.avatar || engine.getLocalAppearance?.() || {}),
    name: smtAuthSession.name,
  };
  engine.setControlledAccount?.({
    role: smtAuthSession.role,
    nik: smtAuthSession.nik,
    name: smtAuthSession.name,
    villagerId: smtAuthSession.villagerId || null,
  });
  engine.setLocalAppearance?.(effectiveApp);
  if (smtAuthSession.villagerId) {
    engine.setVillagerAppearance?.(smtAuthSession.villagerId, effectiveApp);
  }
  syncAvatarSwatchDot(effectiveApp);
  mpClient?.sendProfile({
    ...effectiveApp,
    name: smtAuthSession.name,
    villagerId: smtAuthSession.villagerId || null,
  });
}

function openAuthGate({ showCharStep = false } = {}) {
  if (isOgCapture || !authGateOverlay) return;
  enteredWorld = false;
  pendingGateBuilderEntry = false;
  authGateOverlay.hidden = false;
  syncWalkJoystickVisibility();
  syncAnnouncementUI(null);
  syncGateManagerUI();
  if (showCharStep && smtAuthSession) {
    if (gateLoginStep) gateLoginStep.hidden = true;
    if (gateCharStep) gateCharStep.hidden = false;
    if (gateWelcomeRole) {
      gateWelcomeRole.textContent =
        smtAuthSession.role === "manager"
          ? "AKUN MANAGER TERVERIFIKASI"
          : `AKUN SMT TERVERIFIKASI · NIK ${smtAuthSession.nik}`;
    }
    if (gateWelcomeName) gateWelcomeName.textContent = smtAuthSession.name;
    if (gateWelcomeSub) {
      gateWelcomeSub.textContent =
        smtAuthSession.role === "manager"
          ? "Pilih tampilan karakter Manager Anda lalu masuk untuk mengelola informasi J370 & bergerak bebas di pulau."
          : "Pilih atau ubah warna kulit, rambut, topi, baju & aksesori karakter Anda sebelum masuk & bergerak bebas di Island of J370.";
    }
  } else {
    if (gateLoginStep) gateLoginStep.hidden = false;
    if (gateCharStep) gateCharStep.hidden = true;
    setGateTab(gateTabMode);
  }
}

function completeGateEntry() {
  if (!smtAuthSession) return;
  pendingGateBuilderEntry = false;
  enteredWorld = true;
  if (authGateOverlay) authGateOverlay.hidden = true;
  syncAuthButtonUI();
  applyAuthSessionToEngine();
  syncAnnouncementUI(null);

  if (smtAuthSession.role === "manager") {
    engine?.focusPlazaAndInfoCenter?.();
    showToast(
      `Masuk sebagai ${smtAuthSession.name}. Gerak bebas dengan WASD/Panah/Spasi · Klik Info & Kumpul untuk mengirim pengumuman.`,
      5200,
    );
  } else if (worldData?.announcement?.gatherRequired) {
    engine?.focusPlazaAndInfoCenter?.();
    showToast(
      `Info Manager aktif: "${worldData.announcement.title}" — Harap kumpul di Area Tengah & buka Pusat Informasi J370!`,
      5600,
    );
  } else {
    showToast(
      `Selamat datang ${smtAuthSession.name}! Gerak bebas pakai WASD / Panah / Spasi · [E] di dekat Pusat Informasi J370.`,
      5000,
    );
  }
}

function setGateTab(mode) {
  gateTabMode = mode === "manager" ? "manager" : "smt";
  const isMgr = gateTabMode === "manager";
  if (gateTabSmt) {
    gateTabSmt.classList.toggle("is-active", !isMgr);
    gateTabSmt.setAttribute("aria-selected", isMgr ? "false" : "true");
  }
  if (gateTabManager) {
    gateTabManager.classList.toggle("is-active", isMgr);
    gateTabManager.setAttribute("aria-selected", isMgr ? "true" : "false");
  }
  if (gateSmtForm) gateSmtForm.hidden = isMgr;
  if (gateManagerForm) gateManagerForm.hidden = !isMgr;
  showGateSmtError("");
  showGateManagerError("");
}

function syncGateManagerUI() {
  const setupNeeded = Boolean(worldData?.managerSetupRequired);
  if (gateManagerSetupNote) gateManagerSetupNote.hidden = !setupNeeded;
  if (gateManagerPwLabel) {
    gateManagerPwLabel.textContent = setupNeeded
      ? "Buat Passcode Manager Baru (min. 6 karakter)"
      : "Passcode Manager";
  }
  if (gateManagerPassword) {
    gateManagerPassword.placeholder = setupNeeded
      ? "Buat passcode rahasia (6–64 karakter)"
      : "Masukkan Passcode Manager";
  }
  if (gateManagerSubmitBtn) {
    gateManagerSubmitBtn.textContent = setupNeeded
      ? "Buat Passcode & Masuk Manager"
      : "Masuk sebagai Manager";
  }
}

function showGateSmtError(msg) {
  if (!gateSmtError) return;
  gateSmtError.textContent = msg || "";
  gateSmtError.hidden = !msg;
}

function showGateManagerError(msg) {
  if (!gateManagerError) return;
  gateManagerError.textContent = msg || "";
  gateManagerError.hidden = !msg;
}

gateTabSmt?.addEventListener("click", () => setGateTab("smt"));
gateTabManager?.addEventListener("click", () => setGateTab("manager"));

gateSmtTogglePw?.addEventListener("click", () => {
  if (!gateSmtPassword) return;
  const showPw = gateSmtPassword.type === "password";
  gateSmtPassword.type = showPw ? "text" : "password";
  gateSmtTogglePw.textContent = showPw ? "Sembunyi" : "Lihat";
});

gateManagerTogglePw?.addEventListener("click", () => {
  if (!gateManagerPassword) return;
  const showPw = gateManagerPassword.type === "password";
  gateManagerPassword.type = showPw ? "text" : "password";
  gateManagerTogglePw.textContent = showPw ? "Sembunyi" : "Lihat";
});

// Prevent keyboard movement inside Auth Gate & Info Center modal
authGateOverlay?.addEventListener("keydown", (e) => e.stopPropagation());
authGateOverlay?.addEventListener("keyup", (e) => e.stopPropagation());
infoCenterDialog?.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") e.stopPropagation();
});
infoCenterDialog?.addEventListener("keyup", (e) => {
  if (e.key !== "Escape") e.stopPropagation();
});

function getAppsScriptConfigUrl() {
  const raw = window.__ISLAND_J370_CONFIG__?.APPS_SCRIPT_URL;
  return typeof raw === "string" && /^https:\/\/script\.google\.com\//i.test(raw.trim())
    ? raw.trim()
    : "";
}

async function readJsonResponseSafe(res) {
  try {
    const text = await res.text();
    if (!text) return null;
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

async function callAppsScriptPost(payload) {
  const gasUrl = getAppsScriptConfigUrl();
  if (!gasUrl) return null;
  const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ac ? setTimeout(() => ac.abort(), 10000) : null;
  try {
    const res = await fetch(gasUrl, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      redirect: "follow",
      body: JSON.stringify(payload),
      ...(ac ? { signal: ac.signal } : {}),
    });
    if (!res.ok) return null;
    return await readJsonResponseSafe(res);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function findVillagerIdForSmt(nik, name) {
  const cleanNik = String(nik || "").replace(/[^0-9]/g, "").trim();
  const cleanName = String(name || "").trim().toUpperCase();
  const villagers = worldData?.villagers || [];
  const byNik = villagers.find((v) => String(v.smtAccount?.nik || "").trim() === cleanNik);
  if (byNik) return byNik.id;
  if (cleanName) {
    const byName = villagers.find(
      (v) => String(v.smtAccount?.name || v.name || "").trim().toUpperCase() === cleanName,
    );
    if (byName) return byName.id;
  }
  return cleanNik ? `smt-char-${cleanNik}` : null;
}

async function authenticateSmtWithFallback(username, password) {
  let res = null;
  let data = null;
  let networkFailed = false;
  try {
    res = await fetch("/api/smt/login", {
      method: "POST",
      headers: buildVisitorHeaders({
        "content-type": "application/json",
        "x-meadow-client": "1",
      }),
      body: JSON.stringify({ username, password }),
    });
    data = await readJsonResponseSafe(res);
  } catch {
    networkFailed = true;
  }

  if (res && res.ok && data?.ok && data?.token) {
    return {
      ok: true,
      token: data.token,
      nik: data.nik,
      name: data.name,
      villagerId: data.villagerId || findVillagerIdForSmt(data.nik, data.name),
      avatar: data.avatar,
      viaGas: false,
    };
  }

  const serverDown =
    networkFailed ||
    !res ||
    res.status >= 500 ||
    res.status === 404 ||
    !data;

  if (!serverDown && data?.error) {
    return { ok: false, error: data.error };
  }

  if (serverDown) {
    const gasRes = await callAppsScriptPost({
      action: "login",
      username,
      password,
    });
    if (gasRes?.ok && gasRes.nik && gasRes.name) {
      const villagerId = findVillagerIdForSmt(gasRes.nik, gasRes.name);
      const localV = (worldData?.villagers || []).find((v) => v.id === villagerId);
      return {
        ok: true,
        token: "gas-fallback",
        nik: String(gasRes.nik),
        name: String(gasRes.name),
        villagerId,
        avatar: gasRes.avatar || localV?.avatar || engine?.getLocalAppearance?.(),
        viaGas: true,
      };
    }
    if (gasRes && gasRes.ok === false && gasRes.error) {
      return { ok: false, error: gasRes.error };
    }
    return {
      ok: false,
      error: res
        ? `Server API bermasalah (HTTP ${res.status}). Coba lagi beberapa saat.`
        : "Gagal terhubung ke server & Apps Script. Periksa koneksi Anda.",
    };
  }

  return { ok: false, error: data?.error || "Username NAMA SMT atau NIK tidak sesuai." };
}

gateSmtForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = gateSmtUsername?.value?.trim() || "";
  const password = gateSmtPassword?.value?.trim() || "";
  if (!username || !password) {
    showGateSmtError("Isi Username (NAMA SMT) dan Password (NIK).");
    return;
  }
  showGateSmtError("");
  if (gateSmtSubmitBtn) {
    gateSmtSubmitBtn.disabled = true;
    gateSmtSubmitBtn.textContent = "Memeriksa Akun SMT...";
  }
  try {
    const authRes = await authenticateSmtWithFallback(username, password);
    if (!authRes.ok) {
      showGateSmtError(authRes.error || "Username NAMA SMT atau NIK tidak sesuai.");
      return;
    }
    smtAuthSession = {
      role: "smt",
      token: authRes.token,
      nik: authRes.nik,
      name: authRes.name,
      villagerId: authRes.villagerId || null,
      avatar: authRes.avatar,
      viaGas: Boolean(authRes.viaGas),
    };
    if (gateSmtPassword) gateSmtPassword.value = "";
    syncAuthButtonUI();
    openAuthGate({ showCharStep: true });
  } catch {
    showGateSmtError("Gagal terhubung ke server. Coba lagi.");
  } finally {
    if (gateSmtSubmitBtn) {
      gateSmtSubmitBtn.disabled = false;
      gateSmtSubmitBtn.textContent = "Masuk & Pilih Karakter";
    }
  }
});

gateManagerForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = gateManagerUsername?.value?.trim() || "MANAGER J370";
  const passcode = gateManagerPassword?.value?.trim() || "";
  if (!passcode) {
    showGateManagerError("Masukkan Passcode Manager.");
    return;
  }
  const setupNeeded = Boolean(worldData?.managerSetupRequired);
  const endpoint = setupNeeded ? "/api/manager/setup" : "/api/manager/login";
  showGateManagerError("");
  if (gateManagerSubmitBtn) {
    gateManagerSubmitBtn.disabled = true;
    gateManagerSubmitBtn.textContent = setupNeeded ? "Menyimpan Passcode..." : "Memeriksa...";
  }
  try {
    let res = null;
    let data = null;
    let networkFailed = false;
    try {
      res = await fetch(endpoint, {
        method: "POST",
        headers: buildVisitorHeaders({
          "content-type": "application/json",
          "x-meadow-client": "1",
        }),
        body: JSON.stringify({ username, passcode }),
      });
      data = await readJsonResponseSafe(res);
    } catch {
      networkFailed = true;
    }

    if (res && res.ok && data?.ok && data?.token) {
      if (worldData) worldData.managerSetupRequired = false;
      smtAuthSession = {
        role: "manager",
        token: data.token,
        nik: "MANAGER",
        name: data.name || username,
        villagerId: null,
        avatar: data.avatar || engine?.getLocalAppearance?.(),
        viaGas: false,
        _mgrPass: passcode,
      };
      if (gateManagerPassword) gateManagerPassword.value = "";
      syncAuthButtonUI();
      openAuthGate({ showCharStep: true });
      return;
    }

    const serverDown =
      networkFailed ||
      !res ||
      res.status >= 500 ||
      res.status === 404 ||
      !data;

    if (serverDown) {
      const gasRes = await callAppsScriptPost({
        action: setupNeeded ? "manager_setup" : "verify_manager",
        username,
        passcode,
      });
      if (gasRes?.ok) {
        if (worldData) worldData.managerSetupRequired = false;
        smtAuthSession = {
          role: "manager",
          token: "gas-fallback",
          nik: "MANAGER",
          name: gasRes.name || username,
          villagerId: null,
          avatar: engine?.getLocalAppearance?.(),
          viaGas: true,
          _mgrPass: passcode,
        };
        if (gateManagerPassword) gateManagerPassword.value = "";
        syncAuthButtonUI();
        openAuthGate({ showCharStep: true });
        return;
      }
      if (gasRes && gasRes.ok === false && gasRes.error) {
        showGateManagerError(gasRes.error);
        return;
      }
      showGateManagerError(
        res
          ? `Server API bermasalah (HTTP ${res.status}). Coba lagi beberapa saat.`
          : "Gagal terhubung ke server. Coba lagi.",
      );
      return;
    }

    showGateManagerError(data?.error || "Username atau Passcode Manager tidak sesuai.");
  } catch {
    showGateManagerError("Gagal terhubung ke server. Coba lagi.");
  } finally {
    if (gateManagerSubmitBtn) {
      gateManagerSubmitBtn.disabled = false;
      syncGateManagerUI();
    }
  }
});

gateOpenBuilderBtn?.addEventListener("click", () => {
  if (!smtAuthSession) return;
  openSessionCharacterBuilder({ gateModeEntry: true });
});

gateEnterDirectBtn?.addEventListener("click", () => {
  completeGateEntry();
});

gateSwitchBackBtn?.addEventListener("click", () => {
  smtAuthSession = null;
  applyAuthSessionToEngine();
  syncAuthButtonUI();
  openAuthGate({ showCharStep: false });
});

function logoutCurrentSession() {
  const prevVid = smtAuthSession?.villagerId;
  if (prevVid) {
    const saved = getVillagerSavedAvatar(prevVid);
    if (saved) engine?.setVillagerAppearance?.(prevVid, saved);
  }
  smtAuthSession = null;
  applyAuthSessionToEngine();
  syncAuthButtonUI();
  closeInfoCenterDialog();
  openAuthGate({ showCharStep: false });
  showToast("Berhasil keluar. Silakan login kembali.");
}

function openSessionCharacterBuilder({ gateModeEntry = false } = {}) {
  if (!smtAuthSession || !characterBuilder) return;
  pendingGateBuilderEntry = gateModeEntry;
  lastAvatarSavedFlag = false;
  const currentAvatar =
    smtAuthSession.role === "smt"
      ? getVillagerSavedAvatar(smtAuthSession.villagerId)
      : smtAuthSession.avatar || engine?.getLocalAppearance?.();

  if (smtAuthSession.villagerId && !gateModeEntry) {
    engine?.selectCharacterById?.(smtAuthSession.villagerId, true);
  }

  const saveLabel = gateModeEntry
    ? smtAuthSession.role === "smt"
      ? "Simpan & Masuk Island"
      : "Pakai Karakter & Masuk"
    : "Simpan Karakter";

  characterBuilder.open(currentAvatar, {
    lockedName: smtAuthSession.name,
    showLogout: !gateModeEntry,
    saveLabel,
    onLogout() {
      logoutCurrentSession();
    },
  });
}

function showLoginError(msg) {
  if (!smtLoginError) return;
  if (!msg) {
    smtLoginError.textContent = "";
    smtLoginError.hidden = true;
  } else {
    smtLoginError.textContent = msg;
    smtLoginError.hidden = false;
  }
}

function openSmtLoginDialog(prefillUsername = "") {
  if (isOgCapture || !smtLoginDialog) return;
  hoverCard.hidden = true;
  resetWalkJoystick();
  engine?.releaseWalkPointerLock?.();
  showLoginError("");
  if (smtLoginUsername) {
    smtLoginUsername.value =
      prefillUsername || (smtAuthSession?.role === "smt" ? smtAuthSession.name : "") || "";
  }
  if (smtLoginPassword) {
    smtLoginPassword.value = "";
    smtLoginPassword.type = "password";
  }
  if (smtLoginTogglePw) smtLoginTogglePw.textContent = "Lihat";

  if (!smtLoginDialog.open) {
    if (typeof smtLoginDialog.showModal === "function") {
      smtLoginDialog.showModal();
    } else {
      smtLoginDialog.setAttribute("open", "");
    }
  }
  queueMicrotask(() => {
    if (smtLoginUsername?.value) {
      smtLoginPassword?.focus();
    } else {
      smtLoginUsername?.focus();
    }
  });
}

function closeSmtLoginDialog() {
  if (!smtLoginDialog?.open) return;
  if (typeof smtLoginDialog.close === "function") {
    smtLoginDialog.close();
  } else {
    smtLoginDialog.removeAttribute("open");
  }
}

function requestEditCharacter(targetVillager = null) {
  if (isOgCapture) return;
  hoverCard.hidden = true;
  resetWalkJoystick();
  engine?.releaseWalkPointerLock?.();

  const targetAcct = targetVillager?.smtAccount || selectedVillagerData?.smtAccount || null;
  if (!smtAuthSession) {
    openAuthGate({ showCharStep: false });
    return;
  }
  if (targetAcct && smtAuthSession.role === "smt" && targetAcct.nik !== smtAuthSession.nik) {
    openSmtLoginDialog(targetAcct.name);
    return;
  }
  if (targetAcct && smtAuthSession.role === "manager" && targetVillager) {
    openSmtLoginDialog(targetAcct.name);
    return;
  }
  openSessionCharacterBuilder({ gateModeEntry: false });
}

smtLoginTogglePw?.addEventListener("click", () => {
  if (!smtLoginPassword) return;
  const showPw = smtLoginPassword.type === "password";
  smtLoginPassword.type = showPw ? "text" : "password";
  if (smtLoginTogglePw) smtLoginTogglePw.textContent = showPw ? "Sembunyi" : "Lihat";
});

smtLoginCloseBtn?.addEventListener("click", closeSmtLoginDialog);
smtLoginCancelBtn?.addEventListener("click", closeSmtLoginDialog);
smtLoginDialog?.addEventListener("click", (e) => {
  if (e.target === smtLoginDialog) closeSmtLoginDialog();
});
smtLoginDialog?.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") e.stopPropagation();
});
smtLoginDialog?.addEventListener("keyup", (e) => {
  if (e.key !== "Escape") e.stopPropagation();
});

smtLoginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = smtLoginUsername?.value?.trim() || "";
  const password = smtLoginPassword?.value?.trim() || "";
  if (!username || !password) {
    showLoginError("Isi Username (NAMA SMT) dan Password (NIK).");
    return;
  }
  showLoginError("");
  if (smtLoginSubmitBtn) {
    smtLoginSubmitBtn.disabled = true;
    smtLoginSubmitBtn.textContent = "Memeriksa...";
  }
  try {
    const authRes = await authenticateSmtWithFallback(username, password);
    if (!authRes.ok) {
      showLoginError(authRes.error || "Username NAMA SMT atau NIK tidak sesuai.");
      return;
    }
    smtAuthSession = {
      role: "smt",
      token: authRes.token,
      nik: authRes.nik,
      name: authRes.name,
      villagerId: authRes.villagerId,
      avatar: authRes.avatar,
      viaGas: Boolean(authRes.viaGas),
    };
    enteredWorld = true;
    if (authGateOverlay) authGateOverlay.hidden = true;
    syncAuthButtonUI();
    applyAuthSessionToEngine();
    closeSmtLoginDialog();
    showToast(`Berhasil masuk sebagai ${authRes.name}`);
    openSessionCharacterBuilder({ gateModeEntry: false });
  } catch {
    showLoginError("Gagal terhubung ke server. Coba lagi.");
  } finally {
    if (smtLoginSubmitBtn) {
      smtLoginSubmitBtn.disabled = false;
      smtLoginSubmitBtn.textContent = "Masuk & Ubah Karakter";
    }
  }
});

characterBuilder = createCharacterBuilderController({
  dialogEl: avatarDialog,
  onChange(app) {
    syncAvatarSwatchDot(app);
    if (smtAuthSession?.villagerId) {
      engine?.setVillagerAppearance?.(smtAuthSession.villagerId, app);
      if (enteredWorld) engine?.setLocalAppearance?.(app);
    } else {
      engine?.setLocalAppearance?.(app);
    }
  },
  async onSave(app) {
    if (!smtAuthSession?.token) {
      openAuthGate({ showCharStep: false });
      return false;
    }
    if (smtAuthSession.role === "manager") {
      lastAvatarSavedFlag = true;
      smtAuthSession.avatar = { ...app, name: smtAuthSession.name };
      syncAvatarSwatchDot(smtAuthSession.avatar);
      syncAuthButtonUI();
      if (pendingGateBuilderEntry) {
        completeGateEntry();
      } else {
        applyAuthSessionToEngine();
        showToast(`Karakter ${smtAuthSession.name} diperbarui!`);
      }
      return true;
    }

    try {
      let savedData = null;
      if (!smtAuthSession.viaGas) {
        const res = await fetch("/api/smt/avatar", {
          method: "POST",
          headers: buildVisitorHeaders({
            "content-type": "application/json",
            "x-meadow-client": "1",
            authorization: `Bearer ${smtAuthSession.token}`,
          }),
          body: JSON.stringify({ avatar: app }),
        }).catch(() => null);
        const data = res ? await readJsonResponseSafe(res) : null;
        if (res && res.ok && data?.ok) {
          savedData = data;
        } else if (res && res.status === 401) {
          // On stateless serverless without CREATOR_HMAC_SECRET, fallback to GAS save_avatar before expiring session
          const gasSave = await callAppsScriptPost({
            action: "save_avatar",
            username: smtAuthSession.name,
            nik: smtAuthSession.nik,
            password: smtAuthSession.nik,
            avatar: app,
          });
          if (gasSave?.ok) {
            savedData = { ok: true, avatar: gasSave.avatar || app };
          } else {
            smtAuthSession = null;
            syncAuthButtonUI();
            showToast(data?.error || "Sesi berakhir, silakan masuk kembali.");
            openAuthGate({ showCharStep: false });
            return false;
          }
        } else if (!res || res.status >= 500 || res.status === 404 || !data) {
          const gasSave = await callAppsScriptPost({
            action: "save_avatar",
            username: smtAuthSession.name,
            nik: smtAuthSession.nik,
            password: smtAuthSession.nik,
            avatar: app,
          });
          if (gasSave?.ok) {
            savedData = { ok: true, avatar: gasSave.avatar || app };
          } else {
            showToast(data?.error || "Gagal menyimpan karakter ke server.");
            return false;
          }
        } else {
          showToast(data?.error || "Gagal menyimpan karakter.");
          return false;
        }
      } else {
        const gasSave = await callAppsScriptPost({
          action: "save_avatar",
          username: smtAuthSession.name,
          nik: smtAuthSession.nik,
          password: smtAuthSession.nik,
          avatar: app,
        });
        if (!gasSave?.ok) {
          showToast(gasSave?.error || "Gagal menyimpan karakter ke Apps Script.");
          return false;
        }
        savedData = { ok: true, avatar: gasSave.avatar || app };
      }

      lastAvatarSavedFlag = true;
      smtAuthSession.avatar = savedData.avatar;
      if (savedData.world) {
        worldData = savedData.world;
        engine?.applyWorldSnapshot?.(worldData);
        renderSmtDirectoryList(smtSearchInput?.value || "");
      } else if (smtAuthSession.villagerId) {
        engine?.setVillagerAppearance?.(smtAuthSession.villagerId, savedData.avatar);
      }
      syncAvatarSwatchDot(savedData.avatar);
      syncAuthButtonUI();
      if (pendingGateBuilderEntry) {
        completeGateEntry();
      } else {
        applyAuthSessionToEngine();
        showToast(`Tampilan karakter ${smtAuthSession.name} berhasil disimpan!`);
      }
      return true;
    } catch {
      showToast("Koneksi bermasalah saat menyimpan karakter.");
      return false;
    }
  },
});

avatarDialog?.addEventListener("close", () => {
  lastAvatarDialogCloseMs = performance.now();
  if (smtAuthSession?.villagerId && !lastAvatarSavedFlag) {
    const saved = getVillagerSavedAvatar(smtAuthSession.villagerId);
    if (saved) engine?.setVillagerAppearance?.(smtAuthSession.villagerId, saved);
  }
  pendingGateBuilderEntry = false;
  lastAvatarSavedFlag = false;
  avatarBtn?.blur();
  queueMicrotask(() => avatarBtn?.blur());
});

avatarDialog?.querySelector('[data-cb-action="wave"]')?.addEventListener("click", () => {
  engine?.triggerLocalWave?.();
  mpClient?.sendEmote("wave");
});

syncAvatarSwatchDot(engine?.getLocalAppearance?.() || characterBuilder?.getAppearance?.());
syncAuthButtonUI();

infoCenterBtn?.addEventListener("click", () => {
  infoCenterBtn.blur();
  openInfoCenterDialog(false);
});

managerInfoBtn?.addEventListener("click", () => {
  managerInfoBtn.blur();
  openInfoCenterDialog(false);
});

mgrResumeBtn?.addEventListener("click", () => {
  mgrResumeBtn.blur();
  openInfoCenterDialog(true);
});

actionWaveBtn?.addEventListener("click", () => {
  engine?.triggerLocalWave?.();
  mpClient?.sendEmote("wave");
  actionWaveBtn.blur();
});

actionJumpBtn?.addEventListener("click", () => {
  engine?.triggerLocalJump?.();
  mpClient?.sendEmote("jump");
  actionJumpBtn.blur();
});

actionDownloadInfoBtn?.addEventListener("click", () => {
  downloadManagerInfoFile();
  actionDownloadInfoBtn.blur();
});

infoDownloadBtn?.addEventListener("click", () => {
  downloadManagerInfoFile();
  infoDownloadBtn.blur();
});

gatherAlertBtn?.addEventListener("click", () => {
  gatherAlertBtn.blur();
  engine?.focusPlazaAndInfoCenter?.();
  openInfoCenterDialog(false);
});

infoGotoPlazaBtn?.addEventListener("click", () => {
  closeInfoCenterDialog();
  engine?.focusPlazaAndInfoCenter?.();
  showToast("Kamera diarahkan ke Area Tengah & Gedung Pusat Informasi J370.");
});

infoCenterCloseBtn?.addEventListener("click", closeInfoCenterDialog);
infoCenterDialog?.addEventListener("click", (e) => {
  if (e.target === infoCenterDialog) closeInfoCenterDialog();
});

function showMgrAnnError(msg) {
  if (!mgrAnnError) return;
  mgrAnnError.textContent = msg || "";
  mgrAnnError.hidden = !msg;
}

infoManagerForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (smtAuthSession?.role !== "manager" || !smtAuthSession?.token) {
    showMgrAnnError("Hanya akun Manager yang dapat mengirim informasi.");
    return;
  }
  const title = mgrAnnTitle?.value?.trim() || "";
  const message = mgrAnnMessage?.value?.trim() || "";
  const gatherRequired = Boolean(mgrAnnGather?.checked);
  if (!title || !message) {
    showMgrAnnError("Isi judul dan pesan informasi untuk SMT.");
    return;
  }
  showMgrAnnError("");
  if (mgrAnnSaveBtn) {
    mgrAnnSaveBtn.disabled = true;
    mgrAnnSaveBtn.textContent = "Menyimpan...";
  }
  try {
    let annResData = null;
    if (!smtAuthSession.viaGas) {
      const res = await fetch("/api/announcement", {
        method: "POST",
        headers: buildVisitorHeaders({
          "content-type": "application/json",
          "x-meadow-client": "1",
          authorization: `Bearer ${smtAuthSession.token}`,
        }),
        body: JSON.stringify({ title, message, gatherRequired }),
      }).catch(() => null);
      const data = res ? await readJsonResponseSafe(res) : null;
      if (res && res.ok && data?.ok) {
        annResData = data;
      } else if (!res || res.status >= 500 || res.status === 404 || res.status === 401 || !data) {
        const gasRes = await callAppsScriptPost({
          action: "save_announcement",
          title,
          message,
          gatherRequired,
          updatedBy: smtAuthSession.name,
          passcode: smtAuthSession._mgrPass || "",
        });
        if (gasRes?.ok) {
          annResData = { ok: true, announcement: gasRes.announcement };
        } else {
          showMgrAnnError(gasRes?.error || data?.error || "Gagal menyimpan pengumuman.");
          return;
        }
      } else {
        showMgrAnnError(data?.error || "Gagal menyimpan pengumuman.");
        return;
      }
    } else {
      const gasRes = await callAppsScriptPost({
        action: "save_announcement",
        title,
        message,
        gatherRequired,
        updatedBy: smtAuthSession.name,
        passcode: smtAuthSession._mgrPass || "",
      });
      if (!gasRes?.ok) {
        showMgrAnnError(gasRes?.error || "Gagal menyimpan pengumuman ke Apps Script.");
        return;
      }
      annResData = { ok: true, announcement: gasRes.announcement };
    }

    const prevKey = lastAnnouncementKey;
    if (annResData.world) {
      worldData = annResData.world;
      engine?.applyWorldSnapshot?.(worldData);
    } else if (worldData) {
      worldData.announcement = annResData.announcement || null;
    }
    syncAnnouncementUI(prevKey);
    showToast(
      gatherRequired
        ? "Informasi dipublikasikan! Seluruh SMT diminta kumpul di Area Tengah."
        : "Informasi Manager berhasil dipublikasikan!",
      4600,
    );
  } catch {
    showMgrAnnError("Koneksi bermasalah saat menyimpan informasi.");
  } finally {
    if (mgrAnnSaveBtn) {
      mgrAnnSaveBtn.disabled = false;
      mgrAnnSaveBtn.textContent = "Publikasikan Info";
    }
  }
});

mgrAnnClearBtn?.addEventListener("click", async () => {
  if (smtAuthSession?.role !== "manager" || !smtAuthSession?.token) return;
  showMgrAnnError("");
  mgrAnnClearBtn.disabled = true;
  try {
    let clearedData = null;
    if (!smtAuthSession.viaGas) {
      const res = await fetch("/api/announcement", {
        method: "POST",
        headers: buildVisitorHeaders({
          "content-type": "application/json",
          "x-meadow-client": "1",
          authorization: `Bearer ${smtAuthSession.token}`,
        }),
        body: JSON.stringify({ action: "clear" }),
      }).catch(() => null);
      const data = res ? await readJsonResponseSafe(res) : null;
      if (res && res.ok && data?.ok) {
        clearedData = data;
      } else if (!res || res.status >= 500 || res.status === 404 || res.status === 401 || !data) {
        const gasRes = await callAppsScriptPost({
          action: "save_announcement",
          clear: true,
          passcode: smtAuthSession._mgrPass || "",
        });
        if (gasRes?.ok) {
          clearedData = { ok: true, announcement: null };
        } else {
          showMgrAnnError(gasRes?.error || data?.error || "Gagal menghapus pengumuman.");
          return;
        }
      } else {
        showMgrAnnError(data?.error || "Gagal menghapus pengumuman.");
        return;
      }
    } else {
      const gasRes = await callAppsScriptPost({
        action: "save_announcement",
        clear: true,
        passcode: smtAuthSession._mgrPass || "",
      });
      if (!gasRes?.ok) {
        showMgrAnnError(gasRes?.error || "Gagal menghapus pengumuman.");
        return;
      }
      clearedData = { ok: true, announcement: null };
    }

    if (clearedData.world) {
      worldData = clearedData.world;
      engine?.applyWorldSnapshot?.(worldData);
    } else if (worldData) {
      worldData.announcement = null;
    }
    syncAnnouncementUI(null);
    syncManagerAnnouncementForm(true);
    showToast("Pengumuman Manager berhasil dihapus.");
  } catch {
    showMgrAnnError("Koneksi bermasalah saat menghapus informasi.");
  } finally {
    mgrAnnClearBtn.disabled = false;
  }
});

accountSwitchBtn?.addEventListener("click", () => {
  accountSwitchBtn.blur();
  logoutCurrentSession();
});

avatarBtn?.addEventListener("click", () => {
  avatarBtn?.blur();
  if (!smtAuthSession) {
    openAuthGate({ showCharStep: false });
    return;
  }
  openSessionCharacterBuilder({ gateModeEntry: false });
});

holoEditCharBtn?.addEventListener("click", () => {
  requestEditCharacter(selectedVillagerData);
});

walkEscHintBtn?.addEventListener("click", () => {
  hoverCard.hidden = true;
  engine?.setDragMode("pan");
  walkEscHintBtn.blur();
});

window.__geminIslandCharacterBuilder = characterBuilder;

camPanBtn?.addEventListener("click", () => {
  engine.setDragMode("pan");
});

camOrbitBtn?.addEventListener("click", () => {
  engine.setDragMode("orbit");
});

camWalkBtn?.addEventListener("click", () => {
  hoverCard.hidden = true;
  if (engine.isFirstPerson()) {
    engine.setDragMode("pan");
    return;
  }
  engine.setDragMode("walk");
  camWalkBtn.blur();
});

recenterBtn?.addEventListener("click", () => {
  engine.recenterCamera();
  engine.setDragMode("pan");
});

window.addEventListener(
  "pointerdown",
  (e) => {
    if (e.pointerType === "touch" && !sawTouchInput) {
      sawTouchInput = true;
      syncWalkJoystickVisibility();
    }
  },
  { passive: true },
);

window.addEventListener("resize", () => {
  syncWalkJoystickVisibility();
  if (walkEscHintBtn) {
    walkEscHintBtn.hidden = isOgCapture || currentCamMode !== "walk" || isMobileWalkViewport();
  }
});

window.addEventListener("blur", () => {
  if (joyPointerId !== null) resetWalkJoystick();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" && joyPointerId !== null) {
    resetWalkJoystick();
  }
});

function updateWalkJoystickFromPoint(clientX, clientY) {
  if (!walkJoystick) return;
  const rect = walkJoystick.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const maxPx = Math.max(24, rect.width * 0.31);
  const dx = clientX - cx;
  const dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  const clampedPx = Math.min(maxPx, dist);
  const ux = dist > 1e-4 ? dx / dist : 0;
  const uy = dist > 1e-4 ? dy / dist : 0;

  const maxSvg = 34;
  const svgX = ux * (clampedPx / maxPx) * maxSvg;
  const svgY = uy * (clampedPx / maxPx) * maxSvg;
  walkJoystickKnob?.setAttribute("transform", `translate(${svgX.toFixed(1)} ${svgY.toFixed(1)})`);

  const rawMag = clampedPx / maxPx;
  const deadzone = 0.08;
  const eff = rawMag <= deadzone ? 0 : (rawMag - deadzone) / (1 - deadzone);
  const moveRight = ux * eff;
  const moveFwd = -uy * eff;

  walkJoyUp?.classList.toggle("is-lit", moveFwd > 0.28);
  walkJoyDown?.classList.toggle("is-lit", moveFwd < -0.28);
  walkJoyLeft?.classList.toggle("is-lit", moveRight < -0.28);
  walkJoyRight?.classList.toggle("is-lit", moveRight > 0.28);

  engine?.setJoystickInput(moveRight, moveFwd);
}

if (walkJoystick) {
  walkJoystick.addEventListener("contextmenu", (e) => e.preventDefault());

  walkJoystick.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (joyPointerId !== null) return;
    joyPointerId = e.pointerId;
    walkJoystick.classList.add("is-active");
    hoverCard.hidden = true;
    try {
      walkJoystick.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic event capture failures
    }
    updateWalkJoystickFromPoint(e.clientX, e.clientY);
  });

  walkJoystick.addEventListener("pointermove", (e) => {
    if (joyPointerId !== e.pointerId) return;
    e.stopPropagation();
    e.preventDefault();
    updateWalkJoystickFromPoint(e.clientX, e.clientY);
  });

  const endJoystickGesture = (e) => {
    if (joyPointerId !== e.pointerId) return;
    e.stopPropagation();
    resetWalkJoystick();
  };

  walkJoystick.addEventListener("pointerup", endJoystickGesture);
  walkJoystick.addEventListener("pointercancel", endJoystickGesture);
  walkJoystick.addEventListener("lostpointercapture", endJoystickGesture);
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (
      (authGateOverlay && !authGateOverlay.hidden) ||
      infoCenterDialog?.open ||
      smtLoginDialog?.open ||
      characterBuilder?.isOpen?.() ||
      (avatarDialog &&
        (avatarDialog.open || (e.target instanceof Node && avatarDialog.contains(e.target)))) ||
      performance.now() - lastAvatarDialogCloseMs < 80
    ) {
      return;
    }
    if (smtDirectory && !smtDirectory.hidden) {
      e.preventDefault();
      smtDirectory.hidden = true;
      return;
    }
    if (selectedVillagerData) {
      e.preventDefault();
      engine?.clearCharacterSelection?.();
      return;
    }
    if (engine.isFirstPerson()) {
      e.preventDefault();
      hoverCard.hidden = true;
      engine.setDragMode("pan");
    }
  }
});

worldCanvas.addEventListener("pointerleave", () => {
  hoveringChar = false;
  hoverCard.hidden = true;
});

function applyIncomingWorldSnapshot(nextWorld) {
  if (!nextWorld) return;
  const prevAnnKey = lastAnnouncementKey;
  worldData = nextWorld;
  const smtBuildings = (worldData?.creations || []).filter((c) => Boolean(c.smtAccount)).length;
  const vCount = worldData?.villagers?.length ?? 34;
  if (islandBrandSub) {
    islandBrandSub.textContent = `${smtBuildings || 34} Gedung SMT · Pusat Info J370`;
  }
  if (smtDockLabel) {
    smtDockLabel.textContent = `Daftar ${vCount} SMT · Klik Karakter untuk 3D Hologram`;
  }
  populateSmtDatalist();
  syncGateManagerUI();
  engine.applyWorldSnapshot(worldData);
  if (selectedVillagerData) {
    const updated = (worldData.villagers || []).find((v) => v.id === selectedVillagerData.id);
    if (updated) renderSmtHologramPanel(updated);
  }
  renderSmtDirectoryList(smtSearchInput?.value || "");
  renderTop3Performers();
  renderManagerResume();
  syncAnnouncementUI(prevAnnKey);
}

function handleWorldMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  if (
    (msg.type === "creation_placed" ||
      msg.type === "world_updated" ||
      msg.type === "announcement_updated") &&
    msg.world
  ) {
    applyIncomingWorldSnapshot(msg.world);
  } else if (msg.type === "announcement_updated" && "announcement" in msg && worldData) {
    const prevKey = lastAnnouncementKey;
    worldData.announcement = msg.announcement || null;
    engine.applyWorldSnapshot(worldData);
    syncAnnouncementUI(prevKey);
  }
}

if (!isOgCapture) {
  mpClient = createMultiplayerClient({
    multiplayerEnabled: !isOgCapture,
    getLocalPose: () => engine?.getLocalMultiplayerPose?.(),
    getLocalProfile: () => ({
      ...(engine?.getLocalAppearance?.() || {}),
      name: smtAuthSession?.name || engine?.getLocalAppearance?.()?.name,
      villagerId: smtAuthSession?.villagerId || null,
    }),
    getExtraHeaders: () => buildVisitorHeaders(),
    onWorldMessage: handleWorldMessage,
    onWelcome(msg) {
      engine?.syncMultiplayerWelcome?.(msg?.players || []);
      if (typeof msg?.onlineCount === "number") {
        updateOnlinePill(msg.onlineCount);
      }
    },
    onPeerJoin(player, msg) {
      engine?.upsertRemotePlayer?.(player);
      if (typeof msg?.onlineCount === "number") {
        updateOnlinePill(msg.onlineCount);
      }
    },
    onPeerPose(poseMsg) {
      engine?.updateRemotePlayerPose?.(poseMsg);
    },
    onPeerProfile(profileMsg) {
      engine?.updateRemotePlayerProfile?.(profileMsg);
    },
    onPeerEmote(emoteMsg) {
      engine?.triggerRemotePlayerEmote?.(emoteMsg);
    },
    onPeerLeave(id, msg) {
      engine?.removeRemotePlayer?.(id);
      if (typeof msg?.onlineCount === "number") {
        updateOnlinePill(msg.onlineCount);
      }
    },
    onOnlineCountChange(count) {
      updateOnlinePill(count);
    },
  });
}

window.__geminIslandMp = mpClient;

let worldFetchInFlight = null;

async function fetchWorldFromGasFallback() {
  const gasUrl = getAppsScriptConfigUrl();
  if (!gasUrl) return null;
  const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ac ? setTimeout(() => ac.abort(), 10000) : null;
  try {
    const res = await fetch(`${gasUrl}?action=api`, {
      method: "GET",
      redirect: "follow",
      ...(ac ? { signal: ac.signal } : {}),
    });
    if (!res.ok) return null;
    const gas = await readJsonResponseSafe(res);
    if (!gas || !gas.ok) return null;
    const accts = Array.isArray(gas.accounts) ? gas.accounts : [];
    const stats = gas.smtStatsByNik && typeof gas.smtStatsByNik === "object" ? gas.smtStatsByNik : {};
    const names = [];
    for (const a of accts) {
      if (a?.name) names.push(a.name);
    }
    const existingVillagers = worldData?.villagers || [];
    const villagers = existingVillagers.length > 0
      ? existingVillagers
      : accts.map((a, idx) => {
          const nik = String(a.nik || "").trim();
          const st = stats[nik] || {};
          return {
            id: `smt-char-${nik || idx}`,
            name: String(a.name || nik),
            avatar: gas.avatars?.[nik] || undefined,
            smtAccount: {
              nik,
              name: String(a.name || nik),
              displayName: `${nik} · ${a.name || nik}`,
              furnipro: st.furnipro ?? null,
              commser: st.commser ?? null,
              furniture: st.furniture ?? null,
              accessoris: st.accessoris ?? null,
              photoUrl: st.photoUrl ?? null,
              weeks: Array.isArray(st.weeks) ? st.weeks : [],
              weeklyTargets: Array.isArray(st.weeklyTargets) ? st.weeklyTargets : gas.weeklyTargets || [],
              totalWeeklySales: st.totalWeeklySales ?? 0,
              activeWeeksCount: st.activeWeeksCount ?? 0,
              bestWeekLabel: st.bestWeekLabel ?? null,
              bestWeekSales: st.bestWeekSales ?? 0,
              deptSales: st.deptSales || gas.deptSalesByNik?.[nik] || {},
              buildingId: `smt-bldg-${nik}`,
              villagerId: `smt-char-${nik}`,
            },
          };
        });
    return {
      ...(worldData || { creations: [], paths: [], props: [], terrainZones: [] }),
      islandTitle: gas.islandName || "ISLAND OF J370",
      villagers,
      smtTargets: Array.isArray(gas.deptTargets) ? gas.deptTargets : worldData?.smtTargets || [],
      smtMainTargets: Array.isArray(gas.smtMainTargets) ? gas.smtMainTargets : worldData?.smtMainTargets || [],
      weeklyTargets: Array.isArray(gas.weeklyTargets) ? gas.weeklyTargets : worldData?.weeklyTargets || [],
      topPerformers: Array.isArray(gas.topPerformers) ? gas.topPerformers : worldData?.topPerformers || [],
      managerResume: gas.managerResume || worldData?.managerResume || null,
      furniproTarget: gas.furniproTarget || 40,
      commserTarget: gas.commserTarget || 1000000,
      announcement: gas.announcement ?? null,
      managerSetupRequired: gas.managerConfigured === false,
      smtLoginNames: names,
    };
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchWorldSnapshot(isInitial = false) {
  if (worldFetchInFlight) return worldFetchInFlight;

  const run = (async () => {
    const maxAttempts = isInitial ? 3 : 1;
    let lastErr = null;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ac ? setTimeout(() => ac.abort(), 12000) : null;
      try {
        const res = await fetch("/api/world", {
          headers: buildVisitorHeaders(),
          cache: "no-store",
          ...(ac ? { signal: ac.signal } : {}),
        });
        if (res.ok) {
          const next = await readJsonResponseSafe(res);
          if (next) {
            if (next.visitorToken) storeVisitorToken(next.visitorToken);
            if (isInitial) {
              lastAnnouncementKey = getAnnouncementKey(next.announcement || null);
            }
            applyIncomingWorldSnapshot(next);
            if (isInitial && !isOgCapture && !smtAuthSession) {
              openAuthGate({ showCharStep: false });
            }
            return true;
          }
        }
        lastErr = new Error(`HTTP ${res.status}`);
      } catch (err) {
        lastErr = err;
      } finally {
        if (timer) clearTimeout(timer);
      }
      if (attempt < maxAttempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
      }
    }

    if (isInitial && !worldData) {
      const gasWorld = await fetchWorldFromGasFallback();
      if (gasWorld) {
        lastAnnouncementKey = getAnnouncementKey(gasWorld.announcement || null);
        applyIncomingWorldSnapshot(gasWorld);
        if (!isOgCapture && !smtAuthSession) {
          openAuthGate({ showCharStep: false });
        }
        return true;
      }
    }

    if (isInitial) {
      if (lastErr) {
        console.warn("World initial fetch delayed, retrying on next poll:", lastErr);
      }
      if (!isOgCapture && !smtAuthSession) {
        openAuthGate({ showCharStep: false });
      }
    }
    return false;
  })().finally(() => {
    worldFetchInFlight = null;
  });

  worldFetchInFlight = run;
  return run;
}

if (!isOgCapture) {
  setInterval(() => {
    if (document.visibilityState === "visible") {
      void fetchWorldSnapshot(false);
    }
  }, 12000);
}

void fetchWorldSnapshot(true);
