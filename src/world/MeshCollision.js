import * as THREE from 'three';

export { MESH_STEP_UP, MESH_HEAD_CLEARANCE, meshGridBlocks, meshGridSurfaceY, meshGridCeilingY } from './meshGridQuery.js';
const MAX_GRID_DIM = 256;
const MAX_TRIANGLES = 600000;
const MERGE_GAP = 0.06;

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();

function clipPolygon(poly, axis, bound, keepGreater) {
  const out = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % n];
    const pv = axis === 0 ? p[0] : p[1];
    const qv = axis === 0 ? q[0] : q[1];
    const pIn = keepGreater ? pv >= bound - 1e-6 : pv <= bound + 1e-6;
    const qIn = keepGreater ? qv >= bound - 1e-6 : qv <= bound + 1e-6;
    if (pIn) out.push(p);
    if (pIn !== qIn) {
      const denom = qv - pv;
      const t = Math.abs(denom) < 1e-12 ? 0 : (bound - pv) / denom;
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]);
    }
  }
  return out;
}

function mergeIntervals(list) {
  const pairs = [];
  for (let i = 0; i < list.length; i += 2) pairs.push([list[i], list[i + 1]]);
  pairs.sort((p, q) => p[0] - q[0]);
  const merged = [];
  for (const pr of pairs) {
    const last = merged[merged.length - 1];
    if (last && pr[0] <= last[1] + MERGE_GAP) {
      if (pr[1] > last[1]) last[1] = pr[1];
    } else {
      merged.push([pr[0], pr[1]]);
    }
  }
  const out = new Float32Array(merged.length * 2);
  for (let i = 0; i < merged.length; i++) {
    out[i * 2] = merged[i][0];
    out[i * 2 + 1] = merged[i][1];
  }
  return out;
}

function collectTriangles(root) {
  const tris = [];
  root.updateWorldMatrix(true, true);
  root.traverse((node) => {
    if (!node.isMesh || !node.geometry || node.visible === false) return;
    if (node.userData?.noCollision) return;
    const pos = node.geometry.attributes?.position;
    if (!pos) return;
    const index = node.geometry.index;
    const count = index ? index.count : pos.count;
    const mw = node.matrixWorld;
    const verts = [];
    for (let i = 0; i + 2 < count; i += 3) {
      const ia = index ? index.getX(i) : i;
      const ib = index ? index.getX(i + 1) : i + 1;
      const ic = index ? index.getX(i + 2) : i + 2;
      _a.fromBufferAttribute(pos, ia).applyMatrix4(mw);
      _b.fromBufferAttribute(pos, ib).applyMatrix4(mw);
      _c.fromBufferAttribute(pos, ic).applyMatrix4(mw);
      verts.push(_a.x, _a.y, _a.z, _b.x, _b.y, _b.z, _c.x, _c.y, _c.z);
    }
    tris.push(verts);
  });
  return tris;
}

export function buildMeshCollisionGrid(root, options = {}) {
  if (!root) return null;
  const triArrays = collectTriangles(root);
  let total = 0;
  for (const arr of triArrays) total += arr.length / 9;
  if (total === 0) return null;
  const stride = total > MAX_TRIANGLES ? Math.ceil(total / MAX_TRIANGLES) : 1;

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const arr of triArrays) {
    for (let i = 0; i < arr.length; i += 3) {
      const x = arr[i];
      const y = arr[i + 1];
      const z = arr[i + 2];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
  }
  if (!Number.isFinite(minX)) return null;
  if (maxX - minX < 0.04) {
    minX -= 0.02;
    maxX += 0.02;
  }
  if (maxZ - minZ < 0.04) {
    minZ -= 0.02;
    maxZ += 0.02;
  }
  if (maxX - minX < 1e-4 || maxZ - minZ < 1e-4) return null;

  const wantCell = Math.max(0.08, Math.min(1, Number(options.cell) || 0.25));
  const cell = Math.max(wantCell, Math.max(maxX - minX, maxZ - minZ) / MAX_GRID_DIM);
  const nx = Math.max(1, Math.ceil((maxX - minX) / cell));
  const nz = Math.max(1, Math.ceil((maxZ - minZ) / cell));
  const raw = new Array(nx * nz);

  let triIndex = 0;
  for (const arr of triArrays) {
    for (let t = 0; t < arr.length; t += 9) {
      triIndex++;
      if (stride > 1 && triIndex % stride !== 0) continue;
      const x0 = Math.min(arr[t], arr[t + 3], arr[t + 6]);
      const x1 = Math.max(arr[t], arr[t + 3], arr[t + 6]);
      const z0 = Math.min(arr[t + 2], arr[t + 5], arr[t + 8]);
      const z1 = Math.max(arr[t + 2], arr[t + 5], arr[t + 8]);
      const i0 = Math.max(0, Math.floor((x0 - minX) / cell));
      const i1 = Math.min(nx - 1, Math.floor((x1 - minX) / cell));
      const j0 = Math.max(0, Math.floor((z0 - minZ) / cell));
      const j1 = Math.min(nz - 1, Math.floor((z1 - minZ) / cell));
      const tri = [
        [arr[t], arr[t + 2], arr[t + 1]],
        [arr[t + 3], arr[t + 5], arr[t + 4]],
        [arr[t + 6], arr[t + 8], arr[t + 7]]
      ];
      for (let i = i0; i <= i1; i++) {
        const cx0 = minX + i * cell;
        const cx1 = cx0 + cell;
        for (let j = j0; j <= j1; j++) {
          const cz0 = minZ + j * cell;
          const cz1 = cz0 + cell;
          let poly = tri;
          if (i0 !== i1 || j0 !== j1) {
            poly = clipPolygon(poly, 0, cx0, true);
            if (poly.length === 0) continue;
            poly = clipPolygon(poly, 0, cx1, false);
            if (poly.length === 0) continue;
            poly = clipPolygon(poly, 1, cz0, true);
            if (poly.length === 0) continue;
            poly = clipPolygon(poly, 1, cz1, false);
            if (poly.length === 0) continue;
          }
          let lo = Infinity;
          let hi = -Infinity;
          for (let k = 0; k < poly.length; k++) {
            const y = poly[k][2];
            if (y < lo) lo = y;
            if (y > hi) hi = y;
          }
          const idx = j * nx + i;
          let bucket = raw[idx];
          if (!bucket) {
            bucket = [];
            raw[idx] = bucket;
          }
          bucket.push(lo, hi);
        }
      }
    }
  }

  const cells = new Array(nx * nz);
  let filled = 0;
  for (let i = 0; i < raw.length; i++) {
    if (raw[i]) {
      cells[i] = mergeIntervals(raw[i]);
      filled++;
    } else {
      cells[i] = null;
    }
  }
  if (filled === 0) return null;

  return {
    id: options.id || '',
    minX,
    maxX: minX + nx * cell,
    minZ,
    maxZ: minZ + nz * cell,
    minY,
    maxY,
    cell,
    nx,
    nz,
    cells,
    filled,
    triangles: Math.floor(total / stride)
  };
}
