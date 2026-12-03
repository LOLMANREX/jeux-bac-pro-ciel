export const PCB_TURRET_TYPES = Object.freeze({
  resistor: {
    id: 'resistor',
    name: 'Résistance R-Slow',
    shortName: 'Résistance',
    icon: '⚡',
    color: '#f59e0b',
    cost: 50,
    range: 108,
    fireRate: 1.2,
    damage: 10,
    slowFactor: 0.55,
    slowDuration: 2.0,
    maxLevel: 3,
    desc: 'Ralentit les parasites et surtensions sur la piste.'
  },
  capacitor: {
    id: 'capacitor',
    name: 'Condensateur AoE',
    shortName: 'Condensateur',
    icon: '🔋',
    color: '#38bdf8',
    cost: 75,
    range: 105,
    fireRate: 0.75,
    damage: 18,
    splashRadius: 66,
    maxLevel: 3,
    desc: 'Décharge capacitive de zone sur plusieurs cibles.'
  },
  laser_diode: {
    id: 'laser_diode',
    name: 'Diode Laser Précision',
    shortName: 'Diode Laser',
    icon: '🔴',
    color: '#f43f5e',
    cost: 95,
    range: 165,
    fireRate: 1.65,
    damage: 28,
    maxLevel: 3,
    desc: 'Faisceau laser haute portée et forte cadence.'
  },
  fuse: {
    id: 'fuse',
    name: 'Fusible Surcharge',
    shortName: 'Fusible',
    icon: '🛡️',
    color: '#a855f7',
    cost: 110,
    range: 120,
    fireRate: 0.55,
    damage: 46,
    surgeMultiplier: 1.75,
    splashRadius: 42,
    maxLevel: 3,
    desc: 'Frappe lourde anti-surtension et anti-virus.'
  }
});

export const PCB_TURRET_ORDER = Object.freeze([
  'resistor',
  'capacitor',
  'laser_diode',
  'fuse'
]);

export const PCB_LEVELS = Object.freeze([
  {
    id: 1,
    name: 'Carte Arduino Uno',
    unlockWave: 0,
    path: [
      { x: 36, y: 80 },
      { x: 220, y: 80 },
      { x: 220, y: 220 },
      { x: 110, y: 220 },
      { x: 110, y: 360 },
      { x: 370, y: 360 },
      { x: 370, y: 150 },
      { x: 505, y: 150 }
    ],
    pads: [
      { id: 'pad_1', x: 135, y: 135 },
      { id: 'pad_2', x: 285, y: 120 },
      { id: 'pad_3', x: 165, y: 285 },
      { id: 'pad_4', x: 285, y: 285 },
      { id: 'pad_5', x: 55, y: 295 },
      { id: 'pad_6', x: 430, y: 245 },
      { id: 'pad_7', x: 310, y: 75 },
      { id: 'pad_8', x: 440, y: 95 }
    ]
  },
  {
    id: 2,
    name: 'Carte Mère Serveur U300',
    unlockWave: 5,
    path: [
      { x: 36, y: 65 },
      { x: 440, y: 65 },
      { x: 440, y: 175 },
      { x: 120, y: 175 },
      { x: 120, y: 290 },
      { x: 440, y: 290 },
      { x: 440, y: 390 },
      { x: 515, y: 390 }
    ],
    pads: [
      { id: 'pad_1', x: 145, y: 120 },
      { id: 'pad_2', x: 265, y: 120 },
      { id: 'pad_3', x: 380, y: 120 },
      { id: 'pad_4', x: 195, y: 232 },
      { id: 'pad_5', x: 325, y: 232 },
      { id: 'pad_6', x: 60, y: 232 },
      { id: 'pad_7', x: 180, y: 345 },
      { id: 'pad_8', x: 300, y: 345 },
      { id: 'pad_9', x: 390, y: 345 },
      { id: 'pad_10', x: 500, y: 235 }
    ]
  },
  {
    id: 3,
    name: 'Backplane Fibre & CPU Core',
    unlockWave: 10,
    path: [
      { x: 36, y: 225 },
      { x: 125, y: 225 },
      { x: 125, y: 75 },
      { x: 320, y: 75 },
      { x: 320, y: 225 },
      { x: 205, y: 225 },
      { id: 'mid', x: 205, y: 375 },
      { x: 430, y: 375 },
      { x: 430, y: 135 },
      { x: 515, y: 135 }
    ].map((pt) => ({ x: pt.x, y: pt.y })),
    pads: [
      { id: 'pad_1', x: 75, y: 130 },
      { id: 'pad_2', x: 185, y: 145 },
      { id: 'pad_3', x: 260, y: 145 },
      { id: 'pad_4', x: 380, y: 125 },
      { id: 'pad_5', x: 75, y: 310 },
      { id: 'pad_6', x: 145, y: 310 },
      { id: 'pad_7', x: 265, y: 300 },
      { id: 'pad_8', x: 365, y: 300 },
      { id: 'pad_9', x: 315, y: 420 },
      { id: 'pad_10', x: 490, y: 250 },
      { id: 'pad_11', x: 490, y: 345 },
      { id: 'pad_12', x: 245, y: 35 }
    ]
  }
]);

export const PCB_ENEMY_TYPES = Object.freeze({
  parasite: {
    id: 'parasite',
    label: 'Parasite EMI',
    color: '#fbbf24',
    hp: 36,
    speed: 68,
    reward: 12,
    cpuDamage: 1,
    radius: 10
  },
  surge: {
    id: 'surge',
    label: 'Surtension 230V',
    color: '#fb7185',
    hp: 72,
    speed: 52,
    reward: 18,
    cpuDamage: 2,
    radius: 12
  },
  virus: {
    id: 'virus',
    label: 'Virus Firmware',
    color: '#c084fc',
    hp: 54,
    speed: 86,
    reward: 16,
    cpuDamage: 1,
    radius: 11
  },
  boss_emp: {
    id: 'boss_emp',
    label: 'Impulsion EMP',
    color: '#ef4444',
    hp: 210,
    speed: 40,
    reward: 48,
    cpuDamage: 4,
    radius: 16
  }
});

export const PCB_WAVE_MILESTONES = Object.freeze([
  { wave: 3, coins: 20 },
  { wave: 5, coins: 35 },
  { wave: 8, coins: 50 },
  { wave: 10, coins: 75 },
  { wave: 15, coins: 110 },
  { wave: 20, coins: 160 }
]);

export const PCB_PERMANENT_UPGRADES = Object.freeze({
  copper_power: {
    id: 'copper_power',
    name: 'Puissance Cuivre',
    desc: '+12% dégâts tourelles / niv',
    maxLevel: 5,
    costs: [2, 4, 7, 10, 14]
  },
  cpu_shield: {
    id: 'cpu_shield',
    name: 'Blindage CPU',
    desc: '+3 PV CPU max / niv',
    maxLevel: 5,
    costs: [2, 4, 7, 10, 14]
  },
  start_energy: {
    id: 'start_energy',
    name: 'Condensateur Départ',
    desc: '+25 énergie initiale / niv',
    maxLevel: 5,
    costs: [2, 4, 7, 10, 14]
  },
  clock_boost: {
    id: 'clock_boost',
    name: 'Horloge Quartz',
    desc: '+10% cadence de tir / niv',
    maxLevel: 5,
    costs: [3, 5, 8, 12, 16]
  }
});

export function getPcbUpgradeCost(upgradeId, currentLevel = 0) {
  const spec = PCB_PERMANENT_UPGRADES[upgradeId];
  if (!spec) return null;
  const lvl = Math.max(0, Math.floor(Number(currentLevel) || 0));
  if (lvl >= spec.maxLevel) return null;
  return spec.costs[lvl] ?? spec.costs[spec.costs.length - 1];
}

export function computeUnlockedPcbLevel(bestWave = 0, currentUnlocked = 1) {
  let unlocked = Math.max(1, Math.min(PCB_LEVELS.length, Math.floor(Number(currentUnlocked) || 1)));
  const wave = Math.max(0, Math.floor(Number(bestWave) || 0));
  for (const lvl of PCB_LEVELS) {
    if (wave >= lvl.unlockWave && lvl.id > unlocked) {
      unlocked = lvl.id;
    }
  }
  return unlocked;
}

export function createDefaultPcbDefenseState() {
  return {
    bestWave: 0,
    unlockedLevel: 1,
    techPoints: 0,
    totalRuns: 0,
    totalKills: 0,
    claimedMilestones: [],
    upgrades: {
      copper_power: 0,
      cpu_shield: 0,
      start_energy: 0,
      clock_boost: 0
    }
  };
}

export function normalizePcbDefenseState(raw = null) {
  const def = createDefaultPcbDefenseState();
  const base = raw && typeof raw === 'object' ? raw : {};
  const bestWave = Math.max(0, Math.min(500, Math.floor(Number(base.bestWave) || 0)));
  const unlockedLevel = computeUnlockedPcbLevel(bestWave, base.unlockedLevel || 1);
  const techPoints = Math.max(0, Math.min(9999, Math.floor(Number(base.techPoints) || 0)));
  const totalRuns = Math.max(0, Math.min(99999, Math.floor(Number(base.totalRuns) || 0)));
  const totalKills = Math.max(0, Math.min(999999, Math.floor(Number(base.totalKills) || 0)));
  const validMilestoneWaves = new Set(PCB_WAVE_MILESTONES.map((m) => m.wave));
  const claimedMilestones = Array.isArray(base.claimedMilestones)
    ? base.claimedMilestones
        .map((w) => Math.floor(Number(w) || 0))
        .filter((w, idx, arr) => validMilestoneWaves.has(w) && arr.indexOf(w) === idx)
        .sort((a, b) => a - b)
    : [];
  const rawUpgrades = base.upgrades && typeof base.upgrades === 'object' ? base.upgrades : {};
  const upgrades = {};
  for (const [key, spec] of Object.entries(PCB_PERMANENT_UPGRADES)) {
    upgrades[key] = Math.max(0, Math.min(spec.maxLevel, Math.floor(Number(rawUpgrades[key]) || 0)));
  }
  return {
    bestWave,
    unlockedLevel,
    techPoints,
    totalRuns,
    totalKills,
    claimedMilestones,
    upgrades
  };
}
