import { sfx } from '../core/audio.js';

export const TANK_ARENA_WIDTH = 560;
export const TANK_ARENA_HEIGHT = 440;
export const TANK_RADIUS = 14;
export const SHELL_RADIUS = 4;
export const SHELL_SPEED = 250;

export function createTankArenaWalls() {
  return [
    { id: 'w_ind_1', x: 148, y: 80, w: 26, h: 110, destructible: false, hp: 99, maxHp: 99 },
    { id: 'w_ind_2', x: 386, y: 80, w: 26, h: 110, destructible: false, hp: 99, maxHp: 99 },
    { id: 'w_ind_3', x: 148, y: 250, w: 26, h: 110, destructible: false, hp: 99, maxHp: 99 },
    { id: 'w_ind_4', x: 386, y: 250, w: 26, h: 110, destructible: false, hp: 99, maxHp: 99 },
    { id: 'w_ind_c', x: 262, y: 185, w: 36, h: 70, destructible: false, hp: 99, maxHp: 99 },
    { id: 'w_des_1', x: 215, y: 115, w: 36, h: 28, destructible: true, hp: 2, maxHp: 2 },
    { id: 'w_des_2', x: 309, y: 115, w: 36, h: 28, destructible: true, hp: 2, maxHp: 2 },
    { id: 'w_des_3', x: 215, y: 297, w: 36, h: 28, destructible: true, hp: 2, maxHp: 2 },
    { id: 'w_des_4', x: 309, y: 297, w: 36, h: 28, destructible: true, hp: 2, maxHp: 2 },
    { id: 'w_des_5', x: 105, y: 204, w: 24, h: 32, destructible: true, hp: 2, maxHp: 2 },
    { id: 'w_des_6', x: 431, y: 204, w: 24, h: 32, destructible: true, hp: 2, maxHp: 2 }
  ];
}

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
    drawRoundRect(ctx, x, y, w, h, opts.radius ?? 8);
    ctx.fillStyle = disabled
      ? 'rgba(15, 23, 42, 0.55)'
      : hovered
        ? accent
        : active
          ? 'rgba(14, 165, 233, 0.34)'
          : primary
            ? 'rgba(16, 185, 129, 0.28)'
            : danger
              ? 'rgba(244, 63, 94, 0.26)'
              : 'rgba(15, 23, 42, 0.9)';
    ctx.fill();
    ctx.lineWidth = hovered || active ? 2 : 1.4;
    ctx.strokeStyle = accent;
    ctx.stroke();

    ctx.fillStyle = disabled ? '#64748b' : hovered ? '#04101f' : '#f8fafc';
    ctx.font = `bold ${opts.fontSize || 13}px system-ui, sans-serif`;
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

function circleIntersectsRect(cx, cy, r, rect) {
  const nearestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const nearestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy <= r * r;
}

export class TankArenaGame {
  constructor(options = {}) {
    this.id = 'tank_arena';
    this.title = 'Tank Arena';
    this.icon = '🚜';
    this.worldW = TANK_ARENA_WIDTH;
    this.worldH = TANK_ARENA_HEIGHT;
    this.playerName = options.playerName || 'Eleve_CIEL';
    this.onScoreChange = options.onScoreChange || null;
    this.onGameEnd = options.onGameEnd || null;
    this.onTankArenaEvent = options.onTankArenaEvent || null;
    this.highScore = Number(options.initialHighScore) || 0;
    this.keysDown = new Set();
    this.lastArenaGeom = null;
    this.reset();
  }

  reset() {
    this.phase = 'menu';
    this.mode = 'solo';
    this.matchId = null;
    this.localSlot = 'p1';
    this.opponentName = 'Bot CIEL IA';
    this.walls = createTankArenaWalls();
    this.tanks = {
      p1: {
        slot: 'p1',
        name: this.playerName,
        x: 70,
        y: 220,
        hullAngle: 0,
        turretAngle: 0,
        hp: 3,
        maxHp: 3,
        cooldown: 0,
        color: '#22d3ee'
      },
      p2: {
        slot: 'p2',
        name: 'Bot CIEL IA',
        x: 490,
        y: 220,
        hullAngle: Math.PI,
        turretAngle: Math.PI,
        hp: 3,
        maxHp: 3,
        cooldown: 0,
        color: '#f97316'
      }
    };
    this.shells = [];
    this.explosions = [];
    this._shellSeq = 1;
    this.score = 0;
    this.winnerSlot = null;
    this.endReason = '';
    this.lastCoinsEarned = 0;
    this.statusMessage = 'Choisissez votre mode : Solo vs IA ou Duel Multi 1v1.';
    this.aiStrafeDir = 1;
    this.aiTimer = 0;
    this.syncAccum = 0;
    this.keysDown.clear();
  }

  startSolo() {
    this.reset();
    this.phase = 'playing';
    this.mode = 'solo';
    this.localSlot = 'p1';
    this.opponentName = 'Bot CIEL IA';
    this.tanks.p1.name = this.playerName;
    this.tanks.p2.name = 'Bot CIEL IA';
    this.statusMessage = 'Duel Solo : ZQSD/Flèches + Espace ou Clic pour tirer !';
    sfx.arcadePowerup?.();
    return true;
  }

  startMultiQueue() {
    this.leaveMultiIfActive();
    this.reset();
    this.mode = 'multi';
    this.phase = 'queue';
    this.statusMessage = 'Recherche d’un adversaire connecté sur un PC de l’atelier...';
    sfx.osClick?.();
    this.onTankArenaEvent?.({ action: 'join' });
    return true;
  }

  leaveMultiIfActive() {
    if (this.mode === 'multi' && (this.phase === 'queue' || this.phase === 'playing')) {
      this.onTankArenaEvent?.({
        action: 'leave',
        matchId: this.matchId
      });
    }
  }

  handleServerEvent(msg) {
    if (!msg || typeof msg !== 'object') return false;
    if (msg.type === 'tank_arena_queued') {
      this.mode = 'multi';
      this.phase = 'queue';
      this.statusMessage = 'En file d’attente 1v1... Un 2e élève doit cliquer sur Duel Multi !';
      return true;
    }
    if (msg.type === 'tank_arena_error') {
      this.phase = 'menu';
      this.statusMessage = msg.error || 'Connexion multijoueur impossible.';
      return true;
    }
    if (msg.type === 'tank_arena_start') {
      this.reset();
      this.mode = 'multi';
      this.phase = 'playing';
      this.matchId = msg.matchId;
      this.localSlot = msg.slot === 'p2' ? 'p2' : 'p1';
      this.opponentName = msg.opponentName || 'Adversaire';
      this.walls = Array.isArray(msg.walls)
        ? msg.walls.map((w) => ({ ...w }))
        : createTankArenaWalls();
      if (msg.players?.p1) {
        this.tanks.p1.name = msg.players.p1.name || 'J1';
        this.tanks.p1.x = msg.players.p1.x;
        this.tanks.p1.y = msg.players.p1.y;
        this.tanks.p1.hullAngle = msg.players.p1.angle ?? 0;
        this.tanks.p1.turretAngle = msg.players.p1.angle ?? 0;
        this.tanks.p1.hp = msg.players.p1.hp ?? 3;
      }
      if (msg.players?.p2) {
        this.tanks.p2.name = msg.players.p2.name || 'J2';
        this.tanks.p2.x = msg.players.p2.x;
        this.tanks.p2.y = msg.players.p2.y;
        this.tanks.p2.hullAngle = msg.players.p2.angle ?? Math.PI;
        this.tanks.p2.turretAngle = msg.players.p2.angle ?? Math.PI;
        this.tanks.p2.hp = msg.players.p2.hp ?? 3;
      }
      this.statusMessage = `Duel 1v1 lancé contre ${this.opponentName} !`;
      sfx.arcadePowerup?.();
      return true;
    }
    if (msg.type === 'tank_arena_opponent_state' && msg.matchId === this.matchId) {
      const oppSlot = this.localSlot === 'p1' ? 'p2' : 'p1';
      const opp = this.tanks[oppSlot];
      if (opp) {
        opp.x = Number(msg.x) || opp.x;
        opp.y = Number(msg.y) || opp.y;
        opp.hullAngle = Number(msg.hullAngle) || 0;
        opp.turretAngle = Number(msg.turretAngle) || 0;
      }
      return true;
    }
    if (msg.type === 'tank_arena_opponent_fire' && msg.matchId === this.matchId) {
      const oppSlot = this.localSlot === 'p1' ? 'p2' : 'p1';
      this.shells.push({
        id: msg.shellId || `remote_${this._shellSeq++}`,
        ownerSlot: oppSlot,
        x: Number(msg.x) || 0,
        y: Number(msg.y) || 0,
        vx: Number(msg.vx) || 0,
        vy: Number(msg.vy) || 0,
        bounces: 0,
        maxBounces: 1,
        remote: true
      });
      sfx.arcadeBeep?.(420, 0.04, 'square');
      return true;
    }
    if (msg.type === 'tank_arena_wall_update' && msg.matchId === this.matchId) {
      const wall = this.walls.find((w) => w.id === msg.wallId);
      if (wall) {
        wall.hp = Math.max(0, Number(msg.hp) || 0);
      }
      return true;
    }
    if (msg.type === 'tank_arena_hp_update' && msg.matchId === this.matchId) {
      if (msg.hp) {
        this.tanks.p1.hp = Math.max(0, Number(msg.hp.p1) || 0);
        this.tanks.p2.hp = Math.max(0, Number(msg.hp.p2) || 0);
      }
      sfx.arcadeBeep?.(260, 0.06, 'sawtooth');
      return true;
    }
    if (msg.type === 'tank_arena_end' && msg.matchId === this.matchId) {
      this.phase = 'ended';
      this.winnerSlot = msg.winnerSlot || 'p1';
      this.endReason = msg.reason || 'eliminated';
      this.lastCoinsEarned = Number(msg.coinsEarned) || 0;
      if (msg.hp) {
        this.tanks.p1.hp = Math.max(0, Number(msg.hp.p1) || 0);
        this.tanks.p2.hp = Math.max(0, Number(msg.hp.p2) || 0);
      }
      const won = this.winnerSlot === this.localSlot;
      if (won) {
        this._addScore(200);
        sfx.arcadeVictory?.();
        this.statusMessage = `Victoire 1v1 ! +${this.lastCoinsEarned} CIEL Coins !`;
      } else {
        this._addScore(40);
        sfx.arcadeGameOver?.();
        this.statusMessage = `Défaite 1v1 (+${this.lastCoinsEarned} CC de participation).`;
      }
      return true;
    }
    return false;
  }

  _addScore(pts) {
    this.score += Math.max(0, Math.round(pts));
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
    this.onScoreChange?.(this.id, this.score, this.highScore);
  }

  _resolveTankCollision(tank, nextX, nextY) {
    const minX = TANK_RADIUS + 6;
    const maxX = this.worldW - TANK_RADIUS - 6;
    const minY = TANK_RADIUS + 6;
    const maxY = this.worldH - TANK_RADIUS - 6;

    let rx = Math.max(minX, Math.min(maxX, nextX));
    let ry = Math.max(minY, Math.min(maxY, nextY));

    for (const w of this.walls) {
      if (w.hp <= 0) continue;
      if (circleIntersectsRect(rx, tank.y, TANK_RADIUS, w)) {
        rx = tank.x;
      }
      if (circleIntersectsRect(rx, ry, TANK_RADIUS, w)) {
        ry = tank.y;
      }
    }
    tank.x = rx;
    tank.y = ry;
  }

  fireShell(slot = this.localSlot) {
    if (this.phase !== 'playing') return null;
    const tank = this.tanks[slot];
    if (!tank || tank.hp <= 0 || tank.cooldown > 0) return null;
    const angle = tank.turretAngle;
    const sx = tank.x + Math.cos(angle) * (TANK_RADIUS + 6);
    const sy = tank.y + Math.sin(angle) * (TANK_RADIUS + 6);
    const vx = Math.cos(angle) * SHELL_SPEED;
    const vy = Math.sin(angle) * SHELL_SPEED;
    const shell = {
      id: `sh_${this._shellSeq++}`,
      ownerSlot: slot,
      x: sx,
      y: sy,
      vx,
      vy,
      bounces: 0,
      maxBounces: 1,
      remote: false
    };
    tank.cooldown = 0.48;
    this.shells.push(shell);
    sfx.arcadeBeep?.(560, 0.04, 'square');

    if (this.mode === 'multi' && slot === this.localSlot && this.matchId) {
      this.onTankArenaEvent?.({
        action: 'fire',
        matchId: this.matchId,
        shellId: shell.id,
        x: sx,
        y: sy,
        vx,
        vy
      });
    }
    return shell;
  }

  _finishSolo(winnerSlot) {
    if (this.phase === 'ended') return;
    this.phase = 'ended';
    this.winnerSlot = winnerSlot;
    const won = winnerSlot === this.localSlot;
    if (won) {
      this._addScore(150);
      this.lastCoinsEarned = 25;
      sfx.arcadeVictory?.();
      this.statusMessage = 'Victoire contre le Bot CIEL IA !';
    } else {
      this._addScore(30);
      this.lastCoinsEarned = 5;
      sfx.arcadeGameOver?.();
      this.statusMessage = 'Votre char a été détruit par le Bot IA.';
    }
    this.onTankArenaEvent?.({
      action: 'solo_end',
      won,
      score: this.score
    });
    this.onGameEnd?.(this.id, this.score, {
      won,
      highScore: this.highScore,
      isNewRecord: this.score >= this.highScore
    });
  }

  _updateAi(dt) {
    const ai = this.tanks.p2;
    const player = this.tanks.p1;
    if (!ai || !player || ai.hp <= 0 || player.hp <= 0) return;

    this.aiTimer += dt;
    if (this.aiTimer >= 1.6) {
      this.aiTimer = 0;
      this.aiStrafeDir = -this.aiStrafeDir;
    }
    const dx = player.x - ai.x;
    const dy = player.y - ai.y;
    const dist = Math.hypot(dx, dy) || 1;
    const targetAngle = Math.atan2(dy, dx);
    ai.turretAngle = targetAngle;

    const moveSpeed = 88;
    const approach = dist > 200 ? 0.65 : dist < 110 ? -0.55 : 0;
    const strafeAngle = targetAngle + (Math.PI / 2) * this.aiStrafeDir;
    const vx = (Math.cos(targetAngle) * approach + Math.cos(strafeAngle) * 0.75) * moveSpeed;
    const vy = (Math.sin(targetAngle) * approach + Math.sin(strafeAngle) * 0.75) * moveSpeed;
    if (Math.hypot(vx, vy) > 4) {
      ai.hullAngle = Math.atan2(vy, vx);
    }
    this._resolveTankCollision(ai, ai.x + vx * dt, ai.y + vy * dt);

    if (ai.cooldown <= 0 && dist < 440) {
      this.fireShell('p2');
      ai.cooldown = 1.15;
    }
  }

  _bounceOrDestroyShell(shell, hitX, hitY) {
    if (shell.bounces < shell.maxBounces) {
      shell.bounces += 1;
      if (hitX) shell.vx = -shell.vx;
      if (hitY) shell.vy = -shell.vy;
      sfx.arcadeBeep?.(780, 0.02, 'triangle');
      return false;
    }
    return true;
  }

  update(dt = 0.016) {
    const safeDt = Math.min(0.05, Math.max(0.001, Number(dt) || 0.016));

    for (let i = this.explosions.length - 1; i >= 0; i--) {
      this.explosions[i].ttl -= safeDt;
      if (this.explosions[i].ttl <= 0) this.explosions.splice(i, 1);
    }

    if (this.phase !== 'playing') return;

    const myTank = this.tanks[this.localSlot];
    for (const t of Object.values(this.tanks)) {
      t.cooldown = Math.max(0, t.cooldown - safeDt);
    }

    if (myTank && myTank.hp > 0) {
      let mx = 0;
      let my = 0;
      if (this.keysDown.has('KeyW') || this.keysDown.has('KeyZ') || this.keysDown.has('ArrowUp')) my -= 1;
      if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) my += 1;
      if (this.keysDown.has('KeyA') || this.keysDown.has('KeyQ') || this.keysDown.has('ArrowLeft')) mx -= 1;
      if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) mx += 1;

      if (mx !== 0 || my !== 0) {
        const norm = Math.hypot(mx, my);
        const speed = 132;
        const vx = (mx / norm) * speed;
        const vy = (my / norm) * speed;
        myTank.hullAngle = Math.atan2(vy, vx);
        myTank.turretAngle = myTank.hullAngle;
        this._resolveTankCollision(myTank, myTank.x + vx * safeDt, myTank.y + vy * safeDt);
      }

      if (this.mode === 'multi' && this.matchId) {
        this.syncAccum += safeDt;
        if (this.syncAccum >= 0.05) {
          this.syncAccum = 0;
          this.onTankArenaEvent?.({
            action: 'state',
            matchId: this.matchId,
            x: myTank.x,
            y: myTank.y,
            hullAngle: myTank.hullAngle,
            turretAngle: myTank.turretAngle
          });
        }
      }
    }

    if (this.mode === 'solo') {
      this._updateAi(safeDt);
    }

    for (let i = this.shells.length - 1; i >= 0; i--) {
      const sh = this.shells[i];
      const nextX = sh.x + sh.vx * safeDt;
      const nextY = sh.y + sh.vy * safeDt;
      let destroyed = false;

      let hitBorderX = false;
      let hitBorderY = false;
      if (nextX - SHELL_RADIUS <= 4 || nextX + SHELL_RADIUS >= this.worldW - 4) {
        hitBorderX = true;
      }
      if (nextY - SHELL_RADIUS <= 4 || nextY + SHELL_RADIUS >= this.worldH - 4) {
        hitBorderY = true;
      }
      if (hitBorderX || hitBorderY) {
        destroyed = this._bounceOrDestroyShell(sh, hitBorderX, hitBorderY);
      } else {
        sh.x = nextX;
        sh.y = nextY;
      }

      if (!destroyed) {
        for (const wall of this.walls) {
          if (wall.hp <= 0) continue;
          if (!circleIntersectsRect(sh.x, sh.y, SHELL_RADIUS, wall)) continue;

          if (wall.destructible) {
            if (this.mode === 'solo') {
              wall.hp = Math.max(0, wall.hp - 1);
            } else if (!sh.remote && this.matchId) {
              wall.hp = Math.max(0, wall.hp - 1);
              this.onTankArenaEvent?.({
                action: 'wall_hit',
                matchId: this.matchId,
                wallId: wall.id
              });
            }
            this.explosions.push({ x: sh.x, y: sh.y, color: '#fbbf24', ttl: 0.2 });
          }

          const overlapLeft = Math.abs(sh.x - wall.x);
          const overlapRight = Math.abs(wall.x + wall.w - sh.x);
          const overlapTop = Math.abs(sh.y - wall.y);
          const overlapBot = Math.abs(wall.y + wall.h - sh.y);
          const minHoriz = Math.min(overlapLeft, overlapRight);
          const minVert = Math.min(overlapTop, overlapBot);
          const hitX = minHoriz <= minVert;
          const hitY = minVert < minHoriz;
          destroyed = this._bounceOrDestroyShell(sh, hitX, hitY);
          sh.x += Math.sign(sh.vx) * 3;
          sh.y += Math.sign(sh.vy) * 3;
          break;
        }
      }

      if (!destroyed) {
        for (const tank of Object.values(this.tanks)) {
          if (tank.hp <= 0) continue;
          if (tank.slot === sh.ownerSlot && sh.bounces === 0) continue;
          const dist = Math.hypot(sh.x - tank.x, sh.y - tank.y);
          if (dist <= TANK_RADIUS + SHELL_RADIUS) {
            this.explosions.push({ x: sh.x, y: sh.y, color: '#f43f5e', ttl: 0.28 });
            destroyed = true;
            if (this.mode === 'solo') {
              tank.hp = Math.max(0, tank.hp - 1);
              if (tank.slot === 'p2') {
                this._addScore(50);
              }
              sfx.arcadeBeep?.(220, 0.06, 'sawtooth');
              if (tank.hp <= 0) {
                const winner = tank.slot === 'p1' ? 'p2' : 'p1';
                this._finishSolo(winner);
              }
            } else if (!sh.remote && this.matchId) {
              this.onTankArenaEvent?.({
                action: 'hit',
                matchId: this.matchId,
                targetSlot: tank.slot
              });
            }
            break;
          }
        }
      }

      if (destroyed) {
        this.shells.splice(i, 1);
      }
    }
  }

  handleKeyDown(code) {
    if (this.phase === 'menu') {
      if (code === 'Enter' || code === 'Space') {
        this.startSolo();
        return true;
      }
      return false;
    }
    if (this.phase === 'ended' && code === 'KeyR') {
      if (this.mode === 'solo') this.startSolo();
      else this.reset();
      return true;
    }
    if (this.phase !== 'playing') return false;

    const myTank = this.tanks[this.localSlot];
    if (
      code === 'KeyW' ||
      code === 'KeyZ' ||
      code === 'KeyS' ||
      code === 'KeyA' ||
      code === 'KeyQ' ||
      code === 'KeyD' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      this.keysDown.add(code);
      if (myTank && myTank.hp > 0) {
        let nx = 0;
        let ny = 0;
        if (code === 'KeyW' || code === 'KeyZ' || code === 'ArrowUp') ny = -1;
        if (code === 'KeyS' || code === 'ArrowDown') ny = 1;
        if (code === 'KeyA' || code === 'KeyQ' || code === 'ArrowLeft') nx = -1;
        if (code === 'KeyD' || code === 'ArrowRight') nx = 1;
        if (nx !== 0 || ny !== 0) {
          myTank.hullAngle = Math.atan2(ny, nx);
          myTank.turretAngle = myTank.hullAngle;
          this._resolveTankCollision(myTank, myTank.x + nx * 8, myTank.y + ny * 8);
        }
      }
      return true;
    }
    if (code === 'Space' || code === 'KeyF') {
      this.fireShell(this.localSlot);
      return true;
    }
    if (code === 'KeyR' && this.mode === 'solo') {
      this.startSolo();
      return true;
    }
    return false;
  }

  handleKeyUp(code) {
    this.keysDown.delete(code);
    return false;
  }

  handleThumbstick(lx, ly, dt = 0.016) {
    if (this.phase !== 'playing') return false;
    const myTank = this.tanks[this.localSlot];
    if (!myTank || myTank.hp <= 0) return false;
    if (Math.hypot(lx, ly) < 0.2) return false;
    const speed = 132;
    const vx = lx * speed;
    const vy = -ly * speed;
    myTank.hullAngle = Math.atan2(vy, vx);
    myTank.turretAngle = myTank.hullAngle;
    this._resolveTankCollision(myTank, myTank.x + vx * dt, myTank.y + vy * dt);
    return true;
  }

  handlePointerMove(px, py, rect) {
    if (this.phase !== 'playing' || !this.lastArenaGeom) return;
    const g = this.lastArenaGeom;
    if (px < g.ax || px > g.ax + g.aw || py < g.ay || py > g.ay + g.ah) return;
    const wx = ((px - g.ax) / g.aw) * this.worldW;
    const wy = ((py - g.ay) / g.ah) * this.worldH;
    const myTank = this.tanks[this.localSlot];
    if (myTank) {
      myTank.turretAngle = Math.atan2(wy - myTank.y, wx - myTank.x);
    }
  }

  handlePointerDown(px, py, rect, button = 0) {
    if (button === 0 && this.phase === 'playing' && this.lastArenaGeom) {
      const g = this.lastArenaGeom;
      if (px >= g.ax && px <= g.ax + g.aw && py >= g.ay && py <= g.ay + g.ah) {
        this.handlePointerMove(px, py, rect);
        this.fireShell(this.localSlot);
        return true;
      }
    }
    return false;
  }

  handlePointerUp() {}

  render(ctx, rect, addHitBox, hoveredId) {
    const { x, y, w, h } = rect;
    const ctrlW = 212;
    const aw = w - ctrlW - 14;
    const ah = h - 14;
    const ax = x + 6;
    const ay = y + 7;
    const sx = aw / this.worldW;
    const sy = ah / this.worldH;
    this.lastArenaGeom = { ax, ay, aw, ah };

    if (ctx) {
      drawRoundRect(ctx, ax, ay, aw, ah, 10);
      ctx.fillStyle = '#09111e';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < this.worldW; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(ax + gx * sx, ay);
        ctx.lineTo(ax + gx * sx, ay + ah);
        ctx.stroke();
      }
      for (let gy = 40; gy < this.worldH; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(ax, ay + gy * sy);
        ctx.lineTo(ax + aw, ay + gy * sy);
        ctx.stroke();
      }

      for (const wall of this.walls) {
        if (wall.hp <= 0) continue;
        const wx = ax + wall.x * sx;
        const wy = ay + wall.y * sy;
        const ww = wall.w * sx;
        const wh = wall.h * sy;
        drawRoundRect(ctx, wx, wy, ww, wh, 4);
        if (wall.destructible) {
          ctx.fillStyle = wall.hp === 2 ? '#b45309' : '#7c2d12';
          ctx.fill();
          ctx.strokeStyle = '#fbbf24';
        } else {
          ctx.fillStyle = '#334155';
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
        }
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      for (const tank of Object.values(this.tanks)) {
        if (tank.hp <= 0) continue;
        const tx = ax + tank.x * sx;
        const ty = ay + tank.y * sy;
        const r = TANK_RADIUS * Math.min(sx, sy);

        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(tank.hullAngle);
        drawRoundRect(ctx, -r, -r * 0.82, r * 2, r * 1.64, 4);
        ctx.fillStyle = tank.color;
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(tank.turretAngle);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, -3, r * 1.35, 6);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.strokeStyle = tank.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 10px system-ui, sans-serif';
        ctx.fillText(`${tank.name.slice(0, 10)} (${tank.hp}❤️)`, tx, ty - r - 6);
        ctx.textAlign = 'left';
      }

      for (const sh of this.shells) {
        ctx.beginPath();
        ctx.arc(ax + sh.x * sx, ay + sh.y * sy, SHELL_RADIUS * Math.min(sx, sy), 0, Math.PI * 2);
        ctx.fillStyle = sh.bounces > 0 ? '#fde047' : '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      for (const exp of this.explosions) {
        ctx.beginPath();
        ctx.arc(ax + exp.x * sx, ay + exp.y * sy, (0.32 - exp.ttl) * 65, 0, Math.PI * 2);
        ctx.strokeStyle = exp.color;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }

    if (this.phase === 'menu') {
      if (ctx) {
        drawRoundRect(ctx, ax + 48, ay + 74, aw - 96, ah - 148, 14);
        ctx.fillStyle = 'rgba(7, 15, 32, 0.94)';
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 24px system-ui, sans-serif';
        ctx.fillText('🚜 TANK ARENA CIEL', ax + aw / 2, ay + 124);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '13px system-ui, sans-serif';
        ctx.fillText('Obus à 1 rebond • Murs destructibles • Récompense CIEL Coins', ax + aw / 2, ay + 152);
        ctx.textAlign = 'left';
      }
      drawUiBtn(ctx, addHitBox, hoveredId, 'tank_mode_solo', ax + aw / 2 - 145, ay + 186, 290, 48, '🤖 Solo (vs Bot IA)  •  +25 CC', {
        primary: true,
        fontSize: 15,
        onClick: () => this.startSolo()
      });
      drawUiBtn(ctx, addHitBox, hoveredId, 'tank_mode_multi', ax + aw / 2 - 145, ay + 248, 290, 48, '⚔️ Duel Multi 1v1 (WebSocket) • +50 CC', {
        active: true,
        fontSize: 14,
        onClick: () => this.startMultiQueue()
      });
    } else if (this.phase === 'queue') {
      if (ctx) {
        drawRoundRect(ctx, ax + 56, ay + 130, aw - 112, 160, 14);
        ctx.fillStyle = 'rgba(7, 15, 32, 0.94)';
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 18px system-ui, sans-serif';
        ctx.fillText('⚔️ RECHERCHE D’ADVERSAIRE 1v1...', ax + aw / 2, ay + 178);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '13px system-ui, sans-serif';
        ctx.fillText('Un second joueur doit lancer Duel Multi sur un PC', ax + aw / 2, ay + 206);
        ctx.textAlign = 'left';
      }
      drawUiBtn(ctx, addHitBox, hoveredId, 'tank_cancel_queue', ax + aw / 2 - 100, ay + 230, 200, 38, 'Annuler la file', {
        danger: true,
        fontSize: 13,
        onClick: () => {
          this.leaveMultiIfActive();
          this.reset();
        }
      });
    } else if (this.phase === 'ended') {
      const won = this.winnerSlot === this.localSlot;
      if (ctx) {
        drawRoundRect(ctx, ax + 56, ay + 120, aw - 112, 180, 14);
        ctx.fillStyle = 'rgba(7, 15, 32, 0.95)';
        ctx.fill();
        ctx.strokeStyle = won ? '#10b981' : '#f43f5e';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = won ? '#34d399' : '#fb7185';
        ctx.font = 'bold 22px system-ui, sans-serif';
        ctx.fillText(won ? '🏆 VICTOIRE DANS L’ARÈNE !' : '💥 CHAR DÉTRUIT', ax + aw / 2, ay + 162);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.fillText(this.statusMessage, ax + aw / 2, ay + 194);
        ctx.textAlign = 'left';
      }
      drawUiBtn(ctx, addHitBox, hoveredId, 'tank_replay_btn', ax + aw / 2 - 135, ay + 228, 128, 40, '🔄 Rejouer', {
        primary: true,
        fontSize: 13,
        onClick: () => (this.mode === 'multi' ? this.startMultiQueue() : this.startSolo())
      });
      drawUiBtn(ctx, addHitBox, hoveredId, 'tank_menu_btn', ax + aw / 2 + 7, ay + 228, 128, 40, '📋 Menu Modes', {
        active: true,
        fontSize: 13,
        onClick: () => this.reset()
      });
    }

    const px = x + w - ctrlW - 4;
    const py = y + 7;
    if (ctx) {
      drawRoundRect(ctx, px, py, ctrlW, ah, 10);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText(`MODE : ${this.mode === 'multi' ? 'MULTI 1v1' : 'SOLO IA'}`, px + 12, py + 24);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(`SCORE : ${this.score} (Rec ${this.highScore})`, px + 12, py + 46);

      ctx.fillStyle = '#22d3ee';
      ctx.fillText(`J1 ${this.tanks.p1.name.slice(0, 11)} : ${'❤️'.repeat(this.tanks.p1.hp)}`, px + 12, py + 76);
      ctx.fillStyle = '#fb923c';
      ctx.fillText(`J2 ${this.tanks.p2.name.slice(0, 11)} : ${'❤️'.repeat(this.tanks.p2.hp)}`, px + 12, py + 98);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText('ZQSD / Flèches : Piloter', px + 12, py + 132);
      ctx.fillText('Souris / Espace : Viser & Tirer', px + 12, py + 150);
      ctx.fillText('1 rebond sur les murs !', px + 12, py + 168);
    }

    drawUiBtn(ctx, addHitBox, hoveredId, 'tank_fire_btn', px + 12, py + 190, ctrlW - 24, 42, '💥 TIRER (Espace)', {
      primary: this.phase === 'playing',
      disabled: this.phase !== 'playing',
      fontSize: 13,
      onClick: () => this.fireShell(this.localSlot)
    });

    drawUiBtn(ctx, addHitBox, hoveredId, 'tank_btn_solo', px + 12, py + ah - 134, ctrlW - 24, 36, '🤖 Lancer Solo vs IA', {
      active: this.mode === 'solo' && this.phase === 'playing',
      fontSize: 12,
      onClick: () => this.startSolo()
    });
    drawUiBtn(ctx, addHitBox, hoveredId, 'tank_btn_multi', px + 12, py + ah - 92, ctrlW - 24, 36, '⚔️ Duel Multi 1v1', {
      active: this.mode === 'multi' && this.phase !== 'menu',
      fontSize: 12,
      onClick: () => this.startMultiQueue()
    });
    drawUiBtn(ctx, addHitBox, hoveredId, 'tank_btn_menu', px + 12, py + ah - 48, ctrlW - 24, 36, '🏠 Retour Menu', {
      danger: true,
      fontSize: 12,
      onClick: () => {
        this.leaveMultiIfActive();
        this.reset();
      }
    });
  }
}
