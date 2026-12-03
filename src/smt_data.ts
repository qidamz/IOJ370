import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import { sanitizePlainText } from "./security";
import type {
  ManagerAnnouncement,
  SmtAccountProfile,
  SmtAvatarAppearance,
  SmtDeptTarget,
  SmtWeeklySalesEntry,
} from "./types";

export const ISLAND_LOGO_TITLE = "ISLAND OF J370";
export const SMT_FURNIPRO_TARGET = 40;
export const SMT_COMMSER_TARGET = 1_000_000;

export interface SmtDashboardData {
  islandName: string;
  accounts: SmtAccountProfile[];
  deptTargets: SmtDeptTarget[];
  furniproTarget: number;
  commserTarget: number;
  deptSalesByNik?: Record<string, Record<string, number>>;
  avatarOverrides?: Record<string, SmtAvatarAppearance>;
  announcement?: ManagerAnnouncement | null;
  announcementProvided?: boolean;
}

const ALLOWED_HAIR_STYLES = new Set([
  "short",
  "spiky",
  "parted",
  "long",
  "ponytail",
  "buns",
  "curly",
  "mohawk",
  "bob",
  "none",
]);
const ALLOWED_HAT_STYLES = new Set([
  "none",
  "cap",
  "beanie",
  "sunhat",
  "wizard",
  "crown",
  "cowboy",
  "headphones",
  "hard_hat",
  "sprout",
  "party",
  "beret",
]);
const ALLOWED_EYE_STYLES = new Set([
  "classic",
  "happy",
  "wink",
  "shades",
  "glasses",
  "visor",
  "starry",
]);
const ALLOWED_ACCESSORIES = new Set([
  "none",
  "backpack",
  "cape",
  "wings",
  "scarf",
  "bowtie",
  "guitar",
  "jetpack",
]);
const ALLOWED_TOP_STYLES = new Set([
  "tee",
  "hoodie",
  "jacket",
  "overalls",
  "striped",
  "suit",
  "tunic",
]);
const ALLOWED_BOTTOM_STYLES = new Set([
  "jeans",
  "shorts",
  "cuffed",
  "skirt",
  "cargo",
]);
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

function sanitizeHexColor(raw: unknown, fallback: string): string {
  if (typeof raw !== "string") return fallback;
  const clean = raw.trim().toLowerCase();
  if (HEX_COLOR_RE.test(clean)) return clean;
  if (/^#[0-9a-f]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  return fallback;
}

function sanitizeEnumVal(raw: unknown, allowed: Set<string>, fallback: string): string {
  if (typeof raw === "string" && allowed.has(raw.trim())) {
    return raw.trim();
  }
  return fallback;
}

export function sanitizeSmtAvatarAppearance(
  raw: unknown,
  fallback?: Partial<SmtAvatarAppearance>,
): SmtAvatarAppearance {
  const src = raw && typeof raw === "object" && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : {};
  const nameRaw = typeof src.name === "string"
    ? src.name.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 16)
    : typeof fallback?.name === "string"
      ? fallback.name.slice(0, 16)
      : "";
  return {
    ...(nameRaw ? { name: nameRaw } : {}),
    skin: sanitizeHexColor(src.skin, fallback?.skin || "#eab586"),
    hairStyle: sanitizeEnumVal(src.hairStyle, ALLOWED_HAIR_STYLES, fallback?.hairStyle || "short"),
    hairColor: sanitizeHexColor(src.hairColor, fallback?.hairColor || "#242024"),
    hatStyle: sanitizeEnumVal(src.hatStyle, ALLOWED_HAT_STYLES, fallback?.hatStyle || "none"),
    hatColor: sanitizeHexColor(src.hatColor, fallback?.hatColor || "#4c82d4"),
    eyeStyle: sanitizeEnumVal(src.eyeStyle, ALLOWED_EYE_STYLES, fallback?.eyeStyle || "classic"),
    accessory: sanitizeEnumVal(src.accessory, ALLOWED_ACCESSORIES, fallback?.accessory || "none"),
    accessoryColor: sanitizeHexColor(src.accessoryColor, fallback?.accessoryColor || "#d9773b"),
    topStyle: sanitizeEnumVal(src.topStyle, ALLOWED_TOP_STYLES, fallback?.topStyle || "hoodie"),
    topColor: sanitizeHexColor(src.topColor, fallback?.topColor || "#4c82d4"),
    bottomStyle: sanitizeEnumVal(src.bottomStyle, ALLOWED_BOTTOM_STYLES, fallback?.bottomStyle || "jeans"),
    bottomColor: sanitizeHexColor(src.bottomColor, fallback?.bottomColor || "#364d73"),
    shoeColor: sanitizeHexColor(src.shoeColor, fallback?.shoeColor || "#262930"),
  };
}

export function normalizeSmtUsername(raw: string | undefined): string {
  return String(raw ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();
}

export function validateAppsScriptUrl(raw: string | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (host !== "script.google.com" && host !== "script.googleusercontent.com") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function fetchLiveSmtFromAppsScript(
  appsScriptUrl: string,
): Promise<Partial<SmtDashboardData> | null> {
  const safeUrl = validateAppsScriptUrl(appsScriptUrl);
  if (!safeUrl) return null;
  const endpoint = new URL(safeUrl);
  endpoint.searchParams.set("action", "api");

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 5_500);
  try {
    const res = await fetch(endpoint.toString(), {
      method: "GET",
      headers: { accept: "application/json" },
      redirect: "follow",
      signal: ac.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    if (!data || data.ok !== true) return null;

    const overrides: Record<string, SmtAvatarAppearance> = {};
    if (data.avatars && typeof data.avatars === "object" && !Array.isArray(data.avatars)) {
      for (const [k, v] of Object.entries(data.avatars as Record<string, unknown>)) {
        const cleanNik = normalizeNik(k);
        if (cleanNik) {
          overrides[cleanNik] = sanitizeSmtAvatarAppearance(v);
        }
      }
    }

    const deptSalesByNik: Record<string, Record<string, number>> = {};
    if (
      data.deptSalesByNik &&
      typeof data.deptSalesByNik === "object" &&
      !Array.isArray(data.deptSalesByNik)
    ) {
      for (const [rawNik, rawMap] of Object.entries(
        data.deptSalesByNik as Record<string, unknown>,
      )) {
        const cleanNik = normalizeNik(rawNik);
        if (!cleanNik || !rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) continue;
        const cleanDeptMap: Record<string, number> = {};
        for (const [deptCodeRaw, val] of Object.entries(rawMap as Record<string, unknown>)) {
          const code = String(deptCodeRaw || "").trim().toUpperCase().slice(0, 12);
          const num = typeof val === "number" ? val : Number(val);
          if (code && Number.isFinite(num)) {
            cleanDeptMap[code] = Math.round(num);
          }
        }
        deptSalesByNik[cleanNik] = cleanDeptMap;
      }
    }

    const parsedTargets: SmtDeptTarget[] = [];
    if (Array.isArray(data.deptTargets)) {
      for (const rawT of data.deptTargets) {
        if (!rawT || typeof rawT !== "object") continue;
        const rec = rawT as Record<string, unknown>;
        const code = String(rec.code || "").trim().toUpperCase().slice(0, 16);
        if (!code) continue;
        const label = String(rec.label || code).trim().slice(0, 32) || code;
        const totalValue = Number(rec.totalValue);
        const targetPerSmt = Number(rec.targetPerSmt);
        parsedTargets.push({
          label,
          code,
          totalValue: Number.isFinite(totalValue) ? Math.round(totalValue) : 0,
          targetPerSmt: Number.isFinite(targetPerSmt) ? Math.round(targetPerSmt) : 0,
        });
      }
    }

    const furniproTargetRaw = Number(data.furniproTarget);
    const commserTargetRaw = Number(data.commserTarget);

    let parsedAnnouncement: ManagerAnnouncement | null | undefined;
    let announcementProvided = false;
    if ("announcement" in data) {
      announcementProvided = true;
      if (data.announcement && typeof data.announcement === "object" && !Array.isArray(data.announcement)) {
        const aRec = data.announcement as Record<string, unknown>;
        const title = sanitizePlainText(aRec.title, 80, true) || "Informasi Manager J370";
        const message = sanitizePlainText(aRec.message, 600, false);
        if (message) {
          parsedAnnouncement = {
            id: sanitizePlainText(aRec.id, 48, true) || `ann-${Date.now()}`,
            title,
            message,
            gatherRequired: Boolean(aRec.gatherRequired),
            updatedBy: sanitizePlainText(aRec.updatedBy, 40, true) || "Manager J370",
            updatedAt:
              typeof aRec.updatedAt === "number" && Number.isFinite(aRec.updatedAt)
                ? aRec.updatedAt
                : Date.now(),
          };
        } else {
          parsedAnnouncement = null;
        }
      } else {
        parsedAnnouncement = null;
      }
    }

    return {
      islandName: typeof data.islandName === "string" && data.islandName.trim()
        ? data.islandName.trim()
        : ISLAND_LOGO_TITLE,
      furniproTarget:
        Number.isFinite(furniproTargetRaw) && furniproTargetRaw > 0
          ? Math.round(furniproTargetRaw)
          : SMT_FURNIPRO_TARGET,
      commserTarget:
        Number.isFinite(commserTargetRaw) && commserTargetRaw > 0
          ? Math.round(commserTargetRaw)
          : SMT_COMMSER_TARGET,
      deptSalesByNik,
      avatarOverrides: overrides,
      ...(announcementProvided ? { announcement: parsedAnnouncement, announcementProvided: true } : {}),
      ...(parsedTargets.length > 0 ? { deptTargets: parsedTargets } : {}),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function saveAvatarToAppsScript(
  appsScriptUrl: string,
  nik: string,
  username: string,
  appearance: SmtAvatarAppearance,
): Promise<boolean> {
  const safeUrl = validateAppsScriptUrl(appsScriptUrl);
  if (!safeUrl) return false;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 5_500);
  try {
    const res = await fetch(safeUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      redirect: "follow",
      body: JSON.stringify({
        action: "save_avatar",
        username,
        password: nik,
        avatar: appearance,
      }),
      signal: ac.signal,
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    return Boolean(data?.ok);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function saveAnnouncementToAppsScript(
  appsScriptUrl: string,
  announcement: ManagerAnnouncement | null,
  managerPasscode?: string,
): Promise<boolean> {
  const safeUrl = validateAppsScriptUrl(appsScriptUrl);
  if (!safeUrl) return false;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 5_500);
  try {
    const res = await fetch(safeUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      redirect: "follow",
      body: JSON.stringify({
        action: "save_announcement",
        announcement,
        ...(managerPasscode ? { passcode: managerPasscode } : {}),
      }),
      signal: ac.signal,
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    return Boolean(data?.ok);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function verifyManagerViaAppsScript(
  appsScriptUrl: string,
  username: string,
  passcode: string,
): Promise<{ ok: boolean; name?: string } | null> {
  const safeUrl = validateAppsScriptUrl(appsScriptUrl);
  if (!safeUrl) return null;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 5_500);
  try {
    const res = await fetch(safeUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      redirect: "follow",
      body: JSON.stringify({
        action: "verify_manager",
        username,
        passcode,
      }),
      signal: ac.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!data || typeof data.ok !== "boolean") return null;
    return {
      ok: data.ok,
      name: typeof data.name === "string" ? data.name : undefined,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function parseCsvRows(raw: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"') {
        if (raw[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\r") {
      // Ignore CR
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function parseIndoInteger(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "#N/A" || trimmed === "-" || trimmed === "NA") return null;
  const neg = trimmed.startsWith("-");
  const digits = trimmed.replace(/[^0-9]/g, "");
  if (!digits) return null;
  const val = Number(digits);
  if (!Number.isFinite(val)) return null;
  return neg ? -val : val;
}

function normalizeNik(raw: string | undefined): string {
  if (!raw) return "";
  return raw.replace(/[^0-9]/g, "").trim();
}

function sanitizePhotoUrl(raw: string | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null;
  return trimmed.replace(
    /^https:\/\/lh3\.googleusercontent\.comd\//i,
    "https://lh3.googleusercontent.com/d/",
  );
}

function resolveDashboardCsvPath(): string | null {
  const currentDir = path.dirname(url.fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(process.cwd(), "public", "assets", "aistudio", "DASHBOARD_SMT_J370_86dbbb2b"),
    path.resolve(currentDir, "..", "public", "assets", "aistudio", "DASHBOARD_SMT_J370_86dbbb2b"),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) return p;
    } catch {
      // Try next
    }
  }
  return null;
}

let cachedDashboardData: SmtDashboardData | null = null;

export function loadSmtDashboardData(): SmtDashboardData {
  if (cachedDashboardData) return cachedDashboardData;

  const csvPath = resolveDashboardCsvPath();
  if (!csvPath) {
    cachedDashboardData = {
      islandName: ISLAND_LOGO_TITLE,
      accounts: [],
      deptTargets: [],
      furniproTarget: SMT_FURNIPRO_TARGET,
      commserTarget: SMT_COMMSER_TARGET,
    };
    return cachedDashboardData;
  }

  const raw = fs.readFileSync(csvPath, "utf8");
  const rows = parseCsvRows(raw);
  if (rows.length < 2) {
    cachedDashboardData = {
      islandName: ISLAND_LOGO_TITLE,
      accounts: [],
      deptTargets: [],
      furniproTarget: SMT_FURNIPRO_TARGET,
      commserTarget: SMT_COMMSER_TARGET,
    };
    return cachedDashboardData;
  }

  const weekDefs = [
    { week: 1, label: "Week 1", nikCol: 8, nameCol: 9, deptCol: 10, valCol: 11 },
    { week: 2, label: "Week 2", nikCol: 14, nameCol: 15, deptCol: 16, valCol: 17 },
    { week: 3, label: "Week 3", nikCol: 19, nameCol: 20, deptCol: 21, valCol: 22 },
    { week: 4, label: "Week 4", nikCol: 24, nameCol: 25, deptCol: 26, valCol: 27 },
    { week: 5, label: "Week 5", nikCol: 29, nameCol: 30, deptCol: 31, valCol: 32 },
    { week: 6, label: "Week 6", nikCol: 34, nameCol: 35, deptCol: 36, valCol: 37 },
  ];

  // 1. Parse base API_MASTER / DATA AKUN columns (A..G)
  const accountsByNik = new Map<string, SmtAccountProfile>();
  const accountsList: SmtAccountProfile[] = [];

  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const nik = normalizeNik(cols[0]);
    const name = (cols[1] ?? "").trim();
    if (!nik || !name) continue;

    const furnipro = parseIndoInteger(cols[2]);
    const commser = parseIndoInteger(cols[3]);
    const furniture = parseIndoInteger(cols[4]);
    const accessoris = parseIndoInteger(cols[5]);

    const hasAnyMetric =
      (furnipro !== null && furnipro > 0) ||
      commser !== null ||
      furniture !== null ||
      accessoris !== null;
    if (!hasAnyMetric) continue;

    const buildingId = `smt-bldg-${nik}`;
    const villagerId = `smt-char-${nik}`;
    const acct: SmtAccountProfile = {
      nik,
      name,
      displayName: `${nik} · ${name}`,
      furnipro,
      commser,
      furniture,
      accessoris,
      photoUrl: sanitizePhotoUrl(cols[6]),
      weeks: weekDefs.map((wd) => ({
        week: wd.week,
        label: wd.label,
        dept: "All Dept",
        sales: null,
      })),
      totalWeeklySales: 0,
      activeWeeksCount: 0,
      bestWeekLabel: null,
      bestWeekSales: 0,
      buildingId,
      villagerId,
      deptSales: {},
    };

    accountsByNik.set(nik, acct);
    accountsList.push(acct);
  }

  // 2. Attach weekly sales achievements from columns H..AL matched by NIK (or exact/prefix name)
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    for (const wd of weekDefs) {
      const wNik = normalizeNik(cols[wd.nikCol]);
      const wName = (cols[wd.nameCol] ?? "").trim().toUpperCase();
      const wDept = (cols[wd.deptCol] ?? "All Dept").trim() || "All Dept";
      const wVal = parseIndoInteger(cols[wd.valCol]);
      if (wVal === null) continue;

      let target: SmtAccountProfile | undefined = wNik ? accountsByNik.get(wNik) : undefined;
      if (!target && wName && wName !== "NONAME" && wName !== "DEFAULT") {
        target = accountsList.find(
          (a) =>
            a.name.toUpperCase() === wName ||
            wName.startsWith(a.name.toUpperCase()) ||
            a.name.toUpperCase().startsWith(wName),
        );
      }
      if (!target) continue;

      const entry: SmtWeeklySalesEntry = target.weeks[wd.week - 1];
      entry.dept = wDept;
      entry.sales = (entry.sales ?? 0) + wVal;
    }
  }

  // Recompute summary totals & best week
  for (const acct of accountsList) {
    let total = 0;
    let activeCount = 0;
    let bestLabel: string | null = null;
    let bestVal = -Infinity;

    for (const wk of acct.weeks) {
      if (wk.sales !== null) {
        total += wk.sales;
        activeCount++;
        if (wk.sales > bestVal) {
          bestVal = wk.sales;
          bestLabel = wk.label;
        }
      }
    }

    acct.totalWeeklySales = total;
    acct.activeWeeksCount = activeCount;
    acct.bestWeekLabel = bestLabel;
    acct.bestWeekSales = bestLabel ? bestVal : 0;
  }

  // 3. Parse all Department Monthly Targets (API_MASTER cols AA10:AC36 -> CSV cols AN..AQ)
  const deptTargets: SmtDeptTarget[] = [];
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const label = (cols[39] ?? "").trim();
    const code = (cols[40] ?? "").trim();
    const totalValue = parseIndoInteger(cols[41]) ?? 0;
    const targetPerSmt = parseIndoInteger(cols[42]) ?? 0;
    if (code) {
      deptTargets.push({ label: label || code, code, totalValue, targetPerSmt });
    }
  }

  cachedDashboardData = {
    islandName: ISLAND_LOGO_TITLE,
    accounts: accountsList,
    deptTargets,
    furniproTarget: SMT_FURNIPRO_TARGET,
    commserTarget: SMT_COMMSER_TARGET,
  };
  return cachedDashboardData;
}
