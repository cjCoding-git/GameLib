import { Mesh } from "../Mesh.js";

const MAX_BATCH_VERTICES = 65535;

/**
 * Installs safe, opt-in-by-default terrain generation and feature batching
 * improvements on the public ProceduralTerrain class.
 *
 * Height samples are memoized only for one synchronous chunk build. This avoids
 * repeated noise evaluation for biome, normal and feature queries without
 * retaining unbounded data or changing the generated height values.
 */
function installTerrainOptimizations(ProceduralTerrain) {
  if (!ProceduralTerrain?.prototype || ProceduralTerrain.prototype._terrainOptimizationsInstalled) return;
  const prototype = ProceduralTerrain.prototype;
  const generateChunk = prototype.generateChunk;
  const createFeatureMeshes = prototype.createFeatureMeshes;

  prototype.generateChunk = function(...args) {
    if (this.heightSampleCache === false) return generateChunk.apply(this, args);
    const originalGetHeight = this.getHeight;
    const samples = new Map();
    this.getHeight = function(x, z) {
      const key = `${x},${z}`;
      if (samples.has(key)) return samples.get(key);
      const height = originalGetHeight.call(this, x, z);
      samples.set(key, height);
      return height;
    };
    try {
      return generateChunk.apply(this, args);
    } finally {
      this.getHeight = originalGetHeight;
    }
  };

  prototype.setHeightSampleCacheEnabled = function(enabled = true) {
    this.heightSampleCache = Boolean(enabled);
    return this;
  };

  // Keep the existing per-type batching semantics, but allocate each batch at
  // its final size and split large feature sets before the Uint16 index limit.
  prototype.createFeatureMeshes = function(gameLib, scene, chunk, prototypes = {}) {
    if (!gameLib || typeof gameLib.addObject !== "function") {
      throw new Error("ProceduralTerrain.createFeatureMeshes requires a GameLib instance.");
    }
    const meshes = [];
    for (const [type, features] of Object.entries(chunk.featureBatches || {})) {
      const prototypeMesh = prototypes[type];
      if (!prototypeMesh) continue;
      const template = prototypeMesh.geometry;
      if (!template?.positions || !template.normals || !template.indices || typeof prototypeMesh.material?.ensureProgram !== "function") {
        throw new Error(`Feature prototype "${type}" requires positions, normals, indices, and a material.`);
      }
      const vertexCount = template.positions.length / 3;
      if (!Number.isInteger(vertexCount) || template.normals.length !== template.positions.length) {
        throw new Error(`Feature prototype "${type}" has invalid vertex data.`);
      }
      if (vertexCount === 0 || template.indices.length === 0) continue;
      const instancesPerMesh = Math.max(1, Math.floor(MAX_BATCH_VERTICES / vertexCount));
      for (let start = 0; start < features.length; start += instancesPerMesh) {
        const batch = features.slice(start, start + instancesPerMesh);
        const totalVertices = batch.length * vertexCount;
        const positions = new Array(totalVertices * 3);
        const normals = new Array(totalVertices * 3);
        const uv = template.uv ? new Array(totalVertices * 2) : new Array(totalVertices * 2).fill(0);
        const colors = template.colors ? new Array(totalVertices * 4) : null;
        const indices = new Array(batch.length * template.indices.length);
        let positionOffset = 0, uvOffset = 0, colorOffset = 0, indexOffset = 0;
        for (let instance = 0; instance < batch.length; instance++) {
          const feature = batch[instance];
          const x = feature.x ?? 0, y = feature.y ?? 0, z = feature.z ?? 0;
          const vertexOffset = instance * vertexCount;
          for (let i = 0; i < template.positions.length; i += 3) {
            positions[positionOffset++] = template.positions[i] + x;
            positions[positionOffset++] = template.positions[i + 1] + y;
            positions[positionOffset++] = template.positions[i + 2] + z;
          }
          for (let i = 0; i < template.normals.length; i++) normals[vertexOffset * 3 + i] = template.normals[i];
          if (template.uv) {
            for (let i = 0; i < template.uv.length; i++) uv[uvOffset++] = template.uv[i];
          } else {
            uvOffset += vertexCount * 2;
          }
          if (template.colors) {
            for (let i = 0; i < template.colors.length; i++) colors[colorOffset++] = template.colors[i];
          }
          for (let i = 0; i < template.indices.length; i++) indices[indexOffset++] = template.indices[i] + vertexOffset;
        }
        const geometry = { positions, normals, uv, indices };
        if (colors) geometry.colors = colors;
        const mesh = new Mesh(gameLib, scene, geometry, prototypeMesh.material);
        gameLib.addObject(mesh);
        meshes.push(mesh);
      }
    }
    return meshes;
  };
  Object.defineProperty(prototype, "_terrainOptimizationsInstalled", { value: true });
}

export { installTerrainOptimizations }
