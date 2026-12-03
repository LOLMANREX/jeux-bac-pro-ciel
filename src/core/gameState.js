import {
  DEFAULT_SKIN,
  normalizeSkin,
  applyLouisOmniscientSkin,
  applySessionDivineSkin,
  applyBattlePassSkin,
  applyShopSkin,
  ASCENSION_SPECIALTIES,
  isCreatorLouis,
  isLouisOmniscientSkinId,
  LOUIS_OMNISCIENT_SKIN_ID,
  resolveAscensionSpecialty,
  ULTIMATE_SECRET_SKIN_ID,
  isUltimateSecretSkinId
} from '../world/AvatarBuilder.js';
import {
  FORMATIVE_TP_CATALOG,
  evaluateFormativeTp,
  sanitizeFormativeAnswers
} from './formativeCatalog.js';
import {
  createDefaultPcbDefenseState,
  normalizePcbDefenseState
} from './pcbDefenseCatalog.js';
import {
  getShopAccessoryById,
  getShopItemById,
  getShopPetById,
  getShopSkinById,
  isShopAccessoryId,
  isShopPetId,
  isShopSkinId
} from '../world/ShopCatalog.js';
import {
  getBattlePassTierSpec,
  hasVipChambreAccess,
  isYanfufuUsername,
  normalizeBattlePassTierList,
  YANFUFU_VIP_TIER
} from './battlePassSkins.js';
import {
  EXTRA_STATIONS,
  PLATEAU_TEACHER_POS,
  TP_STATION_LAYOUT
} from '../world/plateauLayout.js';

export const TP_CATALOG = [
  {
    id: 'oscilloscope',
    title: 'TP Oscilloscope & Mesures 3D',
    shortTitle: 'Oscilloscope',
    icon: '〰️',
    pole: 'Métrologie & Signaux',
    room: TP_STATION_LAYOUT.oscilloscope.room,
    color: '#22d3ee',
    position: TP_STATION_LAYOUT.oscilloscope.position,
    brief:
      'Placez la sonde rouge et la pince de masse sur les points de test 3D, réglez Trigger/V/div/ms/div sur l’oscilloscope et remplacez le composant en panne.',
    teacherHint:
      '« Sur ton poste Oscilloscope 3D, commence par accrocher la pince noire sur GND, puis ajuste Trigger, V/div et Base de temps pour inspecter TP1, TP2 et TP3 ! »'
  },
  {
    id: 'soldering',
    title: 'TP Brasure & Soudure PCB 3D',
    shortTitle: 'Brasure PCB',
    icon: '🔥',
    pole: 'Assemblage Électronique',
    room: TP_STATION_LAYOUT.soldering.room,
    color: '#fb923c',
    position: TP_STATION_LAYOUT.soldering.position,
    brief:
      'Allumez l’extracteur de fumées, chauffez chaque pastille au fer 3D (340–365°C), apportez le fil d’étain sans brûler le PCB et mettez la carte sous tension.',
    teacherHint:
      '« Entre 340°C et 365°C, active l’extracteur, chauffe pastille + patte 2 à 3 secondes, dépose l’étain et retire le fer avant la zone rouge ! »'
  },
  {
    id: 'electronics',
    title: 'TP Breadboard, Multimètre & Résistances 3D',
    shortTitle: 'Électronique 3D',
    icon: '⚡',
    pole: 'Conception & Circuits',
    room: TP_STATION_LAYOUT.electronics.room,
    color: '#fbbf24',
    position: TP_STATION_LAYOUT.electronics.position,
    brief:
      'Mesurez les résistances au multimètre Fluke 3D, montez la LED 5V (Loi d’Ohm & polarité) et câblez le pont diviseur 5V → 3,3V pour ESP32 sur Breadboard.',
    teacherHint:
      '« Déchiffre le code couleur des résistances 3D au multimètre, respecte l’anode/cathode de la LED et choisis le bon pont diviseur pour protéger l’ESP32 à 3,3V ! »'
  },
  {
    id: 'antivirus',
    title: 'TP Cybersécurité & Défense SOC 3D',
    shortTitle: 'Cyber SOC',
    icon: '🛡️',
    pole: 'Cybersécurité Poste',
    room: TP_STATION_LAYOUT.antivirus.room,
    color: '#f43f5e',
    position: TP_STATION_LAYOUT.antivirus.position,
    brief:
      'Inspectez les trames d’attaque sur la carte réseau 3D en temps réel, basculez l’isolateur physique, bloquez les IP suspectes au pare-feu et patchez les serveurs.',
    teacherHint:
      '« Dès qu’un flux rouge apparaît sur la topologie 3D, isole d’abord le poste infecté avec son interrupteur matériel, bloque l’IP C2 puis déploie le correctif CVE ! »'
  },
  {
    id: 'vmvlan',
    title: 'TP Configuration VLAN 802.1Q, Trunk & Routage 3D',
    shortTitle: 'VLAN 802.1Q 3D',
    icon: '🌐',
    pole: 'Réseaux & Virtualisation',
    room: TP_STATION_LAYOUT.vmvlan.room,
    color: '#34d399',
    position: TP_STATION_LAYOUT.vmvlan.position,
    brief:
      'Créez VLAN 10 ADMIN / 20 ATELIER / 30 INVITES dans la console du PC portable, configurez les ports Access & le Trunk 802.1Q, corrigez les passerelles et testez au Ping/Traceroute 3D.',
    teacherHint:
      '« Sur ton terminal console, crée d’abord les VLANs 10, 20 et 30, passe Gi0/24 en Trunk 802.1Q, corrige les passerelles .20.254 et .30.254 puis lance Ping et Traceroute sur la maquette 3D ! »'
  }
];

export { EXTRA_STATIONS };

export function getAllTps() {
  const seen = new Set();
  const all = [];
  for (const tp of [...TP_CATALOG, ...EXTRA_STATIONS]) {
    if (tp && tp.id && !seen.has(tp.id)) {
      seen.add(tp.id);
      all.push(tp);
    }
  }
  return all;
}

export function hasAllTpsAt20(scores = {}, allTps = getAllTps()) {
  if (!scores || typeof scores !== 'object') return false;
  return allTps.length > 0 && allTps.every((tp) => Number(scores[tp.id]) === 20);
}

function matchDivineSpecialtyId(raw) {
  if (!raw) return null;
  const clean = String(raw)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (!clean || clean === 'standard' || clean === 'default' || clean === 'none') return null;
  const found = ASCENSION_SPECIALTIES.find(
    (s) => s.id === clean || s.aliases.includes(clean)
  );
  return found ? found.id : null;
}

function filterValidDivineIds(rawList) {
  if (!Array.isArray(rawList)) return [];
  const out = [];
  for (const item of rawList) {
    const id = matchDivineSpecialtyId(item);
    if (id && !out.includes(id)) {
      out.push(id);
    }
  }
  return out;
}

export function hasAllDivineSpecialties(rawList = []) {
  const valid = filterValidDivineIds(rawList);
  return ASCENSION_SPECIALTIES.length > 0 && ASCENSION_SPECIALTIES.every((spec) => valid.includes(spec.id));
}

export const QUICK_EMOTES = [
  { id: 'wave', key: '1', label: '👋 Salut !' },
  { id: 'gg', key: '2', label: '👍 Bien joué !' },
  { id: 'tp', key: '3', label: '⚡ Go TP !' },
  { id: 'help', key: '4', label: '🤔 Besoin d’aide' },
  { id: 'fire', key: '5', label: '🔥 En feu !' },
  { id: 'party', key: '6', label: '🎉 GG la classe !' }
];

export const TEACHER_POS = PLATEAU_TEACHER_POS;

export function detectDeviceProfile(env = null) {
  const win = env?.window ?? (typeof window !== 'undefined' ? window : null);
  const nav = env?.navigator ?? (typeof navigator !== 'undefined' ? navigator : null);
  if (!win) {
    return {
      isTouch: false,
      isVr: false,
      isMobile: false,
      isTablet: false,
      formFactor: 'desktop',
      viewportWidth: 1280,
      viewportHeight: 720,
      isPortrait: false,
      isLandscape: true
    };
  }
  const ua = String(nav?.userAgent || '');
  const isVr = /OculusBrowser|Quest|Meta Quest/i.test(ua);
  const maxTouchPoints = Number(nav?.maxTouchPoints) || 0;
  const coarsePointer = Boolean(win.matchMedia?.('(pointer: coarse)')?.matches);
  const hasTouch =
    'ontouchstart' in win ||
    maxTouchPoints > 0 ||
    coarsePointer ||
    /Android|iPhone|iPad|iPod/i.test(ua);
  const isTouch = Boolean(hasTouch && !isVr);
  const w = Math.max(1, Number(win.innerWidth) || 1280);
  const h = Math.max(1, Number(win.innerHeight) || 720);
  const shortSide = Math.min(w, h);
  const isIpadOs = /Macintosh/i.test(ua) && maxTouchPoints > 1;
  const isMobileUa = /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua);
  const isTabletUa =
    /iPad|Tablet|PlayBook|Silk/i.test(ua) ||
    (/Android/i.test(ua) && !/Mobile/i.test(ua)) ||
    isIpadOs;
  const isMobile = isTouch && (isMobileUa || (!isTabletUa && shortSide < 600));
  const isTablet = isTouch && !isMobile;
  const formFactor = isVr ? 'vr' : isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop';
  return {
    isTouch,
    isVr,
    isMobile,
    isTablet,
    formFactor,
    viewportWidth: w,
    viewportHeight: h,
    isPortrait: h > w,
    isLandscape: w >= h
  };
}

export function detectTouchDevice(env = null) {
  return detectDeviceProfile(env).isTouch;
}

export function getTpById(id) {
  return TP_CATALOG.find((t) => t.id === id) || null;
}

export function getStationById(id) {
  return getTpById(id) || EXTRA_STATIONS.find((s) => s.id === id) || null;
}

export function getMention(avg) {
  if (avg === null || avg === undefined) return 'En cours';
  if (avg >= 16) return 'Mention Très Bien';
  if (avg >= 14) return 'Mention Bien';
  if (avg >= 12) return 'Mention Assez Bien';
  if (avg >= 10) return 'Admis (BAC PRO CIEL)';
  return 'À consolider';
}

function readStorage(key) {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  } catch {
    return;
  }
}

function removeStorage(key) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    return;
  }
}

export class GameState {
  constructor() {
    this.profile = {
      name: 'Eleve_CIEL',
      color: '#22d3ee',
      skin: { ...DEFAULT_SKIN },
      introSeen: false,
      unlockedDivineSkins: [],
      secretSkinUnlocked: false,
      omniscientSkinUnlocked: false,
      unlockedBattlePassTiers: [],
      vipChambreAccess: false,
      prestigeCount: 0,
      coins: 0,
      ownedItems: [],
      equippedSkin: null,
      equippedPet: null,
      equippedTrail: null,
      validatedTps: [],
      formativeProgress: {},
      formativeRewardedTps: [],
      pcbDefense: createDefaultPcbDefenseState(),
      arcadeHighScores: {},
      selectedSkin: 'standard',
      xp: 0,
      questAccepted: false,
      grades: {},
      bestTimes: {},
      average: null,
      completedCount: 0,
      diplomaEarned: false,
      diplomas: [],
      rank: null,
      rankLabel: 'Apprenti CIEL'
    };
    this.account = null;
    this.authToken = readStorage('ciel_auth_token') || '';
    this.introSeen = false;
    this.unlockedDivineSkins = [];
    this.secretSkinUnlocked = false;
    this.omniscientSkinUnlocked = false;
    this.unlockedBattlePassTiers = [];
    this.vipChambreAccess = false;
    this.prestigeCount = 0;
    this.coins = 0;
    this.ownedItems = [];
    this.equippedSkin = null;
    this.equippedPet = null;
    this.equippedTrail = null;
    this.validatedTps = [];
    this.formativeProgress = {};
    this.formativeRewardedTps = [];
    this.pcbDefense = createDefaultPcbDefenseState();
    this.arcadeHighScores = {};
    this.selectedSkin = 'standard';
    this.room = 'plateau-u300';
    this.roomRoster = [];
    this.leaderboard = [];
    const savedQuality = readStorage('ciel_quality');
    this.quality = ['auto', 'high', 'balanced', 'eco', 'potato'].includes(savedQuality) ? savedQuality : 'auto';
    const savedFpsGuard = readStorage('ciel_fps_guard');
    this.autoFpsGuard = savedFpsGuard === '0' ? false : true;
    this.perfMonitor = readStorage('ciel_perf_monitor') === '1';
    this.cameraMode = readStorage('ciel_camera_mode') === 'third' ? 'third' : 'first';
    const savedTouch = readStorage('ciel_touch_mode');
    this.touchMode = savedTouch === '1' ? true : savedTouch === '0' ? false : detectTouchDevice();
    const savedFov = Number(readStorage('ciel_fov'));
    this.fov = Number.isFinite(savedFov) && savedFov >= 50 && savedFov <= 110 ? savedFov : 70;
    const savedSens = Number(readStorage('ciel_sens'));
    this.mouseSens = Number.isFinite(savedSens) && savedSens >= 0.4 && savedSens <= 2.2 ? savedSens : 1.0;
    const savedTouchSens = Number(readStorage('ciel_touch_sens'));
    this.touchSens =
      Number.isFinite(savedTouchSens) && savedTouchSens >= 0.4 && savedTouchSens <= 2.4
        ? savedTouchSens
        : 1.0;
    this.voiceMode = readStorage('ciel_voice_mode') === 'ptt' ? 'ptt' : 'open';
    const savedTpVoice = readStorage('ciel_voice_tp_mode');
    this.voiceTpMode = ['active', 'duck', 'mute'].includes(savedTpVoice) ? savedTpVoice : 'duck';
    const savedVoiceVol = Number(readStorage('ciel_voice_volume'));
    this.voiceVolume =
      Number.isFinite(savedVoiceVol) && savedVoiceVol >= 0 && savedVoiceVol <= 1.5 ? savedVoiceVol : 1.0;
    this.audioInputId = readStorage('ciel_audio_input_id') || '';
    this.audioOutputId = readStorage('ciel_audio_output_id') || '';
    try {
      const rawSkin = JSON.parse(readStorage('ciel_skin') || 'null');
      const loaded = rawSkin ? normalizeSkin({ ...DEFAULT_SKIN, ...rawSkin }) : { ...DEFAULT_SKIN };
      delete loaded.divineSpecialty;
      delete loaded.secretSkin;
      delete loaded.omniscientSkin;
      delete loaded.battlePassTier;
      delete loaded.showcase;
      this.skin = loaded;
    } catch {
      this.skin = { ...DEFAULT_SKIN };
    }
    try {
      const rawFmt = JSON.parse(readStorage('ciel_formative_progress') || 'null');
      if (rawFmt && typeof rawFmt === 'object') {
        const cleanMap = {};
        for (const tp of FORMATIVE_TP_CATALOG) {
          const entry = rawFmt[tp.id];
          if (entry && typeof entry === 'object') {
            const ans = sanitizeFormativeAnswers(tp.id, entry.answers || {});
            const evalRes = evaluateFormativeTp(tp.id, ans);
            cleanMap[tp.id] = {
              tpId: tp.id,
              answers: ans,
              completionPct: evalRes.completionPct,
              scoreOutOf20: evalRes.scoreOutOf20,
              status: evalRes.status,
              validated: evalRes.validated,
              rewarded: Boolean(entry.rewarded),
              updatedAt: entry.updatedAt || null
            };
          }
        }
        this.formativeProgress = cleanMap;
        this.profile.formativeProgress = { ...cleanMap };
      }
    } catch {
      this.formativeProgress = {};
    }
    this.listeners = new Set();
  }

  hasBattlePassTier(tier) {
    const num = Number(tier);
    return Number.isInteger(num) && this.unlockedBattlePassTiers.includes(num);
  }

  hasVipChambreAccess() {
    const username = this.account?.username || this.profile?.name || '';
    return Boolean(this.vipChambreAccess) || hasVipChambreAccess(this.unlockedBattlePassTiers, username);
  }

  hasOmniscientSkinAccess() {
    const username = this.account?.username || this.profile?.name || '';
    return Boolean(this.omniscientSkinUnlocked) || isCreatorLouis(username);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) fn(this);
  }

  isAuthenticated() {
    return Boolean(this.account && this.account.username && this.authToken);
  }

  setIntroSeen(seen = true) {
    const val = Boolean(seen);
    this.introSeen = val;
    this.profile = { ...this.profile, introSeen: val };
    if (this.account) {
      this.account = { ...this.account, introSeen: val };
    }
    this.emit();
  }

  setAccount(account, token = null, profile = null) {
    if (!account) return;
    this.account = { ...account };
    if (token !== null && token !== undefined) {
      this.authToken = String(token).trim();
      if (this.authToken) {
        writeStorage('ciel_auth_token', this.authToken);
      }
    }
    this.introSeen = Boolean(account.introSeen ?? profile?.introSeen);
    const unlocked = filterValidDivineIds(account.unlockedDivineSkins);
    this.unlockedDivineSkins = unlocked;
    this.secretSkinUnlocked = hasAllDivineSpecialties(unlocked);
    this.omniscientSkinUnlocked = Boolean(account.omniscientSkinUnlocked) || isCreatorLouis(account.username);
    const bpTiers = normalizeBattlePassTierList([
      ...(Array.isArray(account.unlockedBattlePassTiers) ? account.unlockedBattlePassTiers : []),
      ...(Array.isArray(profile?.unlockedBattlePassTiers) ? profile.unlockedBattlePassTiers : []),
      ...(isYanfufuUsername(account.username) ? [YANFUFU_VIP_TIER] : [])
    ]);
    this.unlockedBattlePassTiers = bpTiers;
    this.vipChambreAccess =
      Boolean(account.vipChambreAccess ?? profile?.vipChambreAccess) ||
      hasVipChambreAccess(bpTiers, account.username);
    this.prestigeCount = Math.max(0, Number(account.prestigeCount ?? profile?.prestigeCount) || 0);

    const rawOwned = Array.isArray(account.ownedItems)
      ? account.ownedItems
      : Array.isArray(profile?.ownedItems)
        ? profile.ownedItems
        : [];
    this.ownedItems = rawOwned.filter((id, idx) => Boolean(getShopItemById(id)) && rawOwned.indexOf(id) === idx);
    this.coins = Math.max(0, Math.floor(Number(account.coins ?? profile?.coins) || 0));
    this.validatedTps = Array.isArray(account.validatedTps)
      ? [...account.validatedTps]
      : Array.isArray(profile?.validatedTps)
        ? [...profile.validatedTps]
        : [];
    this.formativeRewardedTps = Array.isArray(account.formativeRewardedTps)
      ? account.formativeRewardedTps.filter((id, idx, arr) => arr.indexOf(id) === idx)
      : Array.isArray(profile?.formativeRewardedTps)
        ? profile.formativeRewardedTps.filter((id, idx, arr) => arr.indexOf(id) === idx)
        : [];
    this.formativeProgress = {
      ...(profile?.formativeProgress || {}),
      ...(account.formativeProgress || {})
    };
    this.pcbDefense = normalizePcbDefenseState(account.pcbDefense || profile?.pcbDefense);
    this.arcadeHighScores = {
      ...(profile?.arcadeHighScores || {}),
      ...(account.arcadeHighScores || {})
    };

    const customSkin = normalizeSkin(
      account.avatarCustomization || profile?.skin || this.skin || DEFAULT_SKIN
    );
    const rawEqPet = account.equippedPet ?? profile?.equippedPet ?? customSkin.equippedPet ?? null;
    this.equippedPet =
      rawEqPet && isShopPetId(rawEqPet) && this.ownedItems.includes(rawEqPet) ? rawEqPet : null;
    const rawEqTrail =
      account.equippedTrail ?? profile?.equippedTrail ?? customSkin.equippedTrail ?? null;
    this.equippedTrail =
      rawEqTrail && isShopAccessoryId(rawEqTrail) && this.ownedItems.includes(rawEqTrail)
        ? rawEqTrail
        : null;
    if (this.equippedPet) customSkin.equippedPet = this.equippedPet;
    else delete customSkin.equippedPet;
    if (this.equippedTrail) customSkin.equippedTrail = this.equippedTrail;
    else delete customSkin.equippedTrail;

    const rawSel =
      account.selectedSkin ||
      account.equippedSkin ||
      customSkin.divineSpecialty ||
      (customSkin.battlePassTier ? `bp_tier_${customSkin.battlePassTier}` : customSkin.shopSkinId || 'standard');
    const wantOmniscient =
      Boolean(customSkin.omniscientSkin) || isLouisOmniscientSkinId(rawSel);
    const wantSecret =
      !wantOmniscient && (Boolean(customSkin.secretSkin) || isUltimateSecretSkinId(rawSel));
    const matchedSel = wantOmniscient || wantSecret ? null : matchDivineSpecialtyId(rawSel);
    const matchedBp = !wantOmniscient && !wantSecret && !matchedSel ? getBattlePassTierSpec(rawSel) : null;
    const matchedShop =
      !wantOmniscient && !wantSecret && !matchedSel && !matchedBp ? getShopSkinById(rawSel) : null;
    if (wantOmniscient && this.hasOmniscientSkinAccess()) {
      this.selectedSkin = LOUIS_OMNISCIENT_SKIN_ID;
      this.equippedSkin = null;
      this.skin = normalizeSkin(applyLouisOmniscientSkin(customSkin));
    } else if (wantSecret && this.secretSkinUnlocked) {
      this.selectedSkin = ULTIMATE_SECRET_SKIN_ID;
      this.equippedSkin = null;
      this.skin = applySessionDivineSkin(customSkin, ULTIMATE_SECRET_SKIN_ID);
    } else if (matchedSel && this.unlockedDivineSkins.includes(matchedSel)) {
      const spec = resolveAscensionSpecialty(matchedSel);
      this.selectedSkin = spec.id;
      this.equippedSkin = null;
      this.skin = applySessionDivineSkin(customSkin, spec.id);
    } else if (matchedBp && this.unlockedBattlePassTiers.includes(matchedBp.tier)) {
      this.selectedSkin = matchedBp.id;
      this.equippedSkin = null;
      this.skin = applyBattlePassSkin(customSkin, matchedBp.tier);
    } else if (matchedShop && this.ownedItems.includes(matchedShop.id)) {
      this.selectedSkin = matchedShop.id;
      this.equippedSkin = matchedShop.id;
      this.skin = applyShopSkin(customSkin, matchedShop.id);
    } else {
      this.selectedSkin = 'standard';
      this.equippedSkin = null;
      const plainSkin = { ...customSkin };
      delete plainSkin.divineSpecialty;
      delete plainSkin.secretSkin;
      delete plainSkin.omniscientSkin;
      delete plainSkin.battlePassTier;
      delete plainSkin.showcase;
      delete plainSkin.shopSkinId;
      this.skin = plainSkin;
    }

    writeStorage('ciel_skin', JSON.stringify(this.skin));
    writeStorage('ciel_player_name', account.username);

    const nextGrades = {
      ...(profile?.grades || {}),
      ...(account.tpScores || {})
    };
    const coreVals = TP_CATALOG.map((item) => nextGrades[item.id])
      .filter((v) => typeof v === 'number' && Number.isFinite(v))
      .map((v) => Math.max(0, Math.min(20, v)));
    const avg =
      profile?.average ??
      (coreVals.length
        ? Math.round((coreVals.reduce((a, b) => a + b, 0) / coreVals.length) * 10) / 10
        : null);
    const completedCount =
      profile?.completedCount ?? coreVals.filter((v) => v >= 10).length;
    const diplomaEarned = Boolean(profile?.diplomaEarned || completedCount === TP_CATALOG.length);

    this.profile = {
      ...this.profile,
      ...(profile || {}),
      name: account.username,
      skin: { ...this.skin },
      introSeen: this.introSeen,
      unlockedDivineSkins: [...this.unlockedDivineSkins],
      secretSkinUnlocked: this.secretSkinUnlocked,
      omniscientSkinUnlocked: this.omniscientSkinUnlocked,
      unlockedBattlePassTiers: [...this.unlockedBattlePassTiers],
      vipChambreAccess: this.vipChambreAccess,
      prestigeCount: this.prestigeCount,
      coins: this.coins,
      ownedItems: [...this.ownedItems],
      equippedSkin: this.equippedSkin,
      equippedPet: this.equippedPet,
      equippedTrail: this.equippedTrail,
      validatedTps: [...this.validatedTps],
      formativeProgress: { ...this.formativeProgress },
      formativeRewardedTps: [...this.formativeRewardedTps],
      pcbDefense: normalizePcbDefenseState(this.pcbDefense),
      arcadeHighScores: { ...this.arcadeHighScores },
      selectedSkin: this.selectedSkin,
      grades: nextGrades,
      average: avg,
      completedCount,
      diplomaEarned,
      xp: profile?.xp ?? account.xp ?? this.profile.xp
    };
    this.emit();
  }

  clearAccount() {
    this.account = null;
    this.authToken = '';
    this.introSeen = false;
    this.unlockedDivineSkins = [];
    this.secretSkinUnlocked = false;
    this.omniscientSkinUnlocked = false;
    this.unlockedBattlePassTiers = [];
    this.vipChambreAccess = false;
    this.prestigeCount = 0;
    this.coins = 0;
    this.ownedItems = [];
    this.equippedSkin = null;
    this.equippedPet = null;
    this.equippedTrail = null;
    this.validatedTps = [];
    this.formativeProgress = {};
    this.formativeRewardedTps = [];
    this.pcbDefense = createDefaultPcbDefenseState();
    this.arcadeHighScores = {};
    this.selectedSkin = 'standard';
    this.skin = { ...DEFAULT_SKIN };
    removeStorage('ciel_auth_token');
    removeStorage('ciel_player_name');
    removeStorage('ciel_skin');
    removeStorage('ciel_formative_progress');
    this.profile = {
      name: 'Eleve_CIEL',
      color: '#22d3ee',
      skin: { ...DEFAULT_SKIN },
      introSeen: false,
      unlockedDivineSkins: [],
      secretSkinUnlocked: false,
      omniscientSkinUnlocked: false,
      unlockedBattlePassTiers: [],
      vipChambreAccess: false,
      prestigeCount: 0,
      coins: 0,
      ownedItems: [],
      equippedSkin: null,
      equippedPet: null,
      equippedTrail: null,
      validatedTps: [],
      formativeProgress: {},
      formativeRewardedTps: [],
      pcbDefense: createDefaultPcbDefenseState(),
      arcadeHighScores: {},
      selectedSkin: 'standard',
      xp: 0,
      questAccepted: false,
      grades: {},
      bestTimes: {},
      average: null,
      completedCount: 0,
      diplomaEarned: false,
      diplomas: [],
      rank: null,
      rankLabel: 'Apprenti CIEL'
    };
    this.emit();
  }

  resetPrestigeProgress() {
    this.prestigeCount = (this.prestigeCount || 0) + 1;
    this.profile = {
      ...this.profile,
      grades: {},
      tpScores: {},
      average: null,
      completedCount: 0,
      diplomaEarned: false,
      diplomas: [],
      prestigeCount: this.prestigeCount
    };
    if (this.account) {
      this.account = {
        ...this.account,
        tpScores: {},
        average: null,
        completedCount: 0,
        tpsAt20Count: 0,
        prestigeCount: this.prestigeCount
      };
    }
    this.emit();
  }

  unlockDivineSkin(specialtyInput, equip = true) {
    const spec = resolveAscensionSpecialty(specialtyInput);
    if (!this.unlockedDivineSkins.includes(spec.id)) {
      this.unlockedDivineSkins = [...this.unlockedDivineSkins, spec.id];
    }
    this.secretSkinUnlocked = hasAllDivineSpecialties(this.unlockedDivineSkins);
    this.profile = {
      ...this.profile,
      unlockedDivineSkins: [...this.unlockedDivineSkins],
      secretSkinUnlocked: this.secretSkinUnlocked
    };
    if (this.account) {
      this.account = {
        ...this.account,
        unlockedDivineSkins: [...this.unlockedDivineSkins],
        secretSkinUnlocked: this.secretSkinUnlocked
      };
    }
    if (equip) {
      this.equipDivineSkin(spec.id);
    } else {
      this.emit();
    }
    return spec;
  }

  equipBattlePassSkin(tierOrId) {
    return this.equipDivineSkin(tierOrId);
  }

  equipDivineSkin(specialtyOrStandard) {
    const bpSpec = getBattlePassTierSpec(specialtyOrStandard);
    if (isLouisOmniscientSkinId(specialtyOrStandard)) {
      if (!this.hasOmniscientSkinAccess()) {
        const nextSkin = { ...this.skin };
        delete nextSkin.divineSpecialty;
        delete nextSkin.secretSkin;
        delete nextSkin.omniscientSkin;
        delete nextSkin.battlePassTier;
        delete nextSkin.showcase;
        delete nextSkin.shopSkinId;
        this.skin = nextSkin;
        this.selectedSkin = 'standard';
        this.equippedSkin = null;
      } else {
        this.selectedSkin = LOUIS_OMNISCIENT_SKIN_ID;
        this.equippedSkin = null;
        this.skin = normalizeSkin(applyLouisOmniscientSkin(this.skin));
      }
    } else if (isUltimateSecretSkinId(specialtyOrStandard)) {
      if (!this.secretSkinUnlocked) {
        const nextSkin = { ...this.skin };
        delete nextSkin.divineSpecialty;
        delete nextSkin.secretSkin;
        delete nextSkin.omniscientSkin;
        delete nextSkin.battlePassTier;
        delete nextSkin.showcase;
        delete nextSkin.shopSkinId;
        this.skin = nextSkin;
        this.selectedSkin = 'standard';
        this.equippedSkin = null;
      } else {
        this.selectedSkin = ULTIMATE_SECRET_SKIN_ID;
        this.equippedSkin = null;
        this.skin = applySessionDivineSkin(this.skin, ULTIMATE_SECRET_SKIN_ID);
      }
    } else if (bpSpec) {
      if (!this.unlockedBattlePassTiers.includes(bpSpec.tier)) {
        const nextSkin = { ...this.skin };
        delete nextSkin.divineSpecialty;
        delete nextSkin.secretSkin;
        delete nextSkin.omniscientSkin;
        delete nextSkin.battlePassTier;
        delete nextSkin.showcase;
        delete nextSkin.shopSkinId;
        this.skin = nextSkin;
        this.selectedSkin = 'standard';
        this.equippedSkin = null;
      } else {
        this.selectedSkin = bpSpec.id;
        this.equippedSkin = null;
        this.skin = applyBattlePassSkin(this.skin, bpSpec.tier);
      }
    } else if (isShopSkinId(specialtyOrStandard) && this.hasOwnedItem(specialtyOrStandard)) {
      this.selectedSkin = specialtyOrStandard;
      this.equippedSkin = specialtyOrStandard;
      this.skin = applyShopSkin(this.skin, specialtyOrStandard);
    } else {
      const matchedId = matchDivineSpecialtyId(specialtyOrStandard);
      if (!matchedId || !this.unlockedDivineSkins.includes(matchedId)) {
        const nextSkin = { ...this.skin };
        delete nextSkin.divineSpecialty;
        delete nextSkin.secretSkin;
        delete nextSkin.omniscientSkin;
        delete nextSkin.battlePassTier;
        delete nextSkin.showcase;
        delete nextSkin.shopSkinId;
        this.skin = nextSkin;
        this.selectedSkin = 'standard';
        this.equippedSkin = null;
      } else {
        const spec = resolveAscensionSpecialty(matchedId);
        this.selectedSkin = spec.id;
        this.equippedSkin = null;
        this.skin = applySessionDivineSkin(this.skin, spec.id);
      }
    }
    writeStorage('ciel_skin', JSON.stringify(this.skin));
    this.profile = {
      ...this.profile,
      skin: { ...this.skin },
      selectedSkin: this.selectedSkin,
      equippedSkin: this.equippedSkin,
      unlockedDivineSkins: [...this.unlockedDivineSkins],
      secretSkinUnlocked: this.secretSkinUnlocked,
      omniscientSkinUnlocked: this.hasOmniscientSkinAccess(),
      unlockedBattlePassTiers: [...this.unlockedBattlePassTiers],
      vipChambreAccess: this.vipChambreAccess
    };
    if (this.account) {
      this.account = {
        ...this.account,
        selectedSkin: this.selectedSkin,
        equippedSkin: this.equippedSkin,
        avatarCustomization: { ...this.skin },
        unlockedDivineSkins: [...this.unlockedDivineSkins],
        secretSkinUnlocked: this.secretSkinUnlocked,
        omniscientSkinUnlocked: this.hasOmniscientSkinAccess(),
        unlockedBattlePassTiers: [...this.unlockedBattlePassTiers],
        vipChambreAccess: this.vipChambreAccess
      };
    }
    this.emit();
  }

  hasOwnedItem(itemId) {
    return Array.isArray(this.ownedItems) && this.ownedItems.includes(itemId);
  }

  applyEconomySnapshot(data = {}) {
    if (!data || typeof data !== 'object') return;
    if (data.profile) {
      this.setProfile(data.profile);
      return;
    }
    if (data.coins !== undefined) {
      this.coins = Math.max(0, Math.floor(Number(data.coins) || 0));
    }
    if (Array.isArray(data.ownedItems)) {
      this.ownedItems = data.ownedItems.filter((id) => Boolean(getShopItemById(id)));
    }
    if (data.equippedSkin !== undefined) {
      this.equippedSkin = data.equippedSkin && isShopSkinId(data.equippedSkin) ? data.equippedSkin : null;
    }
    if (data.equippedPet !== undefined) {
      this.equippedPet = data.equippedPet && isShopPetId(data.equippedPet) ? data.equippedPet : null;
    }
    if (data.equippedTrail !== undefined) {
      this.equippedTrail =
        data.equippedTrail && isShopAccessoryId(data.equippedTrail) ? data.equippedTrail : null;
    }
    this.profile = {
      ...this.profile,
      coins: this.coins,
      ownedItems: [...this.ownedItems],
      equippedSkin: this.equippedSkin,
      equippedPet: this.equippedPet,
      equippedTrail: this.equippedTrail
    };
    this.emit();
  }

  setProfile(profile) {
    if (!profile) return;
    if (profile.introSeen !== undefined) {
      this.introSeen = Boolean(profile.introSeen);
    }
    if (profile.coins !== undefined) {
      this.coins = Math.max(0, Math.floor(Number(profile.coins) || 0));
    }
    if (Array.isArray(profile.ownedItems)) {
      this.ownedItems = profile.ownedItems.filter(
        (id, idx) => Boolean(getShopItemById(id)) && profile.ownedItems.indexOf(id) === idx
      );
    }
    if (Array.isArray(profile.validatedTps)) {
      this.validatedTps = [...profile.validatedTps];
    }
    if (Array.isArray(profile.formativeRewardedTps)) {
      this.formativeRewardedTps = profile.formativeRewardedTps.filter(
        (id, idx, arr) => arr.indexOf(id) === idx
      );
    }
    if (profile.formativeProgress && typeof profile.formativeProgress === 'object') {
      this.formativeProgress = { ...profile.formativeProgress };
      writeStorage('ciel_formative_progress', JSON.stringify(this.formativeProgress));
    }
    if (profile.arcadeHighScores && typeof profile.arcadeHighScores === 'object') {
      this.arcadeHighScores = { ...profile.arcadeHighScores };
    }
    if (profile.pcbDefense && typeof profile.pcbDefense === 'object') {
      this.pcbDefense = normalizePcbDefenseState(profile.pcbDefense);
    }
    if (Array.isArray(profile.unlockedDivineSkins)) {
      this.unlockedDivineSkins = filterValidDivineIds(profile.unlockedDivineSkins);
      this.secretSkinUnlocked = hasAllDivineSpecialties(this.unlockedDivineSkins);
    }
    const targetName = profile.name || this.account?.username || this.profile?.name || '';
    this.omniscientSkinUnlocked =
      Boolean(profile.omniscientSkinUnlocked) || isCreatorLouis(targetName);
    if (Array.isArray(profile.unlockedBattlePassTiers)) {
      this.unlockedBattlePassTiers = normalizeBattlePassTierList([
        ...profile.unlockedBattlePassTiers,
        ...(isYanfufuUsername(targetName) ? [YANFUFU_VIP_TIER] : [])
      ]);
    } else if (isYanfufuUsername(targetName) && !this.unlockedBattlePassTiers.includes(YANFUFU_VIP_TIER)) {
      this.unlockedBattlePassTiers = normalizeBattlePassTierList([
        ...this.unlockedBattlePassTiers,
        YANFUFU_VIP_TIER
      ]);
    }
    this.vipChambreAccess =
      Boolean(profile.vipChambreAccess) ||
      hasVipChambreAccess(this.unlockedBattlePassTiers, targetName);
    if (profile.prestigeCount !== undefined) {
      this.prestigeCount = Math.max(0, Number(profile.prestigeCount) || 0);
    }
    if (profile.equippedSkin !== undefined) {
      this.equippedSkin =
        profile.equippedSkin && isShopSkinId(profile.equippedSkin) && this.ownedItems.includes(profile.equippedSkin)
          ? profile.equippedSkin
          : null;
    }
    if (profile.equippedPet !== undefined) {
      this.equippedPet =
        profile.equippedPet && isShopPetId(profile.equippedPet) && this.ownedItems.includes(profile.equippedPet)
          ? profile.equippedPet
          : null;
    }
    if (profile.equippedTrail !== undefined) {
      this.equippedTrail =
        profile.equippedTrail &&
        isShopAccessoryId(profile.equippedTrail) &&
        this.ownedItems.includes(profile.equippedTrail)
          ? profile.equippedTrail
          : null;
    }
    if (profile.selectedSkin) {
      if (isLouisOmniscientSkinId(profile.selectedSkin)) {
        this.selectedSkin = this.hasOmniscientSkinAccess() ? LOUIS_OMNISCIENT_SKIN_ID : 'standard';
      } else if (isUltimateSecretSkinId(profile.selectedSkin)) {
        this.selectedSkin = this.secretSkinUnlocked ? ULTIMATE_SECRET_SKIN_ID : 'standard';
      } else {
        const bpSpec = getBattlePassTierSpec(profile.selectedSkin);
        if (bpSpec) {
          this.selectedSkin = this.unlockedBattlePassTiers.includes(bpSpec.tier) ? bpSpec.id : 'standard';
        } else if (isShopSkinId(profile.selectedSkin)) {
          this.selectedSkin = this.ownedItems.includes(profile.selectedSkin) ? profile.selectedSkin : 'standard';
          this.equippedSkin = this.selectedSkin === 'standard' ? null : this.selectedSkin;
        } else {
          const selId = matchDivineSpecialtyId(profile.selectedSkin);
          this.selectedSkin = selId && this.unlockedDivineSkins.includes(selId) ? selId : 'standard';
        }
      }
    }
    if (profile.skin && typeof profile.skin === 'object') {
      const merged = { ...this.skin, ...profile.skin };
      if (!profile.skin.divineSpecialty && profile.selectedSkin === 'standard') {
        delete merged.divineSpecialty;
        delete merged.secretSkin;
        delete merged.omniscientSkin;
      }
      if (!profile.skin.battlePassTier && profile.selectedSkin === 'standard') {
        delete merged.battlePassTier;
        delete merged.showcase;
      }
      if (!profile.skin.shopSkinId && profile.selectedSkin === 'standard') {
        delete merged.shopSkinId;
      }
      if (!profile.skin.omniscientSkin && !isLouisOmniscientSkinId(profile.skin.divineSpecialty)) {
        delete merged.omniscientSkin;
      }
      if (!profile.skin.secretSkin && !isUltimateSecretSkinId(profile.skin.divineSpecialty)) {
        delete merged.secretSkin;
      }
      if (!profile.skin.equippedPet && profile.equippedPet === null) {
        delete merged.equippedPet;
      }
      if (!profile.skin.equippedTrail && profile.equippedTrail === null) {
        delete merged.equippedTrail;
      }
      const nextSkin = normalizeSkin(merged);
      const bpSpecSkin = getBattlePassTierSpec(nextSkin.battlePassTier);
      if (nextSkin.omniscientSkin || isLouisOmniscientSkinId(nextSkin.divineSpecialty)) {
        delete nextSkin.secretSkin;
        delete nextSkin.battlePassTier;
        delete nextSkin.showcase;
        delete nextSkin.shopSkinId;
        if (!this.hasOmniscientSkinAccess()) {
          delete nextSkin.divineSpecialty;
          delete nextSkin.omniscientSkin;
          this.selectedSkin = 'standard';
        } else {
          this.selectedSkin = LOUIS_OMNISCIENT_SKIN_ID;
          this.equippedSkin = null;
        }
      } else if (nextSkin.secretSkin || isUltimateSecretSkinId(nextSkin.divineSpecialty)) {
        delete nextSkin.omniscientSkin;
        delete nextSkin.battlePassTier;
        delete nextSkin.showcase;
        delete nextSkin.shopSkinId;
        if (!this.secretSkinUnlocked) {
          delete nextSkin.divineSpecialty;
          delete nextSkin.secretSkin;
          this.selectedSkin = 'standard';
        }
      } else if (nextSkin.divineSpecialty) {
        delete nextSkin.omniscientSkin;
        delete nextSkin.battlePassTier;
        delete nextSkin.showcase;
        delete nextSkin.shopSkinId;
        if (!this.unlockedDivineSkins.includes(nextSkin.divineSpecialty)) {
          delete nextSkin.divineSpecialty;
          delete nextSkin.secretSkin;
          this.selectedSkin = 'standard';
        }
      } else if (bpSpecSkin) {
        delete nextSkin.omniscientSkin;
        delete nextSkin.shopSkinId;
        if (!this.unlockedBattlePassTiers.includes(bpSpecSkin.tier)) {
          delete nextSkin.battlePassTier;
          delete nextSkin.showcase;
          this.selectedSkin = 'standard';
        } else {
          this.selectedSkin = bpSpecSkin.id;
        }
      } else if (nextSkin.shopSkinId) {
        delete nextSkin.omniscientSkin;
        if (!this.ownedItems.includes(nextSkin.shopSkinId)) {
          delete nextSkin.shopSkinId;
          this.equippedSkin = null;
          this.selectedSkin = 'standard';
        } else {
          this.selectedSkin = nextSkin.shopSkinId;
          this.equippedSkin = nextSkin.shopSkinId;
        }
      }
      if (nextSkin.equippedPet && !this.ownedItems.includes(nextSkin.equippedPet)) {
        delete nextSkin.equippedPet;
        this.equippedPet = null;
      } else if (nextSkin.equippedPet) {
        this.equippedPet = nextSkin.equippedPet;
      }
      if (nextSkin.equippedTrail && !this.ownedItems.includes(nextSkin.equippedTrail)) {
        delete nextSkin.equippedTrail;
        this.equippedTrail = null;
      } else if (nextSkin.equippedTrail) {
        this.equippedTrail = nextSkin.equippedTrail;
      }
      this.skin = nextSkin;
      writeStorage('ciel_skin', JSON.stringify(this.skin));
    }
    this.profile = {
      ...this.profile,
      ...profile,
      introSeen: this.introSeen,
      coins: this.coins,
      ownedItems: [...this.ownedItems],
      equippedSkin: this.equippedSkin,
      equippedPet: this.equippedPet,
      equippedTrail: this.equippedTrail,
      validatedTps: [...this.validatedTps],
      formativeProgress: { ...this.formativeProgress },
      formativeRewardedTps: [...this.formativeRewardedTps],
      pcbDefense: normalizePcbDefenseState(this.pcbDefense),
      arcadeHighScores: { ...this.arcadeHighScores },
      unlockedDivineSkins: [...this.unlockedDivineSkins],
      secretSkinUnlocked: this.secretSkinUnlocked,
      omniscientSkinUnlocked: this.hasOmniscientSkinAccess(),
      unlockedBattlePassTiers: [...this.unlockedBattlePassTiers],
      vipChambreAccess: this.vipChambreAccess,
      prestigeCount: this.prestigeCount,
      selectedSkin: this.selectedSkin
    };
    if (this.account) {
      this.account = {
        ...this.account,
        introSeen: this.introSeen,
        ...(profile.grades ? { tpScores: { ...profile.grades } } : {}),
        coins: this.coins,
        ownedItems: [...this.ownedItems],
        equippedSkin: this.equippedSkin,
        equippedPet: this.equippedPet,
        equippedTrail: this.equippedTrail,
        validatedTps: [...this.validatedTps],
        formativeProgress: { ...this.formativeProgress },
        formativeRewardedTps: [...this.formativeRewardedTps],
        pcbDefense: normalizePcbDefenseState(this.pcbDefense),
        arcadeHighScores: { ...this.arcadeHighScores },
        unlockedDivineSkins: [...this.unlockedDivineSkins],
        secretSkinUnlocked: this.secretSkinUnlocked,
        omniscientSkinUnlocked: this.hasOmniscientSkinAccess(),
        unlockedBattlePassTiers: [...this.unlockedBattlePassTiers],
        vipChambreAccess: this.vipChambreAccess,
        prestigeCount: this.prestigeCount,
        selectedSkin: this.selectedSkin,
        avatarCustomization: { ...this.skin }
      };
    }
    this.emit();
  }

  setSkin(skin) {
    const merged = { ...DEFAULT_SKIN, ...this.skin, ...skin };
    if (skin && !('divineSpecialty' in skin) && this.skin?.divineSpecialty) {
      merged.divineSpecialty = this.skin.divineSpecialty;
    }
    if (skin && !('secretSkin' in skin) && this.skin?.secretSkin) {
      merged.secretSkin = this.skin.secretSkin;
    }
    if (skin && !('omniscientSkin' in skin) && this.skin?.omniscientSkin) {
      merged.omniscientSkin = this.skin.omniscientSkin;
    }
    if (skin && !('battlePassTier' in skin) && this.skin?.battlePassTier) {
      merged.battlePassTier = this.skin.battlePassTier;
      if (this.skin?.showcase) merged.showcase = this.skin.showcase;
    }
    if (skin && !('shopSkinId' in skin) && this.skin?.shopSkinId) {
      merged.shopSkinId = this.skin.shopSkinId;
    }
    if (skin && !('equippedPet' in skin) && this.skin?.equippedPet) {
      merged.equippedPet = this.skin.equippedPet;
    }
    if (skin && !('equippedTrail' in skin) && this.skin?.equippedTrail) {
      merged.equippedTrail = this.skin.equippedTrail;
    }
    if (skin && skin.divineSpecialty === null && !skin.omniscientSkin && !skin.secretSkin) {
      delete merged.divineSpecialty;
      delete merged.secretSkin;
      delete merged.omniscientSkin;
      if (!merged.battlePassTier && !merged.shopSkinId) this.selectedSkin = 'standard';
    }
    if (skin && skin.omniscientSkin === null) {
      delete merged.omniscientSkin;
      if (isLouisOmniscientSkinId(merged.divineSpecialty)) delete merged.divineSpecialty;
      if (!merged.divineSpecialty && !merged.secretSkin && !merged.battlePassTier && !merged.shopSkinId) {
        this.selectedSkin = 'standard';
      }
    }
    if (skin && skin.battlePassTier === null) {
      delete merged.battlePassTier;
      delete merged.showcase;
      if (!merged.divineSpecialty && !merged.secretSkin && !merged.omniscientSkin && !merged.shopSkinId) {
        this.selectedSkin = 'standard';
      }
    }
    if (skin && skin.shopSkinId === null) {
      delete merged.shopSkinId;
      this.equippedSkin = null;
      if (!merged.divineSpecialty && !merged.secretSkin && !merged.omniscientSkin && !merged.battlePassTier) {
        this.selectedSkin = 'standard';
      }
    }
    if (skin && skin.equippedPet === null) {
      delete merged.equippedPet;
      this.equippedPet = null;
    }
    if (skin && skin.equippedTrail === null) {
      delete merged.equippedTrail;
      this.equippedTrail = null;
    }
    if (merged.omniscientSkin || isLouisOmniscientSkinId(merged.divineSpecialty)) {
      delete merged.secretSkin;
      delete merged.battlePassTier;
      delete merged.showcase;
      delete merged.shopSkinId;
      this.equippedSkin = null;
      if (this.hasOmniscientSkinAccess()) {
        this.selectedSkin = LOUIS_OMNISCIENT_SKIN_ID;
      } else {
        delete merged.divineSpecialty;
        delete merged.omniscientSkin;
        this.selectedSkin = 'standard';
      }
    } else if (merged.secretSkin || isUltimateSecretSkinId(merged.divineSpecialty)) {
      delete merged.omniscientSkin;
      delete merged.battlePassTier;
      delete merged.showcase;
      delete merged.shopSkinId;
      this.equippedSkin = null;
      if (this.secretSkinUnlocked) {
        this.selectedSkin = ULTIMATE_SECRET_SKIN_ID;
      } else {
        delete merged.divineSpecialty;
        delete merged.secretSkin;
        this.selectedSkin = 'standard';
      }
    } else if (merged.divineSpecialty) {
      delete merged.omniscientSkin;
      delete merged.battlePassTier;
      delete merged.showcase;
      delete merged.shopSkinId;
      this.equippedSkin = null;
      this.selectedSkin = merged.divineSpecialty;
    } else if (merged.battlePassTier) {
      delete merged.omniscientSkin;
      delete merged.shopSkinId;
      this.equippedSkin = null;
      const bpSpec = getBattlePassTierSpec(merged.battlePassTier);
      if (bpSpec && this.unlockedBattlePassTiers.includes(bpSpec.tier)) {
        this.selectedSkin = bpSpec.id;
      } else {
        delete merged.battlePassTier;
        delete merged.showcase;
        this.selectedSkin = 'standard';
      }
    } else if (merged.shopSkinId) {
      if (isShopSkinId(merged.shopSkinId) && this.hasOwnedItem(merged.shopSkinId)) {
        this.selectedSkin = merged.shopSkinId;
        this.equippedSkin = merged.shopSkinId;
      } else {
        delete merged.shopSkinId;
        this.equippedSkin = null;
        this.selectedSkin = 'standard';
      }
    }
    this.skin = normalizeSkin(merged);
    this.equippedPet = this.skin.equippedPet || null;
    this.equippedTrail = this.skin.equippedTrail || null;
    writeStorage('ciel_skin', JSON.stringify(this.skin));
    this.profile = {
      ...this.profile,
      skin: { ...this.skin },
      selectedSkin: this.selectedSkin,
      equippedSkin: this.equippedSkin,
      equippedPet: this.equippedPet,
      equippedTrail: this.equippedTrail
    };
    if (this.account) {
      this.account = {
        ...this.account,
        selectedSkin: this.selectedSkin,
        equippedSkin: this.equippedSkin,
        equippedPet: this.equippedPet,
        equippedTrail: this.equippedTrail,
        avatarCustomization: { ...this.skin }
      };
    }
    this.emit();
  }

  setLeaderboard(list) {
    if (!Array.isArray(list)) return;
    this.leaderboard = list;
    this.emit();
  }

  setRoomRoster(roster) {
    if (!Array.isArray(roster)) return;
    this.roomRoster = roster;
    this.emit();
  }

  setQuality(q) {
    const clean = ['auto', 'high', 'balanced', 'eco', 'potato'].includes(q) ? q : 'auto';
    this.quality = clean;
    writeStorage('ciel_quality', clean);
    this.emit();
  }

  setAutoFpsGuard(enabled) {
    this.autoFpsGuard = Boolean(enabled);
    writeStorage('ciel_fps_guard', this.autoFpsGuard ? '1' : '0');
    this.emit();
  }

  setPerfMonitor(enabled) {
    this.perfMonitor = Boolean(enabled);
    writeStorage('ciel_perf_monitor', this.perfMonitor ? '1' : '0');
    this.emit();
  }

  setFov(fov) {
    const clamped = Math.max(50, Math.min(110, Math.round(Number(fov) || 70)));
    this.fov = clamped;
    writeStorage('ciel_fov', String(clamped));
    this.emit();
  }

  setMouseSens(sens) {
    const clamped = Math.max(0.4, Math.min(2.2, Math.round(Number(sens) * 10) / 10 || 1.0));
    this.mouseSens = clamped;
    writeStorage('ciel_sens', String(clamped));
    this.emit();
  }

  setTouchSens(sens) {
    const clamped = Math.max(0.4, Math.min(2.4, Math.round(Number(sens) * 10) / 10 || 1.0));
    this.touchSens = clamped;
    writeStorage('ciel_touch_sens', String(clamped));
    this.emit();
  }

  setCameraMode(mode) {
    this.cameraMode = mode === 'third' ? 'third' : 'first';
    writeStorage('ciel_camera_mode', this.cameraMode);
    this.emit();
  }

  setTouchMode(enabled) {
    this.touchMode = Boolean(enabled);
    writeStorage('ciel_touch_mode', this.touchMode ? '1' : '0');
    this.emit();
  }

  setVoiceMode(mode) {
    this.voiceMode = mode === 'ptt' ? 'ptt' : 'open';
    writeStorage('ciel_voice_mode', this.voiceMode);
    this.emit();
  }

  setVoiceTpMode(mode) {
    this.voiceTpMode = ['active', 'duck', 'mute'].includes(mode) ? mode : 'duck';
    writeStorage('ciel_voice_tp_mode', this.voiceTpMode);
    this.emit();
  }

  setVoiceVolume(vol) {
    const raw = Number(vol);
    const clamped = Math.max(0, Math.min(1.5, Number.isFinite(raw) ? Math.round(raw * 20) / 20 : 1.0));
    this.voiceVolume = clamped;
    writeStorage('ciel_voice_volume', String(clamped));
    this.emit();
  }

  setAudioInputId(deviceId) {
    this.audioInputId = String(deviceId || '');
    if (this.audioInputId) {
      writeStorage('ciel_audio_input_id', this.audioInputId);
    } else {
      removeStorage('ciel_audio_input_id');
    }
    this.emit();
  }

  setAudioOutputId(deviceId) {
    this.audioOutputId = String(deviceId || '');
    if (this.audioOutputId) {
      writeStorage('ciel_audio_output_id', this.audioOutputId);
    } else {
      removeStorage('ciel_audio_output_id');
    }
    this.emit();
  }

  getFormativeEntry(tpId) {
    if (!tpId) return null;
    return this.formativeProgress?.[tpId] || null;
  }

  setFormativeProgress(tpId, entry = {}, { rewarded = false } = {}) {
    if (!tpId || typeof entry !== 'object') return;
    const cleanAnswers = sanitizeFormativeAnswers(tpId, entry.answers || {});
    const evalRes = evaluateFormativeTp(tpId, cleanAnswers);
    const isRewarded =
      Boolean(rewarded) ||
      Boolean(entry.rewarded) ||
      this.formativeRewardedTps.includes(tpId);
    if (isRewarded && !this.formativeRewardedTps.includes(tpId)) {
      this.formativeRewardedTps = [...this.formativeRewardedTps, tpId];
    }
    this.formativeProgress = {
      ...this.formativeProgress,
      [tpId]: {
        tpId,
        answers: cleanAnswers,
        completionPct: evalRes.completionPct,
        scoreOutOf20: evalRes.scoreOutOf20,
        status: evalRes.status,
        validated: evalRes.validated,
        rewarded: isRewarded,
        updatedAt: entry.updatedAt || new Date().toISOString()
      }
    };
    writeStorage('ciel_formative_progress', JSON.stringify(this.formativeProgress));
    this.profile = {
      ...this.profile,
      formativeProgress: { ...this.formativeProgress },
      formativeRewardedTps: [...this.formativeRewardedTps]
    };
    if (this.account) {
      this.account = {
        ...this.account,
        formativeProgress: { ...this.formativeProgress },
        formativeRewardedTps: [...this.formativeRewardedTps]
      };
    }
    this.emit();
  }

  getNextSuggestedTp() {
    return (
      TP_CATALOG.find((tp) => {
        const g = this.profile.grades[tp.id];
        return typeof g !== 'number' || g < 10;
      }) || null
    );
  }
}
