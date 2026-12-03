import { sfx } from '../core/audio.js';
import {
  PCB_ENEMY_TYPES,
  PCB_LEVELS,
  PCB_PERMANENT_UPGRADES,
  PCB_TURRET_ORDER,
  PCB_TURRET_TYPES,
  PCB_WAVE_MILESTONES,
  computeUnlockedPcbLevel,
  createDefaultPcbDefenseState,
  getPcbUpgradeCost,
  normalizePcbDefenseState
} from '../core/pcbDefenseCatalog.js';

function drawRoundRect(ctx, x, y, w, h, r = 8) {
  if (!ctx) return;
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawUiBtn(ctx, addHitBox, hoveredId, id, x, y, w, h, label, opts = {}) {
  const hovered = hoveredId === id;
  const active = Boolean(opts.active);
  const danger = Boolean(opts.danger);
  const primary = Boolean(opts.primary);
  const disabled = Boolean(opts.disabled);
  const accent = disabled
    ? '#334155'
    : opts.color || (danger ? '#f43f5e' : primary ? '#10b981' : active ? '#38bdf8' : '#64748b');

  if (ctx) {
    drawRoundRect(ctx, x, y, w, h, opts.radius ?? 6);
    ctx.fillStyle = disabled
      ? 'rgba(15, 23, 42, 0.55)'
      : hovered
        ? accent
        : active
          ? 'rgba(14, 165, 233, 0.34)'
          : primary
            ? 'rgba(16, 185, 129, 0.28)'
            : danger
              ? 'rgba(244, 63, 94, 0.25)'
              : 'rgba(15, 23, 42, 0.9)';
    ctx.fill();
    ctx.lineWidth = hovered || active ? 2 : 1.2;
    ctx.strokeStyle = accent;
    ctx.stroke();

    ctx.fillStyle = disabled ? '#64748b' : hovered ? '#04101f' : '#f8fafc';
    ctx.font = `bold ${opts.fontSize || 12}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(label || ''), x + w / 2, y + h / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  if (!disabled && typeof addHitBox === 'function' && opts.onClick) {
    addHitBox({
      id,
      x,
      y,
      w,
      h,
      label,
      onClick: opts.onClick
    });
  }
}

function readLocalPcbState() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem('ciel_pcb_defense_progress');
      if (raw) return normalizePcbDefenseState(JSON.parse(raw));
    }
  } catch {}
  return createDefaultPcbDefenseState();
}

function writeLocalPcbState(state) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('ciel_pcb_defense_progress', JSON.stringify(state));
    }
  } catch {}
}

export class PcbDefenseGame {
  constructor(options = {}) {
    this.id = 'pcb_defense';
    this.title = 'PCB Defense';
    this.icon = '🔌';
    this.boardW = 560;
    this.boardH = 450;
    this.onScoreChange = options.onScoreChange || null;
    this.onGameEnd = options.onGameEnd || null;
    this.onProgressSave = options.onProgressSave || null;
    this.highScore = Number(options.initialHighScore) || 0;
    this.persistent = options.pcbDefenseProgress
      ? normalizePcbDefenseState(options.pcbDefenseProgress)
      : readLocalPcbState();
    this.selectedLevelId = 1;
    this.activeTab = 'build';
    this.statusMessage = 'Posez une tourelle sur une pastille puis lancez la vague !';
    this.reset(1);
  }

  applyServerProgress(progress) {
    if (!progress || typeof progress !== 'object') return;
    const norm = normalizePcbDefenseState(progress);
    const mergedUpgrades = {};
    for (const k of Object.keys(PCB_PERMANENT_UPGRADES)) {
      mergedUpgrades[k] = Math.max(this.persistent.upgrades[k] || 0, norm.upgrades[k] || 0);
    }
    this.persistent = normalizePcbDefenseState({
      bestWave: Math.max(this.persistent.bestWave, norm.bestWave),
      unlockedLevel: Math.max(this.persistent.unlockedLevel, norm.unlockedLevel),
      techPoints: norm.techPoints,
      totalRuns: Math.max(this.persistent.totalRuns, norm.totalRuns),
      totalKills: Math.max(this.persistent.totalKills, norm.totalKills),
      claimedMilestones: [...this.persistent.claimedMilestones, ...norm.claimedMilestones],
      upgrades: mergedUpgrades
    });
    writeLocalPcbState(this.persistent);
  }

  getLevelSpec(levelId = this.selectedLevelId) {
    return PCB_LEVELS.find((l) => l.id === levelId) || PCB_LEVELS[0];
  }

  getDamageMultiplier() {
    return 1 + (this.persistent.upgrades.copper_power || 0) * 0.12;
  }

  getFireRateMultiplier() {
    return 1 + (this.persistent.upgrades.clock_boost || 0) * 0.1;
  }

  getMaxCpuHp() {
    return 12 + (this.persistent.upgrades.cpu_shield || 0) * 3;
  }

  getStartingEnergy() {
    return 160 + (this.persistent.upgrades.start_energy || 0) * 25;
  }

  reset(levelId = this.selectedLevelId) {
    const cleanLevel = Math.max(1, Math.min(PCB_LEVELS.length, Math.floor(Number(levelId) || 1)));
    this.selectedLevelId = cleanLevel <= this.persistent.unlockedLevel ? cleanLevel : 1;
    this.wave = 0;
    this.waveActive = false;
    this.score = 0;
    this.kills = 0;
    this.gameOver = false;
    this.paused = false;
    this.speedMult = 1;
    this.energy = this.getStartingEnergy();
    this.maxCpuHp = this.getMaxCpuHp();
    this.cpuHp = this.maxCpuHp;
    this.selectedTurretType = 'resistor';
    this.selectedPadId = null;
    this.turrets = new Map();
    this.enemies = [];
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.beams = [];
    this.pulses = [];
    this._enemySeq = 1;
    this._endReported = false;
    this.lastCoinsEarned = 0;
    this.statusMessage = `Carte : ${this.getLevelSpec().name}. Posez vos composants !`;
  }

  selectLevel(levelId) {
    const target = Math.floor(Number(levelId) || 1);
    if (target < 1 || target > PCB_LEVELS.length) return false;
    if (target > this.persistent.unlockedLevel) {
      const req = this.getLevelSpec(target).unlockWave;
      this.statusMessage = `Atteignez la vague ${req} pour débloquer ce PCB !`;
      return false;
    }
    this.reset(target);
    sfx.osClick?.();
    return true;
  }

  getTurretAtPad(padId) {
    return this.turrets.get(padId) || null;
  }

  getUpgradeCost(turret) {
    if (!turret || turret.level >= turret.maxLevel) return null;
    return Math.round(turret.baseCost * (0.75 + turret.level * 0.45));
  }

  placeTurret(padId, turretType = this.selectedTurretType) {
    if (this.gameOver) return false;
    const lvl = this.getLevelSpec();
    const pad = lvl.pads.find((p) => p.id === padId);
    if (!pad) return false;
    if (this.turrets.has(padId)) {
      this.selectedPadId = padId;
      return false;
    }
    const spec = PCB_TURRET_TYPES[turretType];
    if (!spec) return false;
    if (this.energy < spec.cost) {
      this.statusMessage = `Énergie insuffisante (${spec.cost} ⚡ requis).`;
      return false;
    }
    this.energy -= spec.cost;
    this.turrets.set(padId, {
      padId,
      type: spec.id,
      name: spec.name,
      shortName: spec.shortName,
      icon: spec.icon,
      color: spec.color,
      x: pad.x,
      y: pad.y,
      level: 1,
      maxLevel: spec.maxLevel,
      baseCost: spec.cost,
      totalSpent: spec.cost,
      range: spec.range,
      fireRate: spec.fireRate,
      damage: spec.damage,
      slowFactor: spec.slowFactor || 0,
      slowDuration: spec.slowDuration || 0,
      splashRadius: spec.splashRadius || 0,
      surgeMultiplier: spec.surgeMultiplier || 1,
      cooldown: 0,
      angle: 0
    });
    this.selectedPadId = padId;
    this.statusMessage = `${spec.icon} ${spec.shortName} soudé sur ${padId.toUpperCase()} !`;
    sfx.arcadeBeep?.(720, 0.04, 'triangle');
    return true;
  }

  upgradeTurret(padId = this.selectedPadId) {
    if (this.gameOver || !padId) return false;
    const turret = this.turrets.get(padId);
    if (!turret) return false;
    const cost = this.getUpgradeCost(turret);
    if (cost === null) {
      this.statusMessage = 'Composant déjà au niveau Max (Niv 3).';
      return false;
    }
    if (this.energy < cost) {
      this.statusMessage = `Il faut ${cost} ⚡ pour améliorer ce composant.`;
      return false;
    }
    this.energy -= cost;
    turret.level += 1;
    turret.totalSpent += cost;
    turret.damage = Math.round(turret.damage * 1.45);
    turret.range = Math.round(turret.range + 14);
    turret.fireRate = Math.round(turret.fireRate * 1.15 * 100) / 100;
    if (turret.splashRadius > 0) {
      turret.splashRadius = Math.round(turret.splashRadius + 10);
    }
    this.statusMessage = `${turret.icon} ${turret.shortName} amélioré au Niv ${turret.level} !`;
    sfx.arcadePowerup?.();
    return true;
  }

  sellTurret(padId = this.selectedPadId) {
    if (this.gameOver || !padId) return false;
    const turret = this.turrets.get(padId);
    if (!turret) return false;
    const refund = Math.round(turret.totalSpent * 0.7);
    this.energy += refund;
    this.turrets.delete(padId);
    this.selectedPadId = null;
    this.statusMessage = `Composant dessoudé (+${refund} ⚡).`;
    sfx.osClick?.();
    return true;
  }

  purchasePermanentUpgrade(upgradeId) {
    const spec = PCB_PERMANENT_UPGRADES[upgradeId];
    if (!spec) return false;
    const cur = this.persistent.upgrades[upgradeId] || 0;
    const cost = getPcbUpgradeCost(upgradeId, cur);
    if (cost === null) {
      this.statusMessage = `${spec.name} déjà au niveau max.`;
      return false;
    }
    if (this.persistent.techPoints < cost) {
      this.statusMessage = `${cost} PT requis pour ${spec.name}.`;
      return false;
    }
    this.persistent.techPoints -= cost;
    this.persistent.upgrades[upgradeId] = cur + 1;
    writeLocalPcbState(this.persistent);
    this.statusMessage = `Amélioration ${spec.name} Niv ${cur + 1} activée !`;
    sfx.arcadePowerup?.();
    this._emitProgressSave({
      waveReached: this.persistent.bestWave,
      level: this.selectedLevelId,
      kills: 0,
      runEnded: false,
      purchaseUpgrade: upgradeId
    });
    return true;
  }

  _buildWaveQueue(waveNum) {
    const queue = [];
    const count = 5 + waveNum * 2;
    for (let i = 0; i < count; i++) {
      let type = 'parasite';
      if (waveNum >= 2 && i % 4 === 2) type = 'surge';
      if (waveNum >= 3 && i % 5 === 3) type = 'virus';
      if (waveNum >= 4 && waveNum % 4 === 0 && i === count - 1) type = 'boss_emp';
      queue.push(type);
    }
    return queue;
  }

  startNextWave() {
    if (this.gameOver || this.waveActive) return false;
    this.wave += 1;
    this.waveActive = true;
    this.spawnQueue = this._buildWaveQueue(this.wave);
    this.spawnTimer = 0.05;
    this.statusMessage = `Vague ${this.wave} en cours (${this.spawnQueue.length} menaces) !`;
    sfx.arcadeBeep?.(600, 0.05, 'square');
    return true;
  }

  _spawnEnemy(typeId) {
    const spec = PCB_ENEMY_TYPES[typeId] || PCB_ENEMY_TYPES.parasite;
    const lvl = this.getLevelSpec();
    const startPt = lvl.path[0];
    const waveScale = 1 + (this.wave - 1) * 0.24 + (this.selectedLevelId - 1) * 0.25;
    const maxHp = Math.round(spec.hp * waveScale);
    this.enemies.push({
      id: this._enemySeq++,
      type: spec.id,
      label: spec.label,
      color: spec.color,
      x: startPt.x,
      y: startPt.y,
      waypointIdx: 1,
      hp: maxHp,
      maxHp,
      speed: spec.speed + Math.min(28, this.wave * 1.4),
      reward: spec.reward,
      cpuDamage: spec.cpuDamage,
      radius: spec.radius,
      slowTimer: 0,
      slowFactor: 1
    });
  }

  _emitProgressSave(payload) {
    if (typeof this.onProgressSave === 'function') {
      const res = this.onProgressSave({
        ...payload,
        game: this
      });
      if (res && typeof res.then === 'function') {
        res.then((data) => {
          if (data?.pcbDefense) {
            this.applyServerProgress(data.pcbDefense);
          }
        }).catch(() => {});
      }
    }
  }

  _onWaveCleared() {
    this.waveActive = false;
    const waveBonus = 24 + this.wave * 6;
    this.energy += waveBonus;
    this._addScore(50 + this.wave * 20);
    const prevBest = this.persistent.bestWave;
    if (this.wave > this.persistent.bestWave) {
      this.persistent.techPoints = Math.min(
        9999,
        this.persistent.techPoints + (this.wave - prevBest) * 2
      );
      this.persistent.bestWave = this.wave;
    }
    this.persistent.unlockedLevel = computeUnlockedPcbLevel(
      this.persistent.bestWave,
      this.persistent.unlockedLevel
    );
    writeLocalPcbState(this.persistent);
    this.statusMessage = `Vague ${this.wave} repoussée ! +${waveBonus} ⚡`;
    sfx.arcadeVictory?.();
    this._emitProgressSave({
      waveReached: this.wave,
      level: this.selectedLevelId,
      kills: this.kills,
      runEnded: false
    });
  }

  _triggerGameOver() {
    if (this.gameOver) return;
    this.gameOver = true;
    this.waveActive = false;
    this.persistent.totalRuns += 1;
    this.persistent.totalKills = Math.min(999999, this.persistent.totalKills + this.kills);
    const runTp = Math.min(20, this.wave);
    this.persistent.techPoints = Math.min(9999, this.persistent.techPoints + runTp);
    writeLocalPcbState(this.persistent);
    this.statusMessage = `CPU HS à la vague ${this.wave} ! +${runTp} Points Tech.`;
    sfx.arcadeGameOver?.();
    this._emitProgressSave({
      waveReached: this.wave,
      level: this.selectedLevelId,
      kills: this.kills,
      runEnded: true
    });
    if (!this._endReported && this.score > 0) {
      this._endReported = true;
      this.onGameEnd?.(this.id, this.score, {
        won: this.wave >= 5,
        highScore: this.highScore,
        isNewRecord: this.score >= this.highScore
      });
    }
  }

  _addScore(pts) {
    this.score += Math.max(0, Math.round(pts));
    const isNew = this.score > this.highScore;
    if (isNew) {
      this.highScore = this.score;
    }
    this.onScoreChange?.(this.id, this.score, this.highScore);
  }

  _damageEnemy(enemy, rawDamage) {
    if (!enemy || enemy.hp <= 0) return;
    enemy.hp -= rawDamage;
    if (enemy.hp <= 0) {
      this.kills += 1;
      this.energy += enemy.reward;
      this._addScore(enemy.reward * 2);
    }
  }

  update(dt = 0.016) {
    if (this.gameOver || this.paused) return;
    const stepDt = Math.min(0.1, Math.max(0.001, Number(dt) || 0.016)) * this.speedMult;

    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].ttl -= stepDt;
      if (this.beams[i].ttl <= 0) this.beams.splice(i, 1);
    }
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      this.pulses[i].ttl -= stepDt;
      if (this.pulses[i].ttl <= 0) this.pulses.splice(i, 1);
    }

    if (!this.waveActive) return;

    if (this.spawnQueue.length > 0) {
      this.spawnTimer -= stepDt;
      if (this.spawnTimer <= 0) {
        const nextType = this.spawnQueue.shift();
        this._spawnEnemy(nextType);
        this.spawnTimer = Math.max(0.32, 0.85 - this.wave * 0.03);
      }
    }

    const lvl = this.getLevelSpec();
    const pathPts = lvl.path;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.enemies.splice(i, 1);
        continue;
      }
      if (e.slowTimer > 0) {
        e.slowTimer = Math.max(0, e.slowTimer - stepDt);
        if (e.slowTimer <= 0) e.slowFactor = 1;
      }
      let remaining = e.speed * e.slowFactor * stepDt;
      while (remaining > 0 && e.waypointIdx < pathPts.length) {
        const wp = pathPts[e.waypointIdx];
        const dx = wp.x - e.x;
        const dy = wp.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= remaining) {
          e.x = wp.x;
          e.y = wp.y;
          e.waypointIdx += 1;
          remaining -= dist;
        } else if (dist > 0) {
          e.x += (dx / dist) * remaining;
          e.y += (dy / dist) * remaining;
          remaining = 0;
        } else {
          e.waypointIdx += 1;
        }
      }
      if (e.waypointIdx >= pathPts.length) {
        this.cpuHp = Math.max(0, this.cpuHp - e.cpuDamage);
        this.enemies.splice(i, 1);
        sfx.arcadeBeep?.(190, 0.07, 'sawtooth');
        if (this.cpuHp <= 0) {
          this._triggerGameOver();
          return;
        }
      }
    }

    const dmgMult = this.getDamageMultiplier();
    const rateMult = this.getFireRateMultiplier();

    for (const turret of this.turrets.values()) {
      turret.cooldown = Math.max(0, turret.cooldown - stepDt);
      if (turret.cooldown > 0 || this.enemies.length === 0) continue;

      let target = null;
      let bestProgress = -1;
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - turret.x, e.y - turret.y);
        if (d <= turret.range && e.waypointIdx >= bestProgress) {
          bestProgress = e.waypointIdx;
          target = e;
        }
      }
      if (!target) continue;

      turret.angle = Math.atan2(target.y - turret.y, target.x - turret.x);
      turret.cooldown = 1 / (turret.fireRate * rateMult);

      const baseDmg = turret.damage * dmgMult;
      if (turret.type === 'resistor') {
        target.slowFactor = Math.min(target.slowFactor, turret.slowFactor || 0.55);
        target.slowTimer = Math.max(target.slowTimer, turret.slowDuration || 2.0);
        this._damageEnemy(target, baseDmg);
        this.beams.push({
          x1: turret.x,
          y1: turret.y,
          x2: target.x,
          y2: target.y,
          color: turret.color,
          width: 2.5,
          ttl: 0.14
        });
      } else if (turret.type === 'capacitor') {
        const rad = turret.splashRadius || 66;
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          if (Math.hypot(e.x - turret.x, e.y - turret.y) <= turret.range + rad * 0.35) {
            this._damageEnemy(e, baseDmg);
          }
        }
        this.pulses.push({
          x: turret.x,
          y: turret.y,
          r: turret.range,
          color: turret.color,
          ttl: 0.22
        });
      } else if (turret.type === 'laser_diode') {
        this._damageEnemy(target, baseDmg);
        this.beams.push({
          x1: turret.x,
          y1: turret.y,
          x2: target.x,
          y2: target.y,
          color: turret.color,
          width: 3,
          ttl: 0.12
        });
      } else if (turret.type === 'fuse') {
        const isHeavy = target.type === 'surge' || target.type === 'boss_emp';
        const hitDmg = isHeavy ? baseDmg * (turret.surgeMultiplier || 1.75) : baseDmg;
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          const distToTarget = Math.hypot(e.x - target.x, e.y - target.y);
          if (e === target) {
            this._damageEnemy(e, hitDmg);
          } else if (distToTarget <= (turret.splashRadius || 42)) {
            this._damageEnemy(e, hitDmg * 0.5);
          }
        }
        this.beams.push({
          x1: turret.x,
          y1: turret.y,
          x2: target.x,
          y2: target.y,
          color: turret.color,
          width: 4,
          ttl: 0.18
        });
        this.pulses.push({
          x: target.x,
          y: target.y,
          r: turret.splashRadius || 42,
          color: turret.color,
          ttl: 0.2
        });
      }
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (this.enemies[i].hp <= 0) {
        this.enemies.splice(i, 1);
      }
    }

    if (this.waveActive && this.spawnQueue.length === 0 && this.enemies.length === 0 && !this.gameOver) {
      this._onWaveCleared();
    }
  }

  handleKeyDown(code) {
    if (code === 'Space') {
      if (!this.waveActive && !this.gameOver) {
        this.startNextWave();
        return true;
      }
    }
    if (code === 'Digit1' || code === 'Numpad1') {
      this.selectedTurretType = 'resistor';
      return true;
    }
    if (code === 'Digit2' || code === 'Numpad2') {
      this.selectedTurretType = 'capacitor';
      return true;
    }
    if (code === 'Digit3' || code === 'Numpad3') {
      this.selectedTurretType = 'laser_diode';
      return true;
    }
    if (code === 'Digit4' || code === 'Numpad4') {
      this.selectedTurretType = 'fuse';
      return true;
    }
    if (code === 'KeyU' && this.selectedPadId) {
      return this.upgradeTurret(this.selectedPadId);
    }
    if (code === 'KeyR') {
      this.reset(this.selectedLevelId);
      return true;
    }
    return false;
  }

  handleKeyUp() {
    return false;
  }

  handleThumbstick() {
    return false;
  }

  handlePointerMove() {}
  handlePointerDown() {
    return false;
  }
  handlePointerUp() {}

  render(ctx, rect, addHitBox, hoveredId) {
    const { x, y, w, h } = rect;
    const ctrlW = 246;
    const boardAreaW = w - ctrlW - 14;
    const boardAreaH = h - 14;
    const bx = x + 6;
    const by = y + 7;
    const sx = boardAreaW / this.boardW;
    const sy = boardAreaH / this.boardH;
    const lvl = this.getLevelSpec();

    if (ctx) {
      drawRoundRect(ctx, bx, by, boardAreaW, boardAreaH, 10);
      ctx.fillStyle = '#042f1e';
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.lineWidth = 1;
      for (let gx = 28; gx < this.boardW; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(bx + gx * sx, by);
        ctx.lineTo(bx + gx * sx, by + boardAreaH);
        ctx.stroke();
      }
      for (let gy = 28; gy < this.boardH; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(bx, by + gy * sy);
        ctx.lineTo(bx + boardAreaW, by + gy * sy);
        ctx.stroke();
      }

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      lvl.path.forEach((pt, idx) => {
        const px = bx + pt.x * sx;
        const py = by + pt.y * sy;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 22 * Math.min(sx, sy);
      ctx.stroke();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 14 * Math.min(sx, sy);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.lineCap = 'butt';

      const inPt = lvl.path[0];
      drawRoundRect(ctx, bx + inPt.x * sx - 20, by + inPt.y * sy - 14, 40, 28, 6);
      ctx.fillStyle = '#7f1d1d';
      ctx.fill();
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('IN⚡', bx + inPt.x * sx, by + inPt.y * sy + 3);

      const cpuPt = lvl.path[lvl.path.length - 1];
      const cx = bx + cpuPt.x * sx;
      const cy = by + cpuPt.y * sy;
      drawRoundRect(ctx, cx - 26, cy - 26, 52, 52, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = this.cpuHp > 4 ? '#38bdf8' : '#f43f5e';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('CPU', cx, cy - 3);
      ctx.fillStyle = this.cpuHp > 4 ? '#34d399' : '#fb7185';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`${this.cpuHp}/${this.maxCpuHp}`, cx, cy + 12);
      ctx.textAlign = 'left';
    }

    for (const pad of lvl.pads) {
      const px = bx + pad.x * sx;
      const py = by + pad.y * sy;
      const turret = this.turrets.get(pad.id);
      const padBtnId = `pcb_pad_${pad.id}`;
      const isSelected = this.selectedPadId === pad.id;
      const isHov = hoveredId === padBtnId;

      if (ctx) {
        if (turret && (isSelected || isHov)) {
          ctx.beginPath();
          ctx.arc(px, py, turret.range * Math.min(sx, sy), 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
          ctx.fill();
          ctx.strokeStyle = turret.color;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(px, py, 16, 0, Math.PI * 2);
        ctx.fillStyle = turret
          ? 'rgba(15, 23, 42, 0.94)'
          : isHov
            ? 'rgba(251, 191, 36, 0.45)'
            : 'rgba(180, 83, 9, 0.55)';
        ctx.fill();
        ctx.lineWidth = isSelected || isHov ? 2.6 : 1.6;
        ctx.strokeStyle = isSelected ? '#38bdf8' : turret ? turret.color : '#fbbf24';
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (turret) {
          ctx.font = '16px system-ui, sans-serif';
          ctx.fillText(turret.icon, px, py - 2);
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 9px monospace';
          ctx.fillText(`L${turret.level}`, px, py + 12);
        } else {
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 12px monospace';
          ctx.fillText('+', px, py);
        }
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }

      if (typeof addHitBox === 'function') {
        addHitBox({
          id: padBtnId,
          x: px - 18,
          y: py - 18,
          w: 36,
          h: 36,
          label: pad.id,
          onClick: () => {
            if (this.turrets.has(pad.id)) {
              this.selectedPadId = pad.id;
              const t = this.turrets.get(pad.id);
              this.statusMessage = `${t.icon} ${t.shortName} Niv ${t.level} sélectionné.`;
              sfx.osClick?.();
            } else {
              this.placeTurret(pad.id, this.selectedTurretType);
            }
          }
        });
      }
    }

    if (ctx) {
      for (const pulse of this.pulses) {
        ctx.save();
        ctx.globalAlpha = Math.max(0.1, pulse.ttl * 4);
        ctx.beginPath();
        ctx.arc(bx + pulse.x * sx, by + pulse.y * sy, pulse.r * Math.min(sx, sy), 0, Math.PI * 2);
        ctx.strokeStyle = pulse.color;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
      for (const beam of this.beams) {
        ctx.save();
        ctx.strokeStyle = beam.color;
        ctx.lineWidth = beam.width || 2.5;
        ctx.beginPath();
        ctx.moveTo(bx + beam.x1 * sx, by + beam.y1 * sy);
        ctx.lineTo(bx + beam.x2 * sx, by + beam.y2 * sy);
        ctx.stroke();
        ctx.restore();
      }

      for (const e of this.enemies) {
        const ex = bx + e.x * sx;
        const ey = by + e.y * sy;
        ctx.beginPath();
        ctx.arc(ex, ey, e.radius * Math.min(sx, sy), 0, Math.PI * 2);
        ctx.fillStyle = e.slowTimer > 0 ? '#38bdf8' : e.color;
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const hpRatio = Math.max(0, Math.min(1, e.hp / e.maxHp));
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(ex - 12, ey - e.radius - 7, 24, 4);
        ctx.fillStyle = hpRatio > 0.5 ? '#22c55e' : hpRatio > 0.25 ? '#fbbf24' : '#ef4444';
        ctx.fillRect(ex - 12, ey - e.radius - 7, Math.round(24 * hpRatio), 4);
      }

      drawRoundRect(ctx, bx + 8, by + boardAreaH - 30, boardAreaW - 16, 24, 6);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fill();
      ctx.fillStyle = '#a7f3d0';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText(this.statusMessage.slice(0, 68), bx + 16, by + boardAreaH - 14);

      if (this.gameOver) {
        drawRoundRect(ctx, bx + 36, by + boardAreaH / 2 - 52, boardAreaW - 72, 104, 12);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.fill();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fb7185';
        ctx.font = 'bold 20px system-ui, sans-serif';
        ctx.fillText('⚡ SURCHARGE CPU — GAME OVER', bx + boardAreaW / 2, by + boardAreaH / 2 - 14);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.fillText(
          `Vague ${this.wave} • Score ${this.score} • Record Vague ${this.persistent.bestWave}`,
          bx + boardAreaW / 2,
          by + boardAreaH / 2 + 12
        );
        ctx.fillStyle = '#94a3b8';
        ctx.font = '12px system-ui, sans-serif';
        ctx.fillText('Cliquez sur Nouvelle Partie ou utilisez Tech Lab', bx + boardAreaW / 2, by + boardAreaH / 2 + 34);
        ctx.textAlign = 'left';
      }
    }

    const px = x + w - ctrlW - 4;
    const py = y + 7;
    if (ctx) {
      drawRoundRect(ctx, px, py, ctrlW, boardAreaH, 10);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(`VAGUE : ${this.wave} (Rec: ${this.persistent.bestWave})`, px + 10, py + 22);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(`⚡ ${this.energy}   ❤️ CPU ${this.cpuHp}/${this.maxCpuHp}`, px + 10, py + 42);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(`Score ${this.score} • 🔬 ${this.persistent.techPoints} PT`, px + 10, py + 60);
    }

    drawUiBtn(ctx, addHitBox, hoveredId, 'pcb_tab_build', px + 10, py + 70, 110, 26, '🔧 Tourelles', {
      active: this.activeTab === 'build',
      fontSize: 11,
      onClick: () => {
        this.activeTab = 'build';
        sfx.osClick?.();
      }
    });
    drawUiBtn(ctx, addHitBox, hoveredId, 'pcb_tab_tech', px + 126, py + 70, 110, 26, `🔬 Tech (${this.persistent.techPoints})`, {
      active: this.activeTab === 'tech',
      fontSize: 11,
      onClick: () => {
        this.activeTab = 'tech';
        sfx.osClick?.();
      }
    });

    if (this.activeTab === 'build') {
      PCB_LEVELS.forEach((lvlItem, idx) => {
        const locked = lvlItem.id > this.persistent.unlockedLevel;
        drawUiBtn(
          ctx,
          addHitBox,
          hoveredId,
          `pcb_lvl_${lvlItem.id}`,
          px + 10 + idx * 76,
          py + 102,
          72,
          24,
          locked ? `🔒 P${lvlItem.id}` : `PCB ${lvlItem.id}`,
          {
            active: this.selectedLevelId === lvlItem.id,
            disabled: locked,
            fontSize: 11,
            onClick: () => this.selectLevel(lvlItem.id)
          }
        );
      });

      PCB_TURRET_ORDER.forEach((tId, idx) => {
        const spec = PCB_TURRET_TYPES[tId];
        const ty = py + 132 + idx * 38;
        drawUiBtn(
          ctx,
          addHitBox,
          hoveredId,
          `pcb_turret_${tId}`,
          px + 10,
          ty,
          ctrlW - 20,
          34,
          `${spec.icon} ${spec.shortName} (${spec.cost}⚡)`,
          {
            active: this.selectedTurretType === tId,
            color: spec.color,
            fontSize: 12,
            onClick: () => {
              this.selectedTurretType = tId;
              this.statusMessage = `${spec.icon} ${spec.name} : ${spec.desc}`;
              sfx.osClick?.();
            }
          }
        );
      });

      const selTurret = this.selectedPadId ? this.turrets.get(this.selectedPadId) : null;
      const upCost = selTurret ? this.getUpgradeCost(selTurret) : null;
      drawUiBtn(
        ctx,
        addHitBox,
        hoveredId,
        'pcb_upgrade_sel',
        px + 10,
        py + 290,
        142,
        30,
        selTurret
          ? upCost !== null
            ? `⬆ Améliorer (${upCost}⚡)`
            : '⭐ Niv Max'
          : '⬆ Améliorer',
        {
          primary: Boolean(selTurret && upCost !== null),
          disabled: !selTurret || upCost === null,
          fontSize: 11,
          onClick: () => this.upgradeTurret(this.selectedPadId)
        }
      );
      drawUiBtn(
        ctx,
        addHitBox,
        hoveredId,
        'pcb_sell_sel',
        px + 158,
        py + 290,
        78,
        30,
        '💰 Vendre',
        {
          danger: Boolean(selTurret),
          disabled: !selTurret,
          fontSize: 11,
          onClick: () => this.sellTurret(this.selectedPadId)
        }
      );
    } else {
      Object.values(PCB_PERMANENT_UPGRADES).forEach((up, idx) => {
        const curLvl = this.persistent.upgrades[up.id] || 0;
        const cost = getPcbUpgradeCost(up.id, curLvl);
        const uy = py + 106 + idx * 52;
        if (ctx) {
          ctx.fillStyle = '#e2e8f0';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.fillText(`${up.name} (${curLvl}/${up.maxLevel})`, px + 12, uy + 11);
          ctx.fillStyle = '#94a3b8';
          ctx.font = '10px system-ui, sans-serif';
          ctx.fillText(up.desc, px + 12, uy + 24);
        }
        drawUiBtn(
          ctx,
          addHitBox,
          hoveredId,
          `pcb_perm_${up.id}`,
          px + 158,
          uy + 2,
          78,
          28,
          cost === null ? 'MAX' : `${cost} PT`,
          {
            primary: cost !== null && this.persistent.techPoints >= cost,
            disabled: cost === null || this.persistent.techPoints < cost,
            fontSize: 11,
            onClick: () => this.purchasePermanentUpgrade(up.id)
          }
        );
      });

      const nextMilestone = PCB_WAVE_MILESTONES.find(
        (m) => !this.persistent.claimedMilestones.includes(m.wave)
      );
      if (ctx) {
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText(
          nextMilestone
            ? `Prochain palier : Vague ${nextMilestone.wave} (+${nextMilestone.coins} CC)`
            : 'Tous les paliers CC validés !',
          px + 12,
          py + 324
        );
      }
    }

    drawUiBtn(
      ctx,
      addHitBox,
      hoveredId,
      'pcb_launch_wave',
      px + 10,
      py + boardAreaH - 78,
      ctrlW - 20,
      34,
      this.waveActive ? `⏳ Vague ${this.wave} active` : `▶ Lancer Vague ${this.wave + 1}`,
      {
        primary: !this.waveActive && !this.gameOver,
        disabled: this.waveActive || this.gameOver,
        fontSize: 13,
        onClick: () => this.startNextWave()
      }
    );

    drawUiBtn(
      ctx,
      addHitBox,
      hoveredId,
      'pcb_speed_btn',
      px + 10,
      py + boardAreaH - 38,
      104,
      30,
      `⏩ Vitesse x${this.speedMult}`,
      {
        active: this.speedMult === 2,
        fontSize: 11,
        onClick: () => {
          this.speedMult = this.speedMult === 1 ? 2 : 1;
          sfx.osClick?.();
        }
      }
    );

    drawUiBtn(
      ctx,
      addHitBox,
      hoveredId,
      'pcb_reset_btn',
      px + 122,
      py + boardAreaH - 38,
      114,
      30,
      '🔄 Nouvelle Partie',
      {
        danger: true,
        fontSize: 11,
        onClick: () => {
          this.reset(this.selectedLevelId);
          sfx.osClick?.();
        }
      }
    );
  }
}
