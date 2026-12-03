import { ISLAND_LOGO_TITLE, loadSmtDashboardData } from "./smt_data";
import type {
  SmtAccountProfile,
  SmtAvatarAppearance,
  VoxelBlueprint,
  WorldCreation,
  WorldPath,
  WorldProp,
  WorldStateSnapshot,
  WorldTerrainZone,
  WorldVillager,
} from "./types";
import { normalizeAndGroundBlueprint } from "./voxel_dsl";

interface BuildingTheme {
  wall: string;
  trim: string;
  roof: string;
  accent: string;
  door: string;
  hatColor: string;
  shirtColor: string;
  pantsColor: string;
}

const BUILDING_THEMES: BuildingTheme[] = [
  {
    wall: "#f5efe1",
    trim: "#4c82d4",
    roof: "#3c5473",
    accent: "#5ce6db",
    door: "#6e4328",
    hatColor: "#4c82d4",
    shirtColor: "#f5efe1",
    pantsColor: "#2f3a4d",
  },
  {
    wall: "#f4ead7",
    trim: "#cc6c47",
    roof: "#b85c40",
    accent: "#f4c44e",
    door: "#694324",
    hatColor: "#df5246",
    shirtColor: "#f4c44e",
    pantsColor: "#394a6d",
  },
  {
    wall: "#eef4f0",
    trim: "#47b0a3",
    roof: "#2d7d74",
    accent: "#96d65f",
    door: "#8f5e36",
    hatColor: "#47b0a3",
    shirtColor: "#58ad52",
    pantsColor: "#3b4048",
  },
  {
    wall: "#f7f3eb",
    trim: "#656d7d",
    roof: "#434854",
    accent: "#ffb642",
    door: "#70492c",
    hatColor: "#ffb642",
    shirtColor: "#434854",
    pantsColor: "#4b4f59",
  },
  {
    wall: "#f0eff8",
    trim: "#5b63b8",
    roof: "#454c7a",
    accent: "#ec8db0",
    door: "#5c3b20",
    hatColor: "#9370cf",
    shirtColor: "#5b63b8",
    pantsColor: "#2c3140",
  },
  {
    wall: "#f7f1e3",
    trim: "#84b082",
    roof: "#58875b",
    accent: "#f6d55c",
    door: "#7a4e2d",
    hatColor: "#58ad52",
    shirtColor: "#ec8438",
    pantsColor: "#4a433d",
  },
];

const SKIN_TONES = ["#f4cba6", "#eab586", "#d99866", "#9e5e36", "#fae0cb"];
const HAIR_STYLES = ["short", "parted", "bob", "curly", "spiky", "ponytail", "long"];
const HAIR_COLORS = ["#242024", "#4a3121", "#7a4b2a", "#c9823b", "#242024", "#4a3121"];
const EYE_STYLES = ["classic", "happy", "glasses", "classic", "starry", "shades"];
const TOP_STYLES = ["hoodie", "jacket", "tee", "suit", "striped", "tunic"];
const BOTTOM_STYLES = ["jeans", "cuffed", "cargo", "jeans", "shorts"];
const ROLES: WorldVillager["role"][] = [
  "commuter",
  "explorer",
  "artist",
  "student",
  "baker",
  "gardener",
];

function buildInitialAvatar(acct: SmtAccountProfile, index: number): SmtAvatarAppearance {
  const theme = BUILDING_THEMES[index % BUILDING_THEMES.length];
  return {
    name: acct.name.slice(0, 16),
    skin: SKIN_TONES[index % SKIN_TONES.length],
    hairStyle: HAIR_STYLES[index % HAIR_STYLES.length],
    hairColor: HAIR_COLORS[index % HAIR_COLORS.length],
    hatStyle: index % 3 === 0 ? "cap" : index % 5 === 0 ? "beanie" : "none",
    hatColor: theme.hatColor,
    eyeStyle: EYE_STYLES[index % EYE_STYLES.length],
    accessory: index % 4 === 0 ? "backpack" : index % 7 === 0 ? "scarf" : "none",
    accessoryColor: theme.accent,
    topStyle: TOP_STYLES[index % TOP_STYLES.length],
    topColor: theme.hatColor,
    bottomStyle: BOTTOM_STYLES[index % BOTTOM_STYLES.length],
    bottomColor: theme.pantsColor,
    shoeColor: "#262930",
  };
}

function formatCompactSalesSummary(acct: SmtAccountProfile): string {
  const furnipro = acct.furnipro ?? 0;
  const totalRp = new Intl.NumberFormat("id-ID").format(acct.totalWeeklySales);
  return `NIK ${acct.nik} · Furnipro ${furnipro} · Total Week Sales Rp ${totalRp}`;
}

function buildSmtBuildingBlueprint(acct: SmtAccountProfile, index: number): VoxelBlueprint {
  const theme = BUILDING_THEMES[index % BUILDING_THEMES.length];
  const variant = index % 4;
  const displayTitle = acct.displayName;
  const description = formatCompactSalesSummary(acct);

  const basePalette: Record<string, string> = {
    plinth: "#dcd6cb",
    trimStone: "#c7c0b4",
    wall: theme.wall,
    trim: theme.trim,
    roof: theme.roof,
    accent: theme.accent,
    door: theme.door,
    glass: "#b8e4f2",
    warmGlow: "#ffe29a",
    brass: "#d9a74a",
    leaf: "#58ad52",
    flower: theme.accent,
  };

  const ops: VoxelBlueprint["ops"] = [
    // Grounded foundation terrace (Y=0..2)
    { op: "box", x0: -7, y0: 0, z0: -6, x1: 7, y1: 2, z1: 6, color: "plinth" },
    // Front entry step pad (+Z faces street)
    { op: "box", x0: -3, y0: 0, z0: 6, x1: 3, y1: 1, z1: 8, color: "trimStone" },
  ];

  if (variant === 0) {
    // 2-story Modernist Shopfront Pavilion
    ops.push(
      { op: "hollowBox", x0: -6, y0: 2, z0: -5, x1: 6, y1: 12, z1: 5, wall: 1, color: "wall", trim: "trim" },
      { op: "box", x0: -7, y0: 7, z0: -6, x1: 7, y1: 8, z1: 6, color: "trim" },
      { op: "roofGable", x0: -7, yBase: 12, z0: -6, x1: 7, z1: 6, rise: 4, axis: "x", color: "roof", trim: "plinth" },
      // Front door & glowing storefront windows
      { op: "box", x0: -1, y0: 2, z0: 4, x1: 2, y1: 6, z1: 5, color: "door" },
      { op: "box", x0: 3, y0: 3, z0: 4, x1: 5, y1: 6, z1: 5, color: "warmGlow", emit: 1.0, mirrorX: true },
      { op: "box", x0: 2, y0: 9, z0: 4, x1: 5, y1: 11, z1: 5, color: "warmGlow", emit: 0.9, mirrorX: true },
      { op: "box", x0: -4, y0: 6, z0: 5, x1: 4, y1: 7, z1: 7, color: "accent" },
      // Planters flanking door
      { op: "box", x0: 4, y0: 2, z0: 5, x1: 6, y1: 3, z1: 7, color: "leaf", mirrorX: true },
    );
  } else if (variant === 1) {
    // Stepped Atrium Office Tower
    ops.push(
      { op: "hollowBox", x0: -6, y0: 2, z0: -5, x1: 6, y1: 10, z1: 5, wall: 1, color: "wall", trim: "trim" },
      { op: "hollowBox", x0: -4, y0: 10, z0: -4, x1: 4, y1: 16, z1: 4, wall: 1, color: "wall", trim: "trim" },
      { op: "roofPyramid", x0: -5, yBase: 16, z0: -5, x1: 5, z1: 5, color: "roof", trim: "brass" },
      // Panoramic glass lobby & upper windows
      { op: "box", x0: -1, y0: 2, z0: 4, x1: 2, y1: 6, z1: 5, color: "door" },
      { op: "box", x0: 3, y0: 3, z0: 4, x1: 5, y1: 7, z1: 5, color: "glass", emit: 0.65, mirrorX: true },
      { op: "box", x0: -2, y0: 11, z0: 3, x1: 3, y1: 14, z1: 4, color: "warmGlow", emit: 0.95 },
      { op: "box", x0: -4, y0: 7, z0: 5, x1: 4, y1: 8, z1: 7, color: "roof" },
    );
  } else if (variant === 2) {
    // Twin-Bay Terrace Atelier
    ops.push(
      { op: "hollowBox", x0: -6, y0: 2, z0: -5, x1: 6, y1: 13, z1: 5, wall: 1, color: "wall", trim: "trim" },
      { op: "box", x0: -7, y0: 13, z0: -6, x1: 7, y1: 14, z1: 6, color: "roof" },
      { op: "box", x0: -5, y0: 14, z0: -4, x1: 5, y1: 15, z1: 4, color: "leaf" },
      { op: "box", x0: -2, y0: 15, z0: -2, x1: 2, y1: 16, z1: 2, color: "flower", emit: 0.35 },
      // Arch doorway + double bay windows
      { op: "arch", cx: 0, y0: 2, cz: 5, halfSpan: 2, height: 5, depth: 2, axis: "z", color: "trim" },
      { op: "box", x0: -1, y0: 2, z0: 4, x1: 1, y1: 6, z1: 5, color: "door" },
      { op: "box", x0: 3, y0: 3, z0: 4, x1: 5, y1: 6, z1: 5, color: "warmGlow", emit: 1.0, mirrorX: true },
      { op: "box", x0: 2, y0: 9, z0: 4, x1: 5, y1: 11, z1: 5, color: "glass", emit: 0.65, mirrorX: true },
    );
  } else {
    // Corner Clockhouse / Studio Villa
    ops.push(
      { op: "hollowBox", x0: -6, y0: 2, z0: -5, x1: 6, y1: 11, z1: 5, wall: 1, color: "wall", trim: "trim" },
      { op: "roofGable", x0: -7, yBase: 11, z0: -6, x1: 2, z1: 6, rise: 4, axis: "z", color: "roof", trim: "plinth" },
      { op: "hollowBox", x0: 1, y0: 11, z0: -4, x1: 6, y1: 17, z1: 4, wall: 1, color: "trim", trim: "plinth" },
      { op: "roofPyramid", x0: 0, yBase: 17, z0: -5, x1: 7, z1: 5, color: "roof", trim: "brass" },
      { op: "box", x0: 3, y0: 13, z0: 3, x1: 5, y1: 15, z1: 4, color: "warmGlow", emit: 1.1 },
      // Door + storefront windows
      { op: "box", x0: -3, y0: 2, z0: 4, x1: 0, y1: 6, z1: 5, color: "door" },
      { op: "box", x0: -5, y0: 7, z0: 5, x1: 2, y1: 8, z1: 7, color: "accent" },
      { op: "box", x0: 2, y0: 4, z0: 4, x1: 5, y1: 8, z1: 5, color: "warmGlow", emit: 0.95 },
    );
  }

  return normalizeAndGroundBlueprint(
    {
      name: displayTitle,
      description,
      category: "building",
      scaleClass: "medium",
      palette: basePalette,
      ops,
      parts: [],
    },
    displayTitle,
  );
}

function buildRingPoints(radius: number, count: number, phaseOffset = 0): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const theta = phaseOffset + (i / count) * Math.PI * 2;
    pts.push([Number((Math.cos(theta) * radius).toFixed(1)), Number((Math.sin(theta) * radius).toFixed(1))]);
  }
  return pts;
}

function buildPusatInformasiBlueprint(): VoxelBlueprint {
  const displayTitle = "Pusat Informasi J370";
  const palette: Record<string, string> = {
    plinth: "#e4dfd4",
    stepStone: "#cbc4b7",
    wall: "#f7f4ec",
    navy: "#27446e",
    teal: "#2aa79b",
    gold: "#f2c14e",
    door: "#613d22",
    glass: "#a7e6f5",
    warmGlow: "#ffe59e",
    boardBg: "#ffffff",
    leaf: "#58ad52",
  };

  const ops: VoxelBlueprint["ops"] = [
    // Terrace plinth + front entry stairs (+Z faces Area Tengah)
    { op: "box", x0: -6, y0: 0, z0: -5, x1: 6, y1: 2, z1: 5, color: "plinth" },
    { op: "box", x0: -3, y0: 0, z0: 5, x1: 3, y1: 1, z1: 7, color: "stepStone" },
    // Main pavilion hall
    { op: "hollowBox", x0: -5, y0: 2, z0: -4, x1: 5, y1: 10, z1: 4, wall: 1, color: "wall", trim: "navy" },
    // Canopy fascia + gable & cupola beacon
    { op: "box", x0: -6, y0: 9, z0: -5, x1: 6, y1: 10, z1: 5, color: "teal" },
    { op: "roofGable", x0: -6, y0: 10, z0: -5, x1: 6, z1: 5, yBase: 10, rise: 4, axis: "x", color: "navy", trim: "gold" } as never,
  ];
  // Clean typed roof + upper beacon + welcoming front arch & notice boards
  ops.pop();
  ops.push(
    { op: "roofGable", x0: -6, yBase: 10, z0: -5, x1: 6, z1: 5, rise: 4, axis: "x", color: "navy", trim: "gold" },
    { op: "box", x0: -2, y0: 13, z0: -2, x1: 2, y1: 15, z1: 2, color: "teal" },
    { op: "box", x0: -1, y0: 15, z0: -1, x1: 1, y1: 16, z1: 1, color: "gold", emit: 1.0 },
    // Front arched doorway + side illuminated windows + info marquee beam
    { op: "arch", cx: 0, y0: 2, cz: 4, halfSpan: 2, height: 5, depth: 2, axis: "z", color: "navy" },
    { op: "box", x0: -1, y0: 2, z0: 3, x1: 1, y1: 6, z1: 4, color: "door" },
    { op: "box", x0: 3, y0: 4, z0: 3, x1: 4, y1: 7, z1: 4, color: "warmGlow", emit: 1.0, mirrorX: true },
    { op: "box", x0: -4, y0: 7, z0: 4, x1: 4, y1: 8, z1: 6, color: "gold" },
    // Flanking announcement boards & planters
    { op: "box", x0: 4, y0: 3, z0: 4, x1: 5, y1: 6, z1: 5, color: "boardBg", emit: 0.45, mirrorX: true },
    { op: "box", x0: 4, y0: 2, z0: 4, x1: 5, y1: 3, z1: 6, color: "leaf", mirrorX: true },
  );

  return normalizeAndGroundBlueprint(
    {
      name: displayTitle,
      description: "Pusat Informasi J370 · Pengumuman Manager & Aplikasi Kalkulator Promo, T&C, Booster",
      category: "building",
      scaleClass: "medium",
      palette,
      ops,
      parts: [],
    },
    displayTitle,
  );
}

export function buildSeedWorld(): Omit<WorldStateSnapshot, "myCreationId"> {
  const now = Date.now();
  const dashboard = loadSmtDashboardData();
  const accounts = dashboard.accounts;

  // Inner circle (12 buildings at R=41m) + Outer circle (22 buildings at R=76m) = 34 SMT buildings!
  const innerCount = Math.min(12, accounts.length);
  const outerCount = Math.max(0, accounts.length - innerCount);

  const creations: WorldCreation[] = [];
  const villagers: WorldVillager[] = [];

  for (let i = 0; i < accounts.length; i++) {
    const acct = accounts[i];
    const isInner = i < innerCount;
    const ringIdx = isInner ? i : i - innerCount;
    const ringTotal = isInner ? innerCount : outerCount;
    const ringRadius = isInner ? 41.0 : 76.0;
    const angleOffset = isInner ? Math.PI / 12 : Math.PI / 22;

    const theta = angleOffset + (ringIdx / Math.max(1, ringTotal)) * Math.PI * 2;
    const bx = Number((Math.cos(theta) * ringRadius).toFixed(2));
    const bz = Number((Math.sin(theta) * ringRadius).toFixed(2));
    // Face inward toward the promenade ring (+Z local front points toward center 0,0)
    const yaw = Number(Math.atan2(-bx, -bz).toFixed(3));

    const bp = buildSmtBuildingBlueprint(acct, i);
    const building: WorldCreation = {
      id: acct.buildingId,
      name: acct.displayName,
      description: formatCompactSalesSummary(acct),
      category: "building",
      scaleClass: "medium",
      x: bx,
      z: bz,
      yaw,
      blueprint: bp,
      behavior: {
        type: "landmark",
        facingYaw: yaw,
        activity: `Unit SMT ${acct.name}`,
        statusLine: formatCompactSalesSummary(acct),
      },
      smtAccount: acct,
      integratedLevel: 2,
      createdAt: now - (accounts.length - i) * 1000,
      isSeed: true,
    };
    creations.push(building);

    // Position the matching SMT character right in front of their own building along the promenade sidewalk
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const homeDist = 5.6;
    const homeX = Number((bx + fwdX * homeDist).toFixed(2));
    const homeZ = Number((bz + fwdZ * homeDist).toFixed(2));
    const stopLeftX = Number((bx + fwdX * (homeDist + 1.4) + rightX * 3.8).toFixed(2));
    const stopLeftZ = Number((bz + fwdZ * (homeDist + 1.4) + rightZ * 3.8).toFixed(2));
    const stopRightX = Number((bx + fwdX * (homeDist + 1.4) - rightX * 3.8).toFixed(2));
    const stopRightZ = Number((bz + fwdZ * (homeDist + 1.4) - rightZ * 3.8).toFixed(2));

    const theme = BUILDING_THEMES[i % BUILDING_THEMES.length];
    const defaultAvatar = buildInitialAvatar(acct, i);
    acct.avatar = defaultAvatar;
    villagers.push({
      id: acct.villagerId,
      name: acct.name,
      role: ROLES[i % ROLES.length],
      hatColor: defaultAvatar.hatColor,
      shirtColor: defaultAvatar.topColor,
      pantsColor: defaultAvatar.bottomColor,
      skinColor: defaultAvatar.skin,
      homeX,
      homeZ,
      stops: [
        [homeX, homeZ],
        [stopLeftX, stopLeftZ],
        [stopRightX, stopRightZ],
      ],
      usesTransit: false,
      smtAccount: acct,
      avatar: defaultAvatar,
    });
  }

  // Landmark building: Pusat Informasi J370 facing Area Tengah
  const infoX = 15.5;
  const infoZ = -2.0;
  const infoYaw = Number(Math.atan2(-infoX, -infoZ).toFixed(3));
  creations.push({
    id: "pusat-informasi-j370",
    name: "Pusat Informasi J370",
    description: "Pusat Informasi J370 · Papan Pengumuman Manager & Link Aplikasi Kalkulator Promo, T&C, dan Booster",
    category: "building",
    scaleClass: "medium",
    x: infoX,
    z: infoZ,
    yaw: infoYaw,
    blueprint: buildPusatInformasiBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: infoYaw,
      activity: "Pusat Informasi & Aplikasi J370",
      statusLine: "Pengumuman Manager · Kalkulator Promo · Kalkulator T&C · Cari Booster Yuk",
    },
    integratedLevel: 2,
    createdAt: now - (accounts.length + 2) * 1000,
    isSeed: true,
  });

  // Clean, paved boulevard rings & cardinal avenues connecting the 34 SMT buildings & central plaza
  const paths: WorldPath[] = [
    {
      id: "path-smt-inner-ring",
      kind: "road",
      points: buildRingPoints(30.5, 24, 0),
      closed: true,
    },
    {
      id: "path-smt-outer-ring",
      kind: "road",
      points: buildRingPoints(65.0, 28, 0),
      closed: true,
    },
    {
      id: "path-smt-north-spoke",
      kind: "road",
      points: [
        [0, -65.0],
        [0, -30.5],
      ],
    },
    {
      id: "path-smt-south-spoke",
      kind: "road",
      points: [
        [0, 30.5],
        [0, 65.0],
      ],
    },
    {
      id: "path-smt-east-spoke",
      kind: "road",
      points: [
        [30.5, 0],
        [65.0, 0],
      ],
    },
    {
      id: "path-smt-west-spoke",
      kind: "road",
      points: [
        [-65.0, 0],
        [-30.5, 0],
      ],
    },
    {
      id: "path-smt-sign-walk",
      kind: "footpath",
      points: [
        [2.4, -22.2],
        [2.4, -27.6],
      ],
    },
    {
      id: "path-smt-info-walk",
      kind: "footpath",
      points: [
        [3.6, -2.0],
        [8.4, -2.0],
      ],
    },
  ];

  // Calm central pond + simple park benches & lamps (no buses, no cluttered props)
  const props: WorldProp[] = [
    {
      id: "prop-central-pond",
      kind: "pond",
      x: -5.5,
      z: 3.5,
      yaw: 0,
      radius: 5.4,
    },
    {
      id: "prop-bench-plaza-e",
      kind: "bench",
      x: 5.8,
      z: 3.5,
      yaw: -Math.PI / 2,
      label: "Taman Tengah J370",
    },
    {
      id: "prop-bench-plaza-s",
      kind: "bench",
      x: -5.5,
      z: 11.8,
      yaw: Math.PI,
      label: "Taman Kolam J370",
    },
    {
      id: "prop-lamp-plaza-1",
      kind: "lamp_post",
      x: 6.2,
      z: -16.8,
      yaw: 0,
    },
    {
      id: "prop-lamp-plaza-2",
      kind: "lamp_post",
      x: -1.4,
      z: -16.8,
      yaw: 0,
    },
    {
      id: "prop-flowers-plaza-1",
      kind: "flower_patch",
      x: -13.0,
      z: -2.0,
      yaw: 0.4,
      radius: 2.2,
    },
    {
      id: "prop-flowers-plaza-2",
      kind: "flower_patch",
      x: 11.5,
      z: 8.0,
      yaw: 1.5,
      radius: 2.2,
    },
  ];

  const terrainZones: WorldTerrainZone[] = [
    {
      id: "zone-j370-central-moss",
      biome: "misty_moss",
      x: -5.5,
      z: 3.5,
      radius: 13.0,
      intensity: 0.85,
    },
    {
      id: "zone-j370-plaza-stone",
      biome: "stone_plaza",
      x: 2.4,
      z: -19.5,
      radius: 7.5,
      intensity: 0.78,
    },
    {
      id: "zone-j370-info-plaza",
      biome: "stone_plaza",
      x: 10.5,
      z: -2.0,
      radius: 8.5,
      intensity: 0.8,
    },
  ];

  const smtBuildingCount = creations.filter((c) => Boolean(c.smtAccount)).length || accounts.length;

  return {
    version: 100,
    islandTitle: ISLAND_LOGO_TITLE,
    creations,
    paths,
    props,
    terrainZones,
    villagers,
    smtTargets: dashboard.deptTargets,
    smtMainTargets: dashboard.smtMainTargets,
    weeklyTargets: dashboard.weeklyTargets,
    topPerformers: dashboard.topPerformers,
    managerResume: dashboard.managerResume,
    furniproTarget: dashboard.furniproTarget,
    commserTarget: dashboard.commserTarget,
    contributorCount: accounts.length,
    contributionCount: smtBuildingCount,
    lastWeaveNote: `${ISLAND_LOGO_TITLE} · ${smtBuildingCount} Gedung SMT, Pusat Informasi J370 & ${villagers.length} Karakter Akun.`,
  };
}
