import { GameLibCore } from "../../Core/index.js"
import { generateChunksInWorker } from "./ProceduralTerrainWorker.js"

class ProceduralTerrain {
  constructor(options={}) {
    this.seed = options.seed ?? 0;
    this.scale = options.scale ?? 0.08;
    this.terrainScale = options.terrainScale ?? options.worldScale ?? options.scaleMultiplier ?? 1;
    this.terrainScale = Math.max(0.01, Number(this.terrainScale) || 1);
    this.octaves = options.octaves ?? 5;
    this.heightScale = options.heightScale ?? 1;
    this.terrace = options.terrace ?? options.terracing ?? false;
    this.smoothing = options.smoothing ?? options.smoothTerrain ?? true;
    this.flatAreaRemoval = options.flatAreaRemoval ?? options.removeFlatAreas ?? true;
    this.landscape = options.landscape || options.biome || "terrain";
    this.noise = options.noise || new GameLibCore.ProceduralNoise(this.seed);
    this.featureGenerator = options.featureGenerator || options.features || null;
    this.materials = options.materials || options.biomeMaterials || {};
    this.spawnRules = options.spawnRules || options.spawns || null;
    this.spawnScale = options.spawnScale ?? options.featureScale ?? 1;
    this.spawnLocations = options.spawnLocations || options.spawnWhere || null;
  }
  get type() {
    return "2d";
  }
  configure(options={}) {
    if (options.seed != null) { this.seed = options.seed; this.noise = new GameLibCore.ProceduralNoise(this.seed); }
    if (options.scale != null) this.scale = options.scale;
    if (options.terrainScale != null) this.terrainScale = Math.max(0.01, Number(options.terrainScale) || 1);
    if (options.worldScale != null) this.terrainScale = Math.max(0.01, Number(options.worldScale) || 1);
    if (options.scaleMultiplier != null) this.terrainScale = Math.max(0.01, Number(options.scaleMultiplier) || 1);
    if (options.octaves != null) this.octaves = options.octaves;
    if (options.heightScale != null) this.heightScale = options.heightScale;
    if (options.terrace != null) this.terrace = options.terrace;
    if (options.terracing != null) this.terrace = options.terracing;
    if (options.smoothing != null) this.smoothing = Boolean(options.smoothing);
    if (options.smoothTerrain != null) this.smoothing = Boolean(options.smoothTerrain);
    if (options.flatAreaRemoval != null) this.flatAreaRemoval = Boolean(options.flatAreaRemoval);
    if (options.removeFlatAreas != null) this.flatAreaRemoval = Boolean(options.removeFlatAreas);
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
    return this;
  }
  setScale(scale) { this.scale = Number(scale); return this; }
  setTerrainScale(scale) { this.terrainScale = Math.max(0.01, Number(scale) || 1); return this; }
  setWorldScale(scale) { return this.setTerrainScale(scale); }
  setSmoothing(enabled) { this.smoothing = Boolean(enabled); return this; }
  setTerracing(options=true) { this.terrace = options; return this; }
  setHeightScale(heightScale) { this.heightScale = Number(heightScale); return this; }
  setLandscape(landscape) { this.landscape = landscape; return this; }
  setBiome(landscape) { return this.setLandscape(landscape); }
  setMaterials(materials) { this.materials = materials || {}; return this; }
  setBiomeMaterials(materials) { return this.setMaterials(materials); }
  setSpawnRules(rules) { this.spawnRules = rules || null; return this; }
  setSpawns(rules) { return this.setSpawnRules(rules); }
  setSpawnScale(scale) { this.spawnScale = Math.max(0.01, Number(scale) || 1); return this; }
  setFeatureScale(scale) { return this.setSpawnScale(scale); }
  setSpawnLocations(locations) { this.spawnLocations = locations || null; return this; }
  setSpawnWhere(locations) { return this.setSpawnLocations(locations); }
  setFeatureGenerator(generator) { this.featureGenerator = generator || null; return this; }
  getHeight(x, y=0) {
    var sampleScale = this.scale / this.terrainScale;
    var broad = this.noise.fbm(x * sampleScale, y * sampleScale, this.octaves);
    if (this.smoothing) {
      var left = this.noise.fbm((x - 0.18) * sampleScale, y * sampleScale, this.octaves);
      var back = this.noise.fbm(x * sampleScale, (y - 0.18) * sampleScale, this.octaves);
      broad = broad * 0.5 + left * 0.25 + back * 0.25;
    }
    var value = broad * 2 - 1;
    if (this.landscape === "mountains") value = value * value * (value < 0 ? -1 : 1) * 1.5;
    if (this.landscape === "plains") value *= 0.35;
    if (this.landscape === "desert") value = broad * 0.6 - 0.15;
    var height = value * this.heightScale * this.terrainScale;
    if (this.terrace) {
      var options = typeof this.terrace === "object" ? this.terrace : {};
      var step = Math.max(0.001, options.step ?? this.heightScale * this.terrainScale / 8);
      var amount = Math.max(0, Math.min(1, options.strength ?? 1));
      var quantized = Math.round(height / step) * step;
      height += (quantized - height) * amount;
    }
    if (this.flatAreaRemoval) {
      var detail = (this.noise.fbm(x * sampleScale * 5.5 + 181.1, y * sampleScale * 5.5 + 337.7, 3) - 0.5);
      height += detail * Math.max(this.heightScale * this.terrainScale * 0.012, 0.01);
    }
    return height;
  }
  getBiome(x, y=0) {
    var height = this.getHeight(x, y);
    if (height < -0.2) return "water";
    if (height < 0) return "sand";
    if (height > 0.65) return "snow";
    if (height > 0.4) return "rock";
    return "grass";
  }
  getMaterial(biome) { return this.materials && this.materials[biome] != null ? this.materials[biome] : null; }
  getBiomeMaterial(biome) { return this.getMaterial(biome); }
  _locationAllows(x, y) {
    if (!this.spawnLocations) return true;
    if (typeof this.spawnLocations === "function") return this.spawnLocations(x, y) !== false;
    if (Array.isArray(this.spawnLocations)) return this.spawnLocations.some(location => {
      if (typeof location === "function") return location(x, y);
      var dx = x - (location.x ?? 0), dy = y - (location.y ?? 0);
      var radius = location.radius ?? 0;
      return dx * dx + dy * dy <= radius * radius;
    });
    var location = this.spawnLocations;
    if (location.xMin != null && x < location.xMin) return false;
    if (location.xMax != null && x > location.xMax) return false;
    if (location.yMin != null && y < location.yMin) return false;
    if (location.yMax != null && y > location.yMax) return false;
    return true;
  }
  _spawnAllows(biome, x, y) {
    if (!this._locationAllows(x, y)) return false;
    if (!this.spawnRules) return true;
    if (typeof this.spawnRules === "function") return this.spawnRules(biome, x, y) !== false;
    var rule = this.spawnRules[biome] ?? this.spawnRules.types?.[biome] ?? this.spawnRules;
    if (rule === false) return false;
    if (rule == null) return true;
    if (typeof rule === "number") return this.noise.hash(x, y) < rule;
    if (typeof rule === "object") {
      if (rule.enabled === false) return false;
      if (rule.probability != null && this.noise.hash(x, y) >= rule.probability) return false;
      if (typeof rule.where === "function" && rule.where(x, y) === false) return false;
    }
    return true;
  }
  generateChunk(chunkX=0, chunkY=0, width=16, height=16) {
    var originX = chunkX * width, originY = chunkY * height;
    var cells = [], features = [];
    var spacing = Math.max(1, Math.round(1 / this.spawnScale));
    for (var y = 0; y < height; y++) {
      var row = [];
      for (var x = 0; x < width; x++) {
        var worldX = originX + x, worldY = originY + y;
        var elevation = this.getHeight(worldX, worldY);
        var biome = this.getBiome(worldX, worldY);
        row.push({ x: worldX, y: worldY, height: elevation, biome, material: this.getMaterial(biome) });
        if (x % spacing !== 0 || y % spacing !== 0) continue;
        if (this.featureGenerator) {
          var feature = this.featureGenerator(worldX, worldY, elevation, biome);
          if (feature && this._spawnAllows(feature.biome || biome, worldX, worldY)) features.push(feature);
        } else if (this._spawnAllows(biome, worldX, worldY) && biome === "grass" && this.noise.hash(worldX, worldY) > 0.985) {
          features.push({ type: "tree", x: worldX, y: worldY });
        } else if (this._spawnAllows(biome, worldX, worldY) && biome === "water" && this.noise.hash(worldX + 17, worldY + 31) > 0.994) {
          features.push({ type: "river", x: worldX, y: worldY });
        }
      }
      cells.push(row);
    }
    return { chunkX, chunkY, originX, originY, width, height, cells, features };
  }
  generate(width=16, height=16, originX=0, originY=0) {
    return this.generateChunk(Math.floor(originX / width), Math.floor(originY / height), width, height);
  }
  generateGrid(width=16, height=16, originX=0, originY=0) {
    return this.generate(width, height, originX, originY).cells;
  }
  getTile(x, y) {
    var biome = this.getBiome(x, y);
    return { x, y, height: this.getHeight(x, y), biome, material: this.getMaterial(biome) };
  }
  stream(camera, radius=1, width=16, height=16) {
    var position = camera?.transform?.position || camera?.position || camera;
    var x = Number(position?.x ?? 0), y = Number(position?.y ?? position?.z ?? 0);
    var centerX = Math.floor(x / width), centerY = Math.floor(y / height);
    var chunks = [];
    for (var chunkY = centerY - radius; chunkY <= centerY + radius; chunkY++) {
      for (var chunkX = centerX - radius; chunkX <= centerX + radius; chunkX++) {
        chunks.push({ chunkX, chunkY, width, height });
      }
    }
    return generateChunksInWorker(this, chunks);
  }
  streamAroundCamera(camera, radius=1, width=16, height=16) {
    return this.stream(camera, radius, width, height);
  }
}
class LandscapeGenerator extends ProceduralTerrain {}
export { ProceduralTerrain, LandscapeGenerator }
