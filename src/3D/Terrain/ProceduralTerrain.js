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
    this.lodDistances = options.lodDistances || [this.chunkSize * 1.5, this.chunkSize * 3, this.chunkSize * 6];
    this.lodSegments = options.lodSegments || [Math.max(this.segmentSize * 2, 64), this.segmentSize, Math.max(1, Math.floor(this.segmentSize / 2)), Math.max(1, Math.floor(this.segmentSize / 4))];
    this.landscape = options.landscape || options.biome || "terrain";
    this.noise = options.noise || new GameLibCore.ProceduralNoise(this.seed);
    this.featureGenerator = options.featureGenerator || options.features || null;
    this.materials = options.materials || options.biomeMaterials || {};
    this.spawnRules = options.spawnRules || options.spawns || null;
    this.spawnScale = options.spawnScale ?? options.featureScale ?? 1;
    this.spawnLocations = options.spawnLocations || options.spawnWhere || null;
    this.chunks = new Map();
  }
  configure(options={}) {
    if (options.seed != null) { this.seed = options.seed; this.noise = new GameLibCore.ProceduralNoise(this.seed); }
    if (options.scale != null) this.scale = options.scale;
    if (options.heightScale != null) this.heightScale = options.heightScale;
    if (options.octaves != null) this.octaves = options.octaves;
    if (options.chunkSize != null) this.chunkSize = options.chunkSize;
    if (options.segmentSize != null) this.segmentSize = options.segmentSize;
    if (options.segments != null) this.segmentSize = options.segments;
    if (options.lodDistances != null) this.lodDistances = options.lodDistances;
    if (options.lodSegments != null) this.lodSegments = options.lodSegments;
    if (options.landscape != null) this.landscape = options.landscape;
    if (options.biome != null) this.landscape = options.biome;
    if (options.featureGenerator != null) this.featureGenerator = options.featureGenerator;
    if (options.features != null) this.featureGenerator = options.features;
    if (options.materials != null) this.materials = options.materials;
    if (options.biomeMaterials != null) this.materials = options.biomeMaterials;
    if (options.spawnRules != null) this.spawnRules = options.spawnRules;
    if (options.spawns != null) this.spawnRules = options.spawns;
    if (options.spawnScale != null) this.spawnScale = options.spawnScale;
    if (options.featureScale != null) this.spawnScale = options.featureScale;
    if (options.spawnLocations != null) this.spawnLocations = options.spawnLocations;
    if (options.spawnWhere != null) this.spawnLocations = options.spawnWhere;
    this.chunks.clear();
    return this;
  }
  setScale(scale) { this.scale = Number(scale); this.chunks.clear(); return this; }
  setHeightScale(heightScale) { this.heightScale = Number(heightScale); this.chunks.clear(); return this; }
  setLandscape(landscape) { this.landscape = landscape; this.chunks.clear(); return this; }
  setBiome(landscape) { return this.setLandscape(landscape); }
  setMaterials(materials) { this.materials = materials || {}; return this; }
  setBiomeMaterials(materials) { return this.setMaterials(materials); }
  setSpawnRules(rules) { this.spawnRules = rules || null; this.chunks.clear(); return this; }
  setSpawns(rules) { return this.setSpawnRules(rules); }
  setSpawnScale(scale) { this.spawnScale = Math.max(0.01, Number(scale) || 1); this.chunks.clear(); return this; }
  setFeatureScale(scale) { return this.setSpawnScale(scale); }
  setSpawnLocations(locations) { this.spawnLocations = locations || null; this.chunks.clear(); return this; }
  setSpawnWhere(locations) { return this.setSpawnLocations(locations); }
  setFeatureGenerator(generator) { this.featureGenerator = generator || null; this.chunks.clear(); return this; }
  setLODOptions({ distances=this.lodDistances, segments=this.lodSegments }={}) {
    this.lodDistances = distances;
    this.lodSegments = segments;
    this.chunks.clear();
    return this;
  }
  getLODLevel(distance) {
    for (var level = 0; level < this.lodDistances.length; level++) {
      if (distance <= this.lodDistances[level]) return level;
    }
    return this.lodDistances.length;
  }
  getLODForPosition(x, z) {
    var centerChunkX = Math.floor(x / this.chunkSize), centerChunkZ = Math.floor(z / this.chunkSize);
    var dx = x - (centerChunkX + 0.5) * this.chunkSize;
    var dz = z - (centerChunkZ + 0.5) * this.chunkSize;
    return this.getLODLevel(Math.sqrt(dx * dx + dz * dz));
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
  getMaterial(biome) { return this.materials && this.materials[biome] != null ? this.materials[biome] : null; }
  getBiomeMaterial(biome) { return this.getMaterial(biome); }
  _locationAllows(x, z) {
    if (!this.spawnLocations) return true;
    if (typeof this.spawnLocations === "function") return this.spawnLocations(x, z) !== false;
    if (Array.isArray(this.spawnLocations)) return this.spawnLocations.some(location => {
      if (typeof location === "function") return location(x, z);
      var dx = x - (location.x ?? 0), dz = z - (location.z ?? location.y ?? 0);
      var radius = location.radius ?? 0;
      return dx * dx + dz * dz <= radius * radius;
    });
    var location = this.spawnLocations;
    if (location.xMin != null && x < location.xMin) return false;
    if (location.xMax != null && x > location.xMax) return false;
    if (location.zMin != null && z < location.zMin) return false;
    if (location.yMin != null && z < location.yMin) return false;
    if (location.zMax != null && z > location.zMax) return false;
    if (location.yMax != null && z > location.yMax) return false;
    return true;
  }
  _spawnAllows(biome, x, z) {
    if (!this._locationAllows(x, z)) return false;
    if (!this.spawnRules) return true;
    if (typeof this.spawnRules === "function") return this.spawnRules(biome, x, z) !== false;
    var rule = this.spawnRules[biome] ?? this.spawnRules.types?.[biome] ?? this.spawnRules;
    if (rule === false) return false;
    if (rule == null) return true;
    if (typeof rule === "number") return this.noise.hash(Math.floor(x), Math.floor(z)) < rule;
    if (typeof rule === "object") {
      if (rule.enabled === false) return false;
      if (rule.probability != null && this.noise.hash(Math.floor(x), Math.floor(z)) >= rule.probability) return false;
      if (typeof rule.where === "function" && rule.where(x, z) === false) return false;
    }
    return true;
  }
  generateChunk(chunkX=0, chunkZ=0, lodLevel=0) {
    var key = chunkX + ":" + chunkZ;
    var level = Math.max(0, Math.floor(lodLevel));
    var segments = Math.max(1, Math.floor(this.lodSegments[level] ?? this.segmentSize / Math.pow(2, level)));
    var cached = this.chunks.get(key);
    if (cached && cached.lodLevel === level && cached.segments === segments) return cached;
    var positions = [], normals = [], uv = [], indices = [], colors = [];
    var originX = chunkX * this.chunkSize, originZ = chunkZ * this.chunkSize;
    for (var z = 0; z <= segments; z++) {
      for (var x = 0; x <= segments; x++) {
        var worldX = originX + (x / segments) * this.chunkSize;
        var worldZ = originZ + (z / segments) * this.chunkSize;
        var y = this.getHeight(worldX, worldZ);
        positions.push(worldX, y, worldZ);
        uv.push(x / segments, z / segments);
        var biome = this.getBiome(worldX, worldZ);
        var material = this.getMaterial(biome);
        if (Array.isArray(material) && material.length >= 3) colors.push(material[0] ?? 1, material[1] ?? 1, material[2] ?? 1, material[3] ?? 1);
        else colors.push(1, 1, 1, 1);
        var spacing = this.chunkSize / segments;
        var left = this.getHeight(worldX - spacing, worldZ), right = this.getHeight(worldX + spacing, worldZ);
        var back = this.getHeight(worldX, worldZ - spacing), front = this.getHeight(worldX, worldZ + spacing);
        var nx = left - right, nz = back - front, ny = 2;
        var length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        normals.push(nx / length, ny / length, nz / length);
      }
    }
    var row = segments + 1;
    for (var z = 0; z < segments; z++) for (var x = 0; x < segments; x++) {
      var i = z * row + x;
      indices.push(i, i + row, i + 1, i + 1, i + row, i + row + 1);
    }
    var features = [];
    var step = Math.max(1, Math.round(4 / this.spawnScale));
    for (var fz = 0; fz < segments; fz += step) for (var fx = 0; fx < segments; fx += step) {
      var worldX = originX + (fx / segments) * this.chunkSize;
      var worldZ = originZ + (fz / segments) * this.chunkSize;
      var y = this.getHeight(worldX, worldZ);
      var biome = this.getBiome(worldX, worldZ);
      var feature = this.featureGenerator ? this.featureGenerator(worldX, y, worldZ, biome) : null;
      if (feature && this._spawnAllows(feature.biome || biome, worldX, worldZ)) features.push(feature);
      else if (!feature && this._spawnAllows(biome, worldX, worldZ) && biome === "grass" && this.noise.hash(Math.floor(worldX), Math.floor(worldZ)) > 0.985) features.push({ type: "tree", x: worldX, y, z: worldZ });
      else if (!feature && this._spawnAllows(biome, worldX, worldZ) && biome === "water" && this.noise.hash(Math.floor(worldX + 17), Math.floor(worldZ + 31)) > 0.994) features.push({ type: "river", x: worldX, y, z: worldZ });
    }
    var chunk = { key, chunkX, chunkZ, originX, originZ, lodLevel: level, segments, positions, normals, uv, colors, indices, features, geometry: { positions, normals, uv, colors, indices } };
    this.chunks.set(key, chunk);
    return chunk;
  }
  generate(chunkX=0, chunkZ=0, lodLevel=0) { return this.generateChunk(chunkX, chunkZ, lodLevel).geometry; }
  generateGrid(chunkX=0, chunkZ=0, lodLevel=0) { return this.generateChunk(chunkX, chunkZ, lodLevel).geometry; }
  createChunkMesh(gameLib, scene, chunkX=0, chunkZ=0, material, lodLevel=0) {
    if (!material) throw new GameLibCore.Error("ProceduralTerrain.createChunkMesh requires a Material.");
    var chunk = this.generateChunk(chunkX, chunkZ, lodLevel);
    var mesh = new Mesh(gameLib, scene, chunk.geometry, material);
    chunk.mesh = mesh;
    return mesh;
  }
  updateChunks(centerX, centerZ, radius=1) {
    var centerChunkX = Math.floor(centerX / this.chunkSize), centerChunkZ = Math.floor(centerZ / this.chunkSize);
    var chunks = [];
    for (var z = centerChunkZ - radius; z <= centerChunkZ + radius; z++) for (var x = centerChunkX - radius; x <= centerChunkX + radius; x++) {
      var chunkCenterX = (x + 0.5) * this.chunkSize, chunkCenterZ = (z + 0.5) * this.chunkSize;
      var dx = centerX - chunkCenterX, dz = centerZ - chunkCenterZ;
      var lodLevel = this.getLODLevel(Math.sqrt(dx * dx + dz * dz));
      chunks.push(this.generateChunk(x, z, lodLevel));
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
