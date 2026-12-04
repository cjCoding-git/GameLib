import { GameLibCore } from "../../Core/index.js"
import { Mesh } from "../Mesh.js"

class ProceduralTerrain {
  constructor(options={}) {
    this.seed = options.seed ?? 0;
    this.scale = options.scale ?? 0.05;
    this.heightScale = options.heightScale ?? 8;
    this.octaves = options.octaves ?? 5;
    this.chunkSize = options.chunkSize ?? 32;
    this.segmentSize = options.segmentSize ?? options.segments ?? 32;
    this.landscape = options.landscape || options.biome || "terrain";
    this.noise = options.noise || new GameLibCore.ProceduralNoise(this.seed);
    this.featureGenerator = options.featureGenerator || options.features || null;
    this.chunks = new Map();
  }
  getHeight(x, z) {
    var broad = this.noise.fbm(x * this.scale, z * this.scale, this.octaves);
    var value = broad * 2 - 1;
    if (this.landscape === "mountains") value = value * value * (value < 0 ? -1 : 1) * 1.5;
    if (this.landscape === "plains") value *= 0.35;
    if (this.landscape === "desert") value = broad * 0.6 - 0.15;
    if (this.landscape === "hills") value *= 0.75;
    return value * this.heightScale;
  }
  getBiome(x, z) {
    var height = this.getHeight(x, z);
    if (height < -1.5) return "water";
    if (height < 0) return "sand";
    if (height > this.heightScale * 0.65) return "snow";
    if (height > this.heightScale * 0.42) return "rock";
    return "grass";
  }
  generateChunk(chunkX=0, chunkZ=0) {
    var key = chunkX + ":" + chunkZ;
    if (this.chunks.has(key)) return this.chunks.get(key);
    var segments = Math.max(1, Math.floor(this.segmentSize));
    var positions = [], normals = [], uv = [], indices = [];
    var originX = chunkX * this.chunkSize, originZ = chunkZ * this.chunkSize;
    for (var z = 0; z <= segments; z++) {
      for (var x = 0; x <= segments; x++) {
        var worldX = originX + (x / segments) * this.chunkSize;
        var worldZ = originZ + (z / segments) * this.chunkSize;
        var y = this.getHeight(worldX, worldZ);
        positions.push(worldX, y, worldZ);
        uv.push(x / segments, z / segments);
        var left = this.getHeight(worldX - this.chunkSize / segments, worldZ);
        var right = this.getHeight(worldX + this.chunkSize / segments, worldZ);
        var back = this.getHeight(worldX, worldZ - this.chunkSize / segments);
        var front = this.getHeight(worldX, worldZ + this.chunkSize / segments);
        var nx = left - right, nz = back - front, ny = 2;
        var length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        normals.push(nx / length, ny / length, nz / length);
      }
    }
    var row = segments + 1;
    for (var z = 0; z < segments; z++) {
      for (var x = 0; x < segments; x++) {
        var i = z * row + x;
        indices.push(i, i + row, i + 1, i + 1, i + row, i + row + 1);
      }
    }
    var features = [];
    for (var fz = 0; fz < segments; fz += 4) {
      for (var fx = 0; fx < segments; fx += 4) {
        var worldX = originX + (fx / segments) * this.chunkSize;
        var worldZ = originZ + (fz / segments) * this.chunkSize;
        var y = this.getHeight(worldX, worldZ);
        var biome = this.getBiome(worldX, worldZ);
        var feature = this.featureGenerator ? this.featureGenerator(worldX, y, worldZ, biome) : null;
        if (feature) features.push(feature);
        else if (biome === "grass" && this.noise.hash(Math.floor(worldX), Math.floor(worldZ)) > 0.985) features.push({ type: "tree", x: worldX, y, z: worldZ });
        else if (biome === "water" && this.noise.hash(Math.floor(worldX + 17), Math.floor(worldZ + 31)) > 0.994) features.push({ type: "river", x: worldX, y, z: worldZ });
      }
    }
    var chunk = { key, chunkX, chunkZ, originX, originZ, positions, normals, uv, indices, features,
      geometry: { positions, normals, uv, indices } };
    this.chunks.set(key, chunk);
    return chunk;
  }
  generate(chunkX=0, chunkZ=0) { return this.generateChunk(chunkX, chunkZ).geometry; }
  generateGrid(chunkX=0, chunkZ=0) { return this.generateChunk(chunkX, chunkZ).geometry; }
  createChunkMesh(gameLib, scene, chunkX=0, chunkZ=0, material) {
    if (!material) throw new GameLibCore.Error("ProceduralTerrain.createChunkMesh requires a Material.");
    var chunk = this.generateChunk(chunkX, chunkZ);
    var mesh = new Mesh(gameLib, scene, chunk.geometry, material);
    chunk.mesh = mesh;
    return mesh;
  }
  updateChunks(centerX, centerZ, radius=1) {
    var centerChunkX = Math.floor(centerX / this.chunkSize);
    var centerChunkZ = Math.floor(centerZ / this.chunkSize);
    var chunks = [];
    for (var z = centerChunkZ - radius; z <= centerChunkZ + radius; z++) {
      for (var x = centerChunkX - radius; x <= centerChunkX + radius; x++) chunks.push(this.generateChunk(x, z));
    }
    return chunks;
  }
  unloadChunk(chunkX, chunkZ) {
    var key = chunkX + ":" + chunkZ;
    var chunk = this.chunks.get(key);
    this.chunks.delete(key);
    return chunk || null;
  }
}
class LandscapeGenerator extends ProceduralTerrain {}
export { ProceduralTerrain, LandscapeGenerator }
