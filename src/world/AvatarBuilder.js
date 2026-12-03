import * as THREE from 'three';
import {
  cloneShowcase,
  getBattlePassTierSpec,
  isBattlePassSkinId
} from '../core/battlePassSkins.js';
import { buildArticulatedVRHand } from '../vr/VRHandBuilder.js';
import {
  getShopAccessoryById,
  getShopSkinById,
  isShopAccessoryId,
  isShopPetId,
  isShopSkinId
} from './ShopCatalog.js';

export const SKIN_OPTIONS = {
  outfitColors: [
    { id: '#22d3ee', name: 'Cyan CIEL' },
    { id: '#10b981', name: 'Émeraude Cyber' },
    { id: '#f97316', name: 'Ambre Électro' },
    { id: '#a78bfa', name: 'Violet Réseau' },
    { id: '#f43f5e', name: 'Corail SOC' },
    { id: '#e2e8f0', name: 'Blanc Labo' }
  ],
  outfitStyles: [
    { id: 'blouse', name: 'Blouse Labo TP' },
    { id: 'hoodie', name: 'Sweat Tech' },
    { id: 'cyber', name: 'Veste Cyber' }
  ],
  hats: [
    { id: 'none', name: 'Cheveux simples' },
    { id: 'glasses', name: 'Lunettes Labo' },
    { id: 'cap', name: 'Casquette Tech' },
    { id: 'headset', name: 'Casque Audio' }
  ],
  skinTones: [
    { id: '#f7d5ba', name: 'Clair' },
    { id: '#f1c29b', name: 'Médium' },
    { id: '#d89b6c', name: 'Hâlé' },
    { id: '#8d5524', name: 'Foncé' }
  ],
  pantsColors: [
    { id: '#1e293b', name: 'Slate Sombre' },
    { id: '#1d4ed8', name: 'Jean Bleu' },
    { id: '#3f3f46', name: 'Cargo Gris' }
  ]
};

export const DEFAULT_SKIN = {
  outfitColor: '#22d3ee',
  outfitStyle: 'blouse',
  hat: 'glasses',
  skinTone: '#f1c29b',
  pantsColor: '#1e293b'
};

export const ASCENSION_SPECIALTIES = [
  {
    id: 'cyber',
    label: 'Cybersécurité & Pentest',
    shortLabel: 'Cyber',
    icon: '🛡️',
    primaryColor: '#f43f5e',
    secondaryColor: '#22d3ee',
    armorColor: '#090d16',
    pantsColor: '#050811',
    emissiveColor: '#f43f5e',
    crownColor: '#22d3ee',
    auraColor: '#f43f5e',
    aliases: ['cyber', 'antivirus', 'soc', 'pentest', 'cybersecurite']
  },
  {
    id: 'reseaux',
    label: 'Réseaux & Fibre Optique',
    shortLabel: 'Réseaux',
    icon: '🌐',
    primaryColor: '#38bdf8',
    secondaryColor: '#34d399',
    armorColor: '#082f49',
    pantsColor: '#041e30',
    emissiveColor: '#38bdf8',
    crownColor: '#34d399',
    auraColor: '#38bdf8',
    aliases: ['reseaux', 'reseau', 'vmvlan', 'patchrack', 'network', 'fibre']
  },
  {
    id: 'electronique',
    label: 'Électronique & Soudure',
    shortLabel: 'Électronique',
    icon: '⚡',
    primaryColor: '#fbbf24',
    secondaryColor: '#f97316',
    armorColor: '#1c1917',
    pantsColor: '#0f0d0c',
    emissiveColor: '#f59e0b',
    crownColor: '#fde047',
    auraColor: '#fbbf24',
    aliases: ['electronique', 'soldering', 'oscilloscope', 'electronics', 'soudure', 'brasure']
  },
  {
    id: 'systemes',
    label: 'Systèmes & Serveurs Linux',
    shortLabel: 'Systèmes',
    icon: '🖥️',
    primaryColor: '#a855f7',
    secondaryColor: '#10b981',
    armorColor: '#1e1b4b',
    pantsColor: '#0f0d26',
    emissiveColor: '#a855f7',
    crownColor: '#10b981',
    auraColor: '#a855f7',
    aliases: ['systemes', 'systeme', 'hardware', 'linux', 'serveurs']
  },
  {
    id: 'audiovisuel',
    label: 'Audiovisuel & Régie DMX',
    shortLabel: 'Audiovisuel',
    icon: '🎬',
    primaryColor: '#ec4899',
    secondaryColor: '#fde047',
    armorColor: '#2e0824',
    pantsColor: '#190414',
    emissiveColor: '#ec4899',
    crownColor: '#fde047',
    auraColor: '#ec4899',
    aliases: ['audiovisuel', 'audiovisual', 'studio', 'dmx', 'regie', 'son', 'video']
  }
];

export const ULTIMATE_SECRET_SKIN_ID = 'architecte_supreme';

export const ULTIMATE_SECRET_SKIN = {
  id: ULTIMATE_SECRET_SKIN_ID,
  label: 'Entité Quantique CIEL — Architecte Suprême',
  shortLabel: 'Entité Quantique',
  icon: '🌌',
  primaryColor: '#c084fc',
  secondaryColor: '#38bdf8',
  tertiaryColor: '#fde047',
  armorColor: '#050816',
  pantsColor: '#030612',
  emissiveColor: '#a855f7',
  crownColor: '#fde047',
  auraColor: '#38bdf8',
  isSecretUltimate: true,
  aliases: ['architecte_supreme', 'secret', 'secret_ultime', 'ultimate', 'entite_quantique']
};

export const LOUIS_OMNISCIENT_SKIN_ID = 'entite_omnisciente_ciel';

export const LOUIS_OMNISCIENT_SKIN = {
  id: LOUIS_OMNISCIENT_SKIN_ID,
  label: 'Entité Omnisciente du BAC PRO CIEL',
  shortLabel: 'Entité Omnisciente',
  icon: '👁️',
  primaryColor: '#fde047',
  secondaryColor: '#38bdf8',
  tertiaryColor: '#e0f2fe',
  armorColor: '#040610',
  pantsColor: '#03050c',
  emissiveColor: '#fbbf24',
  crownColor: '#fde047',
  auraColor: '#38bdf8',
  isLouisOmniscient: true,
  exclusiveOwner: 'Louis',
  aliases: [
    'entite_omnisciente_ciel',
    'entite_omnisciente',
    'louis_omniscient',
    'omniscient',
    'omnisciente',
    'ciel_omniscient'
  ]
};

export function isLouisOmniscientSkinId(rawInput) {
  if (!rawInput) return false;
  const clean = String(rawInput || '')
    .trim()
    .toLowerCase()
    .replace(/^divine[_:-]/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return LOUIS_OMNISCIENT_SKIN.aliases.includes(clean);
}

export function isUltimateSecretSkinId(rawInput) {
  if (!rawInput) return false;
  const clean = String(rawInput || '')
    .trim()
    .toLowerCase()
    .replace(/^divine[_:-]/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return ULTIMATE_SECRET_SKIN.aliases.includes(clean);
}

export function resolveDivineOrSecretSkin(rawInput) {
  if (isLouisOmniscientSkinId(rawInput)) return LOUIS_OMNISCIENT_SKIN;
  if (isUltimateSecretSkinId(rawInput)) return ULTIMATE_SECRET_SKIN;
  return resolveAscensionSpecialty(rawInput);
}

export function resolveAscensionSpecialty(rawInput) {
  if (!rawInput) return ASCENSION_SPECIALTIES[0];
  if (typeof rawInput === 'object' && rawInput.id) {
    return resolveAscensionSpecialty(rawInput.id);
  }
  const clean = String(rawInput || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  for (const spec of ASCENSION_SPECIALTIES) {
    if (spec.id === clean || spec.aliases.includes(clean)) {
      return spec;
    }
    const normLabel = spec.label
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (clean && (normLabel.includes(clean) || clean.includes(spec.id))) {
      return spec;
    }
  }
  return ASCENSION_SPECIALTIES[0];
}

export function applyShopSkin(baseSkin = {}, shopSkinId = null) {
  const normalized = normalizeSkin(baseSkin);
  const spec = getShopSkinById(shopSkinId);
  if (!spec) {
    const out = { ...normalized };
    delete out.shopSkinId;
    return out;
  }
  const validStyle = SKIN_OPTIONS.outfitStyles.some((o) => o.id === spec.outfitStyle)
    ? spec.outfitStyle
    : 'cyber';
  const validHat = SKIN_OPTIONS.hats.some((h) => h.id === spec.hat) ? spec.hat : 'glasses';
  const out = {
    ...normalized,
    outfitColor: spec.outfitColor || '#22d3ee',
    pantsColor: spec.pantsColor || '#1e293b',
    outfitStyle: validStyle,
    hat: validHat,
    shopSkinId: spec.id
  };
  delete out.divineSpecialty;
  delete out.secretSkin;
  delete out.omniscientSkin;
  delete out.battlePassTier;
  delete out.showcase;
  return out;
}

export function applyBattlePassSkin(baseSkin = {}, tierOrId = 7) {
  const normalized = normalizeSkin(baseSkin);
  const tierSpec = getBattlePassTierSpec(tierOrId);
  if (!tierSpec) return normalized;
  const out = {
    ...normalized,
    outfitColor: tierSpec.accentColor || '#fbbf24',
    outfitStyle: 'cyber',
    battlePassTier: tierSpec.tier,
    showcase: cloneShowcase(tierSpec.showcase)
  };
  delete out.divineSpecialty;
  delete out.secretSkin;
  delete out.omniscientSkin;
  delete out.shopSkinId;
  return out;
}

export function applyLouisOmniscientSkin(baseSkin = {}) {
  const normalized = normalizeSkin(baseSkin);
  const out = {
    ...normalized,
    outfitColor: LOUIS_OMNISCIENT_SKIN.primaryColor,
    outfitStyle: 'cyber',
    divineSpecialty: LOUIS_OMNISCIENT_SKIN_ID,
    omniscientSkin: true
  };
  delete out.secretSkin;
  delete out.battlePassTier;
  delete out.showcase;
  delete out.shopSkinId;
  return out;
}

export function applySessionDivineSkin(baseSkin = {}, specialtyInput = 'cyber') {
  const normalized = normalizeSkin(baseSkin);
  if (isLouisOmniscientSkinId(specialtyInput)) {
    return applyLouisOmniscientSkin(normalized);
  }
  if (isUltimateSecretSkinId(specialtyInput)) {
    const out = {
      ...normalized,
      outfitColor: ULTIMATE_SECRET_SKIN.primaryColor,
      outfitStyle: 'cyber',
      divineSpecialty: null,
      secretSkin: true
    };
    delete out.omniscientSkin;
    delete out.battlePassTier;
    delete out.showcase;
    delete out.shopSkinId;
    return out;
  }
  if (isBattlePassSkinId(specialtyInput)) {
    return applyBattlePassSkin(normalized, specialtyInput);
  }
  if (isShopSkinId(specialtyInput)) {
    return applyShopSkin(normalized, specialtyInput);
  }
  const spec = resolveAscensionSpecialty(specialtyInput);
  const out = {
    ...normalized,
    outfitColor: spec.primaryColor,
    outfitStyle: 'cyber',
    divineSpecialty: spec.id
  };
  delete out.secretSkin;
  delete out.omniscientSkin;
  delete out.battlePassTier;
  delete out.showcase;
  delete out.shopSkinId;
  return out;
}

export function isCreatorLouis(rawName) {
  return (
    String(rawName || '')
      .trim()
      .toLowerCase()
      .replace(/#\d+$/, '') === 'louis'
  );
}

export function normalizeSkin(rawSkin = {}) {
  const s = rawSkin && typeof rawSkin === 'object' ? rawSkin : {};
  const hexOk = (v, fb) => (/^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v) : fb);
  const out = {
    outfitColor: hexOk(s.outfitColor, DEFAULT_SKIN.outfitColor),
    outfitStyle: SKIN_OPTIONS.outfitStyles.some((o) => o.id === s.outfitStyle)
      ? s.outfitStyle
      : DEFAULT_SKIN.outfitStyle,
    hat: SKIN_OPTIONS.hats.some((h) => h.id === s.hat) ? s.hat : DEFAULT_SKIN.hat,
    skinTone: hexOk(s.skinTone, DEFAULT_SKIN.skinTone),
    pantsColor: hexOk(s.pantsColor, DEFAULT_SKIN.pantsColor)
  };
  if (s.creatorAura) {
    out.creatorAura = true;
  }
  if (isShopPetId(s.equippedPet)) {
    out.equippedPet = s.equippedPet;
  }
  if (isShopAccessoryId(s.equippedTrail)) {
    out.equippedTrail = s.equippedTrail;
  }
  if (s.omniscientSkin || isLouisOmniscientSkinId(s.divineSpecialty)) {
    out.divineSpecialty = LOUIS_OMNISCIENT_SKIN_ID;
    out.omniscientSkin = true;
  } else if (s.secretSkin || isUltimateSecretSkinId(s.divineSpecialty)) {
    out.divineSpecialty = ULTIMATE_SECRET_SKIN_ID;
    out.secretSkin = true;
  } else if (s.divineSpecialty) {
    out.divineSpecialty = resolveAscensionSpecialty(s.divineSpecialty).id;
  } else {
    const bpSpec = getBattlePassTierSpec(s.battlePassTier ?? s.vipPassId);
    if (bpSpec) {
      out.battlePassTier = bpSpec.tier;
      out.showcase = cloneShowcase(bpSpec.showcase);
    } else if (isShopSkinId(s.shopSkinId || s.equippedSkin)) {
      const shopSpec = getShopSkinById(s.shopSkinId || s.equippedSkin);
      out.shopSkinId = shopSpec.id;
      out.outfitColor = shopSpec.outfitColor || out.outfitColor;
      out.pantsColor = shopSpec.pantsColor || out.pantsColor;
    } else if (s.showcase && typeof s.showcase === 'object') {
      const cleanShowcase = cloneShowcase(s.showcase);
      if (cleanShowcase) {
        out.showcase = cleanShowcase;
      }
    }
  }
  return out;
}

function createThemeMaterials(skin, showcase = null) {
  const theme = showcase?.materialTheme || null;
  if (theme === 'matrix') {
    return {
      torsoMat: new THREE.MeshStandardMaterial({ color: '#08100c', roughness: 0.82, metalness: 0.2 }),
      pantsMat: new THREE.MeshStandardMaterial({ color: '#050a07', roughness: 0.85, metalness: 0.15 }),
      shoeMat: new THREE.MeshStandardMaterial({ color: '#022c22', roughness: 0.5, emissive: '#16a34a', emissiveIntensity: 0.45 }),
      skinMat: new THREE.MeshStandardMaterial({ color: skin.skinTone, roughness: 0.72 }),
      hairMat: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.8 }),
      trimMat: new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.85, roughness: 0.25 }),
      trimColor: '#22c55e'
    };
  }
  if (theme === 'gold24k') {
    return {
      torsoMat: new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.15, emissive: '#78350f', emissiveIntensity: 0.2 }),
      pantsMat: new THREE.MeshStandardMaterial({ color: '#1e1b4b', metalness: 0.45, roughness: 0.45 }),
      shoeMat: new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.15 }),
      skinMat: new THREE.MeshStandardMaterial({ color: skin.skinTone, roughness: 0.68 }),
      hairMat: new THREE.MeshStandardMaterial({ color: '#292524', roughness: 0.8 }),
      trimMat: new THREE.MeshStandardMaterial({ color: '#fef08a', metalness: 0.9, roughness: 0.15, emissive: '#f59e0b', emissiveIntensity: 1.2 }),
      trimColor: '#fde047'
    };
  }
  if (theme === 'chrome_rgb') {
    return {
      torsoMat: new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.14 }),
      pantsMat: new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6, roughness: 0.32 }),
      shoeMat: new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8, roughness: 0.22 }),
      skinMat: new THREE.MeshStandardMaterial({ color: skin.skinTone, roughness: 0.7 }),
      hairMat: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.75 }),
      trimMat: new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.7, roughness: 0.2 }),
      trimColor: '#22d3ee',
      rgbCycle: true
    };
  }
  if (theme === 'carbon_neon') {
    return {
      torsoMat: new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.72, roughness: 0.34 }),
      pantsMat: new THREE.MeshStandardMaterial({ color: '#090d16', metalness: 0.58, roughness: 0.4 }),
      shoeMat: new THREE.MeshStandardMaterial({ color: '#052e16', metalness: 0.6, roughness: 0.3, emissive: '#10b981', emissiveIntensity: 0.4 }),
      skinMat: new THREE.MeshStandardMaterial({ color: skin.skinTone, roughness: 0.7 }),
      hairMat: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.8 }),
      trimMat: new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#4ade80', emissiveIntensity: 1.85, roughness: 0.2 }),
      trimColor: '#4ade80'
    };
  }
  if (theme === 'diamond') {
    return {
      torsoMat: new THREE.MeshStandardMaterial({
        color: '#67e8f9',
        metalness: 0.78,
        roughness: 0.08,
        emissive: '#0891b2',
        emissiveIntensity: 0.65,
        flatShading: true
      }),
      pantsMat: new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        metalness: 0.75,
        roughness: 0.1,
        emissive: '#0e7490',
        emissiveIntensity: 0.5,
        flatShading: true
      }),
      shoeMat: new THREE.MeshStandardMaterial({
        color: '#cffafe',
        metalness: 0.85,
        roughness: 0.1,
        emissive: '#22d3ee',
        emissiveIntensity: 0.65,
        flatShading: true
      }),
      skinMat: new THREE.MeshStandardMaterial({
        color: '#a5f3fc',
        metalness: 0.62,
        roughness: 0.12,
        emissive: '#06b6d4',
        emissiveIntensity: 0.35,
        flatShading: true
      }),
      hairMat: new THREE.MeshStandardMaterial({
        color: '#ecfeff',
        metalness: 0.88,
        roughness: 0.08,
        emissive: '#38bdf8',
        emissiveIntensity: 0.75,
        flatShading: true
      }),
      trimMat: new THREE.MeshStandardMaterial({
        color: '#e0f2fe',
        emissive: '#22d3ee',
        emissiveIntensity: 2.0,
        roughness: 0.1,
        flatShading: true
      }),
      trimColor: '#22d3ee'
    };
  }
  if (theme === 'cyber_gold') {
    return {
      torsoMat: new THREE.MeshStandardMaterial({ color: '#17153b', metalness: 0.75, roughness: 0.24, emissive: '#312e81', emissiveIntensity: 0.35 }),
      pantsMat: new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.55, roughness: 0.35 }),
      shoeMat: new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.15 }),
      skinMat: new THREE.MeshStandardMaterial({ color: skin.skinTone, roughness: 0.68 }),
      hairMat: new THREE.MeshStandardMaterial({ color: '#1e1b4b', roughness: 0.75 }),
      trimMat: new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.15, emissive: '#f59e0b', emissiveIntensity: 1.55 }),
      trimColor: '#fbbf24'
    };
  }
  if (skin.omniscientSkin || isLouisOmniscientSkinId(skin.divineSpecialty)) {
    const oSpec = LOUIS_OMNISCIENT_SKIN;
    return {
      torsoMat: new THREE.MeshStandardMaterial({
        color: oSpec.armorColor,
        metalness: 0.95,
        roughness: 0.09,
        emissive: '#1e3a8a',
        emissiveIntensity: 0.42
      }),
      pantsMat: new THREE.MeshStandardMaterial({
        color: oSpec.pantsColor,
        metalness: 0.86,
        roughness: 0.16,
        emissive: '#0369a1',
        emissiveIntensity: 0.28
      }),
      shoeMat: new THREE.MeshStandardMaterial({
        color: oSpec.primaryColor,
        metalness: 0.94,
        roughness: 0.1,
        emissive: '#f59e0b',
        emissiveIntensity: 0.68
      }),
      skinMat: new THREE.MeshStandardMaterial({
        color: '#070b18',
        metalness: 0.72,
        roughness: 0.24,
        emissive: '#0c4a6e',
        emissiveIntensity: 0.35
      }),
      hairMat: new THREE.MeshStandardMaterial({
        color: oSpec.tertiaryColor,
        metalness: 0.9,
        roughness: 0.12,
        emissive: oSpec.secondaryColor,
        emissiveIntensity: 0.75
      }),
      trimMat: new THREE.MeshStandardMaterial({
        color: oSpec.primaryColor,
        metalness: 0.96,
        roughness: 0.08,
        emissive: '#f59e0b',
        emissiveIntensity: 2.25
      }),
      trimColor: oSpec.primaryColor,
      isLouisOmniscient: true
    };
  }
  if (skin.secretSkin || isUltimateSecretSkinId(skin.divineSpecialty)) {
    const uSpec = ULTIMATE_SECRET_SKIN;
    return {
      torsoMat: new THREE.MeshStandardMaterial({
        color: uSpec.armorColor,
        metalness: 0.94,
        roughness: 0.1,
        emissive: '#4c1d95',
        emissiveIntensity: 0.55
      }),
      pantsMat: new THREE.MeshStandardMaterial({
        color: uSpec.pantsColor,
        metalness: 0.85,
        roughness: 0.18,
        emissive: '#0e7490',
        emissiveIntensity: 0.35
      }),
      shoeMat: new THREE.MeshStandardMaterial({
        color: uSpec.secondaryColor,
        metalness: 0.92,
        roughness: 0.12,
        emissive: uSpec.primaryColor,
        emissiveIntensity: 0.75
      }),
      skinMat: new THREE.MeshStandardMaterial({
        color: skin.skinTone,
        roughness: 0.58,
        metalness: 0.15
      }),
      hairMat: new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        metalness: 0.88,
        roughness: 0.12,
        emissive: uSpec.crownColor,
        emissiveIntensity: 0.65
      }),
      trimMat: new THREE.MeshStandardMaterial({
        color: uSpec.primaryColor,
        metalness: 0.95,
        roughness: 0.08,
        emissive: uSpec.secondaryColor,
        emissiveIntensity: 2.35
      }),
      trimColor: uSpec.primaryColor,
      rgbCycle: true,
      isSecretUltimate: true
    };
  }
  if (skin.divineSpecialty) {
    const spec = resolveAscensionSpecialty(skin.divineSpecialty);
    return {
      torsoMat: new THREE.MeshStandardMaterial({
        color: spec.armorColor,
        metalness: 0.86,
        roughness: 0.18,
        emissive: spec.primaryColor,
        emissiveIntensity: 0.38
      }),
      pantsMat: new THREE.MeshStandardMaterial({
        color: spec.pantsColor || '#090d16',
        metalness: 0.72,
        roughness: 0.25,
        emissive: spec.secondaryColor,
        emissiveIntensity: 0.22
      }),
      shoeMat: new THREE.MeshStandardMaterial({
        color: spec.primaryColor,
        metalness: 0.88,
        roughness: 0.15,
        emissive: spec.secondaryColor,
        emissiveIntensity: 0.55
      }),
      skinMat: new THREE.MeshStandardMaterial({ color: skin.skinTone, roughness: 0.68 }),
      hairMat: new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        metalness: 0.75,
        roughness: 0.2,
        emissive: spec.crownColor,
        emissiveIntensity: 0.45
      }),
      trimMat: new THREE.MeshStandardMaterial({
        color: spec.primaryColor,
        metalness: 0.9,
        roughness: 0.12,
        emissive: spec.emissiveColor,
        emissiveIntensity: 2.1
      }),
      trimColor: spec.primaryColor,
      divineSpec: spec
    };
  }
  if (skin.shopSkinId && isShopSkinId(skin.shopSkinId)) {
    const shopSpec = getShopSkinById(skin.shopSkinId);
    const isGold = shopSpec.id === 'shop_overclocked_gold';
    const isCopper = shopSpec.id === 'shop_steampunk_copper';
    const isSamurai = shopSpec.id === 'shop_cyber_samurai';
    return {
      torsoMat: new THREE.MeshStandardMaterial({
        color: shopSpec.outfitColor,
        metalness: isGold ? 0.9 : isCopper || isSamurai ? 0.72 : 0.45,
        roughness: isGold ? 0.16 : 0.35,
        emissive: shopSpec.emissiveColor || shopSpec.accentColor,
        emissiveIntensity: isGold ? 0.32 : 0.18
      }),
      pantsMat: new THREE.MeshStandardMaterial({
        color: shopSpec.pantsColor,
        metalness: 0.42,
        roughness: 0.45
      }),
      shoeMat: new THREE.MeshStandardMaterial({
        color: shopSpec.accentColor,
        metalness: 0.75,
        roughness: 0.25,
        emissive: shopSpec.emissiveColor || shopSpec.accentColor,
        emissiveIntensity: 0.35
      }),
      skinMat: new THREE.MeshStandardMaterial({ color: skin.skinTone, roughness: 0.7 }),
      hairMat: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.75 }),
      trimMat: new THREE.MeshStandardMaterial({
        color: shopSpec.accentColor,
        metalness: 0.85,
        roughness: 0.18,
        emissive: shopSpec.emissiveColor || shopSpec.accentColor,
        emissiveIntensity: 1.4
      }),
      trimColor: shopSpec.accentColor,
      shopSkinSpec: shopSpec
    };
  }
  return {
    torsoMat: new THREE.MeshStandardMaterial({ color: skin.outfitColor, roughness: 0.55 }),
    pantsMat: new THREE.MeshStandardMaterial({ color: skin.pantsColor, roughness: 0.72 }),
    shoeMat: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.65 }),
    skinMat: new THREE.MeshStandardMaterial({ color: skin.skinTone, roughness: 0.72 }),
    hairMat: new THREE.MeshStandardMaterial({ color: '#292524', roughness: 0.85 }),
    trimMat: null,
    trimColor: skin.outfitColor
  };
}

export function buildStudentAvatarMesh(rawSkin = {}) {
  const skin = normalizeSkin(rawSkin);
  const showcase = skin.showcase || (rawSkin && typeof rawSkin === 'object' ? rawSkin.showcase || null : null);
  const accessories = new Set(Array.isArray(showcase?.accessories) ? showcase.accessories : []);
  const mats = createThemeMaterials(skin, showcase);
  const { torsoMat, pantsMat, shoeMat, skinMat, hairMat, trimMat } = mats;
  const group = new THREE.Group();
  const updaters = [];

  const makeLeg = (xOffset) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.72, 0);
    const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.18), pantsMat);
    legMesh.position.set(0, -0.34, 0);
    legMesh.castShadow = true;
    pivot.add(legMesh);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.25), shoeMat);
    shoe.position.set(0, -0.675, 0.03);
    pivot.add(shoe);
    if (trimMat) {
      const bootBand = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.025, 0.26), trimMat);
      bootBand.position.set(0, -0.625, 0.03);
      pivot.add(bootBand);
    }
    group.add(pivot);
    return pivot;
  };

  const leftLeg = makeLeg(-0.12);
  const rightLeg = makeLeg(0.12);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.28), torsoMat);
  torso.position.y = 1.06;
  torso.castShadow = true;
  group.add(torso);

  if (trimMat) {
    [-0.19, 0.19].forEach((sx) => {
      const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.64, 0.305), trimMat);
      chestStripe.position.set(sx, 1.06, 0);
      group.add(chestStripe);
    });
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.055, 0.3), trimMat);
    belt.position.set(0, 0.75, 0);
    group.add(belt);
    const reactor = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), trimMat);
    reactor.position.set(0, 1.16, 0.155);
    group.add(reactor);

    if (showcase?.materialTheme === 'diamond' || showcase?.materialTheme === 'cyber_gold') {
      [-0.31, 0.31].forEach((px) => {
        const pauldron = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.14, 0),
          showcase.materialTheme === 'diamond' ? torsoMat : trimMat
        );
        pauldron.scale.set(1.15, 0.68, 1.25);
        pauldron.position.set(px, 1.38, 0);
        group.add(pauldron);
      });
    }
  } else if (skin.outfitStyle === 'blouse') {
    const lapel = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.62, 0.3),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 })
    );
    lapel.position.set(0, 1.07, 0);
    group.add(lapel);
  } else if (skin.outfitStyle === 'hoodie') {
    const pocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.18, 0.04),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.7 })
    );
    pocket.position.set(0, 0.9, 0.15);
    group.add(pocket);
  } else if (skin.outfitStyle === 'cyber') {
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.12, 0.04),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    core.position.set(0, 1.15, 0.15);
    group.add(core);
  }

  if (mats.rgbCycle && trimMat) {
    updaters.push((t) => {
      const h = (t * 0.25) % 1;
      trimMat.color.setHSL(h, 0.95, 0.58);
      trimMat.emissive.setHSL(h, 0.95, 0.55);
    });
  }

  const makeArm = (xOffset) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 1.34, 0);
    const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.16), torsoMat);
    armMesh.position.set(0, -0.26, 0);
    armMesh.castShadow = true;
    pivot.add(armMesh);
    if (trimMat) {
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.04, 0.175), trimMat);
      cuff.position.set(0, -0.49, 0);
      pivot.add(cuff);
    }
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.14), skinMat);
    hand.position.set(0, -0.58, 0);
    pivot.add(hand);
    group.add(pivot);
    return pivot;
  };

  const leftArm = makeArm(-0.32);
  const rightArm = makeArm(0.32);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.58, 0);
  group.add(headGroup);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.34), skinMat);
  head.position.y = 0.01;
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.36), hairMat);
  hair.position.set(0, 0.17, -0.01);
  headGroup.add(hair);

  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });
  [-0.07, 0.07].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), eyeMat);
    eye.position.set(ex, 0.03, 0.175);
    headGroup.add(eye);
  });

  const baseHatGroup = new THREE.Group();
  baseHatGroup.name = 'avatar-base-hat';
  headGroup.add(baseHatGroup);

  if (accessories.has('vr_gold')) {
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      metalness: 0.9,
      roughness: 0.15,
      emissive: '#78350f',
      emissiveIntensity: 0.2
    });
    const vrScreenMat = new THREE.MeshStandardMaterial({
      color: '#67e8f9',
      emissive: '#22d3ee',
      emissiveIntensity: 1.9,
      roughness: 0.12
    });
    const vrBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.16), goldMat);
    vrBody.position.set(0, 0.04, 0.18);
    baseHatGroup.add(vrBody);
    const vrScreen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.085, 0.02), vrScreenMat);
    vrScreen.position.set(0, 0.04, 0.258);
    baseHatGroup.add(vrScreen);
    const sideBand = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.055, 0.38), goldMat);
    sideBand.position.set(0, 0.05, -0.01);
    baseHatGroup.add(sideBand);
    const topStrap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.36), goldMat);
    topStrap.position.set(0, 0.14, -0.01);
    baseHatGroup.add(topStrap);
  } else if (accessories.has('cyber_visor')) {
    const visorColor = showcase?.visorColor || mats.trimColor || '#22d3ee';
    const frameMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.22 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: visorColor,
      emissive: visorColor,
      emissiveIntensity: 2.1,
      roughness: 0.12
    });
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.095, 0.12), glowMat);
    visor.position.set(0, 0.035, 0.165);
    baseHatGroup.add(visor);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.032, 0.28), frameMat);
    bridge.position.set(0, 0.085, 0.07);
    baseHatGroup.add(bridge);
    [-0.195, 0.195].forEach((ax) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 10), frameMat);
      pod.rotation.z = Math.PI / 2;
      pod.position.set(ax, 0.05, 0);
      baseHatGroup.add(pod);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.24, 8), frameMat);
      ant.position.set(ax * 1.06, 0.19, -0.02);
      baseHatGroup.add(ant);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), glowMat);
      tip.position.set(ax * 1.06, 0.31, -0.02);
      baseHatGroup.add(tip);
    });
  } else if (skin.hat === 'glasses') {
    const gMat = new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.4 });
    [-0.075, 0.075].forEach((gx) => {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.03), gMat);
      lens.position.set(gx, 0.03, 0.18);
      baseHatGroup.add(lens);
    });
  } else if (skin.hat === 'cap') {
    const capMat = new THREE.MeshStandardMaterial({ color: skin.outfitColor, roughness: 0.5 });
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.14, 0.37), capMat);
    crown.position.set(0, 0.19, 0);
    baseHatGroup.add(crown);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.2), capMat);
    visor.position.set(0, 0.14, 0.22);
    baseHatGroup.add(visor);
  } else if (skin.hat === 'headset') {
    const bandMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 });
    const earMat = new THREE.MeshStandardMaterial({ color: skin.outfitColor, roughness: 0.4 });
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.08), bandMat);
    band.position.set(0, 0.23, 0);
    baseHatGroup.add(band);
    [-0.2, 0.2].forEach((hx) => {
      const cup = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.16), earMat);
      cup.position.set(hx, 0.03, 0);
      baseHatGroup.add(cup);
    });
  }

  if (accessories.has('royal_crown')) {
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.39, 0);
    const crownGold = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      metalness: 0.9,
      roughness: 0.15,
      emissive: '#b45309',
      emissiveIntensity: 0.35
    });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.09, 8, 1, true), crownGold);
    band.material.side = THREE.DoubleSide;
    crownGroup.add(band);
    const gemColors = ['#f43f5e', '#22d3ee', '#10b981', '#a855f7', '#fb7185', '#38bdf8'];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rx = Math.cos(a) * 0.2;
      const rz = Math.sin(a) * 0.2;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 4), crownGold);
      spire.position.set(rx, 0.1, rz);
      crownGroup.add(spire);
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.032, 0),
        new THREE.MeshStandardMaterial({
          color: gemColors[i],
          emissive: gemColors[i],
          emissiveIntensity: 1.9,
          roughness: 0.1
        })
      );
      gem.position.set(rx * 1.04, 0.17, rz * 1.04);
      crownGroup.add(gem);
    }
    headGroup.add(crownGroup);
    updaters.push((t) => {
      crownGroup.position.y = 0.4 + Math.sin(t * 2.8) * 0.035;
      crownGroup.rotation.y = t * 1.1;
    });
  }

  if (accessories.has('gold_halo')) {
    const haloMat = new THREE.MeshStandardMaterial({
      color: '#fef08a',
      metalness: 0.9,
      roughness: 0.15,
      emissive: '#fbbf24',
      emissiveIntensity: 1.85
    });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.028, 10, 32), haloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, 0.4, 0);
    headGroup.add(halo);
    updaters.push((t) => {
      halo.position.y = 0.4 + Math.sin(t * 2.5) * 0.03;
      halo.rotation.y = t * 0.8;
    });
  }

  if (accessories.has('jetpack_rgb')) {
    const packGroup = new THREE.Group();
    packGroup.position.set(0, 1.12, -0.21);
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.85, roughness: 0.22 });
    const rgbMat = new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: '#22d3ee',
      emissiveIntensity: 2.0,
      roughness: 0.15
    });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.14), bodyMat);
    packGroup.add(chassis);
    const flames = [];
    [-0.12, 0.12].forEach((tx) => {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.42, 12), bodyMat);
      tank.position.set(tx, -0.02, -0.03);
      packGroup.add(tank);
      const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.025), rgbMat);
      ledBar.position.set(tx, 0.02, -0.102);
      packGroup.add(ledBar);
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.08, 10), bodyMat);
      nozzle.position.set(tx, -0.26, -0.03);
      packGroup.add(nozzle);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.055, 0.24, 10),
        new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.85 })
      );
      flame.rotation.x = Math.PI;
      flame.position.set(tx, -0.4, -0.03);
      packGroup.add(flame);
      flames.push(flame);
    });
    group.add(packGroup);
    updaters.push((t) => {
      const h = (t * 0.35) % 1;
      rgbMat.color.setHSL(h, 0.95, 0.6);
      rgbMat.emissive.setHSL(h, 0.95, 0.55);
      flames.forEach((f, idx) => {
        const s = 0.85 + Math.sin(t * 24 + idx * 2) * 0.22;
        f.scale.set(1, s, 1);
        f.material.color.setHSL((h + 0.12) % 1, 0.95, 0.65);
      });
    });
  }

  if (accessories.has('rtx_fans')) {
    const rtxGroup = new THREE.Group();
    rtxGroup.position.set(0, 1.12, -0.21);
    const shroudMat = new THREE.MeshStandardMaterial({ color: '#090d16', metalness: 0.85, roughness: 0.2 });
    const greenMat = new THREE.MeshStandardMaterial({
      color: '#4ade80',
      emissive: '#22c55e',
      emissiveIntensity: 2.0,
      roughness: 0.15
    });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.12), shroudMat);
    rtxGroup.add(slab);
    const topStrip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.13), greenMat);
    topStrip.position.set(0, 0.2, 0);
    rtxGroup.add(topStrip);
    const rotors = [];
    [0.1, -0.1].forEach((fy) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.015, 8, 20), greenMat);
      ring.position.set(0, fy, -0.068);
      rtxGroup.add(ring);
      const rotor = new THREE.Group();
      rotor.position.set(0, fy, -0.065);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.012), greenMat);
        blade.rotation.z = (b / 3) * Math.PI;
        rotor.add(blade);
      }
      rtxGroup.add(rotor);
      rotors.push(rotor);
    });
    group.add(rtxGroup);
    updaters.push((t) => {
      rotors.forEach((r, idx) => {
        r.rotation.z = t * (idx === 0 ? 11 : -11);
      });
    });
  }

  if (accessories.has('vip_badge')) {
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      metalness: 0.9,
      roughness: 0.15,
      emissive: '#b45309',
      emissiveIntensity: 0.3
    });
    const ledMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 2.0 });
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.03), goldMat);
    badge.position.set(-0.14, 1.22, 0.155);
    group.add(badge);
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.036), ledMat);
    chip.position.set(-0.14, 1.24, 0.157);
    group.add(chip);
    const keyGroup = new THREE.Group();
    keyGroup.position.set(-0.56, 1.42, 0.12);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 8, 18), goldMat);
    keyGroup.add(bow);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.025), goldMat);
    shaft.position.set(0, -0.17, 0);
    keyGroup.add(shaft);
    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.025), goldMat);
    tooth1.position.set(0.04, -0.22, 0);
    keyGroup.add(tooth1);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.025, 0.025), goldMat);
    tooth2.position.set(0.045, -0.265, 0);
    keyGroup.add(tooth2);
    group.add(keyGroup);
    updaters.push((t) => {
      keyGroup.position.y = 1.42 + Math.sin(t * 2.4) * 0.06;
      keyGroup.rotation.y = t * 1.4;
    });
  }

  if (accessories.has('cisco_drone')) {
    const drone = new THREE.Group();
    drone.position.set(0.58, 1.68, 0.08);
    const ciscoBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.11, 0.2),
      new THREE.MeshStandardMaterial({ color: '#0c4a6e', metalness: 0.72, roughness: 0.25 })
    );
    drone.add(ciscoBody);
    const leds = [];
    const ledColors = ['#22c55e', '#22d3ee', '#fbbf24', '#22c55e'];
    for (let i = 0; i < 4; i++) {
      const lMat = new THREE.MeshBasicMaterial({ color: ledColors[i] });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.026, 0.02), lMat);
      led.position.set(-0.08 + i * 0.052, 0.015, 0.105);
      drone.add(led);
      leds.push(led);
    }
    const ant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.01, 0.14, 6),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.8 })
    );
    ant.position.set(0.09, 0.12, -0.05);
    drone.add(ant);
    const hoverGlow = new THREE.Mesh(
      new THREE.RingGeometry(0.06, 0.11, 16),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide })
    );
    hoverGlow.rotation.x = Math.PI / 2;
    hoverGlow.position.set(0, -0.065, 0);
    drone.add(hoverGlow);
    group.add(drone);
    updaters.push((t) => {
      drone.position.x = 0.54 + Math.cos(t * 1.3) * 0.1;
      drone.position.y = 1.66 + Math.sin(t * 3.0) * 0.07;
      drone.position.z = 0.06 + Math.sin(t * 1.3) * 0.12;
      drone.rotation.y = Math.sin(t * 0.9) * 0.35;
      leds.forEach((led, idx) => {
        led.visible = Math.sin(t * 8 + idx * 1.7) > -0.25;
      });
    });
  }

  const particleKind = showcase?.particles || null;
  if (particleKind) {
    const pGroup = new THREE.Group();
    const specs = [];
    const count = 20;
    for (let i = 0; i < count; i++) {
      let geom;
      let color;
      if (particleKind === 'matrix') {
        geom = new THREE.BoxGeometry(0.042, 0.075, 0.042);
        color = i % 3 === 0 ? '#86efac' : '#22c55e';
      } else if (particleKind === 'lightning_cyan') {
        geom = new THREE.BoxGeometry(0.024, 0.15, 0.024);
        color = i % 2 === 0 ? '#67e8f9' : '#22d3ee';
      } else {
        geom = new THREE.OctahedronGeometry(0.036, 0);
        color = i % 2 === 0 ? '#fde047' : '#f59e0b';
      }
      const mesh = new THREE.Mesh(geom, new THREE.MeshBasicMaterial({ color }));
      pGroup.add(mesh);
      specs.push({
        mesh,
        angle: (i / count) * Math.PI * 2,
        radius: 0.48 + (i % 4) * 0.1,
        speed: 0.9 + (i % 5) * 0.25,
        yBase: 0.25 + ((i * 0.37) % 1.65),
        tilt: (i % 2 === 0 ? 1 : -1) * 0.45
      });
    }
    group.add(pGroup);
    updaters.push((t) => {
      for (const s of specs) {
        const a = s.angle + t * s.speed;
        const y =
          particleKind === 'matrix'
            ? 2.05 - ((s.yBase + t * 0.55) % 1.95)
            : 0.2 + ((s.yBase + t * 0.4) % 1.85);
        s.mesh.position.set(Math.cos(a) * s.radius, y, Math.sin(a) * s.radius);
        if (particleKind === 'lightning_cyan') {
          s.mesh.rotation.set(s.tilt, a, s.tilt);
        } else {
          s.mesh.rotation.y = t * 2.2;
          s.mesh.rotation.x = t * 1.4;
        }
      }
    });
  }

  const creatorAuraGroup = new THREE.Group();
  creatorAuraGroup.name = 'creator-golden-aura';
  creatorAuraGroup.visible = Boolean(rawSkin?.creatorAura);
  group.add(creatorAuraGroup);

  const auraGoldMat = new THREE.MeshStandardMaterial({
    color: '#fde047',
    emissive: '#fbbf24',
    emissiveIntensity: 2.1,
    metalness: 0.9,
    roughness: 0.12
  });
  const auraGlowMat = new THREE.MeshBasicMaterial({
    color: '#fef08a',
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide
  });

  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.025, 10, 36), auraGoldMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.04;
  creatorAuraGroup.add(baseRing);

  const innerFloorDisc = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.56, 28), auraGlowMat);
  innerFloorDisc.rotation.x = -Math.PI / 2;
  innerFloorDisc.position.y = 0.025;
  creatorAuraGroup.add(innerFloorDisc);

  const risingRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.018, 10, 32), auraGoldMat);
  risingRing.rotation.x = Math.PI / 2;
  risingRing.position.y = 0.95;
  creatorAuraGroup.add(risingRing);

  const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.024, 10, 28), auraGoldMat);
  crownHalo.rotation.x = Math.PI / 2;
  crownHalo.position.y = 2.02;
  creatorAuraGroup.add(crownHalo);

  const auraMotes = [];
  const moteGeom = new THREE.OctahedronGeometry(0.038, 0);
  for (let i = 0; i < 18; i++) {
    const moteMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? '#fde047' : '#fbbf24'
    });
    const mote = new THREE.Mesh(moteGeom, moteMat);
    creatorAuraGroup.add(mote);
    auraMotes.push({
      mesh: mote,
      angle: (i / 18) * Math.PI * 2,
      radius: 0.48 + (i % 3) * 0.11,
      speed: 1.5 + (i % 4) * 0.35,
      yOffset: (i / 18) * 1.85
    });
  }

  const creatorAuraLightMat = new THREE.MeshBasicMaterial({
    color: '#fbbf24',
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const creatorAuraLightMesh = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), creatorAuraLightMat);
  creatorAuraLightMesh.position.set(0, 1.15, 0);
  creatorAuraGroup.add(creatorAuraLightMesh);
  const auraLight = {
    get intensity() {
      return creatorAuraLightMat.opacity * 10;
    },
    set intensity(v) {
      creatorAuraLightMat.opacity = Math.max(0.05, Math.min(0.32, (Number(v) || 0) * 0.1));
    },
    color: creatorAuraLightMat.color
  };

  updaters.push((t) => {
    if (!creatorAuraGroup.visible) return;
    baseRing.rotation.z = t * 1.2;
    const pulse = 1 + Math.sin(t * 3.8) * 0.07;
    baseRing.scale.set(pulse, pulse, 1);
    innerFloorDisc.rotation.z = -t * 0.9;
    risingRing.position.y = 1.0 + Math.sin(t * 2.2) * 0.45;
    risingRing.rotation.z = -t * 1.6;
    crownHalo.position.y = 2.02 + Math.sin(t * 3.0) * 0.04;
    crownHalo.rotation.z = t * 1.8;
    auraLight.intensity = 1.35 + Math.sin(t * 4.5) * 0.4;
    for (const m of auraMotes) {
      const a = m.angle + t * m.speed;
      const y = 0.18 + ((m.yOffset + t * 0.55) % 1.85);
      m.mesh.position.set(Math.cos(a) * m.radius, y, Math.sin(a) * m.radius);
      m.mesh.rotation.y = t * 2.6;
      m.mesh.rotation.x = t * 1.9;
    }
  });

  const setCreatorAura = (enabled) => {
    creatorAuraGroup.visible = Boolean(enabled);
  };
  const hasCreatorAura = () => Boolean(creatorAuraGroup.visible);

  let currentOmniscientActive = Boolean(
    skin.omniscientSkin || isLouisOmniscientSkinId(skin.divineSpecialty)
  );
  let currentSecretActive =
    !currentOmniscientActive &&
    Boolean(skin.secretSkin || isUltimateSecretSkinId(skin.divineSpecialty));
  let currentDivineSpec =
    !currentOmniscientActive && !currentSecretActive && skin.divineSpecialty
      ? resolveAscensionSpecialty(skin.divineSpecialty)
      : null;

  const divineSkinGroup = new THREE.Group();
  divineSkinGroup.name = 'divine-ascension-skin';
  group.add(divineSkinGroup);

  const divineArmorGroup = new THREE.Group();
  divineArmorGroup.name = 'divine-holographic-armor';
  divineSkinGroup.add(divineArmorGroup);

  const divineAuraGroup = new THREE.Group();
  divineAuraGroup.name = 'divine-ascension-aura';
  divineSkinGroup.add(divineAuraGroup);

  const specialtyAccessoryGroup = new THREE.Group();
  specialtyAccessoryGroup.name = 'divine-specialty-accessories';
  divineSkinGroup.add(specialtyAccessoryGroup);

  const energyCrownGroup = new THREE.Group();
  energyCrownGroup.name = 'divine-energy-crown';
  energyCrownGroup.position.set(0, 0.42, 0);
  headGroup.add(energyCrownGroup);

  const divineVisorGroup = new THREE.Group();
  divineVisorGroup.name = 'divine-holo-visor';
  headGroup.add(divineVisorGroup);

  let divineDynamicState = null;

  const clearSubGroup = (grp) => {
    while (grp.children.length > 0) {
      const child = grp.children[0];
      grp.remove(child);
      disposeObject3D(child);
    }
  };

  const buildDivineVisuals = (spec) => {
    clearSubGroup(divineArmorGroup);
    clearSubGroup(divineAuraGroup);
    clearSubGroup(specialtyAccessoryGroup);
    clearSubGroup(energyCrownGroup);
    clearSubGroup(divineVisorGroup);
    divineDynamicState = null;

    if (!spec) {
      divineSkinGroup.visible = false;
      energyCrownGroup.visible = false;
      divineVisorGroup.visible = false;
      return;
    }

    divineSkinGroup.visible = true;
    energyCrownGroup.visible = true;
    divineVisorGroup.visible = true;

    torsoMat.color.set(spec.armorColor);
    torsoMat.metalness = 0.86;
    torsoMat.roughness = 0.18;
    torsoMat.emissive.set(spec.primaryColor);
    torsoMat.emissiveIntensity = 0.38;

    pantsMat.color.set(spec.pantsColor || '#090d16');
    pantsMat.metalness = 0.72;
    pantsMat.roughness = 0.24;
    pantsMat.emissive.set(spec.secondaryColor);
    pantsMat.emissiveIntensity = 0.22;

    shoeMat.color.set(spec.primaryColor);
    shoeMat.metalness = 0.88;
    shoeMat.roughness = 0.15;

    const primaryNeonMat = new THREE.MeshStandardMaterial({
      color: spec.primaryColor,
      emissive: spec.primaryColor,
      emissiveIntensity: 2.2,
      metalness: 0.88,
      roughness: 0.12
    });
    const secondaryNeonMat = new THREE.MeshStandardMaterial({
      color: spec.secondaryColor,
      emissive: spec.secondaryColor,
      emissiveIntensity: 2.1,
      metalness: 0.85,
      roughness: 0.14
    });
    const holoMat = new THREE.MeshBasicMaterial({
      color: spec.secondaryColor,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    });
    const goldDivineMat = new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#fbbf24',
      emissiveIntensity: 2.0,
      metalness: 0.92,
      roughness: 0.1
    });

    const chestPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.51, 0.44, 0.31),
      new THREE.MeshStandardMaterial({
        color: spec.armorColor,
        metalness: 0.9,
        roughness: 0.15,
        emissive: spec.primaryColor,
        emissiveIntensity: 0.45
      })
    );
    chestPlate.position.set(0, 1.14, 0);
    divineArmorGroup.add(chestPlate);

    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), secondaryNeonMat);
    chestCore.position.set(0, 1.15, 0.175);
    divineArmorGroup.add(chestCore);

    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.016, 8, 24), primaryNeonMat);
    coreRing.position.set(0, 1.15, 0.165);
    divineArmorGroup.add(coreRing);

    const pauldrons = [];
    [-0.32, 0.32].forEach((px, idx) => {
      const pGrp = new THREE.Group();
      pGrp.position.set(px, 1.38, 0);
      const mainPlate = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), primaryNeonMat);
      mainPlate.scale.set(1.2, 0.65, 1.3);
      pGrp.add(mainPlate);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.26), secondaryNeonMat);
      fin.position.set(idx === 0 ? -0.09 : 0.09, 0.08, -0.02);
      fin.rotation.z = idx === 0 ? 0.38 : -0.38;
      pGrp.add(fin);
      divineArmorGroup.add(pGrp);
      pauldrons.push(pGrp);
    });

    const wings = [];
    [-1, 1].forEach((side) => {
      const wingGrp = new THREE.Group();
      wingGrp.position.set(side * 0.18, 1.24, -0.17);
      for (let w = 0; w < 3; w++) {
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.46 - w * 0.08, 0.075, 0.022),
          w % 2 === 0 ? primaryNeonMat : secondaryNeonMat
        );
        blade.position.set(side * (0.24 - w * 0.03), 0.12 - w * 0.13, -0.02 * w);
        blade.rotation.z = side * (0.36 - w * 0.18);
        wingGrp.add(blade);
      }
      divineArmorGroup.add(wingGrp);
      wings.push({ grp: wingGrp, side });
    });

    const visorShield = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.1, 0.14), secondaryNeonMat);
    visorShield.position.set(0, 0.04, 0.165);
    divineVisorGroup.add(visorShield);

    const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 10, 28), goldDivineMat);
    crownRing.rotation.x = Math.PI / 2;
    energyCrownGroup.add(crownRing);

    const innerCrownRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.015, 8, 24), secondaryNeonMat);
    innerCrownRing.rotation.x = Math.PI / 2;
    innerCrownRing.position.y = 0.05;
    energyCrownGroup.add(innerCrownRing);

    const crownShards = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.045, 0),
        i % 2 === 0 ? primaryNeonMat : secondaryNeonMat
      );
      shard.scale.set(0.75, 1.85, 0.75);
      shard.position.set(Math.cos(a) * 0.24, 0.08, Math.sin(a) * 0.24);
      energyCrownGroup.add(shard);
      crownShards.push({ mesh: shard, baseAngle: a, idx: i });
    }

    const outerFloorRing = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.026, 10, 40), primaryNeonMat);
    outerFloorRing.rotation.x = Math.PI / 2;
    outerFloorRing.position.y = 0.035;
    divineAuraGroup.add(outerFloorRing);

    const innerHexRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 6), holoMat);
    innerHexRing.rotation.x = -Math.PI / 2;
    innerHexRing.position.y = 0.025;
    divineAuraGroup.add(innerHexRing);

    const orbitRingA = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.016, 8, 32), secondaryNeonMat);
    orbitRingA.position.y = 1.05;
    orbitRingA.rotation.x = 1.1;
    divineAuraGroup.add(orbitRingA);

    const orbitRingB = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.016, 8, 32), goldDivineMat);
    orbitRingB.position.y = 1.05;
    orbitRingB.rotation.y = 1.1;
    divineAuraGroup.add(orbitRingB);

    const divineMotes = [];
    const moteGeo = new THREE.OctahedronGeometry(0.042, 0);
    for (let i = 0; i < 20; i++) {
      const mMesh = new THREE.Mesh(
        moteGeo,
        i % 3 === 0 ? goldDivineMat : i % 2 === 0 ? primaryNeonMat : secondaryNeonMat
      );
      divineAuraGroup.add(mMesh);
      divineMotes.push({
        mesh: mMesh,
        angle: (i / 20) * Math.PI * 2,
        radius: 0.52 + (i % 4) * 0.1,
        speed: 1.7 + (i % 4) * 0.35,
        yBase: (i / 20) * 2.1
      });
    }

    const divineGlowMat = new THREE.MeshBasicMaterial({
      color: spec.primaryColor,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const divineGlowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.74, 12, 10), divineGlowMat);
    divineGlowMesh.position.set(0, 1.25, 0);
    divineAuraGroup.add(divineGlowMesh);
    const divineLight = {
      get intensity() {
        return divineGlowMat.opacity * 10;
      },
      set intensity(v) {
        divineGlowMat.opacity = Math.max(0.05, Math.min(0.34, (Number(v) || 0) * 0.095));
      },
      color: divineGlowMat.color
    };

    const specialtyOrbiters = [];

    if (spec.id === 'cyber') {
      const shieldGrp = new THREE.Group();
      const hexShield = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 6), holoMat);
      hexShield.rotation.x = Math.PI / 2;
      shieldGrp.add(hexShield);
      const shieldBorder = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 8, 6), primaryNeonMat);
      shieldGrp.add(shieldBorder);
      const lockCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), goldDivineMat);
      shieldGrp.add(lockCore);
      specialtyAccessoryGroup.add(shieldGrp);
      specialtyOrbiters.push({ grp: shieldGrp, radius: 0.68, y: 1.22, speed: 1.6, phase: 0 });

      const pentestDrone = new THREE.Group();
      const droneCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), secondaryNeonMat);
      pentestDrone.add(droneCore);
      const scanCone = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.28, 8),
        new THREE.MeshBasicMaterial({ color: spec.primaryColor, transparent: true, opacity: 0.45 })
      );
      scanCone.position.y = -0.18;
      pentestDrone.add(scanCone);
      specialtyAccessoryGroup.add(pentestDrone);
      specialtyOrbiters.push({ grp: pentestDrone, radius: 0.68, y: 1.55, speed: 1.6, phase: Math.PI });
    } else if (spec.id === 'reseaux') {
      const switchDrone = new THREE.Group();
      const chassis = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.11, 0.22),
        new THREE.MeshStandardMaterial({ color: '#082f49', metalness: 0.85, roughness: 0.2 })
      );
      switchDrone.add(chassis);
      for (let p = 0; p < 5; p++) {
        const portLed = new THREE.Mesh(
          new THREE.BoxGeometry(0.035, 0.028, 0.02),
          p % 2 === 0 ? secondaryNeonMat : goldDivineMat
        );
        portLed.position.set(-0.1 + p * 0.05, 0.015, 0.115);
        switchDrone.add(portLed);
      }
      specialtyAccessoryGroup.add(switchDrone);
      specialtyOrbiters.push({ grp: switchDrone, radius: 0.66, y: 1.48, speed: 1.45, phase: 0 });

      const fiberNode = new THREE.Group();
      const fiberRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 8, 24), primaryNeonMat);
      fiberNode.add(fiberRing);
      const packetSphere = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), secondaryNeonMat);
      fiberNode.add(packetSphere);
      specialtyAccessoryGroup.add(fiberNode);
      specialtyOrbiters.push({ grp: fiberNode, radius: 0.66, y: 1.15, speed: 1.45, phase: Math.PI });
    } else if (spec.id === 'electronique') {
      [-0.22, 0.22].forEach((tx) => {
        const coilGrp = new THREE.Group();
        coilGrp.position.set(tx, 1.38, -0.22);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.048, 0.42, 12), goldDivineMat);
        coilGrp.add(shaft);
        for (let r = 0; r < 3; r++) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075 - r * 0.01, 0.014, 8, 18), primaryNeonMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = -0.08 + r * 0.11;
          coilGrp.add(ring);
        }
        const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), secondaryNeonMat);
        spark.position.y = 0.26;
        coilGrp.add(spark);
        specialtyAccessoryGroup.add(coilGrp);
      });

      const solderRelic = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10), goldDivineMat);
      solderRelic.add(handle);
      const hotTip = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.14, 10), secondaryNeonMat);
      hotTip.position.y = 0.19;
      solderRelic.add(hotTip);
      specialtyAccessoryGroup.add(solderRelic);
      specialtyOrbiters.push({ grp: solderRelic, radius: 0.66, y: 1.36, speed: 1.7, phase: 0 });
    } else if (spec.id === 'audiovisuel') {
      const eqPack = new THREE.Group();
      eqPack.position.set(0, 1.16, -0.21);
      const eqFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.36, 0.1),
        new THREE.MeshStandardMaterial({ color: '#2e0824', metalness: 0.85, roughness: 0.2 })
      );
      eqPack.add(eqFrame);
      for (let b = 0; b < 5; b++) {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.042, 0.16 + (b % 3) * 0.06, 0.03),
          b % 2 === 0 ? primaryNeonMat : secondaryNeonMat
        );
        bar.position.set(-0.13 + b * 0.065, 0, -0.06);
        eqPack.add(bar);
      }
      specialtyAccessoryGroup.add(eqPack);

      [-1, 1].forEach((side, idx) => {
        const spotDrone = new THREE.Group();
        const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 20), goldDivineMat);
        spotDrone.add(yoke);
        const lamp = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065, 0.08, 0.16, 12),
          new THREE.MeshStandardMaterial({ color: '#1f0718', metalness: 0.88, roughness: 0.18 })
        );
        lamp.rotation.x = Math.PI / 2;
        spotDrone.add(lamp);
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), idx === 0 ? primaryNeonMat : secondaryNeonMat);
        lens.position.z = 0.08;
        spotDrone.add(lens);
        const beamCone = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 0.36, 12, 1, true),
          new THREE.MeshBasicMaterial({
            color: idx === 0 ? spec.primaryColor : spec.secondaryColor,
            transparent: true,
            opacity: 0.32,
            side: THREE.DoubleSide
          })
        );
        beamCone.rotation.x = -Math.PI / 2;
        beamCone.position.z = 0.26;
        spotDrone.add(beamCone);
        specialtyAccessoryGroup.add(spotDrone);
        specialtyOrbiters.push({
          grp: spotDrone,
          radius: 0.68,
          y: 1.48 - idx * 0.14,
          speed: 1.5,
          phase: side < 0 ? 0 : Math.PI
        });
      });
    } else {
      const rackPack = new THREE.Group();
      rackPack.position.set(0, 1.16, -0.21);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, 0.11, 0.12),
          new THREE.MeshStandardMaterial({ color: '#1e1b4b', metalness: 0.85, roughness: 0.2 })
        );
        blade.position.y = -0.14 + b * 0.14;
        rackPack.add(blade);
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(0.34, 0.025, 0.02),
          b % 2 === 0 ? secondaryNeonMat : primaryNeonMat
        );
        strip.position.set(0, -0.14 + b * 0.14, -0.065);
        rackPack.add(strip);
      }
      specialtyAccessoryGroup.add(rackPack);

      const kernelCube = new THREE.Group();
      const outerCube = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.18, 0.18),
        new THREE.MeshBasicMaterial({ color: spec.secondaryColor, wireframe: true })
      );
      kernelCube.add(outerCube);
      const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), primaryNeonMat);
      kernelCube.add(innerCore);
      specialtyAccessoryGroup.add(kernelCube);
      specialtyOrbiters.push({ grp: kernelCube, radius: 0.68, y: 1.42, speed: 1.55, phase: 0 });
    }

    divineDynamicState = {
      chestCore,
      coreRing,
      pauldrons,
      wings,
      crownRing,
      innerCrownRing,
      crownShards,
      outerFloorRing,
      innerHexRing,
      orbitRingA,
      orbitRingB,
      divineMotes,
      divineLight,
      specialtyOrbiters
    };
  };

  buildDivineVisuals(currentDivineSpec);

  const secretSkinGroup = new THREE.Group();
  secretSkinGroup.name = 'secret-ultimate-skin';
  group.add(secretSkinGroup);

  const cosmicArmorGroup = new THREE.Group();
  cosmicArmorGroup.name = 'secret-cosmic-armor';
  secretSkinGroup.add(cosmicArmorGroup);

  const cosmicWingsGroup = new THREE.Group();
  cosmicWingsGroup.name = 'secret-holographic-wings';
  secretSkinGroup.add(cosmicWingsGroup);

  const quantumRingsGroup = new THREE.Group();
  quantumRingsGroup.name = 'secret-quantum-orbital-rings';
  secretSkinGroup.add(quantumRingsGroup);

  const particleTrailGroup = new THREE.Group();
  particleTrailGroup.name = 'secret-cosmic-particle-trail';
  secretSkinGroup.add(particleTrailGroup);

  const cosmicHaloGroup = new THREE.Group();
  cosmicHaloGroup.name = 'secret-celestial-halo';
  cosmicHaloGroup.position.set(0, 0.44, 0);
  headGroup.add(cosmicHaloGroup);

  const cosmicVisorGroup = new THREE.Group();
  cosmicVisorGroup.name = 'secret-quantum-visor';
  headGroup.add(cosmicVisorGroup);

  let secretDynamicState = null;

  const buildSecretUltimateVisuals = (enabled) => {
    clearSubGroup(cosmicArmorGroup);
    clearSubGroup(cosmicWingsGroup);
    clearSubGroup(quantumRingsGroup);
    clearSubGroup(particleTrailGroup);
    clearSubGroup(cosmicHaloGroup);
    clearSubGroup(cosmicVisorGroup);
    secretDynamicState = null;

    if (!enabled) {
      secretSkinGroup.visible = false;
      cosmicHaloGroup.visible = false;
      cosmicVisorGroup.visible = false;
      return;
    }

    secretSkinGroup.visible = true;
    cosmicHaloGroup.visible = true;
    cosmicVisorGroup.visible = true;

    const uSpec = ULTIMATE_SECRET_SKIN;
    torsoMat.color.set(uSpec.armorColor);
    torsoMat.metalness = 0.94;
    torsoMat.roughness = 0.1;
    torsoMat.emissive.set('#4c1d95');
    torsoMat.emissiveIntensity = 0.55;

    pantsMat.color.set(uSpec.pantsColor);
    pantsMat.metalness = 0.85;
    pantsMat.roughness = 0.18;
    pantsMat.emissive.set('#0e7490');
    pantsMat.emissiveIntensity = 0.35;

    shoeMat.color.set(uSpec.secondaryColor);
    shoeMat.metalness = 0.92;
    shoeMat.roughness = 0.12;

    const prismMatA = new THREE.MeshStandardMaterial({
      color: '#c084fc',
      emissive: '#a855f7',
      emissiveIntensity: 2.3,
      metalness: 0.92,
      roughness: 0.08
    });
    const prismMatB = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#22d3ee',
      emissiveIntensity: 2.3,
      metalness: 0.92,
      roughness: 0.08
    });
    const celestialGoldMat = new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#fbbf24',
      emissiveIntensity: 2.1,
      metalness: 0.95,
      roughness: 0.08
    });
    const holoWingMat = new THREE.MeshBasicMaterial({
      color: '#e879f9',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    });
    const holoWingInnerMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide
    });

    const cosmicChest = new THREE.Mesh(
      new THREE.BoxGeometry(0.53, 0.46, 0.32),
      new THREE.MeshStandardMaterial({
        color: '#070b1e',
        metalness: 0.95,
        roughness: 0.08,
        emissive: '#6d28d9',
        emissiveIntensity: 0.55
      })
    );
    cosmicChest.position.set(0, 1.13, 0);
    cosmicArmorGroup.add(cosmicChest);

    const starCoreOuter = new THREE.Mesh(new THREE.IcosahedronGeometry(0.105, 0), prismMatB);
    starCoreOuter.position.set(0, 1.15, 0.185);
    cosmicArmorGroup.add(starCoreOuter);

    const starCoreInner = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), celestialGoldMat);
    starCoreInner.position.set(0, 1.15, 0.185);
    cosmicArmorGroup.add(starCoreInner);

    const chestOrbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.015, 8, 28), prismMatA);
    chestOrbitRing.position.set(0, 1.15, 0.175);
    cosmicArmorGroup.add(chestOrbitRing);

    const cosmicPauldrons = [];
    [-0.34, 0.34].forEach((px, idx) => {
      const pGrp = new THREE.Group();
      pGrp.position.set(px, 1.4, 0);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), idx === 0 ? prismMatA : prismMatB);
      crystal.scale.set(1.25, 0.72, 1.32);
      pGrp.add(crystal);
      const wingSpire = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 4), celestialGoldMat);
      wingSpire.position.set(idx === 0 ? -0.1 : 0.1, 0.14, 0);
      wingSpire.rotation.z = idx === 0 ? 0.55 : -0.55;
      pGrp.add(wingSpire);
      cosmicArmorGroup.add(pGrp);
      cosmicPauldrons.push(pGrp);
    });

    const cosmicWings = [];
    [-1, 1].forEach((side) => {
      const wingGrp = new THREE.Group();
      wingGrp.position.set(side * 0.17, 1.26, -0.18);
      for (let w = 0; w < 5; w++) {
        const bladeLen = 0.64 - w * 0.085;
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(bladeLen, 0.085, 0.022),
          w % 2 === 0 ? holoWingMat : holoWingInnerMat
        );
        blade.position.set(side * (0.28 + w * 0.01), 0.24 - w * 0.14, -0.025 * w);
        blade.rotation.z = side * (0.52 - w * 0.22);
        wingGrp.add(blade);

        const edgeTip = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.036, 0),
          w % 2 === 0 ? celestialGoldMat : prismMatB
        );
        edgeTip.position.set(
          side * (0.28 + bladeLen * 0.48),
          0.24 - w * 0.14 + Math.sin(0.52 - w * 0.22) * bladeLen * 0.4,
          -0.025 * w
        );
        wingGrp.add(edgeTip);
      }
      cosmicWingsGroup.add(wingGrp);
      cosmicWings.push({ grp: wingGrp, side });
    });

    const quantumVisor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.105, 0.15), prismMatB);
    quantumVisor.position.set(0, 0.04, 0.165);
    cosmicVisorGroup.add(quantumVisor);

    const visorAccent = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.026, 0.16), celestialGoldMat);
    visorAccent.position.set(0, 0.095, 0.16);
    cosmicVisorGroup.add(visorAccent);

    const haloOuter = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.022, 10, 36), prismMatA);
    haloOuter.rotation.x = Math.PI / 2;
    cosmicHaloGroup.add(haloOuter);

    const haloInner = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.016, 8, 28), celestialGoldMat);
    haloInner.rotation.x = Math.PI / 2;
    haloInner.position.y = 0.06;
    cosmicHaloGroup.add(haloInner);

    const haloShards = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.046, 0),
        i % 3 === 0 ? celestialGoldMat : i % 2 === 0 ? prismMatA : prismMatB
      );
      shard.scale.set(0.7, 1.9, 0.7);
      shard.position.set(Math.cos(a) * 0.29, 0.09, Math.sin(a) * 0.29);
      cosmicHaloGroup.add(shard);
      haloShards.push({ mesh: shard, baseAngle: a, idx: i });
    }

    const floorAstrolabe = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.026, 10, 48), prismMatA);
    floorAstrolabe.rotation.x = Math.PI / 2;
    floorAstrolabe.position.y = 0.035;
    quantumRingsGroup.add(floorAstrolabe);

    const floorRuneHex = new THREE.Mesh(
      new THREE.RingGeometry(0.48, 0.7, 6),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide
      })
    );
    floorRuneHex.rotation.x = -Math.PI / 2;
    floorRuneHex.position.y = 0.024;
    secretSkinGroup.add(floorRuneHex);

    const gyroRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.018, 10, 40), prismMatB);
    gyroRing1.position.y = 1.12;
    quantumRingsGroup.add(gyroRing1);

    const gyroRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.018, 10, 40), prismMatA);
    gyroRing2.position.y = 1.12;
    quantumRingsGroup.add(gyroRing2);

    const gyroRing3 = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.015, 8, 36), celestialGoldMat);
    gyroRing3.position.y = 1.12;
    quantumRingsGroup.add(gyroRing3);

    const quantumSatellites = [];
    for (let s = 0; s < 6; s++) {
      const sat = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.065, 0),
        s % 3 === 0 ? celestialGoldMat : s % 2 === 0 ? prismMatA : prismMatB
      );
      secretSkinGroup.add(sat);
      quantumSatellites.push({
        mesh: sat,
        phase: (s / 6) * Math.PI * 2,
        radius: 0.74 + (s % 2) * 0.1,
        speed: 1.85 + (s % 3) * 0.35,
        yBase: 0.85 + (s % 3) * 0.32
      });
    }

    const trailParticles = [];
    const trailGeom = new THREE.OctahedronGeometry(0.038, 0);
    for (let p = 0; p < 36; p++) {
      const pMat = new THREE.MeshBasicMaterial({
        color: p % 3 === 0 ? '#fde047' : p % 2 === 0 ? '#e879f9' : '#38bdf8',
        transparent: true,
        opacity: 0.85
      });
      const pMesh = new THREE.Mesh(trailGeom, pMat);
      particleTrailGroup.add(pMesh);
      trailParticles.push({
        mesh: pMesh,
        idx: p,
        phase: (p / 36) * Math.PI * 2,
        radius: 0.35 + (p % 5) * 0.11,
        speed: 2.1 + (p % 4) * 0.45,
        yOffset: (p / 36) * 2.15
      });
    }

    const cosmicGlowMat = new THREE.MeshBasicMaterial({
      color: '#c084fc',
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const cosmicGlowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.84, 12, 10), cosmicGlowMat);
    cosmicGlowMesh.position.set(0, 1.35, 0);
    secretSkinGroup.add(cosmicGlowMesh);
    const cosmicLight = {
      get intensity() {
        return cosmicGlowMat.opacity * 10;
      },
      set intensity(v) {
        cosmicGlowMat.opacity = Math.max(0.06, Math.min(0.36, (Number(v) || 0) * 0.09));
      },
      color: cosmicGlowMat.color
    };

    secretDynamicState = {
      prismMatA,
      prismMatB,
      holoWingMat,
      holoWingInnerMat,
      starCoreOuter,
      starCoreInner,
      chestOrbitRing,
      cosmicPauldrons,
      cosmicWings,
      haloOuter,
      haloInner,
      haloShards,
      floorAstrolabe,
      floorRuneHex,
      gyroRing1,
      gyroRing2,
      gyroRing3,
      quantumSatellites,
      trailParticles,
      cosmicLight
    };
  };

  buildSecretUltimateVisuals(currentSecretActive);

  const omniscientSkinGroup = new THREE.Group();
  omniscientSkinGroup.name = 'louis-omniscient-skin';
  group.add(omniscientSkinGroup);

  const omniscientArmorGroup = new THREE.Group();
  omniscientArmorGroup.name = 'omniscient-astral-armor';
  omniscientSkinGroup.add(omniscientArmorGroup);

  const omniscientWingsGroup = new THREE.Group();
  omniscientWingsGroup.name = 'omniscient-seraphic-wings';
  omniscientSkinGroup.add(omniscientWingsGroup);

  const omniscientWheelGroup = new THREE.Group();
  omniscientWheelGroup.name = 'omniscient-ophanim-wheel';
  omniscientSkinGroup.add(omniscientWheelGroup);

  const omniscientRelicsGroup = new THREE.Group();
  omniscientRelicsGroup.name = 'omniscient-ciel-relics';
  omniscientSkinGroup.add(omniscientRelicsGroup);

  const omniscientSanctuaryGroup = new THREE.Group();
  omniscientSanctuaryGroup.name = 'omniscient-floor-sanctuary';
  omniscientSkinGroup.add(omniscientSanctuaryGroup);

  const omniscientMotesGroup = new THREE.Group();
  omniscientMotesGroup.name = 'omniscient-data-motes';
  omniscientSkinGroup.add(omniscientMotesGroup);

  const omniscientMaskGroup = new THREE.Group();
  omniscientMaskGroup.name = 'omniscient-void-mask';
  headGroup.add(omniscientMaskGroup);

  const omniscientCrownGroup = new THREE.Group();
  omniscientCrownGroup.name = 'omniscient-celestial-crown';
  omniscientCrownGroup.position.set(0, 0.45, 0);
  headGroup.add(omniscientCrownGroup);

  const omniscientLeftArmGroup = new THREE.Group();
  omniscientLeftArmGroup.name = 'omniscient-left-bracer';
  leftArm.add(omniscientLeftArmGroup);

  const omniscientRightArmGroup = new THREE.Group();
  omniscientRightArmGroup.name = 'omniscient-right-bracer';
  rightArm.add(omniscientRightArmGroup);

  const omniscientLeftLegGroup = new THREE.Group();
  omniscientLeftLegGroup.name = 'omniscient-left-greave';
  leftLeg.add(omniscientLeftLegGroup);

  const omniscientRightLegGroup = new THREE.Group();
  omniscientRightLegGroup.name = 'omniscient-right-greave';
  rightLeg.add(omniscientRightLegGroup);

  let omniscientDynamicState = null;

  const buildOmniscientVisuals = (enabled) => {
    clearSubGroup(omniscientArmorGroup);
    clearSubGroup(omniscientWingsGroup);
    clearSubGroup(omniscientWheelGroup);
    clearSubGroup(omniscientRelicsGroup);
    clearSubGroup(omniscientSanctuaryGroup);
    clearSubGroup(omniscientMotesGroup);
    clearSubGroup(omniscientMaskGroup);
    clearSubGroup(omniscientCrownGroup);
    clearSubGroup(omniscientLeftArmGroup);
    clearSubGroup(omniscientRightArmGroup);
    clearSubGroup(omniscientLeftLegGroup);
    clearSubGroup(omniscientRightLegGroup);
    omniscientDynamicState = null;

    baseHatGroup.visible = !enabled;
    hair.visible = !enabled;

    if (!enabled) {
      omniscientSkinGroup.visible = false;
      omniscientMaskGroup.visible = false;
      omniscientCrownGroup.visible = false;
      omniscientLeftArmGroup.visible = false;
      omniscientRightArmGroup.visible = false;
      omniscientLeftLegGroup.visible = false;
      omniscientRightLegGroup.visible = false;
      return;
    }

    omniscientSkinGroup.visible = true;
    omniscientMaskGroup.visible = true;
    omniscientCrownGroup.visible = true;
    omniscientLeftArmGroup.visible = true;
    omniscientRightArmGroup.visible = true;
    omniscientLeftLegGroup.visible = true;
    omniscientRightLegGroup.visible = true;

    const oSpec = LOUIS_OMNISCIENT_SKIN;
    torsoMat.color.set('#050814');
    torsoMat.metalness = 0.94;
    torsoMat.roughness = 0.11;
    torsoMat.emissive.set('#1e3a8a');
    torsoMat.emissiveIntensity = 0.4;

    pantsMat.color.set('#040712');
    pantsMat.metalness = 0.88;
    pantsMat.roughness = 0.15;
    pantsMat.emissive.set('#0c4a6e');
    pantsMat.emissiveIntensity = 0.3;

    shoeMat.color.set(oSpec.primaryColor);
    shoeMat.metalness = 0.95;
    shoeMat.roughness = 0.1;

    const voidObsidianMat = new THREE.MeshStandardMaterial({
      color: '#050814',
      metalness: 0.94,
      roughness: 0.11,
      emissive: '#0f2454',
      emissiveIntensity: 0.36
    });
    const deepRoyalArmorMat = new THREE.MeshStandardMaterial({
      color: '#0b132b',
      metalness: 0.9,
      roughness: 0.16,
      emissive: '#1d4ed8',
      emissiveIntensity: 0.3
    });
    const solarGoldMat = new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#f59e0b',
      emissiveIntensity: 2.1,
      metalness: 0.96,
      roughness: 0.08
    });
    const burnishedGoldMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#b45309',
      emissiveIntensity: 0.72,
      metalness: 0.94,
      roughness: 0.15
    });
    const astralCyanMat = new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#38bdf8',
      emissiveIntensity: 2.45,
      metalness: 0.88,
      roughness: 0.08
    });
    const starlightCoreMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#bae6fd',
      emissiveIntensity: 2.75,
      metalness: 0.65,
      roughness: 0.06
    });
    const plasmaRibbonMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const goldFeatherMat = new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const voidCloakMat = new THREE.MeshStandardMaterial({
      color: '#060b1d',
      metalness: 0.82,
      roughness: 0.22,
      emissive: '#1e3a8a',
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    });

    const cuirassUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.285, 0.38, 6),
      voidObsidianMat
    );
    cuirassUpper.rotation.y = Math.PI / 6;
    cuirassUpper.scale.set(1.02, 1, 0.66);
    cuirassUpper.position.set(0, 1.2, 0);
    omniscientArmorGroup.add(cuirassUpper);

    for (let r = 0; r < 3; r++) {
      const rib = new THREE.Mesh(
        new THREE.CylinderGeometry(0.282 - r * 0.008, 0.272 - r * 0.008, 0.078, 6),
        r === 1 ? deepRoyalArmorMat : voidObsidianMat
      );
      rib.rotation.y = Math.PI / 6;
      rib.scale.set(1, 1, 0.64);
      rib.position.set(0, 0.99 - r * 0.085, 0);
      omniscientArmorGroup.add(rib);
    }

    [-1, 1].forEach((side) => {
      const chevronTrim = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.34, 0.026), solarGoldMat);
      chevronTrim.position.set(side * 0.175, 1.19, 0.178);
      chevronTrim.rotation.z = side * -0.26;
      omniscientArmorGroup.add(chevronTrim);

      const circuitVein = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.44, 0.018), astralCyanMat);
      circuitVein.position.set(side * 0.125, 1.07, 0.174);
      circuitVein.rotation.z = side * -0.14;
      omniscientArmorGroup.add(circuitVein);

      const gorgetWing = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.24), voidObsidianMat);
      gorgetWing.position.set(side * 0.185, 1.43, -0.05);
      gorgetWing.rotation.z = side * -0.36;
      gorgetWing.rotation.x = -0.22;
      omniscientArmorGroup.add(gorgetWing);

      const gorgetEdge = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.3, 0.255), solarGoldMat);
      gorgetEdge.position.set(side * 0.195, 1.435, -0.048);
      gorgetEdge.rotation.z = side * -0.36;
      gorgetEdge.rotation.x = -0.22;
      omniscientArmorGroup.add(gorgetEdge);

      const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.22), voidObsidianMat);
      tasset.position.set(side * 0.225, 0.69, 0.01);
      tasset.rotation.z = side * 0.22;
      omniscientArmorGroup.add(tasset);

      const tassetTrim = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.27, 0.235), solarGoldMat);
      tassetTrim.position.set(side * 0.285, 0.68, 0.01);
      tassetTrim.rotation.z = side * 0.22;
      omniscientArmorGroup.add(tassetTrim);
    });

    const gorgetBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.2, 0.22, 10, 1, true, Math.PI * 0.62, Math.PI * 0.76),
      voidObsidianMat
    );
    gorgetBack.material.side = THREE.DoubleSide;
    gorgetBack.position.set(0, 1.45, -0.03);
    omniscientArmorGroup.add(gorgetBack);

    const gorgetArch = new THREE.Mesh(
      new THREE.TorusGeometry(0.23, 0.015, 8, 22, Math.PI * 0.85),
      solarGoldMat
    );
    gorgetArch.position.set(0, 1.54, -0.04);
    gorgetArch.rotation.x = Math.PI / 2 - 0.18;
    gorgetArch.rotation.z = Math.PI * 0.575;
    omniscientArmorGroup.add(gorgetArch);

    const waistBelt = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.068, 0.31), burnishedGoldMat);
    waistBelt.position.set(0, 0.76, 0);
    omniscientArmorGroup.add(waistBelt);

    const beltBuckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 0), solarGoldMat);
    beltBuckle.scale.set(1.15, 1.15, 0.45);
    beltBuckle.position.set(0, 0.76, 0.165);
    omniscientArmorGroup.add(beltBuckle);

    const beltGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), astralCyanMat);
    beltGem.position.set(0, 0.76, 0.188);
    omniscientArmorGroup.add(beltGem);

    const frontTabardGroup = new THREE.Group();
    frontTabardGroup.position.set(0, 0.73, 0.155);
    const tabardCloth = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.42, 0.018), voidCloakMat);
    tabardCloth.position.y = -0.21;
    frontTabardGroup.add(tabardCloth);
    const tabardSpine = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.39, 0.024), solarGoldMat);
    tabardSpine.position.y = -0.2;
    frontTabardGroup.add(tabardSpine);
    const tabardTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), solarGoldMat);
    tabardTip.scale.set(1.1, 1.5, 0.35);
    tabardTip.position.y = -0.43;
    frontTabardGroup.add(tabardTip);
    const tabardRune = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), astralCyanMat);
    tabardRune.position.set(0, -0.24, 0.018);
    frontTabardGroup.add(tabardRune);
    omniscientArmorGroup.add(frontTabardGroup);

    const chestEyeGroup = new THREE.Group();
    chestEyeGroup.position.set(0, 1.19, 0.196);
    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.014, 10, 32), solarGoldMat);
    chestEyeGroup.add(eyeRing);
    const upperLid = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 8, 20, Math.PI), burnishedGoldMat);
    upperLid.position.set(0, -0.02, 0.008);
    chestEyeGroup.add(upperLid);
    const lowerLid = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 8, 20, Math.PI), burnishedGoldMat);
    lowerLid.rotation.z = Math.PI;
    lowerLid.position.set(0, 0.02, 0.008);
    chestEyeGroup.add(lowerLid);
    const eyeSclera = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), astralCyanMat);
    eyeSclera.scale.set(1.18, 0.68, 0.3);
    chestEyeGroup.add(eyeSclera);
    const eyeHalo = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.006, 6, 18), starlightCoreMat);
    eyeHalo.position.z = 0.02;
    chestEyeGroup.add(eyeHalo);
    const eyePupil = new THREE.Mesh(new THREE.OctahedronGeometry(0.044, 0), voidObsidianMat);
    eyePupil.scale.set(0.58, 1.4, 0.45);
    eyePupil.position.z = 0.024;
    chestEyeGroup.add(eyePupil);
    const eyeIris = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.008, 6, 4), solarGoldMat);
    eyeIris.position.z = 0.027;
    chestEyeGroup.add(eyeIris);
    const chestArcs = [];
    for (let a = 0; a < 6; a++) {
      const arc = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.012, 0.012), a % 2 === 0 ? solarGoldMat : astralCyanMat);
      const ang = (a / 6) * Math.PI * 2;
      arc.position.set(Math.cos(ang) * 0.15, Math.sin(ang) * 0.15, 0);
      arc.rotation.z = ang + Math.PI / 2;
      chestEyeGroup.add(arc);
      chestArcs.push(arc);
    }
    omniscientArmorGroup.add(chestEyeGroup);

    const pauldrons = [];
    [-0.36, 0.36].forEach((px, idx) => {
      const pGrp = new THREE.Group();
      pGrp.position.set(px, 1.42, 0);
      const side = idx === 0 ? -1 : 1;
      const baseShell = new THREE.Mesh(new THREE.OctahedronGeometry(0.155, 0), voidObsidianMat);
      baseShell.scale.set(1.32, 0.58, 1.38);
      pGrp.add(baseShell);
      const midShell = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), burnishedGoldMat);
      midShell.scale.set(1.25, 0.42, 1.25);
      midShell.position.set(side * 0.02, 0.055, 0);
      pGrp.add(midShell);
      const wingBladeA = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.34, 0.16), solarGoldMat);
      wingBladeA.position.set(side * 0.11, 0.14, -0.02);
      wingBladeA.rotation.z = side * -0.52;
      pGrp.add(wingBladeA);
      const wingBladeB = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.24, 0.11), astralCyanMat);
      wingBladeB.position.set(side * 0.15, 0.08, 0.04);
      wingBladeB.rotation.z = side * -0.78;
      pGrp.add(wingBladeB);
      const floatCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), starlightCoreMat);
      floatCrystal.scale.set(0.7, 1.8, 0.7);
      floatCrystal.position.set(side * 0.15, 0.31, 0);
      pGrp.add(floatCrystal);
      const crystalRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.007, 6, 16), solarGoldMat);
      crystalRing.rotation.x = Math.PI / 2;
      crystalRing.position.set(side * 0.15, 0.31, 0);
      pGrp.add(crystalRing);
      omniscientArmorGroup.add(pGrp);
      pauldrons.push({ grp: pGrp, crystal: floatCrystal, crystalRing, idx });
    });

    const wristRings = [];
    [
      { grp: omniscientLeftArmGroup, side: -1 },
      { grp: omniscientRightArmGroup, side: 1 }
    ].forEach(({ grp, side }, idx) => {
      const bracer = new THREE.Mesh(new THREE.BoxGeometry(0.168, 0.28, 0.188), voidObsidianMat);
      bracer.position.set(0, -0.35, 0);
      grp.add(bracer);
      const bracerTrimTop = new THREE.Mesh(new THREE.BoxGeometry(0.182, 0.032, 0.202), solarGoldMat);
      bracerTrimTop.position.set(0, -0.22, 0);
      grp.add(bracerTrimTop);
      const bracerVein = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.24, 0.04), astralCyanMat);
      bracerVein.position.set(side * 0.088, -0.35, 0);
      grp.add(bracerVein);
      const knuckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), solarGoldMat);
      knuckle.scale.set(0.8, 0.55, 1.15);
      knuckle.position.set(side * 0.04, -0.56, 0.05);
      grp.add(knuckle);
      const wRing = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.01, 8, 22), solarGoldMat);
      wRing.rotation.x = Math.PI / 2;
      wRing.position.set(0, -0.5, 0);
      grp.add(wRing);
      wristRings.push({ mesh: wRing, idx });
    });

    const ankleRings = [];
    [omniscientLeftLegGroup, omniscientRightLegGroup].forEach((grp, idx) => {
      const shinPlate = new THREE.Mesh(new THREE.BoxGeometry(0.184, 0.34, 0.202), voidObsidianMat);
      shinPlate.position.set(0, -0.45, 0.008);
      grp.add(shinPlate);
      const kneeDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.054, 0), solarGoldMat);
      kneeDiamond.scale.set(1.1, 1.35, 0.42);
      kneeDiamond.position.set(0, -0.26, 0.105);
      grp.add(kneeDiamond);
      const shinStrip = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.28, 0.022), astralCyanMat);
      shinStrip.position.set(0, -0.45, 0.108);
      grp.add(shinStrip);
      const toeGuard = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), solarGoldMat);
      toeGuard.scale.set(1.25, 0.55, 1.4);
      toeGuard.position.set(0, -0.66, 0.125);
      grp.add(toeGuard);
      const aRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.011, 8, 24), astralCyanMat);
      aRing.rotation.x = Math.PI / 2;
      aRing.position.set(0, -0.58, 0.01);
      grp.add(aRing);
      ankleRings.push({ mesh: aRing, idx });
    });

    const backClasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), solarGoldMat);
    backClasp.scale.set(1.3, 1.1, 0.4);
    backClasp.position.set(0, 1.36, -0.17);
    omniscientArmorGroup.add(backClasp);

    const cloakTails = [];
    const cloakCount = 7;
    for (let c = 0; c < cloakCount; c++) {
      const normIdx = c - 3;
      const dist = Math.abs(normIdx);
      const xOff = normIdx * 0.088;
      const len = 1.18 - dist * 0.12;
      const width = 0.088 - dist * 0.006;
      const tailGrp = new THREE.Group();
      tailGrp.position.set(xOff, 1.35 - dist * 0.015, -0.185 - (3 - dist) * 0.014);
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(width, len, 0.015), voidCloakMat);
      cloth.position.y = -len * 0.5;
      tailGrp.add(cloth);
      const spine = new THREE.Mesh(
        new THREE.BoxGeometry(0.018, len * 0.96, 0.02),
        c % 2 === 0 ? solarGoldMat : astralCyanMat
      );
      spine.position.y = -len * 0.5;
      tailGrp.add(spine);
      const midRune = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.024, 0),
        c % 2 === 0 ? astralCyanMat : solarGoldMat
      );
      midRune.scale.set(1, 1.4, 0.4);
      midRune.position.set(0, -len * 0.62, -0.012);
      tailGrp.add(midRune);
      const tipGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.032, 0),
        normIdx === 0 ? starlightCoreMat : c % 2 === 0 ? solarGoldMat : astralCyanMat
      );
      tipGem.scale.set(0.9, 1.65, 0.65);
      tipGem.position.y = -len - 0.032;
      tailGrp.add(tipGem);
      omniscientArmorGroup.add(tailGrp);
      cloakTails.push({ grp: tailGrp, idx: c, dist });
    }

    const maskBrow = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.14, 0.05), voidObsidianMat);
    maskBrow.position.set(0, 0.105, 0.165);
    omniscientMaskGroup.add(maskBrow);

    const maskNose = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), burnishedGoldMat);
    maskNose.scale.set(0.55, 2.2, 0.6);
    maskNose.position.set(0, 0.01, 0.186);
    omniscientMaskGroup.add(maskNose);

    const maskChin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 4), voidObsidianMat);
    maskChin.rotation.x = Math.PI;
    maskChin.rotation.y = Math.PI / 4;
    maskChin.scale.set(1.25, 1, 0.45);
    maskChin.position.set(0, -0.085, 0.168);
    omniscientMaskGroup.add(maskChin);

    const hoodCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.225, 0.245, 0.18, 8),
      voidObsidianMat
    );
    hoodCap.rotation.y = Math.PI / 8;
    hoodCap.position.set(0, 0.165, -0.015);
    omniscientMaskGroup.add(hoodCap);

    const hoodCrest = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.42), solarGoldMat);
    hoodCrest.position.set(0, 0.235, -0.01);
    omniscientMaskGroup.add(hoodCrest);

    [-1, 1].forEach((side) => {
      const cheekPlate = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.24, 0.042), voidObsidianMat);
      cheekPlate.position.set(side * 0.095, -0.015, 0.168);
      cheekPlate.rotation.y = side * 0.24;
      omniscientMaskGroup.add(cheekPlate);

      const cheekFiligree = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.29, 0.055), solarGoldMat);
      cheekFiligree.position.set(side * 0.162, 0.01, 0.155);
      cheekFiligree.rotation.z = side * 0.08;
      omniscientMaskGroup.add(cheekFiligree);

      const templeWing = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.16, 0.28), voidObsidianMat);
      templeWing.position.set(side * 0.195, 0.115, -0.03);
      templeWing.rotation.z = side * -0.18;
      templeWing.rotation.x = 0.25;
      omniscientMaskGroup.add(templeWing);

      const templeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.04, 0.32), solarGoldMat);
      templeTrim.position.set(side * 0.205, 0.145, -0.035);
      templeTrim.rotation.x = 0.28;
      omniscientMaskGroup.add(templeTrim);

      const templeRune = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.024, 0.2), astralCyanMat);
      templeRune.position.set(side * 0.208, 0.095, -0.02);
      omniscientMaskGroup.add(templeRune);

      const slitEye = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.024, 0.024), starlightCoreMat);
      slitEye.position.set(side * 0.078, 0.036, 0.194);
      slitEye.rotation.z = side * 0.22;
      omniscientMaskGroup.add(slitEye);

      const eyeBrowGold = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.012, 0.024), solarGoldMat);
      eyeBrowGold.position.set(side * 0.08, 0.058, 0.195);
      eyeBrowGold.rotation.z = side * 0.22;
      omniscientMaskGroup.add(eyeBrowGold);

      const tearRune = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.016), astralCyanMat);
      tearRune.position.set(side * 0.075, -0.005, 0.19);
      tearRune.rotation.z = side * -0.35;
      omniscientMaskGroup.add(tearRune);
    });

    const thirdEyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.009, 6, 4), solarGoldMat);
    thirdEyeRim.position.set(0, 0.122, 0.198);
    omniscientMaskGroup.add(thirdEyeRim);
    const thirdEyeOuter = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.005, 6, 16), astralCyanMat);
    thirdEyeOuter.position.set(0, 0.122, 0.195);
    omniscientMaskGroup.add(thirdEyeOuter);
    const thirdEyeCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.027, 0), starlightCoreMat);
    thirdEyeCore.scale.set(0.75, 1.35, 0.6);
    thirdEyeCore.position.set(0, 0.122, 0.204);
    omniscientMaskGroup.add(thirdEyeCore);

    const crownBase = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.018, 10, 36), solarGoldMat);
    crownBase.rotation.x = Math.PI / 2;
    omniscientCrownGroup.add(crownBase);
    const crownUpper = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.013, 8, 6), astralCyanMat);
    crownUpper.rotation.x = Math.PI / 2;
    crownUpper.position.y = 0.07;
    omniscientCrownGroup.add(crownUpper);
    const crownMeridian = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.009, 8, 32), burnishedGoldMat);
    crownMeridian.rotation.x = Math.PI / 2 + 0.35;
    crownMeridian.position.y = 0.035;
    omniscientCrownGroup.add(crownMeridian);

    const crownSpikes = [];
    const spikeGeo = new THREE.ConeGeometry(0.028, 0.17, 4);
    const spikeGemGeo = new THREE.OctahedronGeometry(0.022, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spireGrp = new THREE.Group();
      const heightBoost = i === 0 ? 1.32 : i === 1 || i === 5 ? 1.08 : 0.92;
      const spike = new THREE.Mesh(spikeGeo, i % 2 === 0 ? solarGoldMat : astralCyanMat);
      spike.scale.set(1, heightBoost, 1);
      spireGrp.add(spike);
      const gem = new THREE.Mesh(spikeGemGeo, i === 0 ? starlightCoreMat : i % 2 === 0 ? astralCyanMat : solarGoldMat);
      gem.position.y = 0.105 * heightBoost;
      spireGrp.add(gem);
      spireGrp.position.set(Math.cos(a) * 0.285, 0.09, Math.sin(a) * 0.285);
      omniscientCrownGroup.add(spireGrp);
      crownSpikes.push({ mesh: spireGrp, baseAngle: a, idx: i });
    }
    const zenithEye = new THREE.Group();
    zenithEye.position.set(0, 0.18, 0);
    const zenithCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 0), starlightCoreMat);
    zenithCore.scale.set(0.72, 1.65, 0.72);
    zenithEye.add(zenithCore);
    const zenithCage = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.088, 0),
      new THREE.MeshBasicMaterial({ color: '#fde047', wireframe: true })
    );
    zenithEye.add(zenithCage);
    omniscientCrownGroup.add(zenithEye);

    omniscientWheelGroup.position.set(0, 1.6, -0.36);
    const wheelOuter = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.02, 10, 48), solarGoldMat);
    omniscientWheelGroup.add(wheelOuter);
    const wheelMid = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.015, 8, 40), astralCyanMat);
    wheelMid.position.z = 0.015;
    omniscientWheelGroup.add(wheelMid);
    const wheelHex = new THREE.Group();
    const hexTriA = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 8, 3), solarGoldMat);
    const hexTriB = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 8, 3), astralCyanMat);
    hexTriB.rotation.z = Math.PI;
    const hexInnerDial = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.01, 8, 24), burnishedGoldMat);
    wheelHex.add(hexTriA, hexTriB, hexInnerDial);
    wheelHex.position.z = 0.025;
    omniscientWheelGroup.add(wheelHex);
    const wheelGyro = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.009, 8, 36), burnishedGoldMat);
    wheelGyro.rotation.y = 0.48;
    omniscientWheelGroup.add(wheelGyro);

    const wheelLongRayGeo = new THREE.ConeGeometry(0.02, 0.22, 4);
    const wheelShortRayGeo = new THREE.BoxGeometry(0.014, 0.13, 0.014);
    for (let r = 0; r < 16; r++) {
      const ang = (r / 16) * Math.PI * 2;
      const isMajor = r % 2 === 0;
      const ray = new THREE.Mesh(
        isMajor ? wheelLongRayGeo : wheelShortRayGeo,
        isMajor ? solarGoldMat : astralCyanMat
      );
      const rad = isMajor ? 0.83 : 0.77;
      ray.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad, 0);
      ray.rotation.z = ang - Math.PI / 2;
      omniscientWheelGroup.add(ray);
    }

    const wheelEyeRingGeo = new THREE.TorusGeometry(0.054, 0.01, 8, 18);
    const wheelEyeScleraGeo = new THREE.SphereGeometry(0.036, 10, 8);
    const wheelEyeIrisGeo = new THREE.OctahedronGeometry(0.022, 0);
    const wheelEyes = [];
    for (let e = 0; e < 8; e++) {
      const ang = (e / 8) * Math.PI * 2;
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(Math.cos(ang) * 0.62, Math.sin(ang) * 0.62, 0.024);
      const rim = new THREE.Mesh(wheelEyeRingGeo, solarGoldMat);
      eyeGrp.add(rim);
      const sclera = new THREE.Mesh(wheelEyeScleraGeo, astralCyanMat);
      sclera.scale.set(1.15, 0.72, 0.35);
      eyeGrp.add(sclera);
      const iris = new THREE.Mesh(wheelEyeIrisGeo, voidObsidianMat);
      iris.scale.set(0.55, 1.3, 0.65);
      iris.position.z = 0.014;
      eyeGrp.add(iris);
      omniscientWheelGroup.add(eyeGrp);
      wheelEyes.push({ grp: eyeGrp, iris, sclera, idx: e });
    }

    const wingTiers = [
      { y: 1.48, z: -0.22, span: 0.92, angle: 0.62, sweep: 0.24, feathers: 6, phase: 0 },
      { y: 1.22, z: -0.25, span: 0.78, angle: 0.14, sweep: 0.2, feathers: 6, phase: 0.95 },
      { y: 0.96, z: -0.23, span: 0.6, angle: -0.32, sweep: 0.16, feathers: 5, phase: 1.9 }
    ];
    const featherBladeGeo = new THREE.OctahedronGeometry(0.5, 0);
    const featherFilamentGeo = new THREE.BoxGeometry(0.82, 0.012, 0.012);
    const jointGeo = new THREE.OctahedronGeometry(0.032, 0);
    const seraphicWings = [];
    for (const side of [-1, 1]) {
      wingTiers.forEach((tier, tIdx) => {
        const wGrp = new THREE.Group();
        wGrp.position.set(side * 0.16, tier.y, tier.z);

        const rootJoint = new THREE.Mesh(jointGeo, solarGoldMat);
        rootJoint.scale.set(1.25, 1.25, 1.25);
        wGrp.add(rootJoint);

        const innerLen = tier.span * 0.44;
        const innerSpine = new THREE.Mesh(
          new THREE.BoxGeometry(innerLen, 0.028, 0.022),
          solarGoldMat
        );
        innerSpine.position.set(
          side * innerLen * 0.46,
          Math.sin(tier.angle + 0.14) * innerLen * 0.46,
          -0.02
        );
        innerSpine.rotation.z = side * (tier.angle + 0.14);
        wGrp.add(innerSpine);

        const elbowX = side * Math.cos(tier.angle + 0.14) * innerLen * 0.92;
        const elbowY = Math.sin(tier.angle + 0.14) * innerLen * 0.92;
        const elbowGem = new THREE.Mesh(jointGeo, astralCyanMat);
        elbowGem.position.set(elbowX, elbowY, -0.025);
        wGrp.add(elbowGem);

        const outerLen = tier.span * 0.56;
        const outerSpine = new THREE.Mesh(
          new THREE.BoxGeometry(outerLen, 0.022, 0.018),
          burnishedGoldMat
        );
        outerSpine.position.set(
          elbowX + side * Math.cos(tier.angle - 0.12) * outerLen * 0.48,
          elbowY + Math.sin(tier.angle - 0.12) * outerLen * 0.48,
          -0.045
        );
        outerSpine.rotation.z = side * (tier.angle - 0.12);
        wGrp.add(outerSpine);

        for (let f = 0; f < tier.feathers; f++) {
          const frac = f / Math.max(1, tier.feathers - 1);
          const fLen = tier.span * (0.98 - frac * 0.46);
          const fAngle = tier.angle + 0.16 - frac * (0.62 + tier.sweep);
          const anchorFrac = 0.24 + (1 - frac) * 0.62;
          const ax = side * (0.14 + anchorFrac * tier.span * 0.42);
          const ay = Math.sin(tier.angle + 0.08) * anchorFrac * tier.span * 0.36 - frac * 0.095;
          const az = -0.02 - frac * 0.022;

          const fPivot = new THREE.Group();
          fPivot.position.set(ax, ay, az);
          fPivot.rotation.z = side * fAngle;

          const feather = new THREE.Mesh(
            featherBladeGeo,
            f % 2 === 0 ? plasmaRibbonMat : goldFeatherMat
          );
          feather.scale.set(fLen, 0.088 - frac * 0.018, 0.016);
          feather.position.set(side * fLen * 0.48, 0, 0);
          fPivot.add(feather);

          const filament = new THREE.Mesh(
            featherFilamentGeo,
            f === 0 ? starlightCoreMat : f % 2 === 0 ? astralCyanMat : solarGoldMat
          );
          filament.scale.set(fLen, 1, 1);
          filament.position.set(side * fLen * 0.46, 0, 0.006);
          fPivot.add(filament);

          const tipNode = new THREE.Mesh(
            jointGeo,
            f === 0 ? starlightCoreMat : f % 2 === 0 ? solarGoldMat : astralCyanMat
          );
          tipNode.scale.set(0.68, 0.68, 0.68);
          tipNode.position.set(side * fLen * 0.96, 0, 0);
          fPivot.add(tipNode);

          wGrp.add(fPivot);
        }

        omniscientWingsGroup.add(wGrp);
        seraphicWings.push({ grp: wGrp, side, tier: tIdx, baseAngle: tier.angle, phase: tier.phase });
      });
    }

    const relicOrbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.011, 8, 52), solarGoldMat);
    relicOrbitRing.rotation.x = Math.PI / 2 + 0.24;
    relicOrbitRing.position.y = 1.24;
    omniscientRelicsGroup.add(relicOrbitRing);

    const relicSubRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.006, 6, 48), astralCyanMat);
    relicSubRing.rotation.x = Math.PI / 2 - 0.18;
    relicSubRing.position.y = 1.24;
    omniscientRelicsGroup.add(relicSubRing);

    const cielRelics = [];
    const relicConfigs = [
      { id: 'cyber', color: '#f43f5e' },
      { id: 'reseaux', color: '#38bdf8' },
      { id: 'electronique', color: '#fbbf24' },
      { id: 'systemes', color: '#a855f7' },
      { id: 'audiovisuel', color: '#ec4899' }
    ];
    relicConfigs.forEach((cfg, idx) => {
      const rGrp = new THREE.Group();
      const accentMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 2.1,
        metalness: 0.88,
        roughness: 0.12
      });
      if (cfg.id === 'cyber') {
        const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.022, 6), accentMat);
        shield.rotation.x = Math.PI / 2;
        rGrp.add(shield);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.008, 6, 6), solarGoldMat);
        rGrp.add(rim);
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), starlightCoreMat);
        rGrp.add(core);
      } else if (cfg.id === 'reseaux') {
        const net = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.074, 0),
          new THREE.MeshBasicMaterial({ color: cfg.color, wireframe: true })
        );
        rGrp.add(net);
        const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.009, 6, 20), solarGoldMat);
        ringA.rotation.x = Math.PI / 2;
        rGrp.add(ringA);
        const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), starlightCoreMat);
        rGrp.add(node);
      } else if (cfg.id === 'electronique') {
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, 0.145, 8), solarGoldMat);
        rGrp.add(core);
        const coilA = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.011, 6, 16), accentMat);
        coilA.rotation.x = Math.PI / 2;
        coilA.position.y = 0.02;
        rGrp.add(coilA);
        const coilB = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.009, 6, 16), astralCyanMat);
        coilB.rotation.x = Math.PI / 2;
        coilB.position.y = -0.025;
        rGrp.add(coilB);
        const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), starlightCoreMat);
        spark.position.y = 0.09;
        rGrp.add(spark);
      } else if (cfg.id === 'systemes') {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(0.112, 0.112, 0.112),
          new THREE.MeshBasicMaterial({ color: cfg.color, wireframe: true })
        );
        rGrp.add(box);
        const innerBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.068, 0.068, 0.068),
          new THREE.MeshBasicMaterial({ color: '#fde047', wireframe: true })
        );
        rGrp.add(innerBox);
        const kernel = new THREE.Mesh(new THREE.OctahedronGeometry(0.034, 0), starlightCoreMat);
        rGrp.add(kernel);
      } else {
        const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), accentMat);
        prism.scale.set(0.85, 1.35, 0.85);
        rGrp.add(prism);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.009, 6, 18), solarGoldMat);
        rGrp.add(halo);
        const wave = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.007, 6, 16), astralCyanMat);
        wave.rotation.x = Math.PI / 2;
        rGrp.add(wave);
      }
      omniscientRelicsGroup.add(rGrp);
      cielRelics.push({ grp: rGrp, phase: (idx / relicConfigs.length) * Math.PI * 2, idx });
    });

    const floorGoldRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.022, 10, 48), solarGoldMat);
    floorGoldRing.rotation.x = Math.PI / 2;
    floorGoldRing.position.y = 0.032;
    omniscientSanctuaryGroup.add(floorGoldRing);

    const floorOctagramGroup = new THREE.Group();
    floorOctagramGroup.position.y = 0.026;
    const sqA = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.012, 6, 4), astralCyanMat);
    sqA.rotation.x = Math.PI / 2;
    const sqB = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.012, 6, 4), solarGoldMat);
    sqB.rotation.x = Math.PI / 2;
    sqB.rotation.z = Math.PI / 4;
    floorOctagramGroup.add(sqA, sqB);
    omniscientSanctuaryGroup.add(floorOctagramGroup);

    const floorOctagon = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.64, 8),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.56,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    floorOctagon.rotation.x = -Math.PI / 2;
    floorOctagon.position.y = 0.022;
    omniscientSanctuaryGroup.add(floorOctagon);

    const floorPillars = [];
    const pillarShaftGeo = new THREE.OctahedronGeometry(0.044, 0);
    const pillarRingGeo = new THREE.TorusGeometry(0.064, 0.007, 6, 12);
    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2;
      const pilGrp = new THREE.Group();
      const pil = new THREE.Mesh(pillarShaftGeo, p % 2 === 0 ? solarGoldMat : astralCyanMat);
      pil.scale.set(0.68, 2.05, 0.68);
      pilGrp.add(pil);
      const pilHalo = new THREE.Mesh(pillarRingGeo, p % 2 === 0 ? astralCyanMat : solarGoldMat);
      pilHalo.rotation.x = Math.PI / 2;
      pilGrp.add(pilHalo);
      pilGrp.position.set(Math.cos(a) * 0.9, 0.16, Math.sin(a) * 0.9);
      omniscientSanctuaryGroup.add(pilGrp);
      floorPillars.push({ mesh: pilGrp, angle: a, idx: p });
    }

    const ophanimRingA = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.013, 10, 44), solarGoldMat);
    ophanimRingA.position.y = 1.18;
    omniscientSanctuaryGroup.add(ophanimRingA);

    const ophanimRingB = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.011, 10, 40), astralCyanMat);
    ophanimRingB.position.y = 1.18;
    omniscientSanctuaryGroup.add(ophanimRingB);

    const omniscientGlowMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const omniscientGlowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.94, 14, 12), omniscientGlowMat);
    omniscientGlowMesh.position.set(0, 1.32, 0);
    omniscientSanctuaryGroup.add(omniscientGlowMesh);

    const omniscientMotes = [];
    const oMoteGeo = new THREE.OctahedronGeometry(0.032, 0);
    for (let m = 0; m < 28; m++) {
      const mMat = new THREE.MeshBasicMaterial({
        color: m % 3 === 0 ? '#fde047' : m % 2 === 0 ? '#38bdf8' : '#f0f9ff',
        transparent: true,
        opacity: 0.9
      });
      const mMesh = new THREE.Mesh(oMoteGeo, mMat);
      omniscientMotesGroup.add(mMesh);
      omniscientMotes.push({
        mesh: mMesh,
        phase: (m / 28) * Math.PI * 2,
        radius: 0.44 + (m % 5) * 0.11,
        speed: 1.7 + (m % 4) * 0.35,
        yOffset: (m / 28) * 2.3
      });
    }

    omniscientDynamicState = {
      chestEyeGroup,
      eyePupil,
      eyeIris,
      chestArcs,
      frontTabardGroup,
      pauldrons,
      wristRings,
      ankleRings,
      cloakTails,
      thirdEyeRim,
      thirdEyeOuter,
      thirdEyeCore,
      crownBase,
      crownUpper,
      crownMeridian,
      crownSpikes,
      zenithEye,
      zenithCage,
      wheelOuter,
      wheelMid,
      wheelHex,
      wheelGyro,
      wheelEyes,
      seraphicWings,
      relicOrbitRing,
      relicSubRing,
      cielRelics,
      floorGoldRing,
      floorOctagramGroup,
      floorOctagon,
      floorPillars,
      ophanimRingA,
      ophanimRingB,
      omniscientGlowMat,
      omniscientMotes
    };
  };

  buildOmniscientVisuals(currentOmniscientActive);

  updaters.push((t) => {
    if (!divineDynamicState || !divineSkinGroup.visible) return;
    const st = divineDynamicState;
    st.chestCore.rotation.y = t * 2.4;
    st.chestCore.rotation.x = t * 1.5;
    st.coreRing.rotation.z = -t * 1.8;

    st.pauldrons.forEach((p, idx) => {
      p.position.y = 1.38 + Math.sin(t * 3.2 + idx) * 0.025;
    });

    st.wings.forEach((w) => {
      w.grp.rotation.y = w.side * (0.22 + Math.sin(t * 3.0) * 0.14);
    });

    energyCrownGroup.position.y = 0.42 + Math.sin(t * 2.8) * 0.035;
    st.crownRing.rotation.z = t * 1.3;
    st.innerCrownRing.rotation.z = -t * 2.1;
    for (const sh of st.crownShards) {
      const a = sh.baseAngle + t * 1.5;
      sh.mesh.position.set(
        Math.cos(a) * 0.24,
        0.08 + Math.sin(t * 4.0 + sh.idx) * 0.028,
        Math.sin(a) * 0.24
      );
      sh.mesh.rotation.y = -a;
    }

    st.outerFloorRing.rotation.z = t * 1.4;
    const floorPulse = 1 + Math.sin(t * 4.0) * 0.08;
    st.outerFloorRing.scale.set(floorPulse, floorPulse, 1);
    st.innerHexRing.rotation.z = -t * 1.1;

    st.orbitRingA.rotation.x = 1.1 + Math.sin(t * 1.6) * 0.35;
    st.orbitRingA.rotation.y = t * 1.4;
    st.orbitRingB.rotation.y = 1.1 + Math.cos(t * 1.5) * 0.35;
    st.orbitRingB.rotation.z = -t * 1.3;

    st.divineLight.intensity = 1.75 + Math.sin(t * 5.0) * 0.45;

    for (const m of st.divineMotes) {
      const a = m.angle + t * m.speed;
      const y = 0.15 + ((m.yBase + t * 0.65) % 2.05);
      m.mesh.position.set(Math.cos(a) * m.radius, y, Math.sin(a) * m.radius);
      m.mesh.rotation.y = t * 2.8;
      m.mesh.rotation.x = t * 2.1;
    }

    for (const orb of st.specialtyOrbiters) {
      const a = orb.phase + t * orb.speed;
      orb.grp.position.set(
        Math.cos(a) * orb.radius,
        orb.y + Math.sin(t * 3.2 + orb.phase) * 0.07,
        Math.sin(a) * orb.radius
      );
      orb.grp.rotation.y = t * 2.0;
    }
  });

  updaters.push((t) => {
    if (!secretDynamicState || !secretSkinGroup.visible) return;
    const st = secretDynamicState;
    const hueA = (t * 0.18) % 1;
    const hueB = (hueA + 0.36) % 1;
    st.prismMatA.color.setHSL(hueA, 0.92, 0.66);
    st.prismMatA.emissive.setHSL(hueA, 0.92, 0.54);
    st.prismMatB.color.setHSL(hueB, 0.95, 0.62);
    st.prismMatB.emissive.setHSL(hueB, 0.95, 0.52);
    st.holoWingMat.color.setHSL((hueA + 0.12) % 1, 0.92, 0.68);
    st.holoWingInnerMat.color.setHSL((hueB + 0.08) % 1, 0.95, 0.66);
    st.cosmicLight.color.setHSL(hueA, 0.88, 0.65);
    st.cosmicLight.intensity = 2.15 + Math.sin(t * 4.5) * 0.55;

    st.starCoreOuter.rotation.y = t * 2.8;
    st.starCoreOuter.rotation.x = t * 1.9;
    st.starCoreInner.rotation.y = -t * 3.4;
    st.chestOrbitRing.rotation.z = t * 2.2;

    st.cosmicPauldrons.forEach((p, idx) => {
      p.position.y = 1.4 + Math.sin(t * 3.4 + idx * 1.2) * 0.03;
    });

    st.cosmicWings.forEach((w) => {
      w.grp.rotation.y = w.side * (0.28 + Math.sin(t * 3.2) * 0.18);
      w.grp.rotation.z = w.side * Math.sin(t * 2.1) * 0.06;
    });

    cosmicHaloGroup.position.y = 0.44 + Math.sin(t * 3.0) * 0.04;
    st.haloOuter.rotation.z = t * 1.6;
    st.haloInner.rotation.z = -t * 2.4;
    for (const sh of st.haloShards) {
      const a = sh.baseAngle + t * 1.8;
      sh.mesh.position.set(
        Math.cos(a) * 0.29,
        0.09 + Math.sin(t * 4.4 + sh.idx) * 0.032,
        Math.sin(a) * 0.29
      );
      sh.mesh.rotation.y = -a;
    }

    st.floorAstrolabe.rotation.z = t * 1.7;
    const pulse = 1 + Math.sin(t * 4.2) * 0.08;
    st.floorAstrolabe.scale.set(pulse, pulse, 1);
    st.floorRuneHex.rotation.z = -t * 1.3;

    st.gyroRing1.rotation.x = 0.9 + Math.sin(t * 1.4) * 0.45;
    st.gyroRing1.rotation.y = t * 1.7;
    st.gyroRing2.rotation.y = 0.8 + Math.cos(t * 1.3) * 0.45;
    st.gyroRing2.rotation.z = -t * 1.5;
    st.gyroRing3.rotation.x = -0.6 + t * 1.1;
    st.gyroRing3.rotation.z = t * 1.9;

    for (const sat of st.quantumSatellites) {
      const a = sat.phase + t * sat.speed;
      sat.mesh.position.set(
        Math.cos(a) * sat.radius,
        sat.yBase + Math.sin(t * 3.1 + sat.phase) * 0.18,
        Math.sin(a) * sat.radius
      );
      sat.mesh.rotation.y = t * 3.0;
      sat.mesh.rotation.x = t * 2.2;
    }

    for (const tp of st.trailParticles) {
      const life = (tp.yOffset + t * 0.85) % 2.15;
      const norm = life / 2.15;
      const a = tp.phase + t * tp.speed;
      const trailBack = -0.2 - norm * 0.48;
      tp.mesh.position.set(
        Math.cos(a) * tp.radius * (1 - norm * 0.25),
        0.18 + life,
        Math.sin(a) * tp.radius * 0.65 + trailBack * Math.abs(Math.sin(tp.phase))
      );
      tp.mesh.scale.setScalar(Math.max(0.3, 1.15 - norm * 0.75));
      tp.mesh.material.opacity = Math.max(0.15, (1 - norm) * 0.92);
      tp.mesh.rotation.y = t * 3.4;
      tp.mesh.rotation.x = t * 2.5;
    }
  });

  updaters.push((t) => {
    if (!omniscientDynamicState || !omniscientSkinGroup.visible) return;
    const st = omniscientDynamicState;

    const eyePulse = 1 + Math.sin(t * 3.6) * 0.14;
    st.eyePupil.scale.set(0.58 * eyePulse, 1.4 * eyePulse, 0.45);
    st.eyeIris.rotation.z = t * 2.2;
    st.chestEyeGroup.position.y = 1.19 + Math.sin(t * 2.4) * 0.01;
    st.chestArcs.forEach((arc, idx) => {
      const ang = (idx / st.chestArcs.length) * Math.PI * 2 + t * 1.35;
      arc.position.set(Math.cos(ang) * 0.15, Math.sin(ang) * 0.15, 0);
      arc.rotation.z = ang + Math.PI / 2;
    });

    st.frontTabardGroup.rotation.x = -0.06 + Math.sin(t * 2.4) * 0.06;

    st.pauldrons.forEach((p) => {
      p.grp.position.y = 1.42 + Math.sin(t * 2.8 + p.idx * 1.5) * 0.022;
      p.crystal.rotation.y = t * 2.6;
      p.crystal.position.y = 0.31 + Math.sin(t * 3.8 + p.idx * 1.2) * 0.018;
      p.crystalRing.rotation.z = (p.idx === 0 ? 1 : -1) * t * 2.0;
    });

    st.wristRings.forEach((wr) => {
      wr.mesh.rotation.z = (wr.idx === 0 ? 1 : -1) * t * 2.4;
    });
    st.ankleRings.forEach((ar) => {
      ar.mesh.rotation.z = (ar.idx === 0 ? -1 : 1) * t * 2.1;
    });

    st.cloakTails.forEach((tail) => {
      tail.grp.rotation.x = 0.15 + Math.sin(t * 3.0 + tail.idx * 0.55) * (0.1 + tail.dist * 0.015);
      tail.grp.rotation.z = Math.sin(t * 2.1 + tail.idx * 0.7) * 0.04;
    });

    st.thirdEyeRim.rotation.z = t * 1.8;
    st.thirdEyeOuter.rotation.z = -t * 1.3;
    const thirdScale = 0.92 + Math.sin(t * 5.0) * 0.2;
    st.thirdEyeCore.scale.set(0.75 * thirdScale, 1.35 * thirdScale, 0.6);

    omniscientCrownGroup.position.y = 0.45 + Math.sin(t * 2.6) * 0.03;
    st.crownBase.rotation.z = t * 1.0;
    st.crownUpper.rotation.z = -t * 1.65;
    st.crownMeridian.rotation.z = t * 1.25;
    st.zenithEye.rotation.y = t * 2.2;
    st.zenithCage.rotation.y = -t * 3.1;
    st.zenithCage.rotation.x = t * 1.4;
    st.zenithEye.position.y = 0.18 + Math.sin(t * 3.2) * 0.024;
    for (const sp of st.crownSpikes) {
      const a = sp.baseAngle + t * 1.15;
      sp.mesh.position.set(
        Math.cos(a) * 0.285,
        0.09 + Math.sin(t * 3.8 + sp.idx) * 0.02,
        Math.sin(a) * 0.285
      );
      sp.mesh.rotation.y = -a;
    }

    omniscientWheelGroup.rotation.z = t * 0.48;
    st.wheelHex.rotation.z = -t * 1.3;
    st.wheelMid.rotation.z = -t * 0.78;
    st.wheelGyro.rotation.x = Math.sin(t * 1.2) * 0.45;
    st.wheelGyro.rotation.y = 0.48 + t * 0.95;
    for (const we of st.wheelEyes) {
      const pulse = 0.86 + Math.sin(t * 4.4 + we.idx * 0.78) * 0.22;
      we.iris.scale.set(0.55 * pulse, 1.3 * pulse, 0.65);
    }

    for (const w of st.seraphicWings) {
      w.grp.rotation.y = w.side * (0.26 + Math.sin(t * 2.5 + w.phase) * 0.17);
      w.grp.rotation.z = w.side * Math.sin(t * 1.9 + w.phase) * 0.055;
    }

    st.relicOrbitRing.rotation.z = t * 0.85;
    st.relicSubRing.rotation.z = -t * 0.7;
    for (const rel of st.cielRelics) {
      const a = rel.phase + t * 1.2;
      rel.grp.position.set(
        Math.cos(a) * 0.9,
        1.24 + Math.sin(a) * 0.21 + Math.sin(t * 3.0 + rel.idx) * 0.04,
        Math.sin(a) * 0.9
      );
      rel.grp.rotation.y = t * 2.2;
      rel.grp.rotation.x = t * 1.05;
    }

    st.floorGoldRing.rotation.z = t * 1.15;
    const floorPulse = 1 + Math.sin(t * 3.4) * 0.055;
    st.floorGoldRing.scale.set(floorPulse, floorPulse, 1);
    st.floorOctagramGroup.rotation.y = -t * 0.95;
    st.floorOctagon.rotation.z = t * 0.85;
    for (const pil of st.floorPillars) {
      const a = pil.angle + t * 0.65;
      pil.mesh.position.set(
        Math.cos(a) * 0.9,
        0.16 + Math.sin(t * 3.2 + pil.idx * 1.57) * 0.045,
        Math.sin(a) * 0.9
      );
      pil.mesh.rotation.y = t * 2.3;
    }

    st.ophanimRingA.rotation.x = 0.85 + Math.sin(t * 1.25) * 0.35;
    st.ophanimRingA.rotation.y = t * 1.3;
    st.ophanimRingB.rotation.y = 0.95 + Math.cos(t * 1.15) * 0.35;
    st.ophanimRingB.rotation.z = -t * 1.4;
    st.omniscientGlowMat.opacity = 0.12 + Math.sin(t * 3.8) * 0.045;

    for (const m of st.omniscientMotes) {
      const life = (m.yOffset + t * 0.75) % 2.3;
      const norm = life / 2.3;
      const a = m.phase + t * m.speed;
      m.mesh.position.set(
        Math.cos(a) * m.radius * (1 - norm * 0.22),
        0.16 + life,
        Math.sin(a) * m.radius * (1 - norm * 0.22)
      );
      m.mesh.scale.setScalar(Math.max(0.32, 1.12 - norm * 0.72));
      m.mesh.material.opacity = Math.max(0.16, (1 - norm) * 0.92);
      m.mesh.rotation.y = t * 3.1;
      m.mesh.rotation.x = t * 2.2;
    }
  });

  const setDivineSpecialty = (specialtyInput) => {
    if (!specialtyInput) {
      currentDivineSpec = null;
      currentSecretActive = false;
      currentOmniscientActive = false;
      delete skin.divineSpecialty;
      delete skin.secretSkin;
      delete skin.omniscientSkin;
      buildDivineVisuals(null);
      buildSecretUltimateVisuals(false);
      buildOmniscientVisuals(false);
      return null;
    }
    if (isLouisOmniscientSkinId(specialtyInput)) {
      currentDivineSpec = null;
      currentSecretActive = false;
      currentOmniscientActive = true;
      skin.divineSpecialty = LOUIS_OMNISCIENT_SKIN_ID;
      skin.omniscientSkin = true;
      delete skin.secretSkin;
      buildDivineVisuals(null);
      buildSecretUltimateVisuals(false);
      buildOmniscientVisuals(true);
      updateEffects(0);
      return LOUIS_OMNISCIENT_SKIN;
    }
    if (isUltimateSecretSkinId(specialtyInput)) {
      currentDivineSpec = null;
      currentOmniscientActive = false;
      currentSecretActive = true;
      skin.divineSpecialty = ULTIMATE_SECRET_SKIN_ID;
      skin.secretSkin = true;
      delete skin.omniscientSkin;
      buildDivineVisuals(null);
      buildOmniscientVisuals(false);
      buildSecretUltimateVisuals(true);
      updateEffects(0);
      return ULTIMATE_SECRET_SKIN;
    }
    currentSecretActive = false;
    currentOmniscientActive = false;
    delete skin.secretSkin;
    delete skin.omniscientSkin;
    buildSecretUltimateVisuals(false);
    buildOmniscientVisuals(false);
    currentDivineSpec = resolveAscensionSpecialty(specialtyInput);
    skin.divineSpecialty = currentDivineSpec.id;
    buildDivineVisuals(currentDivineSpec);
    updateEffects(0);
    return currentDivineSpec;
  };
  const setOmniscientSkin = (enabled) => {
    if (enabled) {
      return setDivineSpecialty(LOUIS_OMNISCIENT_SKIN_ID);
    }
    if (currentOmniscientActive) {
      return setDivineSpecialty(null);
    }
    return null;
  };
  const setSecretSkin = (enabled) => {
    if (enabled) {
      return setDivineSpecialty(ULTIMATE_SECRET_SKIN_ID);
    }
    if (currentSecretActive) {
      return setDivineSpecialty(null);
    }
    return null;
  };
  const hasOmniscientSkin = () => Boolean(currentOmniscientActive && omniscientSkinGroup.visible);
  const hasSecretSkin = () => Boolean(currentSecretActive && secretSkinGroup.visible);
  const hasDivineSkin = () =>
    Boolean((currentDivineSpec && divineSkinGroup.visible) || hasSecretSkin() || hasOmniscientSkin());
  const getDivineSpecialty = () =>
    currentOmniscientActive
      ? LOUIS_OMNISCIENT_SKIN_ID
      : currentSecretActive
        ? ULTIMATE_SECRET_SKIN_ID
        : currentDivineSpec
          ? currentDivineSpec.id
          : null;

  const shopSkinGroup = new THREE.Group();
  shopSkinGroup.name = 'shop-skin-group';
  group.add(shopSkinGroup);
  const shopSkinHeadGroup = new THREE.Group();
  shopSkinHeadGroup.name = 'shop-skin-head-group';
  headGroup.add(shopSkinHeadGroup);

  const shopAccessoryGroup = new THREE.Group();
  shopAccessoryGroup.name = 'shop-accessory-group';
  group.add(shopAccessoryGroup);
  const shopAccessoryHeadGroup = new THREE.Group();
  shopAccessoryHeadGroup.name = 'shop-accessory-head-group';
  headGroup.add(shopAccessoryHeadGroup);

  let currentShopSkinId = skin.shopSkinId && isShopSkinId(skin.shopSkinId) ? skin.shopSkinId : null;
  let currentShopAccessoryId =
    skin.equippedTrail && isShopAccessoryId(skin.equippedTrail) ? skin.equippedTrail : null;
  let shopSkinDyn = null;
  let shopAccDyn = null;

  const freezeStaticShopNodes = (root, dynNodes) => {
    root.traverse((child) => {
      if (child === root || dynNodes.has(child)) return;
      child.updateMatrix();
      child.matrixAutoUpdate = false;
    });
  };

  const buildShopSkinVisuals = (shopId) => {
    disposeObject3D(shopSkinGroup);
    disposeObject3D(shopSkinHeadGroup);
    shopSkinGroup.clear();
    shopSkinHeadGroup.clear();
    shopSkinDyn = null;
    const spec = getShopSkinById(shopId);
    if (!spec) {
      shopSkinGroup.visible = false;
      shopSkinHeadGroup.visible = false;
      return;
    }
    shopSkinGroup.visible = true;
    shopSkinHeadGroup.visible = true;

    const accentMat = new THREE.MeshStandardMaterial({
      color: spec.accentColor,
      emissive: spec.emissiveColor || spec.accentColor,
      emissiveIntensity: 1.5,
      metalness: 0.85,
      roughness: 0.18
    });
    const armorMat = new THREE.MeshStandardMaterial({
      color: spec.outfitColor,
      metalness: 0.78,
      roughness: 0.24
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: spec.trimColor || spec.accentColor,
      emissive: spec.emissiveColor || spec.accentColor,
      emissiveIntensity: 0.9,
      metalness: 0.7,
      roughness: 0.25
    });
    const dynNodes = new Set();

    if (spec.id === 'shop_neon_tech') {
      for (const sx of [-0.26, 0.26]) {
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.24), armorMat);
        pad.position.set(sx, 1.38, 0);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.26), accentMat);
        strip.position.set(sx, 1.42, 0);
        shopSkinGroup.add(pad, strip);
      }
      const chestBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.04), accentMat);
      chestBar.position.set(0, 1.2, 0.16);
      shopSkinGroup.add(chestBar);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.08), accentMat);
      visor.position.set(0, 0.04, 0.16);
      shopSkinHeadGroup.add(visor);
    } else if (spec.id === 'shop_agent_soc') {
      const shield = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), accentMat);
      shield.scale.set(1, 1.2, 0.35);
      shield.position.set(0, 1.18, 0.16);
      shopSkinGroup.add(shield);
      const rig = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.08), armorMat);
      rig.position.set(0, 1.12, -0.15);
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.3, 8), accentMat);
      antenna.position.set(-0.14, 1.4, -0.16);
      shopSkinGroup.add(rig, antenna);
      const micBoom = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.04), trimMat);
      micBoom.position.set(0.15, -0.02, 0.12);
      shopSkinHeadGroup.add(micBoom);
      dynNodes.add(shield);
      shopSkinDyn = { shield };
    } else if (spec.id === 'shop_fiber_eng') {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.12), armorMat);
      pack.position.set(0, 1.12, -0.17);
      shopSkinGroup.add(pack);
      const strands = [];
      for (let i = -1; i <= 1; i++) {
        const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8), accentMat);
        strand.position.set(i * 0.08, 1.26, -0.23);
        strand.rotation.z = i * 0.18;
        shopSkinGroup.add(strand);
        strands.push(strand);
        dynNodes.add(strand);
      }
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.1), accentMat);
      visor.position.set(0, 0.04, 0.16);
      shopSkinHeadGroup.add(visor);
      shopSkinDyn = { strands };
    } else if (spec.id === 'shop_steampunk_copper') {
      const gear1 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 12), accentMat);
      gear1.position.set(-0.1, 1.14, -0.16);
      const gear2 = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 10), accentMat);
      gear2.position.set(0.1, 1.02, -0.16);
      shopSkinGroup.add(gear1, gear2);
      for (const gx of [-0.085, 0.085]) {
        const goggle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16), trimMat);
        goggle.position.set(gx, 0.05, 0.18);
        shopSkinHeadGroup.add(goggle);
      }
      dynNodes.add(gear1, gear2);
      shopSkinDyn = { gear1, gear2 };
    } else if (spec.id === 'shop_hacker_matrix') {
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.08), accentMat);
      visor.position.set(0, 0.04, 0.16);
      shopSkinHeadGroup.add(visor);
      const bars = [];
      for (let i = 0; i < 4; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.04), i % 2 === 0 ? accentMat : trimMat);
        bar.position.set((i - 1.5) * 0.11, 1.14, -0.18);
        shopSkinGroup.add(bar);
        bars.push({ mesh: bar, idx: i });
        dynNodes.add(bar);
      }
      shopSkinDyn = { bars };
    } else if (spec.id === 'shop_network_astro') {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.16), armorMat);
      pack.position.set(0, 1.1, -0.2);
      shopSkinGroup.add(pack);
      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.08, 12), accentMat);
      dish.position.set(0.14, 1.38, -0.22);
      dish.rotation.x = -Math.PI / 3;
      shopSkinGroup.add(dish);
      const astroHelmet = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 12),
        new THREE.MeshStandardMaterial({
          color: '#38bdf8',
          transparent: true,
          opacity: 0.38,
          roughness: 0.12,
          metalness: 0.3
        })
      );
      astroHelmet.position.set(0, 0.04, 0.02);
      shopSkinHeadGroup.add(astroHelmet);
      dynNodes.add(dish);
      shopSkinDyn = { dish };
    } else if (spec.id === 'shop_cyber_samurai') {
      [-0.31, 0.31].forEach((px) => {
        const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.28), armorMat);
        pauldron.position.set(px, 1.38, 0);
        shopSkinGroup.add(pauldron);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.3), accentMat);
        trim.position.set(px, 1.44, 0);
        shopSkinGroup.add(trim);
      });
      const katanaBlade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.78, 0.045), accentMat);
      katanaBlade.position.set(0.14, 1.16, -0.18);
      katanaBlade.rotation.z = -0.58;
      shopSkinGroup.add(katanaBlade);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 4), accentMat);
      crest.position.set(0, 0.28, 0.12);
      shopSkinHeadGroup.add(crest);
    } else if (spec.id === 'shop_overclocked_gold') {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.024, 10, 28), accentMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, 0.36, 0);
      shopSkinHeadGroup.add(halo);
      const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 24), accentMat);
      coreRing.position.set(0, 1.14, 0.16);
      shopSkinGroup.add(coreRing);
      for (const side of [-1, 1]) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.03), trimMat);
        fin.position.set(side * 0.22, 1.2, -0.18);
        fin.rotation.z = -side * 0.32;
        shopSkinGroup.add(fin);
      }
      dynNodes.add(halo, coreRing);
      shopSkinDyn = { halo, coreRing };
    } else {
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.08), accentMat);
      visor.position.set(0, 0.04, 0.16);
      shopSkinHeadGroup.add(visor);
      const backNode = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), accentMat);
      backNode.position.set(0, 1.12, -0.18);
      shopSkinGroup.add(backNode);
      dynNodes.add(backNode);
      shopSkinDyn = { backNode };
    }

    freezeStaticShopNodes(shopSkinGroup, dynNodes);
    freezeStaticShopNodes(shopSkinHeadGroup, dynNodes);
  };

  const buildShopAccessoryVisuals = (accId) => {
    disposeObject3D(shopAccessoryGroup);
    disposeObject3D(shopAccessoryHeadGroup);
    shopAccessoryGroup.clear();
    shopAccessoryHeadGroup.clear();
    shopAccDyn = null;
    const spec = getShopAccessoryById(accId);
    if (!spec) {
      shopAccessoryGroup.visible = false;
      shopAccessoryHeadGroup.visible = false;
      return;
    }
    shopAccessoryGroup.visible = true;
    shopAccessoryHeadGroup.visible = true;

    const glowMat = new THREE.MeshStandardMaterial({
      color: spec.primaryColor,
      emissive: spec.emissiveColor || spec.primaryColor,
      emissiveIntensity: 1.8,
      roughness: 0.15,
      metalness: 0.5
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: spec.accentColor,
      emissive: spec.accentColor,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.4
    });
    const dynNodes = new Set();

    if (spec.id === 'acc_holo_visor') {
      const holoVisor = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.1, 0.14),
        new THREE.MeshStandardMaterial({
          color: spec.primaryColor,
          emissive: spec.emissiveColor,
          emissiveIntensity: 1.8,
          transparent: true,
          opacity: 0.78
        })
      );
      holoVisor.position.set(0, 0.04, 0.17);
      shopAccessoryHeadGroup.add(holoVisor);
    } else if (spec.id === 'acc_binary_aura') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.02, 8, 32), glowMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.95;
      shopAccessoryGroup.add(ring);
      dynNodes.add(ring);
      const nodes = [];
      for (let i = 0; i < 8; i++) {
        const node = new THREE.Mesh(
          new THREE.BoxGeometry(0.05, 0.09, 0.05),
          i % 2 === 0 ? glowMat : accentMat
        );
        shopAccessoryGroup.add(node);
        dynNodes.add(node);
        nodes.push({ mesh: node, idx: i });
      }
      shopAccDyn = { kind: 'aura', ring, nodes };
    } else if (spec.id === 'acc_neon_circuit_trail') {
      const baseDisc = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.024, 8, 28), glowMat);
      baseDisc.rotation.x = Math.PI / 2;
      baseDisc.position.y = 0.04;
      shopAccessoryGroup.add(baseDisc);
      dynNodes.add(baseDisc);
      const sparks = [];
      for (let i = 0; i < 10; i++) {
        const spark = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.04, 0),
          i % 2 === 0 ? glowMat : accentMat
        );
        shopAccessoryGroup.add(spark);
        dynNodes.add(spark);
        sparks.push({ mesh: spark, idx: i });
      }
      shopAccDyn = { kind: 'trail', baseDisc, sparks };
    } else if (spec.id === 'acc_cyber_halo_ears') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.022, 8, 20, Math.PI), glowMat);
      band.position.set(0, 0.12, 0);
      shopAccessoryHeadGroup.add(band);
      for (const side of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.13, 4), accentMat);
        ear.position.set(side * 0.14, 0.28, 0);
        ear.rotation.z = -side * 0.25;
        shopAccessoryHeadGroup.add(ear);
      }
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 24), glowMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, 0.38, 0);
      shopAccessoryHeadGroup.add(halo);
      dynNodes.add(halo);
      shopAccDyn = { kind: 'ears', halo };
    } else if (spec.id === 'acc_quantum_wings') {
      const wings = [];
      for (const side of [-1, 1]) {
        const wPivot = new THREE.Group();
        wPivot.position.set(side * 0.14, 1.24, -0.16);
        dynNodes.add(wPivot);
        for (let b = 0; b < 3; b++) {
          const feather = new THREE.Mesh(
            new THREE.BoxGeometry(0.42 - b * 0.08, 0.06, 0.02),
            b % 2 === 0 ? glowMat : accentMat
          );
          feather.position.set(side * (0.22 - b * 0.03), 0.12 - b * 0.11, 0);
          feather.rotation.z = side * (0.35 - b * 0.18);
          wPivot.add(feather);
          dynNodes.add(feather);
        }
        shopAccessoryGroup.add(wPivot);
        wings.push({ pivot: wPivot, side });
      }
      const crown = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 8, 24), glowMat);
      crown.rotation.x = Math.PI / 2;
      crown.position.set(0, 0.38, 0);
      shopAccessoryHeadGroup.add(crown);
      dynNodes.add(crown);
      shopAccDyn = { kind: 'wings', wings, crown };
    }

    freezeStaticShopNodes(shopAccessoryGroup, dynNodes);
    freezeStaticShopNodes(shopAccessoryHeadGroup, dynNodes);
  };

  buildShopSkinVisuals(currentShopSkinId);
  buildShopAccessoryVisuals(currentShopAccessoryId);

  updaters.push((t) => {
    if (shopSkinDyn) {
      if (shopSkinDyn.halo) {
        shopSkinDyn.halo.rotation.z = t * 1.6;
      }
      if (shopSkinDyn.coreRing) {
        shopSkinDyn.coreRing.rotation.z = -t * 2.2;
      }
      if (shopSkinDyn.shield) {
        shopSkinDyn.shield.rotation.y = t * 1.8;
      }
      if (shopSkinDyn.dish) {
        shopSkinDyn.dish.rotation.y = Math.sin(t * 1.4) * 0.45;
      }
      if (shopSkinDyn.strands) {
        for (let i = 0; i < shopSkinDyn.strands.length; i++) {
          shopSkinDyn.strands[i].position.y = 1.26 + Math.sin(t * 3.2 + i) * 0.03;
        }
      }
      if (shopSkinDyn.bars) {
        for (const b of shopSkinDyn.bars) {
          b.mesh.position.y = 1.14 + Math.sin(t * 4.0 + b.idx * 0.9) * 0.08;
        }
      }
      if (shopSkinDyn.gear1 && shopSkinDyn.gear2) {
        shopSkinDyn.gear1.rotation.z = t * 1.8;
        shopSkinDyn.gear2.rotation.z = -t * 2.4;
      }
      if (shopSkinDyn.backNode) {
        shopSkinDyn.backNode.rotation.y = t * 2.0;
      }
    }
    if (shopAccDyn) {
      if (shopAccDyn.kind === 'aura') {
        shopAccDyn.ring.rotation.z = t * 1.4;
        for (const n of shopAccDyn.nodes) {
          const a = (n.idx / shopAccDyn.nodes.length) * Math.PI * 2 + t * 2.0;
          n.mesh.position.set(
            Math.cos(a) * 0.56,
            0.75 + Math.sin(t * 3.2 + n.idx) * 0.35,
            Math.sin(a) * 0.56
          );
          n.mesh.rotation.y = -a;
        }
      } else if (shopAccDyn.kind === 'trail') {
        shopAccDyn.baseDisc.rotation.z = -t * 1.8;
        for (const sp of shopAccDyn.sparks) {
          const a = (sp.idx / shopAccDyn.sparks.length) * Math.PI * 2 + t * 2.4;
          const r = 0.32 + (sp.idx % 3) * 0.12;
          sp.mesh.position.set(
            Math.cos(a) * r,
            0.08 + ((t * 0.7 + sp.idx * 0.14) % 1.1),
            Math.sin(a) * r - 0.12
          );
          sp.mesh.rotation.y = t * 3.0;
        }
      } else if (shopAccDyn.kind === 'ears' && shopAccDyn.halo) {
        shopAccDyn.halo.rotation.z = t * 1.5;
      } else if (shopAccDyn.kind === 'wings') {
        for (const w of shopAccDyn.wings) {
          w.pivot.rotation.y = w.side * (0.2 + Math.sin(t * 3.4) * 0.16);
        }
        if (shopAccDyn.crown) {
          shopAccDyn.crown.rotation.z = t * 1.4;
        }
      }
    }
  });

  const setShopSkin = (nextId) => {
    currentShopSkinId = isShopSkinId(nextId) ? nextId : null;
    if (currentShopSkinId) {
      skin.shopSkinId = currentShopSkinId;
    } else {
      delete skin.shopSkinId;
    }
    buildShopSkinVisuals(currentShopSkinId);
    updateEffects(0);
    return getShopSkinById(currentShopSkinId);
  };

  const setShopAccessory = (nextId) => {
    currentShopAccessoryId = isShopAccessoryId(nextId) ? nextId : null;
    if (currentShopAccessoryId) {
      skin.equippedTrail = currentShopAccessoryId;
    } else {
      delete skin.equippedTrail;
    }
    buildShopAccessoryVisuals(currentShopAccessoryId);
    updateEffects(0);
    return getShopAccessoryById(currentShopAccessoryId);
  };

  const hasShopSkin = () => Boolean(currentShopSkinId && shopSkinGroup.visible);
  const getShopSkinId = () => currentShopSkinId;
  const hasShopAccessory = () => Boolean(currentShopAccessoryId && shopAccessoryGroup.visible);
  const getShopAccessoryId = () => currentShopAccessoryId;

  const updateEffects = (elapsed = 0) => {
    for (const fn of updaters) fn(elapsed);
  };
  updateEffects(0);

  const setFirstPersonVrHidden = (hidden) => {
    const vis = !hidden;
    headGroup.visible = vis;
    leftArm.visible = vis;
    rightArm.visible = vis;
  };

  const hasBattlePassSkin = () => Boolean(skin.battlePassTier || showcase);
  const getBattlePassTier = () => skin.battlePassTier || null;

  return {
    group,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    headGroup,
    torsoMat,
    creatorAuraGroup,
    setCreatorAura,
    hasCreatorAura,
    divineSkinGroup,
    divineArmorGroup,
    divineAuraGroup,
    energyCrownGroup,
    specialtyAccessoryGroup,
    secretSkinGroup,
    cosmicWingsGroup,
    quantumRingsGroup,
    cosmicHaloGroup,
    particleTrailGroup,
    omniscientSkinGroup,
    omniscientArmorGroup,
    omniscientWingsGroup,
    omniscientWheelGroup,
    omniscientRelicsGroup,
    omniscientSanctuaryGroup,
    omniscientMotesGroup,
    omniscientMaskGroup,
    omniscientCrownGroup,
    shopSkinGroup,
    shopSkinHeadGroup,
    shopAccessoryGroup,
    shopAccessoryHeadGroup,
    setDivineSpecialty,
    setOmniscientSkin,
    setSecretSkin,
    hasOmniscientSkin,
    hasSecretSkin,
    hasDivineSkin,
    getDivineSpecialty,
    hasBattlePassSkin,
    getBattlePassTier,
    setShopSkin,
    hasShopSkin,
    getShopSkinId,
    setShopAccessory,
    hasShopAccessory,
    getShopAccessoryId,
    setFirstPersonVrHidden,
    updateEffects
  };
}

export function attachRemoteVrVisuals(avatar, rawSkin = {}) {
  if (!avatar?.group) return null;
  const vrRoot = new THREE.Group();
  vrRoot.visible = false;
  avatar.group.add(vrRoot);

  const leftHand = buildArticulatedVRHand({ handedness: 'left', skin: rawSkin });
  const rightHand = buildArticulatedVRHand({ handedness: 'right', skin: rawSkin });
  vrRoot.add(leftHand.root);
  vrRoot.add(rightHand.root);

  const watchMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    metalness: 0.78,
    roughness: 0.25
  });
  const watchScreenMat = new THREE.MeshBasicMaterial({ color: '#22d3ee' });
  const remoteWatch = new THREE.Group();
  const watchBody = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.012, 0.046), watchMat);
  remoteWatch.add(watchBody);
  const watchFace = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.004, 0.038), watchScreenMat);
  watchFace.position.y = 0.006;
  remoteWatch.add(watchFace);
  remoteWatch.position.set(0.026, 0.024, 0.048);
  remoteWatch.rotation.set(0.18, 0, -0.73);
  leftHand.root.add(remoteWatch);

  let remoteVisorGroup = null;
  if (avatar.headGroup && !rawSkin?.showcase?.accessories?.includes('vr_gold') && !rawSkin?.showcase?.accessories?.includes('cyber_visor')) {
    remoteVisorGroup = new THREE.Group();
    remoteVisorGroup.visible = false;
    const hmdBodyMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      metalness: 0.45,
      roughness: 0.35
    });
    const hmdLensMat = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      emissive: '#22d3ee',
      emissiveIntensity: 0.85,
      metalness: 0.85,
      roughness: 0.15
    });
    const hmdFront = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.12), hmdBodyMat);
    hmdFront.position.set(0, 0.03, 0.165);
    remoteVisorGroup.add(hmdFront);
    const hmdGlow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.065, 0.02), hmdLensMat);
    hmdGlow.position.set(0, 0.03, 0.22);
    remoteVisorGroup.add(hmdGlow);
    const hmdStrap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.36), hmdBodyMat);
    hmdStrap.position.set(0, 0.04, 0);
    remoteVisorGroup.add(hmdStrap);
    avatar.headGroup.add(remoteVisorGroup);
  }

  const armMat = avatar.torsoMat || new THREE.MeshStandardMaterial({ color: '#22d3ee', roughness: 0.55 });
  const elbowMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5, roughness: 0.4 });
  const makeTwoPartArm = () => {
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.115, 1), armMat);
    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1), armMat);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), elbowMat);
    upper.castShadow = true;
    forearm.castShadow = true;
    vrRoot.add(upper);
    vrRoot.add(forearm);
    vrRoot.add(elbow);
    return { upper, forearm, elbow };
  };
  const leftArmSeg = makeTwoPartArm();
  const rightArmSeg = makeTwoPartArm();

  const targetHeadQuat = new THREE.Quaternion();
  const targetLeftPos = new THREE.Vector3(-0.26, 1.18, -0.25);
  const targetRightPos = new THREE.Vector3(0.26, 1.18, -0.25);
  const targetLeftQuat = new THREE.Quaternion();
  const targetRightQuat = new THREE.Quaternion();

  const invGroupQuat = new THREE.Quaternion();
  const flipYQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
  const tempDesiredHead = new THREE.Quaternion();
  const yAxis = new THREE.Vector3(0, 1, 0);
  const zAxis = new THREE.Vector3(0, 0, 1);
  const shoulderLocal = new THREE.Vector3();
  const wristLocal = new THREE.Vector3();
  const elbowLocal = new THREE.Vector3();
  const cuffOffset = new THREE.Vector3();
  const segDir = new THREE.Vector3();
  const outDir = new THREE.Vector3();
  const midPt = new THREE.Vector3();

  let active = false;
  let lastPose = {
    left: { grip: 0, trigger: 0, thumb: 0, fingers: null },
    right: { grip: 0, trigger: 0, thumb: 0, fingers: null }
  };

  const alignSegment = (mesh, fromVec, toVec) => {
    const len = fromVec.distanceTo(toVec);
    mesh.visible = len > 0.03;
    if (!mesh.visible) return;
    midPt.copy(fromVec).add(toVec).multiplyScalar(0.5);
    mesh.position.copy(midPt);
    mesh.scale.set(1, 1, Math.min(0.65, Math.max(0.05, len)));
    segDir.subVectors(toVec, fromVec).normalize();
    mesh.quaternion.setFromUnitVectors(zAxis, segDir);
  };

  const placeArmSpan = (armSeg, shoulderX, handRoot, sideSign) => {
    const bodyYaw = avatar.group.rotation.y - Math.PI;
    shoulderLocal.set(shoulderX, 1.34, 0).applyAxisAngle(yAxis, bodyYaw);
    cuffOffset.set(0, 0, 0.068).applyQuaternion(handRoot.quaternion);
    wristLocal.copy(handRoot.position).add(cuffOffset);
    const totalLen = shoulderLocal.distanceTo(wristLocal);
    if (totalLen < 0.05) {
      armSeg.upper.visible = false;
      armSeg.forearm.visible = false;
      armSeg.elbow.visible = false;
      return;
    }
    outDir.set(sideSign * 0.26, -0.38, 0.14).applyAxisAngle(yAxis, bodyYaw).normalize();
    const bendAmt = Math.max(0.02, (0.64 - Math.min(0.64, totalLen)) * 0.35);
    elbowLocal.copy(shoulderLocal).lerp(wristLocal, 0.48).addScaledVector(outDir, bendAmt);
    armSeg.elbow.visible = true;
    armSeg.elbow.position.copy(elbowLocal);
    alignSegment(armSeg.upper, shoulderLocal, elbowLocal);
    alignSegment(armSeg.forearm, elbowLocal, wristLocal);
  };

  const update = (vrData, dt = 0.016, elapsed = 0) => {
    const isActive = Boolean(vrData && vrData.active);
    if (!isActive) {
      if (active) {
        active = false;
        vrRoot.visible = false;
        if (remoteVisorGroup) remoteVisorGroup.visible = false;
        if (avatar.leftArm) avatar.leftArm.visible = true;
        if (avatar.rightArm) avatar.rightArm.visible = true;
        if (avatar.headGroup) {
          avatar.headGroup.quaternion.identity();
          avatar.headGroup.position.set(0, 1.58, 0);
        }
      }
      return;
    }

    if (!active) {
      active = true;
      vrRoot.visible = true;
      if (remoteVisorGroup) remoteVisorGroup.visible = true;
      if (avatar.leftArm) avatar.leftArm.visible = false;
      if (avatar.rightArm) avatar.rightArm.visible = false;
      if (vrData.leftHand) {
        leftHand.root.position.set(vrData.leftHand.px, vrData.leftHand.py, vrData.leftHand.pz);
        leftHand.root.quaternion.set(vrData.leftHand.qx, vrData.leftHand.qy, vrData.leftHand.qz, vrData.leftHand.qw).normalize();
      }
      if (vrData.rightHand) {
        rightHand.root.position.set(vrData.rightHand.px, vrData.rightHand.py, vrData.rightHand.pz);
        rightHand.root.quaternion.set(vrData.rightHand.qx, vrData.rightHand.qy, vrData.rightHand.qz, vrData.rightHand.qw).normalize();
      }
    }

    vrRoot.rotation.y = -avatar.group.rotation.y;
    const smooth = Math.min(1, Math.max(0.22, 1 - Math.exp(-18 * (Number(dt) || 0.016))));

    if (vrData.head && avatar.headGroup) {
      targetHeadQuat.set(vrData.head.qx, vrData.head.qy, vrData.head.qz, vrData.head.qw).normalize();
      invGroupQuat.copy(avatar.group.quaternion).invert();
      tempDesiredHead.copy(invGroupQuat).multiply(targetHeadQuat).multiply(flipYQuat);
      avatar.headGroup.quaternion.slerp(tempDesiredHead, smooth);
      const hy = Math.max(1.05, Math.min(2.1, Number(vrData.head.py) || 1.58));
      avatar.headGroup.position.y += (hy - avatar.headGroup.position.y) * smooth;
    }

    if (vrData.leftHand) {
      targetLeftPos.set(vrData.leftHand.px, vrData.leftHand.py, vrData.leftHand.pz);
      targetLeftQuat.set(vrData.leftHand.qx, vrData.leftHand.qy, vrData.leftHand.qz, vrData.leftHand.qw).normalize();
      leftHand.root.position.lerp(targetLeftPos, smooth);
      leftHand.root.quaternion.slerp(targetLeftQuat, smooth);
      lastPose.left.trigger = vrData.leftHand.trigger || 0;
      lastPose.left.grip = vrData.leftHand.grip || 0;
      lastPose.left.thumb = vrData.leftHand.thumb || 0;
      lastPose.left.fingers = vrData.leftHand.fingers || null;
    }

    if (vrData.rightHand) {
      targetRightPos.set(vrData.rightHand.px, vrData.rightHand.py, vrData.rightHand.pz);
      targetRightQuat.set(vrData.rightHand.qx, vrData.rightHand.qy, vrData.rightHand.qz, vrData.rightHand.qw).normalize();
      rightHand.root.position.lerp(targetRightPos, smooth);
      rightHand.root.quaternion.slerp(targetRightQuat, smooth);
      lastPose.right.trigger = vrData.rightHand.trigger || 0;
      lastPose.right.grip = vrData.rightHand.grip || 0;
      lastPose.right.thumb = vrData.rightHand.thumb || 0;
      lastPose.right.fingers = vrData.rightHand.fingers || null;
    }

    leftHand.setPose({ ...lastPose.left, dt, elapsed });
    rightHand.setPose({ ...lastPose.right, dt, elapsed });

    placeArmSpan(leftArmSeg, -0.29, leftHand.root, -1);
    placeArmSpan(rightArmSeg, 0.29, rightHand.root, 1);
  };

  const applySkin = (nextSkin) => {
    leftHand.applySkin(nextSkin);
    rightHand.applySkin(nextSkin);
    if (avatar.torsoMat) {
      leftArmSeg.upper.material = avatar.torsoMat;
      leftArmSeg.forearm.material = avatar.torsoMat;
      rightArmSeg.upper.material = avatar.torsoMat;
      rightArmSeg.forearm.material = avatar.torsoMat;
    }
  };

  const dispose = () => {
    leftHand.dispose();
    rightHand.dispose();
    watchBody.geometry.dispose();
    watchFace.geometry.dispose();
    watchMat.dispose();
    watchScreenMat.dispose();
    if (remoteVisorGroup) {
      disposeObject3D(remoteVisorGroup);
    }
    elbowMat.dispose();
    [leftArmSeg, rightArmSeg].forEach((seg) => {
      seg.upper.geometry.dispose();
      seg.forearm.geometry.dispose();
      seg.elbow.geometry.dispose();
    });
  };

  return {
    vrRoot,
    leftHand,
    rightHand,
    leftArmSeg,
    rightArmSeg,
    remoteWatch,
    remoteVisorGroup,
    update,
    applySkin,
    dispose
  };
}

export function animateAvatarLimbs(avatar, dt, { isMoving, isGrounded = true, speedRatio = 1 }) {
  if (!avatar) return 0;
  let nextPhase = avatar._walkPhase || 0;
  if (!isGrounded) {
    avatar.leftLeg.rotation.x = 0.38;
    avatar.rightLeg.rotation.x = -0.28;
    if (avatar.leftArm) avatar.leftArm.rotation.x = -0.55;
    if (avatar.rightArm) avatar.rightArm.rotation.x = 0.42;
  } else if (isMoving) {
    nextPhase += dt * (10.5 * Math.max(0.6, Math.min(1.6, speedRatio)));
    const legAngle = Math.sin(nextPhase) * 0.52;
    const armAngle = Math.sin(nextPhase) * 0.44;
    avatar.leftLeg.rotation.x = legAngle;
    avatar.rightLeg.rotation.x = -legAngle;
    if (avatar.leftArm) avatar.leftArm.rotation.x = -armAngle;
    if (avatar.rightArm) avatar.rightArm.rotation.x = armAngle;
  } else {
    const damp = Math.exp(-14 * dt);
    avatar.leftLeg.rotation.x *= damp;
    avatar.rightLeg.rotation.x *= damp;
    if (avatar.leftArm) avatar.leftArm.rotation.x *= damp;
    if (avatar.rightArm) avatar.rightArm.rotation.x *= damp;
  }
  avatar._walkPhase = nextPhase;
  return nextPhase;
}

export function disposeObject3D(root, keepSet = null) {
  if (!root) return;
  root.traverse((obj) => {
    if (keepSet && keepSet.has(obj)) return;
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m.map && !keepSet) m.map.dispose();
        m.dispose();
      }
    }
  });
}

export function renderSkinPreviewSvg(rawSkin = {}, size = 44) {
  const s = normalizeSkin(rawSkin);
  const isOmniscient = Boolean(s.omniscientSkin || isLouisOmniscientSkinId(s.divineSpecialty));
  const isSecret = !isOmniscient && Boolean(s.secretSkin || isUltimateSecretSkinId(s.divineSpecialty));
  const divineSpec = !isOmniscient && !isSecret && s.divineSpecialty ? resolveAscensionSpecialty(s.divineSpecialty) : null;
  const bpSpec = !isOmniscient && !isSecret && !divineSpec && s.battlePassTier ? getBattlePassTierSpec(s.battlePassTier) : null;
  const hasVipBadge = Boolean(bpSpec?.tier === 7 || s.showcase?.accessories?.includes('vip_badge'));
  const materialTheme = s.showcase?.materialTheme || null;
  const torsoColor = isOmniscient
    ? '#040610'
    : materialTheme === 'cyber_gold'
      ? '#17153b'
      : materialTheme === 'gold24k'
        ? '#fbbf24'
        : materialTheme === 'matrix'
          ? '#08100c'
          : materialTheme === 'carbon_neon'
            ? '#111827'
            : materialTheme === 'diamond'
              ? '#67e8f9'
              : materialTheme === 'chrome_rgb'
                ? '#e2e8f0'
                : s.outfitColor;
  const strokeCol = isOmniscient
    ? '#fde047'
    : isSecret
      ? '#e879f9'
      : divineSpec
        ? '#fde047'
        : bpSpec || hasVipBadge
          ? bpSpec?.accentColor || '#fbbf24'
          : s.outfitColor;
  const bgFill = isOmniscient ? '#030614' : isSecret ? '#13072e' : bpSpec || hasVipBadge ? '#1b1204' : '#0b1324';
  const styleMark = isOmniscient
    ? `<path d="M23 36 L32 41 L41 36" fill="none" stroke="#fde047" stroke-width="1.3"/><ellipse cx="32" cy="44" rx="6.2" ry="3.7" fill="#38bdf8" stroke="#fde047" stroke-width="1.3"/><polygon points="32,40.3 33.8,44 32,47.7 30.2,44" fill="#050814"/><line x1="32" y1="49" x2="32" y2="55" stroke="#fde047" stroke-width="1.2"/>`
    : isSecret
      ? `<polygon points="32,37 37,43 32,49 27,43" fill="#38bdf8" stroke="#fde047" stroke-width="1"/>`
      : hasVipBadge
        ? `<rect x="23" y="38" width="6" height="8" rx="1.5" fill="#fbbf24" stroke="#fef08a" stroke-width="0.9"/><rect x="25" y="40" width="2" height="2" fill="#ef4444"/><rect x="33" y="41" width="7" height="3" rx="1" fill="#fbbf24"/>`
        : bpSpec || materialTheme
          ? `<rect x="23" y="35" width="3" height="20" rx="1" fill="${strokeCol}"/><rect x="38" y="35" width="3" height="20" rx="1" fill="${strokeCol}"/><polygon points="32,39 36,43 32,47 28,43" fill="${strokeCol}"/>`
          : s.outfitStyle === 'blouse'
            ? `<rect x="28" y="34" width="8" height="24" rx="2" fill="#f8fafc"/>`
            : s.outfitStyle === 'hoodie'
              ? `<rect x="24" y="45" width="16" height="9" rx="2" fill="#0f172a"/>`
              : `<rect x="26" y="39" width="12" height="7" rx="2" fill="#38bdf8"/>`;

  const haloSvg = isOmniscient
    ? `<circle cx="32" cy="24" r="18.5" fill="none" stroke="#fde047" stroke-width="1.4" stroke-dasharray="3.2 2"/>
       <circle cx="32" cy="24" r="14" fill="none" stroke="#38bdf8" stroke-width="1" opacity="0.8"/>
       <polygon points="32,5 34,9 30,9" fill="#fde047"/>
       <ellipse cx="32" cy="8.5" rx="13.5" ry="3.1" fill="none" stroke="#fde047" stroke-width="1.8"/>
       <path d="M5 27 L20 33 L18 39 Z" fill="#38bdf8" opacity="0.72"/>
       <path d="M59 27 L44 33 L46 39 Z" fill="#38bdf8" opacity="0.72"/>
       <path d="M5 38 L20 39 L19 46 Z" fill="#fde047" opacity="0.68"/>
       <path d="M59 38 L44 39 L45 46 Z" fill="#fde047" opacity="0.68"/>
       <path d="M9 48 L20 45 L19 52 Z" fill="#38bdf8" opacity="0.56"/>
       <path d="M55 48 L44 45 L45 52 Z" fill="#38bdf8" opacity="0.56"/>`
    : isSecret
      ? `<ellipse cx="32" cy="9" rx="14" ry="3.5" fill="none" stroke="#fde047" stroke-width="2"/>
         <path d="M10 38 L20 33 L20 51 Z" fill="#e879f9" opacity="0.48"/>
         <path d="M54 38 L44 33 L44 51 Z" fill="#38bdf8" opacity="0.48"/>`
      : divineSpec
        ? `<ellipse cx="32" cy="9.5" rx="11" ry="2.8" fill="none" stroke="#fde047" stroke-width="1.8"/>`
        : hasVipBadge
          ? `<circle cx="13" cy="14" r="4.2" fill="none" stroke="#fbbf24" stroke-width="1.8"/><path d="M13 18.2 V27 M13 23 H17 M13 26 H16" stroke="#fde047" stroke-width="1.7" stroke-linecap="round"/><circle cx="51" cy="14" r="3.5" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.3"/>`
          : '';

  const hatSvg = isOmniscient
    ? `<polygon points="32,14 35,17 32,20 29,17" fill="#38bdf8" stroke="#fde047" stroke-width="0.9"/>`
    : s.hat === 'glasses'
      ? `<rect x="23" y="19" width="8" height="4" rx="1" fill="#0284c7" stroke="#bae6fd" stroke-width="0.8"/>
         <rect x="33" y="19" width="8" height="4" rx="1" fill="#0284c7" stroke="#bae6fd" stroke-width="0.8"/>`
      : s.hat === 'cap'
        ? `<rect x="20" y="9" width="24" height="7" rx="3" fill="${torsoColor}"/>
           <rect x="21" y="14" width="25" height="3" rx="1" fill="${torsoColor}" opacity="0.9"/>`
        : s.hat === 'headset'
          ? `<path d="M19 23 C19 10, 45 10, 45 23" fill="none" stroke="#0f172a" stroke-width="3"/>
             <rect x="17" y="17" width="5" height="10" rx="2" fill="${torsoColor}"/>
             <rect x="42" y="17" width="5" height="10" rx="2" fill="${torsoColor}"/>`
          : '';

  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" class="skin-mini-svg" aria-hidden="true">
    <rect x="2" y="2" width="60" height="60" rx="14" fill="${bgFill}" stroke="${strokeCol}" stroke-width="${isOmniscient || isSecret || divineSpec || bpSpec ? 2.5 : 2}"/>
    ${haloSvg}
    <rect x="22" y="54" width="9" height="7" rx="1" fill="${isOmniscient ? '#03050c' : s.pantsColor}"/>
    <rect x="33" y="54" width="9" height="7" rx="1" fill="${isOmniscient ? '#03050c' : s.pantsColor}"/>
    <rect x="15" y="34" width="7" height="18" rx="3" fill="${torsoColor}" opacity="0.92"/>
    <rect x="42" y="34" width="7" height="18" rx="3" fill="${torsoColor}" opacity="0.92"/>
    <circle cx="18.5" cy="53" r="3" fill="${isOmniscient ? '#fde047' : s.skinTone}"/>
    <circle cx="45.5" cy="53" r="3" fill="${isOmniscient ? '#fde047' : s.skinTone}"/>
    <rect x="21" y="33" width="22" height="23" rx="4" fill="${torsoColor}" ${isOmniscient ? 'stroke="#fde047" stroke-width="1"' : ''}/>
    ${styleMark}
    <rect x="22" y="13" width="20" height="19" rx="5" fill="${isOmniscient ? '#070b18' : s.skinTone}" ${isOmniscient ? 'stroke="#fde047" stroke-width="0.9"' : ''}/>
    <rect x="21" y="11" width="22" height="6" rx="3" fill="${isOmniscient ? '#e0f2fe' : isSecret || divineSpec ? '#e2e8f0' : '#292524'}"/>
    <circle cx="27" cy="21" r="1.7" fill="${isOmniscient ? '#fde047' : '#0f172a'}"/>
    <circle cx="37" cy="21" r="1.7" fill="${isOmniscient ? '#fde047' : '#0f172a'}"/>
    ${hatSvg}
  </svg>`;
}

function drawVoiceWaveBadge(ctx, size, phase) {
  const cx = size / 2;
  const cy = size / 2;
  ctx.clearRect(0, 0, size, size);

  const pulse = 0.5 + 0.5 * Math.sin(phase * 2.2);
  const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 52);
  bgGrad.addColorStop(0, `rgba(16, 185, 129, ${0.42 + pulse * 0.25})`);
  bgGrad.addColorStop(0.65, 'rgba(6, 95, 70, 0.22)');
  bgGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
  ctx.beginPath();
  ctx.arc(cx - 4, cy, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#34d399';
  ctx.stroke();

  ctx.fillStyle = '#ecfdf5';
  ctx.beginPath();
  ctx.moveTo(cx - 15, cy - 6);
  ctx.lineTo(cx - 8, cy - 6);
  ctx.lineTo(cx + 1, cy - 13);
  ctx.lineTo(cx + 1, cy + 13);
  ctx.lineTo(cx - 8, cy + 6);
  ctx.lineTo(cx - 15, cy + 6);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const waveAlpha = Math.max(0.18, Math.min(1, 0.35 + 0.65 * Math.sin(phase * 3.1 - i * 0.95)));
    ctx.strokeStyle = `rgba(52, 211, 153, ${waveAlpha.toFixed(2)})`;
    ctx.lineWidth = 4 - i * 0.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx + 3, cy, 12 + i * 10, -0.58, 0.58);
    ctx.stroke();
  }
}

export function createVoiceIndicatorSprite(yOffset = 2.78) {
  let tex = null;
  let canvas = null;
  let ctx = null;
  if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    ctx = canvas.getContext('2d');
    if (ctx) {
      drawVoiceWaveBadge(ctx, 128, 0);
      tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
    }
  }
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.position.set(0, yOffset, 0);
  sprite.scale.set(0.46, 0.46, 1);
  sprite.renderOrder = 8;
  sprite.visible = false;
  sprite.userData = {
    baseY: yOffset,
    phase: 0,
    redrawAccum: 0,
    canvas,
    ctx,
    tex
  };
  return sprite;
}

export function updateVoiceIndicatorSprite(sprite, dt, isSpeaking = false) {
  if (!sprite) return;
  const ud = sprite.userData;
  if (!ud) return;

  if (!isSpeaking) {
    if (sprite.visible) {
      sprite.visible = false;
      sprite.position.y = ud.baseY;
      sprite.scale.set(0.46, 0.46, 1);
    }
    return;
  }

  sprite.visible = true;
  ud.phase += dt * 4.2;
  ud.redrawAccum += dt;
  const s = 0.45 + 0.055 * Math.sin(ud.phase * 2.2);
  sprite.scale.set(s, s, 1);
  sprite.position.y = ud.baseY + Math.sin(ud.phase * 1.8) * 0.035;

  if (ud.ctx && ud.tex && ud.redrawAccum >= 0.09) {
    ud.redrawAccum = 0;
    drawVoiceWaveBadge(ud.ctx, ud.canvas.width, ud.phase);
    ud.tex.needsUpdate = true;
  }
}
