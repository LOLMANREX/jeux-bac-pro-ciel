import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as THREE from 'three';
import { WebSocket } from 'ws';
import { createGameServer } from '../server/index.js';
import {
  GameStore,
  isCreatorLouisUsername,
  isLouisOmniscientSkinId as isServerOmniscientId,
  LOUIS_OMNISCIENT_SKIN_ID as SERVER_OMNISCIENT_ID
} from '../server/store.js';
import { GameState } from '../src/core/gameState.js';
import { buildLockerViewModel } from '../src/ui/LockerModal.js';
import { getCasierDivineEntries } from '../src/ui/SkinCustomizer.js';
import { createHandSkinMaterials } from '../src/vr/VRHandBuilder.js';
import {
  applyLouisOmniscientSkin,
  applySessionDivineSkin,
  buildStudentAvatarMesh,
  isCreatorLouis,
  isLouisOmniscientSkinId,
  LOUIS_OMNISCIENT_SKIN,
  LOUIS_OMNISCIENT_SKIN_ID,
  normalizeSkin,
  renderSkinPreviewSvg,
  resolveDivineOrSecretSkin
} from '../src/world/AvatarBuilder.js';
import { RemotePlayersManager } from '../src/world/RemotePlayers.js';

function waitForWsMsg(sock, predicate, timeoutMs = 2500) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      sock.off('message', handler);
      reject(new Error('Timeout waiting for WS message'));
    }, timeoutMs);
    function handler(raw) {
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }
      if (predicate(msg)) {
        clearTimeout(timer);
        sock.off('message', handler);
        resolve(msg);
      }
    }
    sock.on('message', handler);
  });
}

test('v4.49 : Skin Entité Omnisciente du BAC PRO CIEL — modèle 3D, animations, SVG et mains VR', () => {
  assert.equal(LOUIS_OMNISCIENT_SKIN_ID, 'entite_omnisciente_ciel');
  assert.equal(SERVER_OMNISCIENT_ID, LOUIS_OMNISCIENT_SKIN_ID);
  assert.equal(isLouisOmniscientSkinId('entite_omnisciente_ciel'), true);
  assert.equal(isLouisOmniscientSkinId('Entité Omnisciente'), false);
  assert.equal(isLouisOmniscientSkinId('entite_omnisciente'), true);
  assert.equal(isLouisOmniscientSkinId('omniscient'), true);
  assert.equal(isServerOmniscientId('entite_omnisciente_ciel'), true);
  assert.equal(resolveDivineOrSecretSkin('omniscient').id, LOUIS_OMNISCIENT_SKIN_ID);

  const applied = applyLouisOmniscientSkin({ outfitColor: '#22d3ee' });
  assert.equal(applied.omniscientSkin, true);
  assert.equal(applied.divineSpecialty, LOUIS_OMNISCIENT_SKIN_ID);
  assert.equal(applied.outfitColor, LOUIS_OMNISCIENT_SKIN.primaryColor);

  const viaSession = applySessionDivineSkin({ outfitColor: '#22d3ee' }, LOUIS_OMNISCIENT_SKIN_ID);
  assert.equal(viaSession.omniscientSkin, true);

  const norm = normalizeSkin(applied);
  assert.equal(norm.omniscientSkin, true);
  assert.equal(norm.divineSpecialty, LOUIS_OMNISCIENT_SKIN_ID);

  const svg = renderSkinPreviewSvg(applied, 64);
  assert.ok(svg.includes('<svg'));
  assert.ok(svg.includes('#fde047'));
  assert.ok(svg.includes('#38bdf8'));

  const avatar = buildStudentAvatarMesh(applied);
  assert.equal(avatar.hasOmniscientSkin(), true);
  assert.equal(avatar.hasDivineSkin(), true);
  assert.equal(avatar.hasSecretSkin(), false);
  assert.equal(avatar.omniscientSkinGroup.visible, true);
  assert.equal(avatar.omniscientWingsGroup.children.length, 6);
  assert.ok(avatar.omniscientWheelGroup.children.length > 10);
  assert.ok(avatar.omniscientRelicsGroup.children.length >= 5);
  assert.equal(avatar.omniscientMotesGroup.children.length, 28);
  assert.ok(avatar.omniscientMaskGroup.children.length > 0);
  assert.ok(avatar.omniscientCrownGroup.children.length > 0);
  const leftBracer = avatar.leftArm.getObjectByName('omniscient-left-bracer');
  const rightBracer = avatar.rightArm.getObjectByName('omniscient-right-bracer');
  const leftGreave = avatar.leftLeg.getObjectByName('omniscient-left-greave');
  const rightGreave = avatar.rightLeg.getObjectByName('omniscient-right-greave');
  const baseHat = avatar.headGroup.getObjectByName('avatar-base-hat');
  assert.ok(leftBracer && leftBracer.visible && leftBracer.children.length > 0);
  assert.ok(rightBracer && rightBracer.visible && rightBracer.children.length > 0);
  assert.ok(leftGreave && leftGreave.visible && leftGreave.children.length > 0);
  assert.ok(rightGreave && rightGreave.visible && rightGreave.children.length > 0);
  assert.ok(baseHat && baseHat.visible === false);

  let pointLightCount = 0;
  avatar.group.traverse((obj) => {
    if (obj.isPointLight) pointLightCount += 1;
  });
  assert.equal(pointLightCount, 0);

  avatar.updateEffects(1.85);
  avatar.updateEffects(3.7);

  avatar.setOmniscientSkin(false);
  assert.equal(avatar.hasOmniscientSkin(), false);
  assert.equal(avatar.omniscientSkinGroup.visible, false);
  assert.equal(leftBracer.visible, false);
  assert.equal(leftGreave.visible, false);
  assert.equal(baseHat.visible, true);
  avatar.setOmniscientSkin(true);
  assert.equal(avatar.hasOmniscientSkin(), true);
  assert.equal(avatar.omniscientSkinGroup.visible, true);
  assert.equal(leftBracer.visible, true);
  assert.equal(leftGreave.visible, true);
  assert.equal(baseHat.visible, false);

  const handMats = createHandSkinMaterials(applied);
  assert.equal(handMats.theme, 'entite_omnisciente_ciel');
  assert.equal(handMats.accentColor, '#fde047');

  const scene = new THREE.Scene();
  const remoteMgr = new RemotePlayersManager(scene);
  remoteMgr.upsertPeer({ id: 'peer-louis', name: 'Louis', x: 0, y: 0, z: 0 });
  const peerSpec = remoteMgr.setOmniscientSkin('peer-louis');
  assert.equal(peerSpec.id, LOUIS_OMNISCIENT_SKIN_ID);
  const peer = remoteMgr.peers.get('peer-louis');
  assert.equal(peer.avatar.hasOmniscientSkin(), true);
  assert.equal(peer.avatar.omniscientSkinGroup.visible, true);
  assert.equal(peer.rankLabel, 'Entité Omnisciente CIEL');
  remoteMgr.update(0.016);
  remoteMgr.clearAll();
});

test('v4.49 : Exclusivité stricte Louis (Casier, GameState, GameStore, HTTP /api/account/save et WebSocket anti-spoof)', async () => {
  assert.equal(isCreatorLouis('Louis'), true);
  assert.equal(isCreatorLouis('lOuIs'), true);
  assert.equal(isCreatorLouisUsername('Louis'), true);
  assert.equal(isCreatorLouisUsername('AutreEleve'), false);

  const gsOther = new GameState();
  gsOther.setAccount(
    { id: 'acc_other', username: 'Camille', unlockedDivineSkins: [] },
    'tok-other'
  );
  assert.equal(gsOther.hasOmniscientSkinAccess(), false);
  gsOther.equipDivineSkin(LOUIS_OMNISCIENT_SKIN_ID);
  assert.equal(Boolean(gsOther.skin.omniscientSkin), false);
  assert.equal(gsOther.selectedSkin, 'standard');
  const otherCasier = getCasierDivineEntries(gsOther);
  assert.equal(otherCasier.omniscientUnlocked, false);
  assert.equal(otherCasier.omniscientEntry, null);
  const otherLocker = buildLockerViewModel(gsOther, { category: 'skins' });
  assert.equal(
    otherLocker.allCategoryItems.some((it) => it.id === LOUIS_OMNISCIENT_SKIN_ID),
    false
  );

  const gsLouis = new GameState();
  gsLouis.setAccount(
    { id: 'acc_louis', username: 'Louis', unlockedDivineSkins: [] },
    'tok-louis'
  );
  assert.equal(gsLouis.hasOmniscientSkinAccess(), true);
  gsLouis.equipDivineSkin(LOUIS_OMNISCIENT_SKIN_ID);
  assert.equal(gsLouis.skin.omniscientSkin, true);
  assert.equal(gsLouis.selectedSkin, LOUIS_OMNISCIENT_SKIN_ID);
  const louisCasier = getCasierDivineEntries(gsLouis);
  assert.equal(louisCasier.omniscientUnlocked, true);
  assert.equal(louisCasier.omniscientEntry.active, true);
  const louisLocker = buildLockerViewModel(gsLouis, { category: 'skins' });
  const omniCard = louisLocker.allCategoryItems.find((it) => it.id === LOUIS_OMNISCIENT_SKIN_ID);
  assert.ok(omniCard);
  assert.equal(omniCard.owned, true);
  assert.equal(omniCard.equipped, true);

  const store = new GameStore(null);
  const regLouis = store.registerAccount({ username: 'Louis', password: 'secret123' });
  assert.equal(regLouis.ok, true);
  assert.equal(regLouis.account.omniscientSkinUnlocked, true);
  assert.equal(regLouis.account.selectedSkin, 'standard');

  const regOther = store.registerAccount({ username: 'Lucas', password: 'secret123' });
  assert.equal(regOther.ok, true);
  assert.equal(regOther.account.omniscientSkinUnlocked, false);

  const spoofAttempt = store.saveAccountData('Lucas', {
    selectedSkin: LOUIS_OMNISCIENT_SKIN_ID,
    avatarCustomization: { omniscientSkin: true, divineSpecialty: LOUIS_OMNISCIENT_SKIN_ID }
  });
  assert.equal(spoofAttempt.ok, true);
  assert.equal(spoofAttempt.account.selectedSkin, 'standard');
  assert.equal(Boolean(spoofAttempt.account.avatarCustomization.omniscientSkin), false);

  const louisSave = store.saveAccountData('Louis', {
    selectedSkin: LOUIS_OMNISCIENT_SKIN_ID,
    avatarCustomization: { omniscientSkin: true, divineSpecialty: LOUIS_OMNISCIENT_SKIN_ID }
  });
  assert.equal(louisSave.ok, true);
  assert.equal(louisSave.account.selectedSkin, LOUIS_OMNISCIENT_SKIN_ID);
  assert.equal(louisSave.account.avatarCustomization.omniscientSkin, true);

  gsLouis.setSkin({ ...gsLouis.skin, creatorAura: true });
  assert.equal(gsLouis.skin.omniscientSkin, true);
  assert.equal(gsLouis.selectedSkin, LOUIS_OMNISCIENT_SKIN_ID);
  gsLouis.setProfile(louisSave.profile);
  assert.equal(gsLouis.skin.omniscientSkin, true);
  assert.equal(gsLouis.skin.divineSpecialty, LOUIS_OMNISCIENT_SKIN_ID);
  assert.equal(gsLouis.selectedSkin, LOUIS_OMNISCIENT_SKIN_ID);
  const mainMenuSrc = fs.readFileSync(path.resolve('src/ui/MainMenu.js'), 'utf8');
  assert.ok(mainMenuSrc.includes('LOUIS_OMNISCIENT_SKIN_ID'));
  assert.ok(mainMenuSrc.includes('updatedSkin?.omniscientSkin'));

  const { server, wsHub } = createGameServer({ dbPath: null });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const wsUrl = `ws://127.0.0.1:${port}/ws`;
  let wsLouis = null;
  let wsPeer = null;

  try {
    const regLouisRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Louis', password: 'secret123' })
    });
    const regLouisJson = await regLouisRes.json();
    assert.equal(regLouisJson.ok, true);
    assert.equal(regLouisJson.account.omniscientSkinUnlocked, true);

    const regEleveRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'EleveTest', password: 'secret123' })
    });
    const regEleveJson = await regEleveRes.json();
    assert.equal(regEleveJson.ok, true);
    assert.equal(regEleveJson.account.omniscientSkinUnlocked, false);

    const saveLouisRes = await fetch(`${baseUrl}/api/account/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regLouisJson.token}`
      },
      body: JSON.stringify({
        selectedSkin: LOUIS_OMNISCIENT_SKIN_ID,
        avatarCustomization: { omniscientSkin: true, divineSpecialty: LOUIS_OMNISCIENT_SKIN_ID }
      })
    });
    const saveLouisJson = await saveLouisRes.json();
    assert.equal(saveLouisJson.ok, true);
    assert.equal(saveLouisJson.account.selectedSkin, LOUIS_OMNISCIENT_SKIN_ID);
    assert.equal(saveLouisJson.account.avatarCustomization.omniscientSkin, true);

    const saveEleveSpoofRes = await fetch(`${baseUrl}/api/account/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regEleveJson.token}`
      },
      body: JSON.stringify({
        selectedSkin: LOUIS_OMNISCIENT_SKIN_ID,
        avatarCustomization: { omniscientSkin: true, divineSpecialty: LOUIS_OMNISCIENT_SKIN_ID }
      })
    });
    const saveEleveSpoofJson = await saveEleveSpoofRes.json();
    assert.equal(saveEleveSpoofJson.ok, true);
    assert.equal(saveEleveSpoofJson.account.selectedSkin, 'standard');
    assert.equal(Boolean(saveEleveSpoofJson.account.avatarCustomization.omniscientSkin), false);

    wsLouis = new WebSocket(wsUrl);
    wsPeer = new WebSocket(wsUrl);
    await Promise.all([
      new Promise((r) => wsLouis.once('open', r)),
      new Promise((r) => wsPeer.once('open', r))
    ]);

    const wLouisP = waitForWsMsg(wsLouis, (m) => m.type === 'welcome');
    wsLouis.send(JSON.stringify({ type: 'join', name: 'Louis', room: 'plateau-u300' }));
    const wLouis = await wLouisP;
    assert.equal(wLouis.profile.omniscientSkinUnlocked, true);

    const wPeerP = waitForWsMsg(wsPeer, (m) => m.type === 'welcome');
    wsPeer.send(JSON.stringify({ type: 'join', name: 'EleveTest', room: 'plateau-u300' }));
    const wPeer = await wPeerP;
    assert.equal(wPeer.profile.omniscientSkinUnlocked, false);

    const peerSeesLouis = waitForWsMsg(
      wsPeer,
      (m) => m.type === 'player_skin_updated' && m.name === 'Louis'
    );
    wsLouis.send(
      JSON.stringify({
        type: 'update_skin',
        skin: applyLouisOmniscientSkin({ outfitColor: '#22d3ee' })
      })
    );
    const louisUpdate = await peerSeesLouis;
    assert.equal(louisUpdate.skin.omniscientSkin, true);
    assert.equal(louisUpdate.skin.divineSpecialty, LOUIS_OMNISCIENT_SKIN_ID);

    const selfBlockedP = waitForWsMsg(wsPeer, (m) => m.type === 'profile_updated');
    wsPeer.send(
      JSON.stringify({
        type: 'update_skin',
        skin: { omniscientSkin: true, divineSpecialty: LOUIS_OMNISCIENT_SKIN_ID }
      })
    );
    const selfBlocked = await selfBlockedP;
    assert.equal(Boolean(selfBlocked.profile.skin.omniscientSkin), false);
    assert.equal(selfBlocked.profile.selectedSkin, 'standard');
  } finally {
    wsLouis?.close();
    wsPeer?.close();
    wsHub.close();
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('v4.49 : Zéro commentaire et respect du lore CIEL sur le nouveau test et les fichiers modifiés', () => {
  const indexHtml = fs.readFileSync(path.resolve('index.html'), 'utf8');
  assert.ok(indexHtml.includes('btn-creator-omniscient'));
  assert.ok(indexHtml.includes('creator-omniscient-state'));
  const selfSrc = fs.readFileSync(path.resolve('tests/louis-omniscient-skin.test.js'), 'utf8');
  const blockOrHtmlComment = new RegExp('/' + '\\*' + '|' + '\\*' + '/' + '|<!-' + '-|--' + '>');
  assert.equal(blockOrHtmlComment.test(selfSrc), false);
  assert.equal(/^\s*\/\//m.test(selfSrc), false);
  const forbidden = new RegExp('for' + 'tin', 'i');
  assert.equal(forbidden.test(selfSrc), false);
});
