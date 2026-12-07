import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import * as THREE from 'three';
import { WebSocket } from 'ws';
import { createGameServer } from '../server/index.js';
import { MapStore } from '../server/store.js';
import {
  computeScreenPosition,
  computeSpatialVolume,
  isValidScreenMediaUrl,
  parseYouTubeVideoId
} from '../src/core/screenMedia.js';
import { buildLabWorld } from '../src/world/LabBuilder.js';
import {
  buildMeshCollisionGrid,
  meshGridBlocks,
  meshGridCeilingY,
  meshGridSurfaceY
} from '../src/world/MeshCollision.js';
import { PlayerController } from '../src/world/PlayerController.js';
import { SpatialCullingEngine } from '../src/world/SpatialCulling.js';
import {
  applyRectHandleResize,
  buildWalkableSurfaceData,
  createEmptyMap,
  duplicateFloorStructure,
  evaluateSurfaceAt,
  getCatalogItem,
  getCeilingHeightAt,
  isOpenCeilingMode,
  moveFloorContents,
  normalizeMapData
} from '../src/world/mapSchema.js';

function waitWsMessage(ws, predicate, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      ws.off('message', onMsg);
      reject(new Error('Timeout WebSocket'));
    }, timeoutMs);
    function onMsg(buf) {
      let msg;
      try {
        msg = JSON.parse(buf.toString());
      } catch {
        return;
      }
      if (predicate(msg)) {
        clearTimeout(timer);
        ws.off('message', onMsg);
        resolve(msg);
      }
    }
    ws.on('message', onMsg);
  });
}

test('v4.51 — Catalogue et surfaces sol/plafond : RDC troué, étages libres et extérieur sans plafond invisible', () => {
  assert.ok(getCatalogItem('surface_floor')?.isSurface);
  assert.ok(getCatalogItem('surface_floor_cut')?.isSurface);
  assert.ok(getCatalogItem('surface_ceiling')?.isSurface);
  assert.ok(getCatalogItem('surface_ceiling_cut')?.isSurface);
  assert.ok(getCatalogItem('video_screen')?.isScreen);

  const map = createEmptyMap();
  map.floors = [
    { index: 0, label: 'RDC (0)', hasFullSlab: true, hasCeiling: true, ceilingMode: 'custom' },
    { index: 1, label: 'Étage 1', hasFullSlab: false, hasCeiling: true, ceilingMode: 'custom' }
  ];
  map.surfaces = [
    {
      id: 'sf-grass',
      kind: 'floor',
      mode: 'add',
      floor: 0,
      name: 'Parc Pelouse / Vert',
      minX: -12,
      maxX: -4,
      minZ: -10,
      maxZ: 10,
      material: 'grass',
      color: '#4d8f3a'
    },
    {
      id: 'sf-rdc-cut',
      kind: 'floor',
      mode: 'cut',
      floor: 0,
      name: 'Fosse escalier',
      minX: 2,
      maxX: 6,
      minZ: 2,
      maxZ: 6
    },
    {
      id: 'sf-e1-floor',
      kind: 'floor',
      mode: 'add',
      floor: 1,
      name: 'Mezzanine Carrelage',
      minX: -6,
      maxX: 4,
      minZ: -6,
      maxZ: 4,
      material: 'tile',
      color: '#cbd5e1'
    },
    {
      id: 'sf-e1-ceil',
      kind: 'ceiling',
      mode: 'add',
      floor: 1,
      name: 'Plafond LED bureau',
      minX: -5,
      maxX: 2,
      minZ: -5,
      maxZ: 2,
      material: 'tile',
      color: '#e2e8f0',
      height: 3.2,
      lighting: 'panels',
      lightColor: '#fff7e0',
      lightIntensity: 1.2
    }
  ];

  const norm = normalizeMapData(map);
  assert.equal(norm.surfaces.length, 4);
  assert.equal(norm.surfaces[0].name, 'Parc Pelouse / Vert');
  assert.equal(norm.surfaces[0].material, 'grass');

  const surfData = buildWalkableSurfaceData(norm);
  const onGrass = evaluateSurfaceAt(surfData, -8, 0, 0);
  assert.equal(onGrass.found, true);
  assert.equal(onGrass.y, 0);

  const inCut = evaluateSurfaceAt(surfData, 4, 4, 0);
  assert.equal(inCut.found, false);

  const onMezz = evaluateSurfaceAt(surfData, -2, -2, norm.floorHeight);
  assert.equal(onMezz.found, true);
  assert.ok(Math.abs(onMezz.y - norm.floorHeight) < 0.05);

  const offMezz = evaluateSurfaceAt(surfData, 8, 8, norm.floorHeight);
  assert.equal(offMezz.floor, 0);

  const ceilUnderCustom = getCeilingHeightAt(surfData, -2, -2, norm.floorHeight);
  assert.ok(Math.abs(ceilUnderCustom - (norm.floorHeight + 3.2)) < 0.05);

  const ceilOutside = getCeilingHeightAt(surfData, 9, 9, norm.floorHeight);
  assert.ok(ceilOutside > norm.floorHeight * 2 + 20);

  assert.equal(
    isOpenCeilingMode({ index: 0, hasCeiling: true, ceilingMode: 'auto' }, [{ kind: 'ceiling', mode: 'cut', floor: 0 }], 0),
    false
  );
  assert.equal(
    isOpenCeilingMode({ index: 0, hasCeiling: false, ceilingMode: 'auto' }, [], 0),
    true
  );

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ciel-v451-map-'));
  try {
    const store = new MapStore(path.join(tmpDir, 'map.json'));
    store.saveMap(norm);
    const reloaded = new MapStore(path.join(tmpDir, 'map.json')).getMap();
    assert.equal(reloaded.surfaces.length, 4);
    assert.equal(reloaded.surfaces[3].lighting, 'panels');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const duped = duplicateFloorStructure(norm, 1, 2);
  assert.ok(duped.surfaces.some((sf) => sf.floor === 2 && sf.kind === 'floor'));
  const moved = moveFloorContents(duped, 2, 3, 'move');
  assert.ok(moved.mapData.surfaces.some((sf) => sf.floor === 3 && sf.kind === 'floor'));
  assert.equal(moved.mapData.surfaces.some((sf) => sf.floor === 2), false);
});

test('v4.51 — applyRectHandleResize étire uniquement le ou les côtés sélectionnés sans bouger les bords opposés', () => {
  const bounds = { minX: -50, maxX: 50, minZ: -50, maxZ: 50 };
  const base = { minX: -4, maxX: 4, minZ: -3, maxZ: 3 };

  const west = applyRectHandleResize(base, 'w', -10, 99, bounds, 0.5);
  assert.deepEqual(west, { minX: -10, maxX: 4, minZ: -3, maxZ: 3 });

  const east = applyRectHandleResize(base, 'e', 12, -99, bounds, 0.5);
  assert.deepEqual(east, { minX: -4, maxX: 12, minZ: -3, maxZ: 3 });

  const north = applyRectHandleResize(base, 'n', 99, -9, bounds, 0.5);
  assert.deepEqual(north, { minX: -4, maxX: 4, minZ: -9, maxZ: 3 });

  const south = applyRectHandleResize(base, 's', -99, 8, bounds, 0.5);
  assert.deepEqual(south, { minX: -4, maxX: 4, minZ: -3, maxZ: 8 });

  const se = applyRectHandleResize(base, 'se', 9, 7, bounds, 0.5);
  assert.deepEqual(se, { minX: -4, maxX: 9, minZ: -3, maxZ: 7 });

  const clampedMin = applyRectHandleResize(base, 'w', 20, 0, bounds, 0.5);
  assert.equal(clampedMin.maxX, 4);
  assert.equal(clampedMin.minX, 3.5);
});

test('v4.51 — Collisions maillage 3D : escalier franchissable marche par marche, arche passante et mur fin bloquant', () => {
  const stairGrp = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const stepH = 0.25;
    const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(2.0, stepH, 0.6));
    stepMesh.position.set(0, i * stepH + stepH * 0.5, i * 0.6);
    stairGrp.add(stepMesh);
  }
  const stairGrid = buildMeshCollisionGrid(stairGrp, { cell: 0.2, id: 'stair-test' });
  assert.ok(stairGrid);

  for (let i = 0; i < 6; i++) {
    const z = i * 0.6;
    const fy = i * 0.25;
    assert.equal(meshGridBlocks(stairGrid, 0, z, 0.3, fy), false);
    const sy = meshGridSurfaceY(stairGrid, 0, z, fy + 0.6);
    assert.ok(Math.abs(sy - (i + 1) * 0.25) < 0.05);
  }

  const archGrp = new THREE.Group();
  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.2, 1.2));
  leftPillar.position.set(-2, 1.6, 0);
  const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.2, 1.2));
  rightPillar.position.set(2, 1.6, 0);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.6, 1.2));
  lintel.position.set(0, 2.9, 0);
  archGrp.add(leftPillar, rightPillar, lintel);
  const archGrid = buildMeshCollisionGrid(archGrp, { cell: 0.2, id: 'arch-test' });
  assert.ok(archGrid);
  assert.equal(meshGridBlocks(archGrid, 0, 0, 0.32, 0), false);
  assert.equal(meshGridBlocks(archGrid, -2, 0, 0.32, 0), true);
  assert.ok(Math.abs(meshGridCeilingY(archGrid, 0, 0, 0.5) - 2.6) < 0.08);

  const thinWall = new THREE.Mesh(new THREE.PlaneGeometry(4, 3));
  thinWall.position.set(0, 1.5, 0);
  const thinGrid = buildMeshCollisionGrid(thinWall, { cell: 0.2, id: 'thin-wall' });
  assert.ok(thinGrid);
  assert.equal(meshGridBlocks(thinGrid, 0, 0, 0.32, 0), true);

  const mockCanvas = {
    width: 1280,
    height: 720,
    style: {},
    addEventListener: () => {},
    removeEventListener: () => {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
    requestPointerLock: () => {}
  };
  const pc = new PlayerController(new THREE.PerspectiveCamera(), mockCanvas, []);
  pc.setBounds({ minX: -20, maxX: 20, minZ: -20, maxZ: 20 });
  pc.setWalkableSurfaces({
    modelGrids: [archGrid],
    slabFloors: [],
    stairs: [],
    bounds: { minX: -20, maxX: 20, minZ: -20, maxZ: 20 },
    minSurfaceY: 0
  });
  assert.equal(pc._collides(0, 0, 0), false);
  assert.equal(pc._collides(-2, 0, 0), true);
});

test('v4.51 — Frustum culling étendu aux bornes réelles des grands modèles 3D et option alwaysVisible', () => {
  const engine = new SpatialCullingEngine({ chunkSize: 16, floorHeight: 3.8, quality: 'high' });
  const bigGroup = new THREE.Group();
  const bigMesh = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 4));
  bigMesh.position.set(0, 6, 0);
  bigGroup.add(bigMesh);
  const chunk = engine.addNode(bigGroup, 0, 0, 0, 'structure');
  bigGroup.updateWorldMatrix(true, true);
  engine.expandChunkBounds(chunk, new THREE.Box3().setFromObject(bigGroup));

  const cam = new THREE.PerspectiveCamera(60, 1.6, 0.1, 200);
  cam.position.set(16, 2, 14);
  cam.lookAt(13, 2, 0);
  cam.updateMatrixWorld(true);
  engine.update(cam, new THREE.Vector3(16, 0, 14), { currentFloor: 0, enableOcclusion: false });
  assert.equal(chunk.visible, true);
  assert.equal(chunk.hasLargeModel, true);
  assert.ok(chunk.maxModelFloor >= 3);

  engine.update(cam, new THREE.Vector3(16, 7.6, 14), { currentFloor: 2, enableOcclusion: false });
  assert.equal(chunk.visible, true);

  const tourJsonB64 = Buffer.from(JSON.stringify(new THREE.Mesh(new THREE.BoxGeometry(6, 10, 6)).toJSON())).toString('base64');
  const map = createEmptyMap();
  map.models = [
    {
      id: 'm-always',
      name: 'TourTest',
      format: 'json',
      main: 'tour.json',
      files: { 'tour.json': `data:application/json;base64,${tourJsonB64}` },
      size: [6, 10, 6]
    }
  ];
  map.objects.push({
    id: 'obj-always',
    type: 'custom_model',
    floor: 0,
    x: 2,
    z: 2,
    w: 6,
    d: 6,
    modelId: 'm-always',
    collision: true,
    alwaysVisible: true
  });
  const norm = normalizeMapData(map);
  const placed = norm.objects.find((o) => o.id === 'obj-always');
  assert.equal(placed.collision, true);
  assert.equal(placed.alwaysVisible, true);
  const scene = new THREE.Scene();
  const lab = buildLabWorld(scene, norm, { skipMeshCollision: true });
  assert.ok(lab.worldGroup.children.some((ch) => ch.position && ch.position.x === 2 && ch.position.z === 2));
  lab.dispose();
});

test('v4.51 — Écrans vidéo : YouTube parsing, courbe sonore spatiale, upload MP4 ouvert à tous & sync WebSocket multi', async () => {
  assert.equal(parseYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(parseYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ?t=12'), 'dQw4w9WgXcQ');
  assert.equal(parseYouTubeVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(parseYouTubeVideoId('javascript:alert(1)'), null);
  assert.equal(parseYouTubeVideoId('https://evil.example/watch?v=dQw4w9WgXcQ'), null);
  assert.equal(isValidScreenMediaUrl('/media/screens/0123456789abcdef01234567.mp4'), true);
  assert.equal(isValidScreenMediaUrl('/media/screens/../evil.mp4'), false);

  assert.equal(computeSpatialVolume({ distance: 1, volume: 0.8, refDistance: 2, maxDistance: 30, rolloff: 1.5 }), 0.8);
  assert.equal(computeSpatialVolume({ distance: 30, volume: 0.8, refDistance: 2, maxDistance: 30, rolloff: 1.5 }), 0);
  const midVol = computeSpatialVolume({ distance: 16, volume: 1, refDistance: 2, maxDistance: 30, rolloff: 1 });
  assert.ok(Math.abs(midVol - 0.5) < 0.01);

  assert.equal(computeScreenPosition({ playing: false, basePosition: 42, updatedAtMs: 1000 }, 9000), 42);
  assert.equal(computeScreenPosition({ playing: true, basePosition: 10, updatedAtMs: 1000 }, 6000), 15);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ciel-v451-srv-'));
  const mapPath = path.join(tmpDir, 'map.json');
  const screenMediaDir = path.join(tmpDir, 'screen-media');
  const { server } = createGameServer({ dbPath: null, mapPath, screenMediaDir });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const wsUrl = `ws://127.0.0.1:${port}/ws`;

  try {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'EleveScreen1', password: 'secret' })
    });
    const regData = await regRes.json();
    assert.equal(regData.ok, true);
    const token = regData.token;

    const badUpload = await fetch(`${baseUrl}/api/screens/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'video/mp4',
        Authorization: `Bearer ${token}`
      },
      body: Buffer.from('NOT_AN_MP4_FILE')
    });
    assert.equal(badUpload.status, 415);

    const mp4Buf = Buffer.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d, 0x00, 0x00, 0x02, 0x00]);
    const okUpload = await fetch(`${baseUrl}/api/screens/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'video/mp4',
        Authorization: `Bearer ${token}`
      },
      body: mp4Buf
    });
    const okData = await okUpload.json();
    assert.equal(okUpload.status, 200);
    assert.equal(okData.ok, true);
    assert.equal(isValidScreenMediaUrl(okData.url), true);

    const fetchMp4 = await fetch(`${baseUrl}${okData.url}`);
    assert.equal(fetchMp4.status, 200);
    assert.equal(fetchMp4.headers.get('content-type'), 'video/mp4');

    const ws1 = new WebSocket(wsUrl);
    const ws2 = new WebSocket(wsUrl);
    await Promise.all([
      new Promise((res) => ws1.on('open', res)),
      new Promise((res) => ws2.on('open', res))
    ]);

    const w1 = waitWsMessage(ws1, (m) => m.type === 'welcome');
    const w2 = waitWsMessage(ws2, (m) => m.type === 'welcome');
    ws1.send(JSON.stringify({ type: 'join', name: 'EleveScreen1', room: 'plateau-u300', token }));
    ws2.send(JSON.stringify({ type: 'join', name: 'EleveScreen2', room: 'plateau-u300' }));
    await Promise.all([w1, w2]);

    const p2State = waitWsMessage(ws2, (m) => m.type === 'screen_state' && m.screen?.screenId === 'scr-main');
    ws1.send(
      JSON.stringify({
        type: 'screen_set_source',
        screenId: 'scr-main',
        kind: 'youtube',
        videoId: 'https://youtu.be/dQw4w9WgXcQ',
        title: 'Cours CIEL'
      })
    );
    const s2 = await p2State;
    assert.equal(s2.screen.kind, 'youtube');
    assert.equal(s2.screen.videoId, 'dQw4w9WgXcQ');
    assert.equal(s2.screen.playing, true);

    const p1Pause = waitWsMessage(ws1, (m) => m.type === 'screen_state' && m.screen?.playing === false);
    ws2.send(JSON.stringify({ type: 'screen_control', screenId: 'scr-main', action: 'pause', time: 24 }));
    const s1 = await p1Pause;
    assert.equal(s1.screen.position, 24);

    const ws3 = new WebSocket(wsUrl);
    await new Promise((res) => ws3.on('open', res));
    const w3 = waitWsMessage(ws3, (m) => m.type === 'welcome');
    ws3.send(JSON.stringify({ type: 'join', name: 'EleveScreen3', room: 'plateau-u300' }));
    const welcome3 = await w3;
    assert.ok(Array.isArray(welcome3.screens));
    assert.equal(welcome3.screens[0].screenId, 'scr-main');
    assert.equal(welcome3.screens[0].position, 24);

    ws1.close();
    ws2.close();
    ws3.close();
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('v4.51 — Audit strict : zéro commentaire JS/CSS/HTML, zéro nom interdit et fichiers protégés intacts', () => {
  const filesToAudit = [
    'src/world/mapSchema.js',
    'src/world/LabBuilder.js',
    'src/world/ModelImporter.js',
    'src/world/SpatialCulling.js',
    'src/world/MeshCollision.js',
    'src/world/meshGridQuery.js',
    'src/world/PlayerController.js',
    'src/world/VideoScreenManager.js',
    'src/core/screenMedia.js',
    'src/core/network.js',
    'server/screenHub.js',
    'server/index.js',
    'server/wsHub.js',
    'src/admin/MapEditor.js',
    'src/admin/admin.css',
    'src/ui/VideoScreenModal.js',
    'src/ui/ChangelogModal.js',
    'src/main.js',
    'src/styles/main.css',
    'index.html',
    'vite.config.js',
    'tests/map-editor-v451.test.js'
  ];
  const forbiddenPattern = new RegExp('for' + 'tin', 'i');

  for (const rel of filesToAudit) {
    const content = fs.readFileSync(path.resolve(rel), 'utf8');
    assert.equal(forbiddenPattern.test(content), false, `Nom interdit dans ${rel}`);
    if (rel.endsWith('.html')) {
      assert.equal(/<!--/.test(content), false, `Commentaire HTML trouvé dans ${rel}`);
    } else if (rel.endsWith('.css')) {
      assert.equal(/\/\*/.test(content), false, `Commentaire CSS trouvé dans ${rel}`);
    } else {
      const lines = content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        assert.equal(/^\s*\/\//.test(lines[i]), false, `Commentaire // ligne ${i + 1} dans ${rel}`);
        assert.equal(/^\s*\/\*/.test(lines[i]), false, `Commentaire /* ligne ${i + 1} dans ${rel}`);
      }
    }
  }

  const gitStatus = execSync('git status --porcelain', { encoding: 'utf8' });
  assert.equal(gitStatus.includes('server/data/map.json'), false);
  assert.equal(gitStatus.includes('server/data/db.json'), false);
});
