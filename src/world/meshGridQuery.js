export const MESH_STEP_UP = 0.6;
export const MESH_HEAD_CLEARANCE = 1.65;

export function meshGridBlocks(grid, x, z, radius, feetY) {
  if (x + radius < grid.minX || x - radius > grid.maxX || z + radius < grid.minZ || z - radius > grid.maxZ) {
    return false;
  }
  if (feetY + MESH_HEAD_CLEARANCE <= grid.minY || feetY + MESH_STEP_UP >= grid.maxY) return false;
  const cell = grid.cell;
  const i0 = Math.max(0, Math.floor((x - radius - grid.minX) / cell));
  const i1 = Math.min(grid.nx - 1, Math.floor((x + radius - grid.minX) / cell));
  const j0 = Math.max(0, Math.floor((z - radius - grid.minZ) / cell));
  const j1 = Math.min(grid.nz - 1, Math.floor((z + radius - grid.minZ) / cell));
  const lowCut = feetY + MESH_STEP_UP;
  const highCut = feetY + MESH_HEAD_CLEARANCE;
  const r2 = radius * radius;
  for (let j = j0; j <= j1; j++) {
    const cz0 = grid.minZ + j * cell;
    const cz1 = cz0 + cell;
    const dz = z < cz0 ? cz0 - z : z > cz1 ? z - cz1 : 0;
    for (let i = i0; i <= i1; i++) {
      const spans = grid.cells[j * grid.nx + i];
      if (!spans) continue;
      const cx0 = grid.minX + i * cell;
      const cx1 = cx0 + cell;
      const dx = x < cx0 ? cx0 - x : x > cx1 ? x - cx1 : 0;
      if (dx * dx + dz * dz > r2) continue;
      for (let k = 0; k < spans.length; k += 2) {
        if (spans[k + 1] > lowCut && spans[k] < highCut) return true;
      }
    }
  }
  return false;
}

export function meshGridSurfaceY(grid, x, z, maxY) {
  if (x < grid.minX || x > grid.maxX || z < grid.minZ || z > grid.maxZ) return -Infinity;
  const i = Math.max(0, Math.min(grid.nx - 1, Math.floor((x - grid.minX) / grid.cell)));
  const j = Math.max(0, Math.min(grid.nz - 1, Math.floor((z - grid.minZ) / grid.cell)));
  const spans = grid.cells[j * grid.nx + i];
  if (!spans) return -Infinity;
  let best = -Infinity;
  for (let k = 0; k < spans.length; k += 2) {
    const top = spans[k + 1];
    if (top <= maxY && top > best) best = top;
  }
  return best;
}

export function meshGridCeilingY(grid, x, z, minY) {
  if (x < grid.minX || x > grid.maxX || z < grid.minZ || z > grid.maxZ) return Infinity;
  const i = Math.max(0, Math.min(grid.nx - 1, Math.floor((x - grid.minX) / grid.cell)));
  const j = Math.max(0, Math.min(grid.nz - 1, Math.floor((z - grid.minZ) / grid.cell)));
  const spans = grid.cells[j * grid.nx + i];
  if (!spans) return Infinity;
  let best = Infinity;
  for (let k = 0; k < spans.length; k += 2) {
    const bot = spans[k];
    if (bot > minY && bot < best) best = bot;
  }
  return best;
}
