import { GameLibError } from "../../Core/Error.js"
import { ProceduralNoise } from "../../Core/ProceduralNoise.js"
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
  constructor(options = {}) {
    this.seed = options.seed ?? 0;

    // Unified worldScale enlarges mountains horizontally (wider/longer) AND vertically (taller) together
    this.worldScale = Math.max(0.05, Number(options.worldScale ?? 2.5));

    // Larger default feature wavelength & elevation so worlds feel expansive out of the box
    this.scale = options.scale ?? 0.015;
    this.heightScale = options.heightScale ?? 18;
    this.octaves = options.octaves ?? 5;
    this.smoothness = Math.max(0, Math.min(1, Number(options.smoothness ?? 0.35)));

    this.chunkSize = options.chunkSize ?? 32;
    this.segmentSize = options.segmentSize ?? options.segments ?? 32;
    this.lodSegments = options.lodLevels || options.lodSegments || [
      Math.max(this.segmentSize, 32),
      this.segmentSize,
      Math.max(1, Math.floor(this.segmentSize / 2)),
      Math.max(1, Math.floor(this.segmentSize / 4))
    ];
    this.lodLevels = this.lodSegments;
    this.lodDistances = options.lodDistances || (
      options.lodLevels
        ? this._defaultLODDistances(this.lodLevels.length)
        : [this.chunkSize * 2, this.chunkSize * 4, this.chunkSize * 6]
    );

    this.landscape = options.landscape || options.biome || "terrain";
    this.noise = options.noise || new ProceduralNoise(this.seed);

    // Built-in feature placer rules + optional custom function override
    this.featureRules = Array.isArray(options.featureRules)
      ? [...options.featureRules]
      : (Array.isArray(options.features) ? [...options.features] : []);
    this.featureGenerator = typeof options.featureGenerator === "function"
      ? options.featureGenerator
      : (typeof options.features === "function" ? options.features : null);
    this.featureDensity = Math.max(0, Math.min(1, Number(options.featureDensity ?? 0.35)));
    this.featureJitter = Number.isFinite(options.featureJitter) ? Number(options.featureJitter) : 1.75;

    this.materials = options.materials || options.biomeMaterials || {};
    this.palette = options.palette || options.biomePalette || {};
    this.elevationThresholds = options.elevationThresholds || options.biomeThresholds || {};
    this.waterLevel = options.waterLevel ?? options.water?.level ?? -1.5;
    this.water = { enabled: false, level: this.waterLevel, color: DEFAULT_PALETTE.water, ...(options.water || {}) };

    this.noiseMode = options.noiseMode || options.terrainMode || "fbm";
    this.domainWarp = options.domainWarp || false;
    this.terrace = options.terrace ?? options.terracing ?? false;
    this.macroBasin = options.macroBasin || options.basinMasking || false;

    this.spawnRules = options.spawnRules ?? options.spawns ?? null;
    this.spawnDensity = { ...(options.spawnDensity || {}) };
    this.spawnScale = options.spawnScale ?? options.featureScale ?? 0.75;
    this.spawnLocations = options.spawnLocations || options.spawnWhere || null;

    this.chunks = new Map();
    this.waterMeshes = new Map();
    this.defaultMaterials = new Map();
    this.streamedChunks = new Map();

    // Inside constructor(options = {})
    this.ridgeMix = Math.max(0, Math.min(1, Number(options.ridgeMix ?? 0)));
    this.offsetY = Number(options.offsetY ?? 0);
    this.islandRadius = Math.max(0, Number(options.islandRadius ?? 0));
    this.minHeight = options.minHeight ?? options.floorClamp ?? -Infinity;
    this.maxHeight = options.maxHeight ?? options.capClamp ?? Infinity;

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
    this.multiBiome = Boolean(options.multiBiome);
    // Much larger default biome regions (~3x wider than 0.0022)
    this.biomeScale = options.biomeScale ?? 0.0008;
    this.biomeBlend = options.biomeBlend ?? 0.16;
    this.activeBiomes = options.activeBiomes || null;

    if (options.featureGeneratorSource != null) {
      this.featureGenerator = new Function("return (" + options.featureGeneratorSource + ")")();
    }

    for (const [name, config] of this.biomeRegistry.entries()) {
      if (typeof config.heightFnSource === "string" && typeof config.heightFn !== "function") {
        try {
          config.heightFn = new Function("return (" + config.heightFnSource + ")")();
        } catch (e) {
          throw new GameLibError(`Failed to compile heightFn for biome "${name}": ${e.message}`);
        }
      }
      if (config.conditions && typeof config.conditions.whereSource === "string" && typeof config.conditions.where !== "function") {
        try {
          config.conditions.where = new Function("return (" + config.conditions.whereSource + ")")();
        } catch (e) {
          throw new GameLibError(`Failed to compile conditions.where for biome "${name}": ${e.message}`);
        }
      }
    }
  }

  // Simplified high-level preset factory for quick setup
  static createWorld(options = {}) {
    return new ProceduralTerrain({
      worldScale: 2.5,
      scale: 0.015,
      heightScale: 18,
      smoothness: 0.35,
      biomeScale: 0.0008,
      ...options
    });
  }

  configure(options = {}) {
    var previousLandscape = this.landscape;
    if (options.seed != null) { this.seed = options.seed; this.noise = options.noise || new ProceduralNoise(this.seed); }
    if (options.noise != null) this.noise = options.noise;
    if (options.worldScale != null) this.worldScale = Math.max(0.05, Number(options.worldScale));
    if (options.scale != null) this.scale = options.scale;
    if (options.heightScale != null) this.heightScale = options.heightScale;
    if (options.octaves != null) this.octaves = options.octaves;
    if (options.smoothness != null) this.smoothness = Math.max(0, Math.min(1, Number(options.smoothness)));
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
    if (options.featureRules != null) this.featureRules = [...options.featureRules];
    if (options.featureDensity != null) this.featureDensity = Math.max(0, Math.min(1, Number(options.featureDensity)));
    if (options.featureJitter != null) this.featureJitter = Number(options.featureJitter);
    if (options.featureGenerator != null) this.featureGenerator = options.featureGenerator;
    if (options.features != null) {
      if (Array.isArray(options.features)) this.featureRules = [...options.features];
      else if (typeof options.features === "function") this.featureGenerator = options.features;
    }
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
    if (options.multiBiome != null) this.multiBiome = Boolean(options.multiBiome);
    if (options.biomeScale != null) this.biomeScale = Number(options.biomeScale);
    if (options.biomeBlend != null) this.biomeBlend = Number(options.biomeBlend);
    if (options.activeBiomes != null) this.activeBiomes = options.activeBiomes;
    if (options.featureGeneratorSource != null) {
      this.featureGenerator = new Function("return (" + options.featureGeneratorSource + ")")();
    }

    this.clearChunks();
    if (this.landscape !== previousLandscape || options.water != null || options.waterLevel != null) this._disposeWaterMeshes();
    if (this.landscape !== previousLandscape) this._paletteCache = null;
    return this;
  }

  // Simplified outward-facing helpers
  setWorldScale(worldScale) {
    this.worldScale = Math.max(0.05, Number(worldScale) || 1);
    this.clearChunks();
    return this;
  }

  setBiomeScale(biomeScale) {
    this.biomeScale = Math.max(0.00001, Number(biomeScale) || 0.0008);
    this.clearChunks();
    return this;
  }

  setSmoothness(smoothness) {
    this.smoothness = Math.max(0, Math.min(1, Number(smoothness) || 0));
    this.clearChunks();
    return this;
  }

  setTerracing(terrace = true) {
    this.terrace = terrace;
    this.clearChunks();
    return this;
  }

  addBiome(name, config = {}) {
    if (config.conditions && this.multiBiome === false) this.multiBiome = true;
    return this.registerBiome(name, config);
  }

  addFeature(ruleOrType, options = {}) {
    const rule = typeof ruleOrType === "string"
      ? { type: ruleOrType, ...options }
      : { ...ruleOrType };
    if (!rule.type) throw new GameLibError("ProceduralTerrain.addFeature requires a feature 'type'.");
    this.featureRules.push(rule);
    this.clearChunks();
    return this;
  }

  clearFeatures() {
    this.featureRules = [];
    this.featureGenerator = null;
    this.clearChunks();
    return this;
  }

  registerBiome(name, config = {}) {
    const existing = this.biomeRegistry.get(name) || {};
    const entry = {
      ...existing,
      ...config,
      name,
      conditions: config.conditions || existing.conditions || null,
      heightFn: typeof config.heightFn === "function" ? config.heightFn : existing.heightFn || null,
      heightFnSource: typeof config.heightFn === "function"
        ? config.heightFn.toString()
        : (config.heightFnSource || existing.heightFnSource || null),
      heightScale: Number.isFinite(config.heightScale) ? config.heightScale : (existing.heightScale ?? this.heightScale),
      octaves: Number.isFinite(config.octaves) ? config.octaves : (existing.octaves ?? this.octaves),
      scale: Number.isFinite(config.scale) ? config.scale : (existing.scale ?? this.scale),
      waterLevel: Number.isFinite(config.waterLevel) ? config.waterLevel : (existing.waterLevel ?? this.waterLevel),
      palette: config.palette || existing.palette || this.palette,
      elevationThresholds: config.elevationThresholds || existing.elevationThresholds || this.elevationThresholds,
      propDensity: Number.isFinite(config.propDensity) ? config.propDensity : (existing.propDensity ?? 0),
      propStyle: config.propStyle || existing.propStyle || "tree"
    };
    this.biomeRegistry.set(name, entry);
    this._paletteCache = null;
    return this;
  }

  _serializeWorkerConfig() {
    const builtInPresets = new Set(["terrain", "mountains", "plains", "desert", "hills", "archipelago"]);
    const serializedBiomes = {};
    const customBiomeKeys = [];

    if (this.biomeRegistry instanceof Map) {
      for (const [key, b] of this.biomeRegistry.entries()) {
        if (!builtInPresets.has(key) || b.conditions || b.palette || b.heightFn || b.heightFnSource) {
          customBiomeKeys.push(key);
        }
        serializedBiomes[key] = {
          ...b,
          name: key,
          heightFnSource: b.heightFnSource || (typeof b.heightFn === "function" ? b.heightFn.toString() : null),
          conditions: b.conditions
            ? {
                ...b.conditions,
                whereSource: b.conditions.whereSource || (typeof b.conditions.where === "function" ? b.conditions.where.toString() : null)
              }
            : null,
          heightScale: b.heightScale ?? this.heightScale,
          octaves: b.octaves ?? this.octaves,
          scale: b.scale ?? this.scale,
          waterLevel: b.waterLevel ?? this.waterLevel,
          terrace: b.terrace ?? this.terrace,
          domainWarp: b.domainWarp ?? this.domainWarp,
          noiseMode: b.noiseMode ?? this.noiseMode,
          macroBasin: b.macroBasin ?? this.macroBasin,
          ridgeMix: b.ridgeMix ?? this.ridgeMix,
          offsetY: b.offsetY ?? this.offsetY,
          palette: b.palette,
          elevationThresholds: b.elevationThresholds
        };
      }
    }

    return {
      seed: this.seed,
      worldScale: this.worldScale,
      scale: this.scale,
      heightScale: this.heightScale,
      octaves: this.octaves,
      smoothness: this.smoothness,
      chunkSize: this.chunkSize,
      segmentSize: this.segmentSize,
      lodDistances: this.lodDistances,
      lodSegments: this.lodSegments,
      lodLevels: this.lodLevels,
      landscape: this.landscape,
      multiBiome: Boolean(this.multiBiome),
      biomeScale: this.biomeScale,
      biomeBlend: this.biomeBlend,
      activeBiomes: this.activeBiomes || (customBiomeKeys.length > 0 ? customBiomeKeys : null),
      waterLevel: this.waterLevel,
      water: {
        enabled: this.water.enabled,
        level: this.water.level,
        color: this.water.color,
        depthColor: this.water.depthColor,
        depthRange: this.water.depthRange
      },
      noiseMode: this.noiseMode,
      domainWarp: this.domainWarp,
      terrace: this.terrace,
      macroBasin: this.macroBasin,
      palette: this.palette,
      elevationThresholds: this.elevationThresholds,
      featureRules: this.featureRules.map(r => {
        const { where, ...rest } = r;
        return rest;
      }),
      featureDensity: this.featureDensity,
      featureJitter: this.featureJitter,
      spawnRules: typeof this.spawnRules === "function" ? null : this.spawnRules,
      spawnDensity: this.spawnDensity,
      spawnScale: this.spawnScale,
      spawnLocations: typeof this.spawnLocations === "function" ? null : this.spawnLocations,
      featureGeneratorSource: typeof this.featureGenerator === "function" ? this.featureGenerator.toString() : null,
      heightFnSource: typeof this.heightFn === "function" ? this.heightFn.toString() : null,
      biomes: serializedBiomes
    };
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
  setWater(options = {}) {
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
  setLODOptions(options = {}) {
    this.lodDistances = options.distances ?? this.lodDistances;
    this.lodSegments = options.levels ?? options.segments ?? this.lodSegments;
    this.lodLevels = this.lodSegments;
    if ((options.levels != null || options.segments != null) && options.distances == null) {
      this.lodDistances = this._defaultLODDistances(this.lodLevels.length);
    }
    this.clearChunks();
    return this;
  }

  clearChunks(gameLib = this.gameLib) {
    for (var chunk of this.chunks.values()) {
      if (chunk.mesh) {
        if (gameLib && typeof gameLib.removeObject === "function") gameLib.removeObject(chunk.mesh);
        if (typeof chunk.mesh.dispose === "function") chunk.mesh.dispose();
      }
    }
    for (var streamed of this.streamedChunks.values()) {
      if (streamed.mesh) {
        if (gameLib && typeof gameLib.removeObject === "function") gameLib.removeObject(streamed.mesh);
        if (typeof streamed.mesh.dispose === "function") streamed.mesh.dispose();
      }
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
    return Array.from({ length: Math.max(0, levelCount - 1) }, (_, index) => this.chunkSize * 2 * (index + 1));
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

  _sampleFbm(x, z, octaves = this.octaves) {
    if (typeof this.noise.fbm2D === "function") return this.noise.fbm2D(x, z, octaves);
    return this.noise.fbm(x, z, octaves);
  }

  _smoothstep(a, b, value) {
    var t = Math.max(0, Math.min(1, (value - a) / (b - a || 1)));
    return t * t * (3 - 2 * t);
  }

  // Built-in smooth terracing curve (flat plateaus + smooth cliff risers, zero stair-step tearing)
  _applyTerracing(height, terraceConfig, referenceAmp) {
    if (!terraceConfig) return height;
    const opts = typeof terraceConfig === "object"
      ? terraceConfig
      : (typeof terraceConfig === "number" ? { steps: terraceConfig } : {});
    if (opts.enabled === false) return height;

    const minH = opts.minHeight ?? -Infinity;
    const maxH = opts.maxHeight ?? Infinity;
    if (height < minH || height > maxH) return height;

    const steps = Math.max(1, opts.steps ?? 8);
    const step = Math.max(0.1, opts.step ?? ((Math.max(1, Math.abs(referenceAmp)) * 2) / steps));
    const strength = Math.max(0, Math.min(1, opts.strength ?? 0.88));
    const riserSharpness = Math.max(0.05, Math.min(1, opts.sharpness ?? 0.45));

    const scaled = height / step;
    const baseStep = Math.floor(scaled);
    const frac = scaled - baseStep;
    const halfBand = riserSharpness * 0.5;
    const t = Math.max(0, Math.min(1, (frac - (0.5 - halfBand)) / (riserSharpness || 0.001)));
    const riser = t * t * (3 - 2 * t);
    const terraced = (baseStep + riser) * step;

    return height + (terraced - height) * strength;
  }

  _evaluateBiomeHeight(biomeName, biomeConfig, x, z) {
    const ws = this.worldScale;
    const baseHeightScale = (biomeConfig?.heightScale ?? this.heightScale) * ws;
    const octaves = biomeConfig?.octaves ?? this.octaves;
  
    const minH = (biomeConfig?.minHeight ?? this.minHeight) * ws;
    const maxH = (biomeConfig?.maxHeight ?? this.maxHeight) * ws;
    const clampHeight = (val) => Math.max(minH, Math.min(maxH, val));
  
    if (typeof biomeConfig?.heightFn === "function") {
      const customHeight = biomeConfig.heightFn(x / ws, z / ws, this.noise, baseHeightScale, octaves);
      if (!Number.isFinite(customHeight)) {
        throw new GameLibError(`Biome "${biomeName}" heightFn must return a finite number.`);
      }
      let h = customHeight + (biomeConfig?.offsetY ?? this.offsetY) * ws;
      const terraceCfg = biomeConfig?.terrace ?? this.terrace;
      if (terraceCfg) h = this._applyTerracing(h, terraceCfg, baseHeightScale);
      return clampHeight(h);
    }
  
    const scale = (biomeConfig?.scale ?? this.scale) / ws;
    let sampleX = x * scale;
    let sampleZ = z * scale;
  
    const warp = biomeConfig?.domainWarp ?? this.domainWarp;
    if (warp && warp.enabled !== false) {
      const warpOptions = typeof warp === "number" ? { amplitude: warp } : warp;
      const amplitude = warpOptions.amplitude ?? warpOptions.strength ?? 1;
      const frequency = (warpOptions.frequency ?? 0.015) / ws;
      sampleX += (this._sampleFbm(x * frequency + 11.1, z * frequency + 22.2, 2) - 0.5) * amplitude;
      sampleZ += (this._sampleFbm(x * frequency + 33.3, z * frequency + 44.4, 2) - 0.5) * amplitude;
    }
  
    const mode = biomeConfig?.noiseMode ?? this.noiseMode;
    const ridgeMix = Math.max(0, Math.min(1, Number(biomeConfig?.ridgeMix ?? this.ridgeMix ?? 0)));
  
    let height;
    if (ridgeMix > 0) {
      const base = this._sampleFbm(sampleX, sampleZ, octaves);
      const ridgeRaw = 1 - Math.abs(this._sampleFbm(sampleX * 1.4 + 19.1, sampleZ * 1.4 + 47.3, Math.max(1, octaves - 1)) * 2 - 1);
      const mixed = (base * 2 - 1) * (1 - ridgeMix) + (Math.pow(Math.max(0, ridgeRaw), 1.8) * 2 - 0.7) * ridgeMix;
      height = mixed * baseHeightScale;
    } else {
      const broad = mode === "ridged" && typeof this.noise.ridged2D === "function"
        ? this.noise.ridged2D(sampleX, sampleZ, octaves)
        : this._sampleFbm(sampleX, sampleZ, octaves);
      const heightShape = HEIGHT_SHAPES[biomeConfig?.heightShape] || HEIGHT_SHAPES.terrain;
      height = heightShape(broad) * baseHeightScale;
    }
  
    height += (biomeConfig?.offsetY ?? this.offsetY) * ws;
  
    const terrace = biomeConfig?.terrace ?? (this.terrace || mode === "terraced" || mode === "terrace");
    if (terrace) {
      height = this._applyTerracing(height, terrace, baseHeightScale);
    }
  
    const basin = biomeConfig?.macroBasin ?? (this.macroBasin || mode === "archipelago");
    if (basin) {
      const basinOptions = typeof basin === "object" ? basin : {};
      const frequency = basinOptions.frequency ?? scale * 0.25;
      const threshold = basinOptions.threshold ?? 0.38;
      const falloff = basinOptions.falloff ?? 0.2;
      const mask = this._smoothstep(threshold - falloff, threshold + falloff, this._sampleFbm(x * frequency + 97.3, z * frequency + 59.1, 3));
      const seaLevel = basinOptions.seaLevel ?? this.getWaterLevel() - Math.max(1, Math.abs(baseHeightScale) * 0.2);
      height = seaLevel + (height - seaLevel) * mask;
    }
  
    const islandRadius = (biomeConfig?.islandRadius ?? this.islandRadius) * ws;
    if (islandRadius > 0) {
      const dist = Math.hypot(x, z);
      const mask = Math.max(0, Math.min(1, 1 - dist / islandRadius));
      const smooth = mask * mask * (3 - 2 * mask);
      const seaFloor = this.getWaterLevel() - 4 * ws;
      height = seaFloor + (height - seaFloor) * smooth;
    }
  
    return clampHeight(height);
  }

  _rawHeight(x, z) {
    if (!this.multiBiome) {
      return this._evaluateBiomeHeight(this.landscape, this.biomeRegistry.get(this.landscape), x, z);
    }
    const weights = this.getBiomeWeights(x, z);
    let blendedHeight = 0;
    for (const entry of weights) {
      blendedHeight += this._evaluateBiomeHeight(entry.name, entry.config, x, z) * entry.weight;
    }
    return blendedHeight;
  }

  getHeight(x, z) {
    const center = this._rawHeight(x, z);
    if (this.smoothness <= 0.001) return center;

    // 4-tap Gaussian filter scaled with worldScale to eliminate sharp jagged spikes
    const radius = Math.max(1.25, (this.chunkSize / Math.max(8, this.segmentSize)) * 1.35 * Math.sqrt(this.worldScale));
    const avg = (
      this._rawHeight(x - radius, z) +
      this._rawHeight(x + radius, z) +
      this._rawHeight(x, z - radius) +
      this._rawHeight(x, z + radius)
    ) * 0.25;
    return center + (avg - center) * (this.smoothness * 0.65);
  }

  // Smoothly interpolates height along LOD seam edges to prevent vertical sawtooth walls
  _sampleStitchedHeight(worldX, worldZ, x, z, segments, stitchEdges, edgeSegments) {
    if (z === 0 && stitchEdges.north) {
      const coarseSegs = Math.max(1, edgeSegments.north || segments);
      const t = (x / segments) * coarseSegs;
      const i0 = Math.floor(t);
      const i1 = Math.min(coarseSegs, i0 + 1);
      const frac = t - i0;
      const originX = worldX - (x / segments) * this.chunkSize;
      const h0 = this.getHeight(originX + (i0 / coarseSegs) * this.chunkSize, worldZ);
      const h1 = this.getHeight(originX + (i1 / coarseSegs) * this.chunkSize, worldZ);
      return h0 + (h1 - h0) * frac;
    }
    if (z === segments && stitchEdges.south) {
      const coarseSegs = Math.max(1, edgeSegments.south || segments);
      const t = (x / segments) * coarseSegs;
      const i0 = Math.floor(t);
      const i1 = Math.min(coarseSegs, i0 + 1);
      const frac = t - i0;
      const originX = worldX - (x / segments) * this.chunkSize;
      const h0 = this.getHeight(originX + (i0 / coarseSegs) * this.chunkSize, worldZ);
      const h1 = this.getHeight(originX + (i1 / coarseSegs) * this.chunkSize, worldZ);
      return h0 + (h1 - h0) * frac;
    }
    if (x === 0 && stitchEdges.west) {
      const coarseSegs = Math.max(1, edgeSegments.west || segments);
      const t = (z / segments) * coarseSegs;
      const i0 = Math.floor(t);
      const i1 = Math.min(coarseSegs, i0 + 1);
      const frac = t - i0;
      const originZ = worldZ - (z / segments) * this.chunkSize;
      const h0 = this.getHeight(worldX, originZ + (i0 / coarseSegs) * this.chunkSize);
      const h1 = this.getHeight(worldX, originZ + (i1 / coarseSegs) * this.chunkSize);
      return h0 + (h1 - h0) * frac;
    }
    if (x === segments && stitchEdges.east) {
      const coarseSegs = Math.max(1, edgeSegments.east || segments);
      const t = (z / segments) * coarseSegs;
      const i0 = Math.floor(t);
      const i1 = Math.min(coarseSegs, i0 + 1);
      const frac = t - i0;
      const originZ = worldZ - (z / segments) * this.chunkSize;
      const h0 = this.getHeight(worldX, originZ + (i0 / coarseSegs) * this.chunkSize);
      const h1 = this.getHeight(worldX, originZ + (i1 / coarseSegs) * this.chunkSize);
      return h0 + (h1 - h0) * frac;
    }
    return this.getHeight(worldX, worldZ);
  }

  getBiomeThresholds() {
    const ws = this.worldScale;
    const wl = this.getWaterLevel();
    return {
      water: this.elevationThresholds.water ?? wl,
      sand: this.elevationThresholds.sand ?? (wl + 1.2 * ws),
      rock: this.elevationThresholds.rock ?? (this.heightScale * ws * 0.42),
      snow: this.elevationThresholds.snow ?? (this.heightScale * ws * 0.65)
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

  getSurfaceNormal(x, z, spacing = this.chunkSize / this.segmentSize) {
    var s = Math.max(spacing, 0.75 * Math.sqrt(this.worldScale));
    var left = this.getHeight(x - s, z), right = this.getHeight(x + s, z);
    var back = this.getHeight(x, z - s), front = this.getHeight(x, z + s);
    var nx = left - right, ny = 2 * s, nz = back - front;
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

  _spawnAllows(biome, x, z, slope = 0) {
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
    var merged = [];
    if (Array.isArray(biomeRules)) merged.push(...biomeRules);
    if (Array.isArray(globalRules)) merged.push(...globalRules);
    if (Array.isArray(this.featureRules) && this.featureRules.length > 0) merged.push(...this.featureRules);
    return merged.length > 0 ? merged : null;
  }

  // Built-in declarative feature placer (used automatically unless overridden by featureGenerator)
  _placeBuiltInFeature(worldX, y, worldZ, regionalBiome, elevationBand, slope, activeRules) {
    if (!activeRules || activeRules.length === 0) return null;
    const ix = Math.floor(worldX);
    const iz = Math.floor(worldZ);

    const jitter = this.featureJitter;
    const jx = worldX + (this.noise.hash(ix + 11, iz + 23) - 0.5) * 2 * jitter;
    const jz = worldZ + (this.noise.hash(ix + 37, iz + 59) - 0.5) * 2 * jitter;
    const jy = this.getHeight(jx, jz);
    const jSlope = this.getSlopeAngle(jx, jz);
    const waterLevel = this.getWaterLevel();

    if (this.noise.hash(ix, iz) > this.featureDensity) return null;

    const candidates = [];
    let totalWeight = 0;

    for (const rule of activeRules) {
      if (!rule || rule.enabled === false) continue;
      const ruleBiomes = rule.biomes || (rule.biome != null ? [rule.biome] : null);
      if (ruleBiomes && !ruleBiomes.includes(elevationBand) && !ruleBiomes.includes(regionalBiome)) continue;

      const minWaterOffset = rule.minRelWater ?? (rule.allowUnderwater ? -Infinity : 0.2);
      if (jy < waterLevel + minWaterOffset) continue;
      if (rule.minHeight != null && jy < rule.minHeight) continue;
      if (rule.maxHeight != null && jy > rule.maxHeight) continue;
      if (rule.minSlope != null && jSlope < this._slopeToDegrees(rule.minSlope)) continue;
      if (rule.maxSlope != null && jSlope > this._slopeToDegrees(rule.maxSlope)) continue;
      if (typeof rule.where === "function" && rule.where(jx, jy, jz, regionalBiome, jSlope) === false) continue;

      const type = rule.type || "prop";
      const weight = Math.max(0, Number(rule.weight ?? rule.probability ?? rule.density ?? 1) * (this.spawnDensity[type] ?? 1));
      if (weight <= 0) continue;

      candidates.push({ rule, type, weight });
      totalWeight += weight;
    }

    if (candidates.length === 0 || totalWeight <= 0) return null;

    let pick = this.noise.hash(ix + 31, iz + 67) * totalWeight;
    let chosen = candidates[0];
    for (const c of candidates) {
      pick -= c.weight;
      if (pick <= 0) { chosen = c; break; }
    }

    const minS = chosen.rule.minScale ?? (Array.isArray(chosen.rule.scaleRange) ? chosen.rule.scaleRange[0] : 0.85);
    const maxS = chosen.rule.maxScale ?? (Array.isArray(chosen.rule.scaleRange) ? chosen.rule.scaleRange[1] : 1.25);
    const scale = minS + this.noise.hash(ix + 73, iz + 19) * Math.max(0, maxS - minS);
    const yaw = this.noise.hash(ix + 53, iz + 89) * Math.PI * 2;

    return {
      type: chosen.type,
      x: jx,
      y: jy,
      z: jz,
      scale,
      yaw,
      biome: regionalBiome,
      band: elevationBand,
      slope: jSlope
    };
  }

  _colorForSingleBiome(biomeConfig, elevationBand, height, normal, x, z) {
    const palette = { ...DEFAULT_PALETTE, ...this.palette, ...(biomeConfig?.palette || {}) };
    const color = palette[elevationBand] || DEFAULT_PALETTE[elevationBand] || DEFAULT_PALETTE.grass;
    const result = [color[0] ?? 1, color[1] ?? 1, color[2] ?? 1, color[3] ?? 1];

    const slope = Math.acos(Math.max(-1, Math.min(1, normal[1]))) * 180 / Math.PI;
    const rockStart = biomeConfig?.slopeRockThreshold != null
      ? this._slopeToDegrees(biomeConfig.slopeRockThreshold)
      : this._slopeToDegrees(palette.slopeRockStart ?? 35);
    const rockEnd = this._slopeToDegrees(palette.slopeRockEnd ?? (biomeConfig?.slopeRockThreshold != null ? biomeConfig.slopeRockThreshold + 0.35 : 55));

    if (slope > rockStart) {
      const rock = palette.rock || DEFAULT_PALETTE.rock;
      const blend = this._smoothstep(rockStart, rockEnd, slope);
      for (let c = 0; c < 3; c++) result[c] += (rock[c] - result[c]) * blend;
    }
    return result;
  }

  _featureColor(elevationBand, height, normal, x, z) {
    const ws = this.worldScale;
    let result = [0, 0, 0, 1];
    if (!this.multiBiome) {
      result = this._colorForSingleBiome(this.biomeRegistry.get(this.landscape), elevationBand, height, normal, x, z);
    } else {
      const weights = this.getBiomeWeights(x, z);
      for (const entry of weights) {
        const thresholds = entry.config?.elevationThresholds || this.elevationThresholds || {};
        const wl = entry.config?.waterLevel ?? this.getWaterLevel();
        const sandT = (thresholds.sand ?? 0) * ws;
        const rockT = (thresholds.rock ?? this.heightScale * 0.42) * ws;
        const snowT = (thresholds.snow ?? this.heightScale * 0.65) * ws;
        let band = "grass";
        if (height < wl) band = "water";
        else if (height < sandT) band = "sand";
        else if (height > snowT) band = "snow";
        else if (height > rockT) band = "rock";

        const col = this._colorForSingleBiome(entry.config, band, height, normal, x, z);
        result[0] += col[0] * entry.weight;
        result[1] += col[1] * entry.weight;
        result[2] += col[2] * entry.weight;
      }
    }

    if (this.water.enabled && height < this.getWaterLevel()) {
      const depthColor = this.water.depthColor || [0.025, 0.12, 0.2, 1];
      const depthRange = Math.max(0.001, (this.water.depthRange ?? Math.abs(this.heightScale) * 0.25) * ws);
      const blend = this._smoothstep(this.waterLevel, this.waterLevel - depthRange, height);
      for (let c = 0; c < 3; c++) result[c] += (depthColor[c] - result[c]) * blend;
    }

    const variation = 0.96 + this.noise.hash(Math.floor(x * 13.7), Math.floor(z * 13.7)) * 0.08;
    for (let c = 0; c < 3; c++) result[c] *= variation;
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

  generateChunk(chunkX = 0, chunkZ = 0, lodLevel = 0, stitching = null) {
    var key = chunkX + ":" + chunkZ;
    var level = Math.max(0, Math.floor(lodLevel));
    var segments = this._getSegments(level);
    var neighborStitch = stitching || this._stitchEdgesFromNeighbors(chunkX, chunkZ, level);
    var stitchEdges = neighborStitch.stitchEdges || neighborStitch.edges || {};
    var edgeSegments = neighborStitch.edgeSegments || {};
    var stitchSignature = JSON.stringify([stitchEdges, edgeSegments]);
    // Inside generateChunk():
    var cached = this.chunks.get(key);
    if (cached && cached.lodLevel === level && cached.segments === segments && cached.stitchSignature === stitchSignature) return cached;
    var previousMesh = cached?.mesh || null;

    var positions = [], normals = [], uv = [], indices = [], colors = [];
    var originX = chunkX * this.chunkSize, originZ = chunkZ * this.chunkSize;
    var spacing = this.chunkSize / segments;

    for (var z = 0; z <= segments; z++) {
      for (var x = 0; x <= segments; x++) {
        var worldX = originX + (x / segments) * this.chunkSize;
        var worldZ = originZ + (z / segments) * this.chunkSize;
        // Interpolate edge Y cleanly instead of snapping X/Z (prevents vertical sawtooth seams)
        var y = this._sampleStitchedHeight(originX, originZ, worldX, worldZ, x, z, segments, stitchEdges, edgeSegments);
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
      var ix = Math.floor(worldX), iz = Math.floor(worldZ);
      var dominant = this.getDominantBiome(worldX, worldZ);
      var regionalBiome = dominant.name;
      var elevationBand = this.getBiome(worldX, worldZ);
      var biomeSpawns = Array.isArray(dominant.config?.spawns) ? dominant.config.spawns : null;
      var activeRules = biomeSpawns || customRules;
      var y = this.getHeight(worldX, worldZ);
      var biome = elevationBand;
      var slope = this.getSlopeAngle(worldX, worldZ);

      // 1. User-supplied featureGenerator override takes priority
      if (typeof this.featureGenerator === "function") {
        var feature = this.featureGenerator(this, worldX, y, worldZ, regionalBiome);
        if (feature && this._spawnAllows(feature.biome || regionalBiome, feature.x ?? worldX, feature.z ?? worldZ, slope)) {
          const fxOut = feature.x ?? worldX;
          const fzOut = feature.z ?? worldZ;
          const fyOut = feature.y ?? this.getHeight(fxOut, fzOut);
          features.push({ ...feature, x: fxOut, y: fyOut, z: fzOut, biome: regionalBiome, band: elevationBand, slope });
        }
      } else if (activeRules && activeRules.length > 0 && this._spawnAllows(regionalBiome, worldX, worldZ, slope)) {
        // 2. Built-in declarative feature placer
        var placed = this._placeBuiltInFeature(worldX, y, worldZ, regionalBiome, elevationBand, slope, activeRules);
        if (placed) features.push(placed);
      } else if (dominant.config?.propDensity > 0 && this._spawnAllows(regionalBiome, worldX, worldZ, slope)) {
        var propType = dominant.config.propStyle || "tree";
        var density = Math.max(0, Math.min(1, dominant.config.propDensity * (this.spawnDensity[propType] ?? 1)));
        if (y > this.getWaterLevel() && slope < 55 && this.noise.hash(ix + 19, iz + 47) < density * 0.25) {
          features.push({ type: propType, x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });
        }
      } else if (this._spawnAllows(biome, worldX, worldZ, slope) && biome === "grass" && this.noise.hash(ix, iz) > 0.985) {
        features.push({ type: "tree", x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });
      }
    }

    var featureBatches = {};
    for (var feature of features) (featureBatches[feature.type] ||= []).push(feature);

    var chunk = {
      key, chunkX, chunkZ, originX, originZ, lodLevel: level, segments, stitchEdges, edgeSegments,
      stitchSignature, positions, normals, uv, colors, indices, features, featureBatches,
      mesh: previousMesh,
      needsMeshUpdate: true,
      geometry: { positions, normals, uv, colors, indices }
    };
    this.chunks.set(key, chunk);
    return chunk;
  }

  generate(chunkX = 0, chunkZ = 0, lodLevel = 0) { return this.generateChunk(chunkX, chunkZ, lodLevel).geometry; }
  generateGrid(chunkX = 0, chunkZ = 0, lodLevel = 0) { return this.generateChunk(chunkX, chunkZ, lodLevel).geometry; }

  generateChunkMesh(gameLib, scene, chunkX = 0, chunkZ = 0, options = {}) {
    options ||= {};
    if (options && typeof options.ensureProgram === "function") options = { material: options };
    if (!gameLib || typeof gameLib.addObject !== "function") {
      throw new GameLibError("ProceduralTerrain.generateChunkMesh requires a GameLib instance.");
    }
    this.gameLib = gameLib;

    var material = options.material || this.getMaterial(this.getBiome((chunkX + 0.5) * this.chunkSize, (chunkZ + 0.5) * this.chunkSize));
    if (material && typeof material.ensureProgram !== "function") {
      if (options.material) throw new GameLibError("ProceduralTerrain.generateChunkMesh options.material must be a Material.");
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
    mesh.frustumCulled = false;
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
    if (!gameLib || typeof gameLib.addObject !== "function") throw new GameLibError("ProceduralTerrain.createFeatureMeshes requires a GameLib instance.");
    var meshes = [];
    for (var [type, features] of Object.entries(chunk.featureBatches || {})) {
      var prototype = prototypes[type];
      if (!prototype) continue;
      var template = prototype.geometry;
      if (!template || !template.positions || !template.normals || !template.indices || typeof prototype.material?.ensureProgram !== "function") {
        throw new GameLibError(`Feature prototype "${type}" requires positions, normals, indices, and a material.`);
      }
      var positions = [], normals = [], uv = [], colors = [], indices = [];
      var hasColors = Boolean(template.colors);
      for (var feature of features) {
        var vertexOffset = positions.length / 3;
        var featurePosition = [feature.x || 0, feature.y || 0, feature.z || 0];
        var s = feature.scale ?? 1;
        var yaw = feature.yaw ?? 0;
        var cy = Math.cos(yaw), sy = Math.sin(yaw);
        for (var i = 0; i < template.positions.length; i += 3) {
          var vx = template.positions[i] * s;
          var vy = template.positions[i + 1] * s;
          var vz = template.positions[i + 2] * s;
          positions.push(
            vx * cy + vz * sy + featurePosition[0],
            vy + featurePosition[1],
            -vx * sy + vz * cy + featurePosition[2]
          );
          var nx = template.normals[i];
          var ny = template.normals[i + 1];
          var nz = template.normals[i + 2];
          normals.push(nx * cy + nz * sy, ny, -nx * sy + nz * cy);
        }
        if (template.uv) uv.push(...template.uv);
        else for (var i = 0; i < template.positions.length / 3; i++) uv.push(0, 0);
        if (template.colors) colors.push(...template.colors);
        else if (hasColors) for (var i = 0; i < template.positions.length / 3; i++) colors.push(1, 1, 1, 1);
        for (var index of template.indices) indices.push(index + vertexOffset);
      }
      if (positions.length / 3 > 65535) throw new GameLibError(`Feature batch "${type}" exceeds the 16-bit mesh index limit.`);
      var geometry = { positions, normals, uv, indices };
      if (hasColors) geometry.colors = colors;
      var mesh = new Mesh(gameLib, scene, geometry, prototype.material);
      mesh.frustumCulled = false;
      if (mesh.boundingSphere) {
        mesh.boundingSphere.center = { x: 0, y: 0, z: 0 };
        mesh.boundingSphere.radius = 1e7;
      }
      gameLib.addObject(mesh);
      meshes.push(mesh);
    }
    return meshes;
  }

  createChunkMesh(gameLib, scene, chunkX = 0, chunkZ = 0, material, lodLevel = 0) {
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

  createWaterMesh(gameLib, scene, material = null) {
    if (!this.water.enabled) return null;
    if (!gameLib || typeof gameLib.addObject !== "function") throw new GameLibError("ProceduralTerrain.createWaterMesh requires a GameLib instance.");
    var existing = this.waterMeshes.get(gameLib);
    if (existing && !existing._disposed && existing.scene === scene) return existing;
    if (existing && !existing._disposed) existing.dispose();
    var waterMaterial = material || this.water.material || this._getDefaultMaterial(gameLib);
    if (typeof waterMaterial.ensureProgram !== "function") throw new GameLibError("ProceduralTerrain.createWaterMesh requires a Material.");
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

  updateChunks(centerX, centerZ, radius = 1) {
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

  stream(gameLib, scene, position, radius = 1) {
    var x = position && Number(position.x), z = position && Number(position.z);
    if (!gameLib || typeof gameLib.addObject !== "function") throw new GameLibError("ProceduralTerrain.stream requires a GameLib instance.");
    if (!Number.isFinite(x) || !Number.isFinite(z)) throw new GameLibError("ProceduralTerrain.stream position must contain finite x and z values.");
    if (!Number.isInteger(radius) || radius < 0) throw new GameLibError("ProceduralTerrain.stream radius must be a non-negative integer.");
    this.gameLib = gameLib;
    var chunks = this.updateChunks(x, z, radius);
    var activeKeys = new Set(chunks.map(chunk => chunk.key));
    for (var chunk of chunks) {
      if (chunk.mesh && (chunk.mesh._disposed || chunk.mesh.scene !== scene)) {
        gameLib.removeObject(chunk.mesh);
        chunk.mesh.dispose();
        chunk.mesh = null;
      }
      if (!chunk.mesh || chunk.needsMeshUpdate) {
        chunk.needsMeshUpdate = false;
        this.generateChunkMesh(gameLib, scene, chunk.chunkX, chunk.chunkZ, { lodLevel: chunk.lodLevel });
      }
      this.streamedChunks.set(chunk.key, chunk);
    }
    for (var key of Array.from(this.streamedChunks.keys())) {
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

  sampleClimate(x, z) {
    const stretch = (v) => {
      const t = Math.max(0, Math.min(1, (v - 0.5) * 3.1 + 0.5));
      return t * t * (3 - 2 * t);
    };
    const s = this.biomeScale / this.worldScale;
    const temperature = stretch(this._sampleFbm(x * s + 11.3, z * s + 29.7, 3));
    const moisture = stretch(this._sampleFbm(x * s * 1.15 + 71.9, z * s * 1.15 + 43.1, 3));
    const continentalness = stretch(this._sampleFbm(x * s * 0.75 + 131.5, z * s * 0.75 + 89.3, 3));
    return { temperature, moisture, continentalness };
  }

  _conditionScore(value, range, margin) {
    if (!Array.isArray(range) || range.length < 2) return 1;
    const [min, max] = range;
    if (value >= min && value <= max) return 1;
    const dist = value < min ? min - value : value - max;
    if (dist >= margin) return 0;
    return 1 - this._smoothstep(0, margin, dist);
  }

  getBiomeWeights(x, z) {
    if (!this.multiBiome) {
      return [{ name: this.landscape, config: this.biomeRegistry.get(this.landscape) || {}, weight: 1 }];
    }
    const climate = this.sampleClimate(x, z);
    const margin = Math.max(0.01, this.biomeBlend);
    const entries = [];
    let totalWeight = 0;

    for (const [name, config] of this.biomeRegistry.entries()) {
      if (this.activeBiomes && !this.activeBiomes.includes(name)) continue;
      if (!config || config.enabled === false) continue;
      const cond = config.conditions;
      if (!cond && !this.activeBiomes) continue;

      let score = config.weight ?? 1;
      if (cond) {
        if (cond.temperature) score *= this._conditionScore(climate.temperature, cond.temperature, cond.blendMargin ?? margin);
        if (cond.moisture) score *= this._conditionScore(climate.moisture, cond.moisture, cond.blendMargin ?? margin);
        if (cond.continentalness) score *= this._conditionScore(climate.continentalness, cond.continentalness, cond.blendMargin ?? margin);
        if (typeof cond.where === "function") {
          const custom = cond.where(x, z, climate, this.noise);
          if (custom === false || custom <= 0) score = 0;
          else if (typeof custom === "number") score *= custom;
        }
      }
      if (score > 0.0001) {
        const w = score * score;
        entries.push({ name, config, weight: w });
        totalWeight += w;
      }
    }

    if (entries.length === 0 || totalWeight <= 0) {
      // Smoothly fall back to the closest active biome in climate space instead of snapping to this.landscape
      let best = null;
      let bestDist = Infinity;
      for (const [name, config] of this.biomeRegistry.entries()) {
        if (this.activeBiomes && !this.activeBiomes.includes(name)) continue;
        if (!config || config.enabled === false) continue;
        const cond = config.conditions || {};
        const dTemp = cond.temperature ? (climate.temperature < cond.temperature[0] ? cond.temperature[0] - climate.temperature : Math.max(0, climate.temperature - cond.temperature[1])) : 0;
        const dMoist = cond.moisture ? (climate.moisture < cond.moisture[0] ? cond.moisture[0] - climate.moisture : Math.max(0, climate.moisture - cond.moisture[1])) : 0;
        const dCont = cond.continentalness ? (climate.continentalness < cond.continentalness[0] ? cond.continentalness[0] - climate.continentalness : Math.max(0, climate.continentalness - cond.continentalness[1])) : 0;
        const dist = dTemp + dMoist + dCont;
        if (dist < bestDist) {
          bestDist = dist;
          best = { name, config, weight: 1 };
        }
      }
      return [best || { name: this.landscape, config: this.biomeRegistry.get(this.landscape) || { heightShape: "terrain" }, weight: 1 }];
    }

    for (const entry of entries) entry.weight /= totalWeight;
    entries.sort((a, b) => b.weight - a.weight);
    return entries;
  }

  getDominantBiome(x, z) {
    return this.getBiomeWeights(x, z)[0];
  }

  findBiome(biomeName, startX = 0, startZ = 0, maxRadius = 12000 * this.worldScale, step = 64 * Math.sqrt(this.worldScale)) {
    let best = null;
    const angleOffset = Math.random() * Math.PI * 2;
    for (let r = step; r <= maxRadius; r += step) {
      const samples = Math.max(12, Math.round((2 * Math.PI * r) / step));
      for (let i = 0; i < samples; i++) {
        const angle = angleOffset + (i / samples) * Math.PI * 2;
        const x = startX + Math.cos(angle) * r;
        const z = startZ + Math.sin(angle) * r;
        const weights = this.getBiomeWeights(x, z);
        const match = weights.find(w => w.name === biomeName);
        if (match && match.weight > 0.25 && (!best || match.weight > best.weight)) {
          best = { x, z, y: this.getHeight(x, z), weight: match.weight, biome: biomeName };
          if (best.weight >= 0.80) return best;
        }
      }
    }
    return best;
  }
}

class LandscapeGenerator extends ProceduralTerrain {}
export { ProceduralTerrain, LandscapeGenerator }
