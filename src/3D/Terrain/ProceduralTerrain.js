import { GameLibCore } from "../../Core/index.js"
import { Mesh } from "../Mesh.js"
import { Material } from "../Material.js"

const DEFAULT_PALETTE = {
  water: [0.08, 0.26, 0.42, 1],
  sand: [0.72, 0.62, 0.4, 1],
  grass: [0.24, 0.48, 0.2, 1],
  rock: [0.38, 0.36, 0.34, 1],
  snow: [0.88, 0.91, 0.94, 1]
};

const HEIGHT_SHAPES = {
  terrain: broad => broad * 2 - 1,
  mountains: broad => {
    var value = broad * 2 - 1;
    return value * value * (value < 0 ? -1 : 1) * 1.5;
  },
  plains: broad => (broad * 2 - 1) * 0.35,
  desert: broad => broad * 0.6 - 0.15,
  hills: broad => (broad * 2 - 1) * 0.75
};

class ProceduralTerrain {
  constructor(options={}) {
    this.seed = options.seed ?? 0;
    this.scale = options.scale ?? 0.05;
    this.heightScale = options.heightScale ?? 8;
    this.octaves = options.octaves ?? 5;
    this.chunkSize = options.chunkSize ?? 32;
    this.segmentSize = options.segmentSize ?? options.segments ?? 32;
    this.lodSegments = options.lodLevels || options.lodSegments || [Math.max(this.segmentSize * 2, 64), this.segmentSize, Math.max(1, Math.floor(this.segmentSize / 2)), Math.max(1, Math.floor(this.segmentSize / 4))];
    this.lodLevels = this.lodSegments;
    this.lodDistances = options.lodDistances || (options.lodLevels ? this._defaultLODDistances(this.lodLevels.length) : [this.chunkSize * 1.5, this.chunkSize * 3, this.chunkSize * 6]);
    this.landscape = options.landscape || options.biome || "terrain";
    this.noise = options.noise || new GameLibCore.ProceduralNoise(this.seed);
    this.featureGenerator = options.featureGenerator || options.features || null;
    this.materials = options.materials || options.biomeMaterials || {};
    this.palette = options.palette || options.biomePalette || {};
    this.elevationThresholds = options.elevationThresholds || options.biomeThresholds || {};
    this.waterLevel = options.waterLevel ?? options.water?.level ?? -1.5;
    this.water = { enabled: false, level: this.waterLevel, color: DEFAULT_PALETTE.water, ...(options.water || {}) };
    this.noiseMode = options.noiseMode || options.terrainMode || "fbm";
    this.domainWarp = options.domainWarp || false;
    this.terrace = options.terrace || options.terracing || false;
    this.macroBasin = options.macroBasin || options.basinMasking || false;
    this.spawnRules = options.spawnRules ?? options.spawns ?? null;
    this.spawnDensity = { ...(options.spawnDensity || {}) };
    this.spawnScale = options.spawnScale ?? options.featureScale ?? 1;
    this.spawnLocations = options.spawnLocations || options.spawnWhere || null;
    this.chunks = new Map();
    this.waterMeshes = new Map();
    this.defaultMaterials = new Map();
    this.streamedChunks = new Map();
    this.biomeRegistry = new Map([
      ["terrain", { heightShape: "terrain" }],
      ["mountains", { heightShape: "mountains" }],
      ["plains", { heightShape: "plains" }],
      ["desert", { heightShape: "desert" }],
      ["hills", { heightShape: "hills" }],
      ["archipelago", { heightShape: "terrain", macroBasin: true }]
    ]);
    for (var [name, config] of Object.entries(options.biomes || {})) {
      this.biomeRegistry.set(name, { ...(this.biomeRegistry.get(name) || { preset: "terrain" }), ...config });
    }
    this._paletteCache = null;
  }
  configure(options={}) {
    var previousLandscape = this.landscape;
    if (options.seed != null) { this.seed = options.seed; this.noise = options.noise || new GameLibCore.ProceduralNoise(this.seed); }
    if (options.noise != null) this.noise = options.noise;
    if (options.scale != null) this.scale = options.scale;
    if (options.heightScale != null) this.heightScale = options.heightScale;
    if (options.octaves != null) this.octaves = options.octaves;
    if (options.chunkSize != null) this.chunkSize = options.chunkSize;
    if (options.segmentSize != null) this.segmentSize = options.segmentSize;
    if (options.segments != null) this.segmentSize = options.segments;
    if (options.lodDistances != null) this.lodDistances = options.lodDistances;
    if (options.lodSegments != null || options.lodLevels != null) {
      this.lodSegments = options.lodLevels ?? options.lodSegments;
      this.lodLevels = this.lodSegments;
      if (options.lodLevels != null && options.lodDistances == null) this.lodDistances = this._defaultLODDistances(this.lodLevels.length);
    }
    if (options.landscape != null) this.landscape = options.landscape;
    if (options.biome != null) this.landscape = options.biome;
    if (options.featureGenerator != null) this.featureGenerator = options.featureGenerator;
    if (options.features != null) this.featureGenerator = options.features;
    if (options.materials != null) this.materials = options.materials;
    if (options.biomeMaterials != null) this.materials = options.biomeMaterials;
    if (options.palette != null) { this.palette = options.palette; this._paletteCache = null; }
    if (options.biomePalette != null) { this.palette = options.biomePalette; this._paletteCache = null; }
    if (options.elevationThresholds != null) this.elevationThresholds = options.elevationThresholds;
    if (options.biomeThresholds != null) this.elevationThresholds = options.biomeThresholds;
    if (options.waterLevel != null) {
      this.waterLevel = options.waterLevel;
      if (options.water?.level == null) this.water.level = options.waterLevel;
    }
    if (options.water != null) {
      this.water = { ...this.water, ...options.water };
      if (options.water.level != null) this.waterLevel = options.water.level;
    }
    if (options.noiseMode != null) this.noiseMode = options.noiseMode;
    if (options.terrainMode != null) this.noiseMode = options.terrainMode;
    if (options.domainWarp != null) this.domainWarp = options.domainWarp;
    if (options.terrace != null) this.terrace = options.terrace;
    if (options.terracing != null) this.terrace = options.terracing;
    if (options.macroBasin != null) this.macroBasin = options.macroBasin;
    if (options.basinMasking != null) this.macroBasin = options.basinMasking;
    if (options.spawnRules != null) this.spawnRules = options.spawnRules;
    if (options.spawns != null) this.spawnRules = options.spawns;
    if (options.spawnDensity != null) this.spawnDensity = { ...options.spawnDensity };
    if (options.spawnScale != null) this.spawnScale = options.spawnScale;
    if (options.featureScale != null) this.spawnScale = options.featureScale;
    if (options.spawnLocations != null) this.spawnLocations = options.spawnLocations;
    if (options.spawnWhere != null) this.spawnLocations = options.spawnWhere;
    this.clearChunks();
    if (this.landscape !== previousLandscape || options.water != null || options.waterLevel != null) this._disposeWaterMeshes();
    if (this.landscape !== previousLandscape) this._paletteCache = null;
    return this;
  }
  setScale(scale) { this.scale = Number(scale); this.clearChunks(); return this; }
  setHeightScale(heightScale) { this.heightScale = Number(heightScale); this.clearChunks(); return this; }
  setLandscape(landscape) {
    this.landscape = landscape;
    this.clearChunks();
    this._disposeWaterMeshes();
    this._paletteCache = null;
    return this;
  }
  setBiome(landscape) { return this.setLandscape(landscape); }
  setMaterials(materials) { this.materials = materials || {}; this.clearChunks(); return this; }
  setBiomeMaterials(materials) { return this.setMaterials(materials); }
  setPalette(palette) { this.palette = palette || {}; this._paletteCache = null; this.clearChunks(); return this; }
  setElevationThresholds(thresholds) { this.elevationThresholds = thresholds || {}; this.clearChunks(); return this; }
  setWater(options={}) {
    this.water = { ...this.water, ...options };
    if (options.level != null) this.waterLevel = options.level;
    this.clearChunks();
    this._disposeWaterMeshes();
    return this;
  }
  setSpawnRules(rules) { this.spawnRules = rules || null; this.clearChunks(); return this; }
  setSpawns(rules) { return this.setSpawnRules(rules); }
  setSpawnDensity(type, density) {
    this.spawnDensity[type] = Math.max(0, Math.min(1, Number(density) || 0));
    this.clearChunks();
    return this;
  }
  setSpawnScale(scale) { this.spawnScale = Math.max(0.01, Number(scale) || 1); this.clearChunks(); return this; }
  setFeatureScale(scale) { return this.setSpawnScale(scale); }
  setSpawnLocations(locations) { this.spawnLocations = locations || null; this.clearChunks(); return this; }
  setSpawnWhere(locations) { return this.setSpawnLocations(locations); }
  setFeatureGenerator(generator) { this.featureGenerator = generator || null; this.clearChunks(); return this; }
  setLODOptions(options={}) {
    this.lodDistances = options.distances ?? this.lodDistances;
    this.lodSegments = options.levels ?? options.segments ?? this.lodSegments;
    this.lodLevels = this.lodSegments;
    if ((options.levels != null || options.segments != null) && options.distances == null) {
      this.lodDistances = this._defaultLODDistances(this.lodLevels.length);
    }
    this.clearChunks();
    return this;
  }
  registerBiome(name, config={}) {
    if (typeof name !== "string" || !name.trim()) throw new GameLibCore.Error("ProceduralTerrain.registerBiome requires a non-empty biome name.");
    if (!config || typeof config !== "object" || Array.isArray(config)) throw new GameLibCore.Error("ProceduralTerrain.registerBiome config must be an object.");
    var previous = this.biomeRegistry.get(name);
    this.biomeRegistry.set(name, { ...(previous || { heightShape: "terrain" }), ...config });
    this._paletteCache = null;
    this.clearChunks();
    if (this.landscape === name) this._disposeWaterMeshes();
    return this;
  }
  clearChunks() {
    for (var chunk of this.chunks.values()) {
      if (chunk.mesh) chunk.mesh.dispose();
    }
    this.chunks.clear();
    this.streamedChunks.clear();
    return this;
  }
  _disposeWaterMeshes() {
    for (var mesh of this.waterMeshes.values()) mesh.dispose();
    this.waterMeshes.clear();
  }
  getLODLevel(distance) {
    for (var level = 0; level < this.lodDistances.length; level++) {
      if (distance <= this.lodDistances[level]) return level;
    }
    return this.lodDistances.length;
  }
  _defaultLODDistances(levelCount) {
    return Array.from({ length: Math.max(0, levelCount - 1) }, (_, index) => this.chunkSize * 1.5 * (index + 1));
  }
  getLODForPosition(x, z) {
    var centerChunkX = Math.floor(x / this.chunkSize), centerChunkZ = Math.floor(z / this.chunkSize);
    var dx = x - (centerChunkX + 0.5) * this.chunkSize;
    var dz = z - (centerChunkZ + 0.5) * this.chunkSize;
    return this.getLODLevel(Math.sqrt(dx * dx + dz * dz));
  }
  getWaterLevel() {
    return this.biomeRegistry.get(this.landscape)?.waterLevel ?? this.water.level ?? this.waterLevel;
  }
  _getBiomePalette() {
    if (this._paletteCache?.landscape === this.landscape && this._paletteCache.base === this.palette) return this._paletteCache.value;
    var biomePalette = this.biomeRegistry.get(this.landscape)?.palette || {};
    var palette = { ...this.palette, ...biomePalette };
    var waterColor = this.biomeRegistry.get(this.landscape)?.waterColor;
    if (waterColor && biomePalette.water == null) palette.water = waterColor;
    this._paletteCache = { landscape: this.landscape, base: this.palette, value: palette };
    return palette;
  }
  _getWaterColor() {
    var biome = this.biomeRegistry.get(this.landscape);
    return biome?.waterColor || biome?.palette?.water || this.water.color || DEFAULT_PALETTE.water;
  }
  _slopeToDegrees(value) {
    var slope = Number(value);
    return Math.abs(slope) <= Math.PI / 2 ? slope * 180 / Math.PI : slope;
  }
  _sampleFbm(x, z, octaves=this.octaves) {
    if (typeof this.noise.fbm2D === "function") return this.noise.fbm2D(x, z, octaves);
    return this.noise.fbm(x, z, octaves);
  }
  _smoothstep(a, b, value) {
    var t = Math.max(0, Math.min(1, (value - a) / (b - a || 1)));
    return t * t * (3 - 2 * t);
  }
  getHeight(x, z) {
    var biomeConfig = this.biomeRegistry.get(this.landscape);
    if (typeof biomeConfig?.heightFn === "function") {
      var customHeight = biomeConfig.heightFn(x, z, this.noise, this.heightScale);
      if (!Number.isFinite(customHeight)) throw new GameLibCore.Error(`Biome "${this.landscape}" heightFn must return a finite number.`);
      return customHeight;
    }
    var sampleX = x * this.scale, sampleZ = z * this.scale;
    var warp = this.domainWarp;
    if (warp && warp.enabled !== false) {
      var warpOptions = typeof warp === "number" ? { amplitude: warp } : warp;
      var amplitude = warpOptions.amplitude ?? warpOptions.strength ?? 1;
      var frequency = warpOptions.frequency ?? 0.5;
      sampleX += (this._sampleFbm(x * frequency + 31.7, z * frequency + 17.3) - 0.5) * amplitude;
      sampleZ += (this._sampleFbm(x * frequency + 73.1, z * frequency + 43.9) - 0.5) * amplitude;
    }
    var broad = this.noiseMode === "ridged" && typeof this.noise.ridged2D === "function"
      ? this.noise.ridged2D(sampleX, sampleZ, this.octaves)
      : this._sampleFbm(sampleX, sampleZ);
    var heightShape = HEIGHT_SHAPES[biomeConfig?.heightShape] || HEIGHT_SHAPES.terrain;
    var value = heightShape(broad);
    var height = value * this.heightScale;
    var basin = this.macroBasin || this.noiseMode === "archipelago" || biomeConfig?.macroBasin;
    if (basin) {
      var basinOptions = typeof basin === "object" ? basin : {};
      var frequency = basinOptions.frequency ?? this.scale * 0.2;
      var threshold = basinOptions.threshold ?? 0.38;
      var falloff = basinOptions.falloff ?? 0.2;
      var mask = this._smoothstep(threshold - falloff, threshold + falloff, this._sampleFbm(x * frequency + 97.3, z * frequency + 59.1, 3));
      var seaLevel = basinOptions.seaLevel ?? this.getWaterLevel() - Math.max(1, Math.abs(this.heightScale) * 0.2);
      height = seaLevel + (height - seaLevel) * mask;
    }
    var terrace = this.terrace || this.noiseMode === "terraced" || this.noiseMode === "terrace";
    if (terrace) {
      var terraceOptions = typeof terrace === "object" ? terrace : {};
      var step = Math.max(0.001, terraceOptions.step ?? this.heightScale / 8);
      var amount = Math.max(0, Math.min(1, terraceOptions.strength ?? 1));
      var quantized = Math.round(height / step) * step;
      height += (quantized - height) * amount;
    }
    return height;
  }
  getBiomeThresholds() {
    return {
      water: this.elevationThresholds.water ?? this.getWaterLevel(),
      sand: this.elevationThresholds.sand ?? 0,
      rock: this.elevationThresholds.rock ?? this.heightScale * 0.42,
      snow: this.elevationThresholds.snow ?? this.heightScale * 0.65
    };
  }
  getBiome(x, z) {
    var height = this.getHeight(x, z);
    var thresholds = this.getBiomeThresholds();
    if (height < thresholds.water) return "water";
    if (height < thresholds.sand) return "sand";
    if (height > thresholds.snow) return "snow";
    if (height > thresholds.rock) return "rock";
    return "grass";
  }
  getMaterial(biome) { return this.materials && this.materials[biome] != null ? this.materials[biome] : null; }
  getBiomeMaterial(biome) { return this.getMaterial(biome); }
  getSurfaceNormal(x, z, spacing=this.chunkSize / this.segmentSize) {
    var left = this.getHeight(x - spacing, z), right = this.getHeight(x + spacing, z);
    var back = this.getHeight(x, z - spacing), front = this.getHeight(x, z + spacing);
    var nx = left - right, ny = 2 * spacing, nz = back - front;
    var length = Math.hypot(nx, ny, nz) || 1;
    return [nx / length, ny / length, nz / length];
  }
  getSlopeAngle(x, z) {
    return Math.acos(Math.max(-1, Math.min(1, this.getSurfaceNormal(x, z)[1]))) * 180 / Math.PI;
  }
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
  _spawnAllows(biome, x, z, slope=0) {
    if (!this._locationAllows(x, z)) return false;
    if (!this.spawnRules || Array.isArray(this.spawnRules)) return true;
    if (typeof this.spawnRules === "function") return this.spawnRules(biome, x, z, slope) !== false;
    var rule = this.spawnRules[biome] ?? this.spawnRules.types?.[biome] ?? this.spawnRules;
    if (rule === false) return false;
    if (rule == null) return true;
    if (typeof rule === "number") return this.noise.hash(Math.floor(x), Math.floor(z)) < rule;
    if (typeof rule === "object") {
      if (rule.enabled === false) return false;
      if (rule.probability != null && this.noise.hash(Math.floor(x), Math.floor(z)) >= rule.probability) return false;
      if (rule.minSlope != null && slope < rule.minSlope) return false;
      if (rule.maxSlope != null && slope > rule.maxSlope) return false;
      if (typeof rule.where === "function" && rule.where(x, z, slope) === false) return false;
    }
    return true;
  }
  _customSpawnRules() {
    var biomeRules = this.biomeRegistry.get(this.landscape)?.spawns;
    var globalRules = Array.isArray(this.spawnRules) ? this.spawnRules : this.spawnRules?.rules;
    if (Array.isArray(biomeRules) && Array.isArray(globalRules)) return [...biomeRules, ...globalRules];
    if (Array.isArray(biomeRules)) return biomeRules;
    if (Array.isArray(globalRules)) return globalRules;
    return null;
  }
  _featureColor(biome, height, normal, x, z) {
    var palette = this._getBiomePalette();
    var biomeConfig = this.biomeRegistry.get(this.landscape);
    var color = palette[biome] || (Array.isArray(this.getMaterial(biome)) ? this.getMaterial(biome) : null) || DEFAULT_PALETTE[biome] || DEFAULT_PALETTE.grass;
    var result = [color[0] ?? 1, color[1] ?? 1, color[2] ?? 1, color[3] ?? 1];
    var slope = Math.acos(Math.max(-1, Math.min(1, normal[1]))) * 180 / Math.PI;
    var rockStart = biomeConfig?.slopeRockThreshold != null
      ? this._slopeToDegrees(biomeConfig.slopeRockThreshold)
      : this._slopeToDegrees(palette.slopeRockStart ?? 35);
    var rockEnd = this._slopeToDegrees(palette.slopeRockEnd ?? (biomeConfig?.slopeRockThreshold != null ? biomeConfig.slopeRockThreshold + 0.35 : 55));
    if (slope > rockStart) {
      var rock = this.palette.rock || DEFAULT_PALETTE.rock;
      var blend = this._smoothstep(rockStart, rockEnd, slope);
      for (var c = 0; c < 3; c++) result[c] += (rock[c] - result[c]) * blend;
    }
    if (this.water.enabled && height < this.getWaterLevel()) {
      var depthColor = this.water.depthColor || [0.025, 0.12, 0.2, 1];
      var depthRange = Math.max(0.001, this.water.depthRange ?? Math.abs(this.heightScale) * 0.25);
      var blend = this._smoothstep(this.waterLevel, this.waterLevel - depthRange, height);
      for (var c = 0; c < 3; c++) result[c] += (depthColor[c] - result[c]) * blend;
    }
    var variation = 0.96 + this.noise.hash(Math.floor(x * 13.7), Math.floor(z * 13.7)) * 0.08;
    for (var c = 0; c < 3; c++) result[c] *= variation;
    return result;
  }
  _getSegments(level) {
    return Math.max(1, Math.floor(this.lodSegments[level] ?? this.segmentSize / Math.pow(2, level)));
  }
  _stitchEdgesFromNeighbors(chunkX, chunkZ, level) {
    var edges = {}, edgeSegments = {};
    for (var [name, dx, dz] of [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]]) {
      var neighbor = this.chunks.get((chunkX + dx) + ":" + (chunkZ + dz));
      if (neighbor && neighbor.lodLevel > level) {
        edges[name] = true;
        edgeSegments[name] = neighbor.segments;
      }
    }
    return { edges, edgeSegments };
  }
  generateChunk(chunkX=0, chunkZ=0, lodLevel=0, stitching=null) {
    var key = chunkX + ":" + chunkZ;
    var level = Math.max(0, Math.floor(lodLevel));
    var segments = this._getSegments(level);
    var neighborStitch = stitching || this._stitchEdgesFromNeighbors(chunkX, chunkZ, level);
    var stitchEdges = neighborStitch.stitchEdges || neighborStitch.edges || {};
    var edgeSegments = neighborStitch.edgeSegments || {};
    var stitchSignature = JSON.stringify([stitchEdges, edgeSegments]);
    var cached = this.chunks.get(key);
    if (cached && cached.lodLevel === level && cached.segments === segments && cached.stitchSignature === stitchSignature) return cached;
    if (cached?.mesh) cached.mesh.dispose();
    var positions = [], normals = [], uv = [], indices = [], colors = [];
    var originX = chunkX * this.chunkSize, originZ = chunkZ * this.chunkSize;
    var spacing = this.chunkSize / segments;
    for (var z = 0; z <= segments; z++) {
      for (var x = 0; x <= segments; x++) {
        var worldX = originX + (x / segments) * this.chunkSize;
        var worldZ = originZ + (z / segments) * this.chunkSize;
        if (z === 0 && stitchEdges.north) {
          var edgeSpacingX = this.chunkSize / Math.max(1, edgeSegments.north || segments);
          worldX = Math.round(worldX / edgeSpacingX) * edgeSpacingX;
        } else if (z === segments && stitchEdges.south) {
          var edgeSpacingX = this.chunkSize / Math.max(1, edgeSegments.south || segments);
          worldX = Math.round(worldX / edgeSpacingX) * edgeSpacingX;
        }
        if (x === 0 && stitchEdges.west) {
          var edgeSpacingZ = this.chunkSize / Math.max(1, edgeSegments.west || segments);
          worldZ = Math.round(worldZ / edgeSpacingZ) * edgeSpacingZ;
        } else if (x === segments && stitchEdges.east) {
          var edgeSpacingZ = this.chunkSize / Math.max(1, edgeSegments.east || segments);
          worldZ = Math.round(worldZ / edgeSpacingZ) * edgeSpacingZ;
        }
        var y = this.getHeight(worldX, worldZ);
        positions.push(worldX, y, worldZ);
        uv.push(x / segments, z / segments);
        var normal = this.getSurfaceNormal(worldX, worldZ, spacing);
        normals.push(normal[0], normal[1], normal[2]);
        var color = this._featureColor(this.getBiome(worldX, worldZ), y, normal, worldX, worldZ);
        colors.push(color[0], color[1], color[2], color[3]);
      }
    }
    var row = segments + 1;
    for (var z = 0; z < segments; z++) for (var x = 0; x < segments; x++) {
      var i = z * row + x;
      indices.push(i, i + row, i + 1, i + 1, i + row, i + row + 1);
    }
    var features = [];
    var customRules = this._customSpawnRules();
    var step = Math.max(1, Math.round(4 / this.spawnScale));
    for (var fz = 0; fz < segments; fz += step) for (var fx = 0; fx < segments; fx += step) {
      var worldX = originX + (fx / segments) * this.chunkSize;
      var worldZ = originZ + (fz / segments) * this.chunkSize;
      var y = this.getHeight(worldX, worldZ);
      var biome = this.getBiome(worldX, worldZ);
      var slope = this.getSlopeAngle(worldX, worldZ);
      var feature = this.featureGenerator ? this.featureGenerator(worldX, y, worldZ, biome) : null;
      if (feature && this._spawnAllows(feature.biome || biome, worldX, worldZ, slope)) {
        features.push({ ...feature, x: feature.x ?? worldX, y: feature.y ?? y, z: feature.z ?? worldZ, biome: feature.biome || biome, slope });
      } else if (customRules) {
        for (var rule of customRules) {
          if (!rule || rule.enabled === false) continue;
          var ruleBiomes = rule.biomes || (rule.biome != null ? [rule.biome] : null);
          if (ruleBiomes && !ruleBiomes.includes(biome)) continue;
              if (rule.minHeight != null && y < rule.minHeight) continue;
              if (rule.maxHeight != null && y > rule.maxHeight) continue;
              if (rule.minSlope != null && slope < this._slopeToDegrees(rule.minSlope)) continue;
              if (rule.maxSlope != null && slope > this._slopeToDegrees(rule.maxSlope)) continue;
          if (typeof rule.where === "function" && rule.where(worldX, y, worldZ, biome, slope) === false) continue;
          var type = rule.type || "prop";
          var probability = Math.max(0, Math.min(1, (rule.probability ?? rule.density ?? 1) * (this.spawnDensity[type] ?? 1)));
          if (this.noise.hash(Math.floor(worldX) + type.length * 17, Math.floor(worldZ) + type.length * 31) < probability) {
            features.push({ type, x: worldX, y, z: worldZ, biome, slope });
          }
        }
      } else if (!feature && this._spawnAllows(biome, worldX, worldZ, slope) && biome === "grass" && this.noise.hash(Math.floor(worldX), Math.floor(worldZ)) > 0.985) {
        features.push({ type: "tree", x: worldX, y, z: worldZ, biome, slope });
      } else if (!feature && this._spawnAllows(biome, worldX, worldZ, slope) && biome === "water" && this.noise.hash(Math.floor(worldX + 17), Math.floor(worldZ + 31)) > 0.994) {
        features.push({ type: "river", x: worldX, y, z: worldZ, biome, slope });
      }
    }
    var featureBatches = {};
    for (var feature of features) (featureBatches[feature.type] ||= []).push(feature);
    var chunk = {
      key, chunkX, chunkZ, originX, originZ, lodLevel: level, segments, stitchEdges, edgeSegments,
      stitchSignature, positions, normals, uv, colors, indices, features, featureBatches,
      geometry: { positions, normals, uv, colors, indices }
    };
    this.chunks.set(key, chunk);
    return chunk;
  }
  generate(chunkX=0, chunkZ=0, lodLevel=0) { return this.generateChunk(chunkX, chunkZ, lodLevel).geometry; }
  generateGrid(chunkX=0, chunkZ=0, lodLevel=0) { return this.generateChunk(chunkX, chunkZ, lodLevel).geometry; }
  generateChunkMesh(gameLib, scene, chunkX = 0, chunkZ = 0, options = {}) {
    options ||= {};
    if (options && typeof options.ensureProgram === "function") options = { material: options };
    if (!gameLib || typeof gameLib.addObject !== "function") {
      throw new GameLibCore.Error("ProceduralTerrain.generateChunkMesh requires a GameLib instance.");
    }
    this.gameLib = gameLib;
  
    var material = options.material || this.getMaterial(this.getBiome((chunkX + 0.5) * this.chunkSize, (chunkZ + 0.5) * this.chunkSize));
    if (material && typeof material.ensureProgram !== "function") {
      if (options.material) throw new GameLibCore.Error("ProceduralTerrain.generateChunkMesh options.material must be a Material.");
      material = null;
    }
    if (!material) material = this._getDefaultMaterial(gameLib);
  
    var lodLevel = options.lodLevel ?? 0;
    var key = chunkX + ":" + chunkZ;
    var cached = this.chunks.get(key);
    var prevMesh = (cached && cached.mesh) || (this.streamedChunks.get(key)?.mesh) || null;
  
    var stitching = options.stitchEdges || options.edges
      ? options
      : cached && cached.lodLevel === Math.max(0, Math.floor(lodLevel))
        ? { stitchEdges: cached.stitchEdges, edgeSegments: cached.edgeSegments }
        : null;
  
    var chunk = this.generateChunk(chunkX, chunkZ, lodLevel, stitching);
    if (prevMesh) {
      gameLib.removeObject(prevMesh);
      if (typeof prevMesh.dispose === "function") prevMesh.dispose();
    }
    if (chunk.mesh && chunk.mesh !== prevMesh) {
      gameLib.removeObject(chunk.mesh);
      if (typeof chunk.mesh.dispose === "function") chunk.mesh.dispose();
    }
  
    var mesh = new Mesh(gameLib, scene, chunk.geometry, material);
    mesh.terrainChunk = chunk;
    mesh.onDispose = () => {
      if (chunk.mesh === mesh) chunk.mesh = null;
      var s = this.streamedChunks.get(key);
      if (s && s.mesh === mesh) s.mesh = null;
    };
    gameLib.addObject(mesh);
    chunk.mesh = mesh;
  
    var streamed = this.streamedChunks.get(key);
    if (streamed) streamed.mesh = mesh;
  
    if (this.water.enabled) this.createWaterMesh(gameLib, scene, options.waterMaterial);
    return mesh;
  }
  createFeatureMeshes(gameLib, scene, chunk, prototypes) {
    if (!gameLib || typeof gameLib.addObject !== "function") throw new GameLibCore.Error("ProceduralTerrain.createFeatureMeshes requires a GameLib instance.");
    var meshes = [];
    for (var [type, features] of Object.entries(chunk.featureBatches || {})) {
      var prototype = prototypes[type];
      if (!prototype) continue;
      var template = prototype.geometry;
      if (!template || !template.positions || !template.normals || !template.indices || typeof prototype.material?.ensureProgram !== "function") {
        throw new GameLibCore.Error(`Feature prototype "${type}" requires positions, normals, indices, and a material.`);
      }
      var positions = [], normals = [], uv = [], colors = [], indices = [];
      var hasColors = Boolean(template.colors);
      for (var feature of features) {
        var vertexOffset = positions.length / 3;
        var featurePosition = [feature.x || 0, feature.y || 0, feature.z || 0];
        for (var i = 0; i < template.positions.length; i += 3) {
          positions.push(
            template.positions[i] + featurePosition[0],
            template.positions[i + 1] + featurePosition[1],
            template.positions[i + 2] + featurePosition[2]
          );
        }
        normals.push(...template.normals);
        if (template.uv) uv.push(...template.uv);
        else for (var i = 0; i < template.positions.length / 3; i++) uv.push(0, 0);
        if (template.colors) colors.push(...template.colors);
        else if (hasColors) for (var i = 0; i < template.positions.length / 3; i++) colors.push(1, 1, 1, 1);
        for (var index of template.indices) indices.push(index + vertexOffset);
      }
      if (positions.length / 3 > 65535) throw new GameLibCore.Error(`Feature batch "${type}" exceeds the 16-bit mesh index limit.`);
      var geometry = { positions, normals, uv, indices };
      if (hasColors) geometry.colors = colors;
      var mesh = new Mesh(gameLib, scene, geometry, prototype.material);
      gameLib.addObject(mesh);
      meshes.push(mesh);
    }
    return meshes;
  }
  createChunkMesh(gameLib, scene, chunkX=0, chunkZ=0, material, lodLevel=0) {
    return this.generateChunkMesh(gameLib, scene, chunkX, chunkZ, { material, lodLevel });
  }
  _getDefaultMaterial(gameLib) {
    var material = this.defaultMaterials.get(gameLib);
    if (!material) {
      material = new Material(gameLib);
      this.defaultMaterials.set(gameLib, material);
    }
    return material;
  }
  createWaterMesh(gameLib, scene, material=null) {
    if (!this.water.enabled) return null;
    if (!gameLib || typeof gameLib.addObject !== "function") throw new GameLibCore.Error("ProceduralTerrain.createWaterMesh requires a GameLib instance.");
    var existing = this.waterMeshes.get(gameLib);
    if (existing && !existing._disposed && existing.scene === scene) return existing;
    if (existing && !existing._disposed) existing.dispose();
    var waterMaterial = material || this.water.material || this._getDefaultMaterial(gameLib);
    if (typeof waterMaterial.ensureProgram !== "function") throw new GameLibCore.Error("ProceduralTerrain.createWaterMesh requires a Material.");
    var size = Math.max(1, this.water.size ?? this.chunkSize * 8);
    var half = size / 2;
    var color = this._getWaterColor();
    var rgba = [color[0] ?? 0.08, color[1] ?? 0.26, color[2] ?? 0.42, color[3] ?? 1];
    var geometry = {
      positions: [-half, 0, -half, -half, 0, half, half, 0, -half, half, 0, half],
      normals: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
      uv: [0, 0, 0, 1, 1, 0, 1, 1],
      colors: [...rgba, ...rgba, ...rgba, ...rgba],
      indices: [0, 1, 2, 2, 1, 3]
    };
    var mesh = new Mesh(gameLib, scene, geometry, waterMaterial);
    mesh.transform.position.y = this.getWaterLevel();
    mesh.update = camera => {
      if (camera?.transform?.position) {
        mesh.transform.position.x = camera.transform.position.x;
        mesh.transform.position.z = camera.transform.position.z;
      }
    };
    mesh.onDispose = () => { if (this.waterMeshes.get(gameLib) === mesh) this.waterMeshes.delete(gameLib); };
    gameLib.addObject(mesh);
    this.waterMeshes.set(gameLib, mesh);
    return mesh;
  }
  updateChunks(centerX, centerZ, radius=1) {
    var centerChunkX = Math.floor(centerX / this.chunkSize), centerChunkZ = Math.floor(centerZ / this.chunkSize);
    var desired = new Map();
    for (var z = centerChunkZ - radius; z <= centerChunkZ + radius; z++) for (var x = centerChunkX - radius; x <= centerChunkX + radius; x++) {
      var chunkCenterX = (x + 0.5) * this.chunkSize, chunkCenterZ = (z + 0.5) * this.chunkSize;
      var level = this.getLODLevel(Math.hypot(centerX - chunkCenterX, centerZ - chunkCenterZ));
      desired.set(x + ":" + z, { x, z, level });
    }
    var changed = true;
    while (changed) {
      changed = false;
      for (var entry of desired.values()) {
        for (var [dx, dz] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
          var neighbor = desired.get((entry.x + dx) + ":" + (entry.z + dz));
          if (!neighbor) continue;
          if (entry.level > neighbor.level + 1) { entry.level = neighbor.level + 1; changed = true; }
          if (neighbor.level > entry.level + 1) { neighbor.level = entry.level + 1; changed = true; }
        }
      }
    }
    var chunks = [];
    for (var entry of desired.values()) {
      var stitchEdges = {}, edgeSegments = {};
      for (var [name, dx, dz] of [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]]) {
        var neighbor = desired.get((entry.x + dx) + ":" + (entry.z + dz));
        if (neighbor && neighbor.level > entry.level) {
          stitchEdges[name] = true;
          edgeSegments[name] = this._getSegments(neighbor.level);
        }
      }
      chunks.push(this.generateChunk(entry.x, entry.z, entry.level, { stitchEdges, edgeSegments }));
    }
    return chunks;
  }
  stream(gameLib, scene, position, radius=1) {
    var x = position && Number(position.x), z = position && Number(position.z);
    if (!gameLib || typeof gameLib.addObject !== "function") throw new GameLibCore.Error("ProceduralTerrain.stream requires a GameLib instance.");
    if (!Number.isFinite(x) || !Number.isFinite(z)) throw new GameLibCore.Error("ProceduralTerrain.stream position must contain finite x and z values.");
    if (!Number.isInteger(radius) || radius < 0) throw new GameLibCore.Error("ProceduralTerrain.stream radius must be a non-negative integer.");
    var chunks = this.updateChunks(x, z, radius);
    var activeKeys = new Set(chunks.map(chunk => chunk.key));
    for (var chunk of chunks) {
      if (chunk.mesh && (chunk.mesh._disposed || chunk.mesh.scene !== scene)) chunk.mesh.dispose();
      if (!chunk.mesh) this.generateChunkMesh(gameLib, scene, chunk.chunkX, chunk.chunkZ, { lodLevel: chunk.lodLevel });
      this.streamedChunks.set(chunk.key, chunk);
    }
    for (var key of this.streamedChunks.keys()) {
      if (!activeKeys.has(key)) this.unloadChunk(...key.split(":").map(Number));
    }
    return chunks.map(chunk => chunk.mesh);
  }
  unloadChunk(chunkX, chunkZ) {
    var key = chunkX + ":" + chunkZ;
    var chunk = this.chunks.get(key);
    var streamed = this.streamedChunks.get(key);
    var mesh = (chunk && chunk.mesh) || (streamed && streamed.mesh) || null;
    if (mesh) {
      if (mesh.gameLib && typeof mesh.gameLib.removeObject === "function") {
        mesh.gameLib.removeObject(mesh);
      } else if (this.gameLib && typeof this.gameLib.removeObject === "function") {
        this.gameLib.removeObject(mesh);
      }
      if (typeof mesh.dispose === "function") mesh.dispose();
    }
    if (chunk) chunk.mesh = null;
    if (streamed) streamed.mesh = null;
    this.chunks.delete(key);
    this.streamedChunks.delete(key);
    return chunk || streamed || null;
  }
}
class LandscapeGenerator extends ProceduralTerrain {}
export { ProceduralTerrain, LandscapeGenerator }
