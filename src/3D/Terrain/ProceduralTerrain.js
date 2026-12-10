import { GameLibError } from "../../Core/Error.js"
import { ProceduralNoise } from "../../Core/ProceduralNoise.js"
import { TerrainFunctions } from "../../Core/TerrainFunctions.js"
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
    this.terrainScale = options.terrainScale ?? options.worldScale ?? options.scaleMultiplier ?? 1;
    this.terrainScale = Math.max(0.01, Number(this.terrainScale) || 1);
    this.heightScale = options.heightScale ?? 8;
    this.octaves = options.octaves ?? 5;
    this.chunkSize = options.chunkSize ?? 32;
    this.segmentSize = options.segmentSize ?? options.segments ?? 32;
    this.lodSegments = options.lodLevels || options.lodSegments || [
      this.segmentSize,
      Math.max(1, Math.floor(this.segmentSize / 2)),
      Math.max(1, Math.floor(this.segmentSize / 4)),
      Math.max(1, Math.floor(this.segmentSize / 8))
    ];
    this._hasSizeConstraints = null;
    this.lodLevels = this.lodSegments;
    this.lodDistances = options.lodDistances || (options.lodLevels ? this._defaultLODDistances(this.lodLevels.length) : [this.chunkSize * 1.5, this.chunkSize * 3, this.chunkSize * 6]);
    this.landscape = options.landscape || options.biome || "terrain";
    this.noise = options.noise || new ProceduralNoise(this.seed);
    this.featureGenerator = options.featureGenerator || options.features || null;
    this.materials = options.materials || options.biomeMaterials || {};
    this.palette = options.palette || options.biomePalette || {};
    this.elevationThresholds = options.elevationThresholds || options.biomeThresholds || {};
    this.waterLevel = options.waterLevel ?? options.water?.level ?? -1.5;
    this.water = { enabled: false, level: this.waterLevel, color: DEFAULT_PALETTE.water, ...(options.water || {}) };
    this.noiseMode = options.noiseMode || options.terrainMode || "fbm";
    this.domainWarp = options.domainWarp || false;
    this.terrace = options.terrace || options.terracing || false;
    this.smoothing = options.smoothing ?? options.smoothTerrain ?? true;
    this.flatAreaRemoval = options.flatAreaRemoval ?? options.removeFlatAreas ?? true;
    this.macroBasin = options.macroBasin || options.basinMasking || false;
    this.spawnRules = options.spawnRules ?? options.spawns ?? null;
    this.spawnDensity = { ...(options.spawnDensity || {}) };
    this.spawnScale = options.spawnScale ?? options.featureScale ?? 1;
    this.spawnLocations = options.spawnLocations || options.spawnWhere || null;
    this.chunks = new Map();
    this.waterMaterials = new Map();
    this.waterMeshes = new Map();
    this.biomeSizeScale = Math.max(0.01, Number(options.biomeSizeScale ?? 1) || 1);
    this._biomeCellCache = new Map();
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
    this.ridgeMix = Math.max(0, Math.min(1, Number(options.ridgeMix ?? 0) || 0));
    this.offsetY = Number(options.offsetY ?? 0) || 0;
    this.islandRadius = Math.max(0, Number(options.islandRadius ?? 0) || 0);
    this.minHeight = options.minHeight ?? -Infinity;
    this.maxHeight = options.maxHeight ?? Infinity;
    this.multiBiome = Boolean(options.multiBiome);
    this.biomeScale = options.biomeScale ?? (0.0022 / this.terrainScale);
    this.biomeBlend = options.biomeBlend ?? 0.14;
    this.activeBiomes = options.activeBiomes || null;

    this.heightFnSource = this._normalizeScript(options.heightFnSource ?? options.heightFn);
    this.spawnLocationsSource = this._normalizeScript(options.spawnLocationsSource ?? options.spawnLocations);
    this.spawnRulesSource = this._normalizeScript(options.spawnRulesSource ?? options.spawnRules);

    const fgAst = this._normalizeScript(options.featureGeneratorSource ?? options.featureGenerator);
    if (fgAst) {
      this.featureGeneratorSource = fgAst;
      this.featureGenerator = this.runTerrainScript.bind(this, this.featureGeneratorSource);
    }

    for (const [name, config] of this.biomeRegistry.entries()) {
      const hAst = this._normalizeScript(config.heightFnSource ?? config.heightFn);
      if (hAst) {
        config.heightFnSource = hAst;
        config.heightFn = null;
      }
      if (config.conditions) {
        const wAst = this._normalizeScript(config.conditions.whereSource ?? config.conditions.where);
        if (wAst) {
          config.conditions.whereSource = wAst;
          config.conditions.where = null;
        }
      }
    }
  }
  _normalizeScript(source) {
    if (!source) return null;
    if (typeof source === "string") {
      try {
        source = JSON.parse(source);
      } catch (e) {
        throw new GameLibError(`Invalid terrain script JSON: ${e.message}`);
      }
    }
    if (typeof source === "object" && Array.isArray(source.params) && Array.isArray(source.body)) {
      return source;
    }
    return null;
  }
  runTerrainScript(source, ...args) {
    const script = this._normalizeScript(source);
    if (!script) {
      throw new GameLibError("Invalid terrain script AST: expected { params, body }.");
    }
    return TerrainFunctions.execute(this, script, args);
  }
  get type() {
    return "3d";
  }
  configure(options={}) {
    this._hasSizeConstraints = null;
    var previousLandscape = this.landscape;
    if (options.seed != null) { this.seed = options.seed; this.noise = options.noise || new ProceduralNoise(this.seed); }
    if (options.noise != null) this.noise = options.noise;
    if (options.scale != null) this.scale = options.scale;
    if (options.terrainScale != null) this.terrainScale = Math.max(0.01, Number(options.terrainScale) || 1);
    if (options.worldScale != null) this.terrainScale = Math.max(0.01, Number(options.worldScale) || 1);
    if (options.scaleMultiplier != null) this.terrainScale = Math.max(0.01, Number(options.scaleMultiplier) || 1);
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
    if (options.smoothing != null) this.smoothing = Boolean(options.smoothing);
    if (options.smoothTerrain != null) this.smoothing = Boolean(options.smoothTerrain);
    if (options.flatAreaRemoval != null) this.flatAreaRemoval = Boolean(options.flatAreaRemoval);
    if (options.removeFlatAreas != null) this.flatAreaRemoval = Boolean(options.removeFlatAreas);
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
    if (options.heightFnSource != null || options.heightFn != null) {
      this.heightFnSource = this._normalizeScript(options.heightFnSource ?? options.heightFn);
    }
    if (options.spawnLocationsSource != null) {
      this.spawnLocationsSource = this._normalizeScript(options.spawnLocationsSource);
    }
    if (options.spawnRulesSource != null) {
      this.spawnRulesSource = this._normalizeScript(options.spawnRulesSource);
    }
    if (options.featureGeneratorSource != null) {
      this.featureGeneratorSource = this._normalizeScript(options.featureGeneratorSource);
      this.featureGenerator = this.featureGeneratorSource
        ? this.runTerrainScript.bind(this, this.featureGeneratorSource)
        : null;
    } else if (options.featureGenerator != null) {
      const fgAst = this._normalizeScript(options.featureGenerator);
      this.featureGeneratorSource = fgAst;
      this.featureGenerator = fgAst
        ? this.runTerrainScript.bind(this, fgAst)
        : options.featureGenerator;
    }
    if (options.biomeSizeScale != null) this.biomeSizeScale = Math.max(0.01, Number(options.biomeSizeScale) || 1);
    this.clearChunks();
    if (this.landscape !== previousLandscape || options.water != null || options.waterLevel != null) this._disposeWaterMeshes();
    if (this.landscape !== previousLandscape) this._paletteCache = null;
    return this;
  }
  setFeatureGenerator(generator) {
    const fgAst = this._normalizeScript(generator);
    if (fgAst) {
      this.featureGeneratorSource = fgAst;
      this.featureGenerator = this.runTerrainScript.bind(this, fgAst);
    } else {
      this.featureGeneratorSource = null;
      this.featureGenerator = generator || null;
    }
    this.clearChunks();
    return this;
  }
  _removeEngineObject(gameLib, mesh) {
    if (!mesh) return;
    const targetLib = gameLib || mesh._gameLib || this.gameLib;
    if (targetLib && typeof targetLib.removeObject === "function") {
      if (mesh.id != null) targetLib.removeObject(mesh.id);
      targetLib.removeObject(mesh);
    }
    if (mesh.scene && typeof mesh.scene.removeObject === "function") {
      if (mesh.id != null) mesh.scene.removeObject(mesh.id);
      mesh.scene.removeObject(mesh);
    }
  }

  _disposeChunkFeatures(chunk, gameLib = this.gameLib) {
    if (!chunk || !Array.isArray(chunk.featureMeshes)) return;
    for (const fMesh of chunk.featureMeshes) {
      this._removeEngineObject(gameLib, fMesh);
      if (fMesh && typeof fMesh.dispose === "function") fMesh.dispose();
    }
    chunk.featureMeshes = null;
  }
  _hasBiomeSizeConstraints() {
    if (this._hasSizeConstraints !== null) return this._hasSizeConstraints;
    for (const [name, config] of this.biomeRegistry.entries()) {
      if (this.activeBiomes && !this.activeBiomes.includes(name)) continue;
      if (!config || config.enabled === false) continue;
      if ((config.minSize ?? 0) > 0 || Number.isFinite(config.maxSize)) {
        this._hasSizeConstraints = true;
        return true;
      }
    }
    this._hasSizeConstraints = false;
    return false;
  }
  registerBiome(name, config = {}) {
    this._hasSizeConstraints = null;
    const existing = this.biomeRegistry.get(name) || {};
    const rawMin = config.minSize ?? (Array.isArray(config.size) ? config.size[0] : config.size?.min) ?? existing.minSize ?? 0;
    const rawMax = config.maxSize ?? (Array.isArray(config.size) ? config.size[1] : config.size?.max) ?? existing.maxSize ?? Infinity;
    const rawHeight = config.heightFnSource ?? config.heightFn ?? existing.heightFnSource ?? existing.heightFn ?? null;
    const heightAst = this._normalizeScript(rawHeight);

    const conditions = config.conditions || existing.conditions || null;
    if (conditions) {
      const whereAst = this._normalizeScript(conditions.whereSource ?? conditions.where);
      if (whereAst) {
        conditions.whereSource = whereAst;
        conditions.where = null;
      }
    }

    const entry = {
      ...existing,
      ...config,
      name,
      conditions,
      heightFn: heightAst ? null : (typeof rawHeight === "function" ? rawHeight : null),
      heightFnSource: heightAst,
      heightScale: Number.isFinite(config.heightScale) ? config.heightScale : (existing.heightScale ?? this.heightScale),
      octaves: Number.isFinite(config.octaves) ? config.octaves : (existing.octaves ?? this.octaves),
      scale: Number.isFinite(config.scale) ? config.scale : (existing.scale ?? this.scale),
      waterLevel: Number.isFinite(config.waterLevel) ? config.waterLevel : (existing.waterLevel ?? this.waterLevel),
      palette: config.palette || existing.palette || this.palette,
      elevationThresholds: config.elevationThresholds || existing.elevationThresholds || this.elevationThresholds,
      propDensity: Number.isFinite(config.propDensity) ? config.propDensity : (existing.propDensity ?? 0),
      propStyle: config.propStyle || existing.propStyle || "tree",
      minSize: Math.max(0, Number(rawMin) || 0),
      maxSize: rawMax === Infinity || rawMax == null ? Infinity : Math.max(0, Number(rawMax) || 0)
    };
    this._biomeCellCache?.clear();
    this.biomeRegistry.set(name, entry);
    this._paletteCache = null;
    return this;
  }
  _scoreBiomesAtPoint(x, z) {
    const climate = this.sampleClimate(x, z);
    const margin = Math.max(0.08, this.biomeBlend);
    const candidates = [];
  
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
        const whereAst = this._normalizeScript(cond.whereSource ?? cond.where);
        if (whereAst) {
          const custom = this.runTerrainScript(whereAst, x, z, climate, this.noise);
          if (custom === false || custom <= 0) score = 0;
          else if (typeof custom === "number") score *= custom;
        } else if (typeof cond.where === "function") {
          const custom = cond.where(x, z, climate, this.noise);
          if (custom === false || custom <= 0) score = 0;
          else if (typeof custom === "number") score *= custom;
        }
      }
      if (score > 0.0001) {
        candidates.push({ name, config, score });
      }
    }
  
    candidates.sort((a, b) => b.score - a.score);
    return candidates;
  }
  _canBiomeExpandToMin(name, config, seedX, seedZ, minRadius) {
    if (minRadius <= 0) return true;
    const cond = config.conditions;
    if (!cond) return true;
  
    const margin = Math.max(0.08, cond.blendMargin ?? this.biomeBlend);
    const samples = 8;
    let validCount = 0;
  
    for (let i = 0; i < samples; i++) {
      const angle = (i / samples) * Math.PI * 2;
      const px = seedX + Math.cos(angle) * minRadius;
      const pz = seedZ + Math.sin(angle) * minRadius;
      const climate = this.sampleClimate(px, pz);
  
      let ok = true;
      if (cond.temperature && this._conditionScore(climate.temperature, cond.temperature, margin) <= 0.15) ok = false;
      if (ok && cond.moisture && this._conditionScore(climate.moisture, cond.moisture, margin) <= 0.15) ok = false;
      if (ok && cond.continentalness && this._conditionScore(climate.continentalness, cond.continentalness, margin) <= 0.15) ok = false;

      const whereAst = this._normalizeScript(cond.whereSource ?? cond.where);
      if (ok && whereAst && this.runTerrainScript(whereAst, px, pz, climate, this.noise) === false) ok = false;
      else if (ok && typeof cond.where === "function" && cond.where(px, pz, climate, this.noise) === false) ok = false;
      
      if (ok) validCount++;
    }
  
    // Require at least 75% of the minimum-size perimeter to remain viable
    return validCount >= 6;
  }
  _getCellSeed(cellX, cellZ, baseCellSize) {
    const jx = this.noise.hash(cellX * 73 + 11, cellZ * 137 + 29);
    const jz = this.noise.hash(cellX * 193 + 53, cellZ * 97 + 71);
    return {
      seedX: (cellX + 0.2 + jx * 0.6) * baseCellSize,
      seedZ: (cellZ + 0.2 + jz * 0.6) * baseCellSize,
      sizeRoll: this.noise.hash(cellX * 311 + 7, cellZ * 257 + 19)
    };
  }

  _resolveBiomeCell(cellX, cellZ, baseCellSize) {
    const key = (cellX + 1048576) * 2097152 + (cellZ + 1048576);
    const cached = this._biomeCellCache.get(key);
    if (cached) return cached;
  
    const globalScale = this.getEffectiveBiomeScale();
    const { seedX, seedZ, sizeRoll } = this._getCellSeed(cellX, cellZ, baseCellSize);
    const candidates = this._scoreBiomesAtPoint(seedX, seedZ);
  
    let chosen = null;
  
    for (const cand of candidates) {
      const effMin = (cand.config.minSize ?? 0) * globalScale;
      const effMax = Number.isFinite(cand.config.maxSize) ? cand.config.maxSize * globalScale : Infinity;
  
      // Impossible range -> biome cannot spawn
      if (effMin > effMax) continue;
  
      const minRadius = effMin * 0.5;
      const maxRadius = Number.isFinite(effMax) ? effMax * 0.5 : Infinity;
  
      // Verify climate footprint can sustain at least minSize
      if (!this._canBiomeExpandToMin(cand.name, cand.config, seedX, seedZ, minRadius)) {
        continue;
      }
  
      // Check if stronger neighboring biome minimum cores squeeze this cell below minRadius
      let availableRadius = maxRadius;
      let squeezedOut = false;
  
      if (minRadius > 0) {
        for (let dz = -1; dz <= 1 && !squeezedOut; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dz === 0) continue;
            const nSeed = this._getCellSeed(cellX + dx, cellZ + dz, baseCellSize);
            const nTop = this._scoreBiomesAtPoint(nSeed.seedX, nSeed.seedZ)[0];
            if (!nTop || nTop.name === cand.name) continue;
  
            if (nTop.score > cand.score * 1.15) {
              const nMinRadius = ((nTop.config.minSize ?? 0) * globalScale) * 0.5;
              const dist = Math.hypot(seedX - nSeed.seedX, seedZ - nSeed.seedZ);
              const maxAllowed = dist - nMinRadius;
              if (maxAllowed < minRadius) {
                squeezedOut = true;
                break;
              }
              availableRadius = Math.min(availableRadius, maxAllowed);
            }
          }
        }
      }
  
      if (squeezedOut) continue;
  
      // Natural diameter adjusted to fall within [effMin, effMax]
      const rawDiameter = baseCellSize * (0.9 + sizeRoll * 0.5);
      const adjustedDiameter = Math.max(effMin, Math.min(rawDiameter, effMax, availableRadius * 2));
      if (adjustedDiameter + 1e-4 < effMin) continue;
  
      chosen = {
        seedX,
        seedZ,
        radius: adjustedDiameter * 0.5,
        name: cand.name,
        config: cand.config
      };
      break;
    }
  
    // Fallback to an unconstrained biome (minSize === 0) or default landscape if all sized candidates failed
    if (!chosen) {
      let fallbackName = this.landscape;
      let fallbackConfig = this.biomeRegistry.get(this.landscape) || { heightShape: "terrain" };
      if ((fallbackConfig.minSize ?? 0) > 0) {
        for (const [name, config] of this.biomeRegistry.entries()) {
          if (this.activeBiomes && !this.activeBiomes.includes(name)) continue;
          if ((config.minSize ?? 0) === 0) {
            fallbackName = name;
            fallbackConfig = config;
            break;
          }
        }
      }
      chosen = {
        seedX,
        seedZ,
        radius: baseCellSize * 0.75,
        name: fallbackName,
        config: fallbackConfig
      };
    }

    if (this._biomeCellCache.size > 2048) this._biomeCellCache.clear();
    this._biomeCellCache.set(key, chosen);
  
    this._biomeCellCache.set(key, chosen);
    return chosen;
  }
  _sampleHeightAt(x, z) {
    return this.getHeight(x, z);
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
          heightFnSource: b.heightFnSource,
          conditions: b.conditions
            ? {
                ...b.conditions,
                whereSource: b.conditions.whereSource
              }
            : null,
          heightScale: b.heightScale ?? this.heightScale,
          octaves: b.octaves ?? this.octaves,
          scale: b.scale ?? this.scale,
          waterLevel: b.waterLevel ?? this.waterLevel,
          palette: b.palette,
          elevationThresholds: b.elevationThresholds
        };
      }
    }

    return {
      seed: this.seed,
      scale: this.scale,
      terrainScale: this.terrainScale,
      heightScale: this.heightScale,
      octaves: this.octaves,
      chunkSize: this.chunkSize,
      segmentSize: this.segmentSize,
      landscape: this.landscape,
      multiBiome: Boolean(this.multiBiome),
      biomeScale: this.biomeScale ?? 0.0022,
      biomeBlend: this.biomeBlend ?? 0.14,
      activeBiomes: this.activeBiomes || (customBiomeKeys.length > 0 ? customBiomeKeys : null),
      waterLevel: this.waterLevel,
      water: { enabled: this.water.enabled, level: this.water.level, color: this.water.color, depthColor: this.water.depthColor, depthRange: this.water.depthRange },
      noiseMode: this.noiseMode,
      domainWarp: this.domainWarp,
      terrace: this.terrace,
      smoothing: this.smoothing,
      flatAreaRemoval: this.flatAreaRemoval,
      macroBasin: this.macroBasin,
      palette: this.palette,
      elevationThresholds: this.elevationThresholds,
      spawnRules: typeof this.spawnRules === "function" ? null : this.spawnRules,
      spawnDensity: this.spawnDensity,
      spawnScale: this.spawnScale,
      spawnLocations: typeof this.spawnLocations === "function" ? null : this.spawnLocations,
      featureGeneratorSource: this.featureGeneratorSource || null,
      heightFnSource: this.heightFnSource || null,
      biomes: serializedBiomes
    };
  }
  setScale(scale) { this.scale = Number(scale); this.clearChunks(); return this; }
  setTerrainScale(scale) {
    this.terrainScale = Math.max(0.01, Number(scale) || 1);
    this.clearChunks();
    return this;
  }
  setWorldScale(scale) { return this.setTerrainScale(scale); }
  setSmoothing(enabled) { this.smoothing = Boolean(enabled); this.clearChunks(); return this; }
  setSmoothTerrain(enabled) { return this.setSmoothing(enabled); }
  setTerracing(options=true) { this.terrace = options; this.clearChunks(); return this; }
  setTerrace(options=true) { return this.setTerracing(options); }
  setBiomeScale(scale) { this.biomeScale = Math.max(0.00001, Number(scale) || 0.0022); this.clearChunks(); return this; }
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
    const prevEnabled = this.water.enabled;
    const prevLevel = this.getWaterLevel();
    this.water = { ...this.water, ...options };
    if (options.level != null) this.waterLevel = options.level;

    if (!this.water.enabled) {
      this._disposeWaterMeshes();
    } else {
      for (const mesh of this.waterMeshes.values()) {
        this._syncWaterMeshState(mesh);
      }
    }

    // Only rebuild terrain chunks if water enable state or water level (shoreline/depth tint) changed
    if (prevEnabled !== this.water.enabled || prevLevel !== this.getWaterLevel()) {
      this.clearChunks();
    }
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
  getEffectiveBiomeScale() {
    return this.terrainScale * this.biomeSizeScale;
  }
  setBiomeSizeScale(scale) {
    this.biomeSizeScale = Math.max(0.01, Number(scale) || 1);
    this.clearChunks();
    return this;
  }
  clearChunks() {
    if (this._biomeCellCache) this._biomeCellCache.clear();
    for (var chunk of this.chunks.values()) {
      this._disposeChunkFeatures(chunk);
      if (chunk.mesh) {
        this._removeEngineObject(this.gameLib, chunk.mesh);
        chunk.mesh.dispose();
      }
    }
    this.chunks.clear();
    this.streamedChunks.clear();
    return this;
  }
  _disposeWaterMeshes() {
    for (var [gameLib, mesh] of this.waterMeshes.entries()) {
      if (gameLib && typeof gameLib.removeObject === "function") {
        gameLib.removeObject(mesh);
      }
      if (mesh && typeof mesh.dispose === "function") {
        mesh.dispose();
      }
    }
    this.waterMeshes.clear();
  }
  _syncWaterMeshState(mesh) {
    if (!mesh || mesh._disposed) return;
    const mat = mesh.material;
    const color = this._getWaterColor();
    const alpha = color[3] ?? 0.85;
    const rgba = [color[0] ?? 0.08, color[1] ?? 0.26, color[2] ?? 0.42, alpha];

    if (mat) {
      mat.setColor(rgba);
      if (this.water.roughness != null) mat.setRoughness(this.water.roughness);
      if (this.water.metallic != null) mat.setMetallic(this.water.metallic);
      if (this.water.emissive != null) mat.setEmissive(this.water.emissive);
      if (this.water.specular != null) mat.setSpecular(this.water.specular, this.water.shininess ?? 48);
    }

    mesh.transform.position.y = this.getWaterLevel() + 0.03;

    // Update GPU vertex color buffer in place so live slider changes work without rebuilding geometry
    const webgl = mesh._gl;
    if (webgl && mesh.buffers?.color && mesh.geometry?.positions && mat?.getVertexColors) {
      const vertexColors = mat.getVertexColors(mesh.geometry);
      webgl.bindBuffer(webgl.ARRAY_BUFFER, mesh.buffers.color);
      webgl.bufferData(webgl.ARRAY_BUFFER, vertexColors, webgl.STATIC_DRAW);
    }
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
    return this.water.level ?? this.waterLevel ?? this.biomeRegistry.get(this.landscape)?.waterLevel ?? -1.5;
  }
  _getWaterMaterial(gameLib) {
    let mat = this.waterMaterials.get(gameLib);
    if (!mat) {
      mat = new Material(gameLib);
      this.waterMaterials.set(gameLib, mat);
    }
    return mat;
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
 _evaluateBiomeHeight(biomeName, biomeConfig, x, z) {
    const minH = (biomeConfig?.minHeight ?? this.minHeight) * this.terrainScale;
    const maxH = (biomeConfig?.maxHeight ?? this.maxHeight) * this.terrainScale;
    const clampHeight = v => Math.max(minH, Math.min(maxH, v));
    const heightAst = this._normalizeScript(biomeConfig?.heightFnSource ?? biomeConfig?.heightFn ?? this.heightFnSource);
    if (heightAst || typeof biomeConfig?.heightFn === "function") {
      const args = [
        x / this.terrainScale,
        z / this.terrainScale,
        this.noise,
        biomeConfig?.heightScale ?? this.heightScale,
        biomeConfig?.octaves ?? this.octaves
      ];
      const customHeight = heightAst
        ? this.runTerrainScript(heightAst, ...args)
        : biomeConfig.heightFn(...args);
      if (!Number.isFinite(customHeight)) {
        throw new GameLibError(`Biome "${biomeName}" heightFn must return a finite number.`);
      }
      let height = customHeight * this.terrainScale;
      const terrace = biomeConfig?.terrace ?? (this.terrace || this.noiseMode === "terraced" || this.noiseMode === "terrace");
      if (terrace) {
        const terraceOptions = typeof terrace === "object" ? terrace : {};
        const step = Math.max(0.001, terraceOptions.step ?? ((biomeConfig?.heightScale ?? this.heightScale) * this.terrainScale) / 8);
        const amount = Math.max(0, Math.min(1, terraceOptions.strength ?? 1));
        height += (Math.round(height / step) * step - height) * amount;
      }
      if (this.flatAreaRemoval) {
        const detailScale = Math.max(Math.abs(biomeConfig?.heightScale ?? this.heightScale) * this.terrainScale * 0.012, 0.01);
        height += (this._sampleFbm((x / this.terrainScale) * this.scale * 5.5 + 181.1, (z / this.terrainScale) * this.scale * 5.5 + 337.7, 3) - 0.5) * detailScale * 2;
      }
      return clampHeight(height);
    }

    const scale = (biomeConfig?.scale ?? this.scale) / this.terrainScale;
    const baseHeightScale = biomeConfig?.heightScale ?? this.heightScale;
    const heightScale = baseHeightScale * this.terrainScale;
    let sampleX = x * scale, sampleZ = z * scale;

    const warp = biomeConfig?.domainWarp ?? this.domainWarp;
    if (warp && warp.enabled !== false) {
      const warpOptions = typeof warp === "number" ? { amplitude: warp } : warp;
      const amplitude = warpOptions.amplitude ?? warpOptions.strength ?? 1;
      const frequency = warpOptions.frequency ?? 0.5;
      sampleX += (this._sampleFbm(x * frequency + 31.7, z * frequency + 17.3) - 0.5) * amplitude;
      sampleZ += (this._sampleFbm(x * frequency + 73.1, z * frequency + 43.9) - 0.5) * amplitude;
    }

    const mode = biomeConfig?.noiseMode ?? this.noiseMode;
    let broad = mode === "ridged" && typeof this.noise.ridged2D === "function"
      ? this.noise.ridged2D(sampleX, sampleZ, this.octaves)
      : this._sampleFbm(sampleX, sampleZ);
    if (this.smoothing) {
      const neighborOffset = 0.18;
      const xNeighbor = this._sampleFbm(sampleX - neighborOffset, sampleZ, this.octaves);
      const zNeighbor = this._sampleFbm(sampleX, sampleZ - neighborOffset, this.octaves);
      broad = broad * 0.5 + xNeighbor * 0.25 + zNeighbor * 0.25;
    }

    const ridgeMix = Math.max(0, Math.min(1, Number(biomeConfig?.ridgeMix ?? this.ridgeMix ?? 0)));
    const heightShape = HEIGHT_SHAPES[biomeConfig?.heightShape] || HEIGHT_SHAPES.terrain;
    let height;
    if (ridgeMix > 0) {
      const ridgeRaw = 1 - Math.abs(this._sampleFbm(sampleX * 1.4 + 19.1, sampleZ * 1.4 + 47.3, Math.max(1, this.octaves - 1)) * 2 - 1);
      const mixed = heightShape(broad) * (1 - ridgeMix) + (Math.pow(Math.max(0, ridgeRaw), 1.8) * 2 - 0.7) * ridgeMix;
      height = mixed * heightScale;
    } else {
      height = heightShape(broad) * heightScale;
    }

    height += (biomeConfig?.offsetY ?? this.offsetY) * this.terrainScale;

    const basin = biomeConfig?.macroBasin ?? (this.macroBasin || mode === "archipelago");
    if (basin) {
      const basinOptions = typeof basin === "object" ? basin : {};
      const frequency = basinOptions.frequency ?? scale * 0.2;
      const threshold = basinOptions.threshold ?? 0.38;
      const falloff = basinOptions.falloff ?? 0.2;
      const mask = this._smoothstep(threshold - falloff, threshold + falloff, this._sampleFbm(x * frequency + 97.3, z * frequency + 59.1, 3));
      const seaLevel = basinOptions.seaLevel ?? this.getWaterLevel() - Math.max(1, Math.abs(heightScale) * 0.2);
      height = seaLevel + (height - seaLevel) * mask;
    }

    const terrace = biomeConfig?.terrace ?? (this.terrace || mode === "terraced" || mode === "terrace");
    if (terrace) {
      const terraceOptions = typeof terrace === "object" ? terrace : {};
      const step = Math.max(0.001, terraceOptions.step ?? heightScale / 8);
      const amount = Math.max(0, Math.min(1, terraceOptions.strength ?? 1));
      const quantized = Math.round(height / step) * step;
      height += (quantized - height) * amount;
    }
    if (this.flatAreaRemoval) {
      const detailScale = Math.max(heightScale * 0.012, 0.01);
      const detail = (this._sampleFbm(x * scale * 5.5 + 181.1, z * scale * 5.5 + 337.7, 3) - 0.5) * detailScale * 2;
      height += detail;
    }

    const islandRadius = (biomeConfig?.islandRadius ?? this.islandRadius) * this.terrainScale;
    if (islandRadius > 0) {
      const dist = Math.hypot(x, z);
      const mask = Math.max(0, Math.min(1, 1 - dist / islandRadius));
      const smooth = mask * mask * (3 - 2 * mask);
      const seaFloor = this.getWaterLevel() - 4 * this.terrainScale;
      height = seaFloor + (height - seaFloor) * smooth;
    }
    return clampHeight(height);
  }
  getHeight(x, z) {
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
    let result = [0, 0, 0, 1];
    if (!this.multiBiome) {
      result = this._colorForSingleBiome(this.biomeRegistry.get(this.landscape), elevationBand, height, normal, x, z);
    } else {
      const weights = this.getBiomeWeights(x, z);
      for (const entry of weights) {
        const thresholds = entry.config?.elevationThresholds || this.elevationThresholds || {};
        const wl = entry.config?.waterLevel ?? this.getWaterLevel();
        const sandT = thresholds.sand ?? 0;
        const rockT = thresholds.rock ?? this.heightScale * 0.42;
        const snowT = thresholds.snow ?? this.heightScale * 0.65;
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
      const depthRange = Math.max(0.001, this.water.depthRange ?? Math.abs(this.heightScale) * 0.25);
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
  generateChunk(chunkX=0, chunkZ=0, lodLevel=0, stitching=null) {
    var key = chunkX + ":" + chunkZ;
    var level = Math.max(0, Math.floor(lodLevel));
    var segments = this._getSegments(level);
    var neighborStitch = stitching || this._stitchEdgesFromNeighbors(chunkX, chunkZ, level);
    var stitchEdges = neighborStitch.stitchEdges || neighborStitch.edges || {};
    var edgeSegments = neighborStitch.edgeSegments || {};
    var stitchSignature = JSON.stringify([stitchEdges, edgeSegments]);
    var cached = this.chunks.get(key);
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
      var ix = Math.floor(worldX), iz = Math.floor(worldZ);
      var dominant = this.getDominantBiome(worldX, worldZ);
      var regionalBiome = dominant.name;
      var elevationBand = this.getBiome(worldX, worldZ);
      var biomeSpawns = Array.isArray(dominant.config?.spawns) ? dominant.config.spawns : null;
      var activeRules = biomeSpawns || customRules;
      var y = this.getHeight(worldX, worldZ);
      var biome = elevationBand;
      var slope = this.getSlopeAngle(worldX, worldZ);
      var feature = this.featureGenerator ? this.featureGenerator(this, worldX, y, worldZ, regionalBiome) : null;
      if (feature && this._spawnAllows(feature.biome || regionalBiome, worldX, worldZ, slope)) {
        features.push({ ...feature, x: feature.x ?? worldX, y: feature.y ?? y, z: feature.z ?? worldZ, biome: regionalBiome, band: elevationBand, slope });
      } else if (activeRules && activeRules.length > 0) {
        for (var rule of activeRules) {
          if (!rule || rule.enabled === false) continue;
          var ruleBiomes = rule.biomes || (rule.biome != null ? [rule.biome] : null);
          if (ruleBiomes && !ruleBiomes.includes(elevationBand) && !ruleBiomes.includes(regionalBiome)) continue;
          if (rule.minHeight != null && y < rule.minHeight) continue;
          if (rule.maxHeight != null && y > rule.maxHeight) continue;
          if (rule.minSlope != null && slope < this._slopeToDegrees(rule.minSlope)) continue;
          if (rule.maxSlope != null && slope > this._slopeToDegrees(rule.maxSlope)) continue;
          if (typeof rule.where === "function" && rule.where(worldX, y, worldZ, regionalBiome, slope) === false) continue;
          var type = rule.type || "prop";
          var probability = Math.max(0, Math.min(1, (rule.probability ?? rule.density ?? 1) * (this.spawnDensity[type] ?? 1)));
          if (this.noise.hash(ix + type.length * 17, iz + type.length * 31) < probability) {
            features.push({ type, x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });
          }
        }
      } else if (!feature && dominant.config?.propDensity > 0 && this._spawnAllows(regionalBiome, worldX, worldZ, slope)) {
        var propType = dominant.config.propStyle || "tree";
        var density = Math.max(0, Math.min(1, dominant.config.propDensity * (this.spawnDensity[propType] ?? 1)));
        if (y > this.getWaterLevel() && slope < 55 && this.noise.hash(ix + 19, iz + 47) < density * 0.25) {
          features.push({ type: propType, x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });
        }
      } else if (!feature && this._spawnAllows(biome, worldX, worldZ, slope) && biome === "grass" && this.noise.hash(ix, iz) > 0.985) {
        features.push({ type: "tree", x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });
      } else if (!feature && this._spawnAllows(biome, worldX, worldZ, slope) && biome === "water" && this.noise.hash(ix + 17, iz + 31) > 0.994) {
        features.push({ type: "river", x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });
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
    var key2 = chunkX + ":" + chunkZ;
    var cached = this.chunks.get(key2);
    var prevMesh = (cached && cached.mesh) || (this.streamedChunks.get(key2)?.mesh) || null;
  
    var stitching = options.stitchEdges || options.edges
      ? options
      : cached && cached.lodLevel === Math.max(0, Math.floor(lodLevel))
        ? { stitchEdges: cached.stitchEdges, edgeSegments: cached.edgeSegments }
        : null;
    var level = Math.max(0, Math.floor(lodLevel));
    var chunk = (cached && cached.lodLevel === level && !options.forceRebuild)
      ? cached
      : this.generateChunk(chunkX, chunkZ, level, stitching);

    if (prevMesh && prevMesh !== chunk.mesh) {
      this._removeEngineObject(gameLib, prevMesh);
      if (typeof prevMesh.dispose === "function") prevMesh.dispose();
    }
    if (cached && cached !== chunk) {
      this._disposeChunkFeatures(cached, gameLib);
    }
    if (chunk.mesh && chunk.mesh !== prevMesh && !chunk.mesh._disposed) {
      this._removeEngineObject(gameLib, chunk.mesh);
      if (typeof chunk.mesh.dispose === "function") chunk.mesh.dispose();
    }
  
    var mesh = new Mesh(gameLib, scene, chunk.geometry, material);
    mesh.terrainChunk = chunk;
    mesh.onDispose = () => {
      if (chunk.mesh === mesh) chunk.mesh = null;
      var s = this.streamedChunks.get(key2);
      if (s && s.mesh === mesh) s.mesh = null;
    };
    gameLib.addObject(mesh);
    chunk.mesh = mesh;
  
    var streamed = this.streamedChunks.get(key2);
    if (streamed) streamed.mesh = mesh;
  
    if (this.water.enabled) this.createWaterMesh(gameLib, scene, options.waterMaterial);
    return mesh;
  }
  createFeatureMeshes(gameLib, scene, chunk, prototypes) {
    if (!gameLib || typeof gameLib.addObject !== "function") {
      throw new GameLibError("ProceduralTerrain.createFeatureMeshes requires a GameLib instance.");
    }
    this._disposeChunkFeatures(chunk, gameLib);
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
        var fs = Number.isFinite(feature.scale) ? feature.scale : 1;
        var featurePosition = [feature.x || 0, feature.y || 0, feature.z || 0];
        for (var i = 0; i < template.positions.length; i += 3) {
          positions.push(
            template.positions[i] * fs + featurePosition[0],
            template.positions[i + 1] * fs + featurePosition[1],
            template.positions[i + 2] * fs + featurePosition[2]
          );
        }
        normals.push(...template.normals);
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
      gameLib.addObject(mesh);
      meshes.push(mesh);
    }
    chunk.featureMeshes = meshes;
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
  createWaterMesh(gameLib, scene, material = null) {
    if (!this.water.enabled) return null;
    if (!gameLib || typeof gameLib.addObject !== "function") {
      throw new GameLibError("ProceduralTerrain.createWaterMesh requires a GameLib instance.");
    }

    const existing = this.waterMeshes.get(gameLib);
    if (existing && !existing._disposed && existing.scene === scene) {
      existing.transform.position.y = this.getWaterLevel() + 0.03;
      this._removeEngineObject(gameLib, existing);
      gameLib.addObject(existing);
      return existing;
    }

    if (existing && !existing._disposed) {
      gameLib.removeObject?.(existing);
      existing.dispose();
    }

    const waterMaterial = material || this.water.material || this._getWaterMaterial(gameLib);
    if (typeof waterMaterial.ensureProgram !== "function") {
      throw new GameLibError("ProceduralTerrain.createWaterMesh requires a Material.");
    }

    const size = Math.max(1, this.water.size ?? this.chunkSize * 20);
    const segs = 64;
    const positions = [], normals = [], uv = [], indices = [];

    for (let gz = 0; gz <= segs; gz++) {
      for (let gx = 0; gx <= segs; gx++) {
        const u = gx / segs;
        const v = gz / segs;
        positions.push((u - 0.5) * size, 0, (v - 0.5) * size);
        normals.push(0, 1, 0);
        uv.push(u, v);
      }
    }

    const row = segs + 1;
    for (let gz = 0; gz < segs; gz++) {
      for (let gx = 0; gx < segs; gx++) {
        const i = gz * row + gx;
        indices.push(i, i + row, i + 1, i + 1, i + row, i + row + 1);
      }
    }

    // Omit geometry.colors so Mesh.setup() pulls RGBA from waterMaterial.getVertexColors()
    const mesh = new Mesh(gameLib, scene, { positions, normals, uv, indices }, waterMaterial);
    this._syncWaterMeshState(mesh);

    mesh.update = camera => {
      if (camera?.transform?.position) {
        const snap = Math.max(8, this.chunkSize / 4);
        mesh.transform.position.x = Math.round(camera.transform.position.x / snap) * snap;
        mesh.transform.position.z = Math.round(camera.transform.position.z / snap) * snap;
      }
    };
    mesh.onDispose = () => {
      if (this.waterMeshes.get(gameLib) === mesh) this.waterMeshes.delete(gameLib);
    };

    gameLib.addObject(mesh);
    this.waterMeshes.set(gameLib, mesh);
    return mesh;
  }
  updateChunks(centerX, centerZ, radius = 1) {
    var centerChunkX = Math.floor(centerX / this.chunkSize), centerChunkZ = Math.floor(centerZ / this.chunkSize);
    var desired = new Map();
    for (var z = centerChunkZ - radius; z <= centerChunkZ + radius; z++) {
      for (var x = centerChunkX - radius; x <= centerChunkX + radius; x++) {
        var chunkCenterX = (x + 0.5) * this.chunkSize, chunkCenterZ = (z + 0.5) * this.chunkSize;
        var level = this.getLODLevel(Math.hypot(centerX - chunkCenterX, centerZ - chunkCenterZ));
        desired.set(x + ":" + z, { x, z, level });
      }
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
      var key = entry.x + ":" + entry.z;
      var stitchEdges = {}, edgeSegments = {};
      for (var [name, dx, dz] of [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]]) {
        var neighbor = desired.get((entry.x + dx) + ":" + (entry.z + dz));
        if (neighbor && neighbor.level > entry.level) {
          stitchEdges[name] = true;
          edgeSegments[name] = this._getSegments(neighbor.level);
        }
      }
      var level = Math.max(0, Math.floor(entry.level));
      var stitchSignature = JSON.stringify([stitchEdges, edgeSegments]);
      var cached = this.chunks.get(key);
      if (cached && cached.lodLevel === level && cached.stitchSignature === stitchSignature) {
        chunks.push(cached);
      } else {
        chunks.push(this.generateChunk(entry.x, entry.z, level, { stitchEdges, edgeSegments }));
      }
    }
    return chunks;
  }
  stream(gameLib, scene, position, radius=1) {
    var cameraPosition = position?.transform?.position || position?.position || position;
    var x = cameraPosition && Number(cameraPosition.x), z = cameraPosition && Number(cameraPosition.z);
    if (!gameLib || typeof gameLib.addObject !== "function") throw new GameLibError("ProceduralTerrain.stream requires a GameLib instance.");
    if (!Number.isFinite(x) || !Number.isFinite(z)) throw new GameLibError("ProceduralTerrain.stream position must contain finite x and z values.");
    if (!Number.isInteger(radius) || radius < 0) throw new GameLibError("ProceduralTerrain.stream radius must be a non-negative integer.");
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
  streamAroundCamera(gameLib, scene, camera, radius=1) {
    return this.stream(gameLib, scene, camera, radius);
  }
  unloadChunk(chunkX, chunkZ) {
    var key = chunkX + ":" + chunkZ;
    var chunk = this.chunks.get(key);
    var streamed = this.streamedChunks.get(key);
    this._disposeChunkFeatures(chunk);
    if (streamed && streamed !== chunk) this._disposeChunkFeatures(streamed);
    var mesh = (chunk && chunk.mesh) || (streamed && streamed.mesh) || null;
    if (mesh) {
      this._removeEngineObject(this.gameLib, mesh);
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
      const t = Math.max(0, Math.min(1, (v - 0.5) * 1.65 + 0.5));
      return t * t * (3 - 2 * t);
    };
    const s = this.biomeScale;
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

    if (this._hasBiomeSizeConstraints()) {
      const globalScale = this.getEffectiveBiomeScale();
      const baseCellSize = Math.max(48, (0.45 / Math.max(0.0001, this.biomeScale)) * globalScale);
      const cx = Math.floor(x / baseCellSize);
      const cz = Math.floor(z / baseCellSize);

      const accum = new Map();
      let rawCellSum = 0;
      let peakCellWeight = 0;

      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const cell = this._resolveBiomeCell(cx + dx, cz + dz, baseCellSize);
          const blendSpan = Math.min(baseCellSize * 0.45, Math.max(32, cell.radius * Math.max(0.35, this.biomeBlend * 2.5)));
          const outerLimit = cell.radius + blendSpan;
          const ddx = x - cell.seedX;
          const ddz = z - cell.seedZ;
          const distSq = ddx * ddx + ddz * ddz;

          if (distSq >= outerLimit * outerLimit) continue;

          const dist = Math.sqrt(distSq);
          const w = dist <= cell.radius
            ? 1
            : 1 - this._smoothstep(cell.radius, outerLimit, dist);

          if (w > 0.0001) {
            const prev = accum.get(cell.name);
            if (prev) prev.weight += w;
            else accum.set(cell.name, { name: cell.name, config: cell.config, weight: w });
            rawCellSum += w;
            if (w > peakCellWeight) peakCellWeight = w;
          }
        }
      }

      if (rawCellSum > 0) {
        const cellCoverage = Math.min(1, Math.max(peakCellWeight, rawCellSum));
        const bgCoverage = 1 - cellCoverage;

        if (bgCoverage <= 0.0001) {
          const results = Array.from(accum.values());
          for (const entry of results) entry.weight /= rawCellSum;
          results.sort((a, b) => b.weight - a.weight);
          return results;
        }

        const candidates = this._scoreBiomesAtPoint(x, z);
        const fallbackConfig = this.biomeRegistry.get(this.landscape) || { heightShape: "terrain" };
        let climateTotal = 0;
        for (const c of candidates) climateTotal += c.score;
        const climateWeights = candidates.length > 0
          ? candidates.map(c => ({ name: c.name, config: c.config, weight: c.score / climateTotal }))
          : [{ name: this.landscape, config: fallbackConfig, weight: 1 }];

        const merged = new Map();
        for (const entry of accum.values()) {
          merged.set(entry.name, {
            name: entry.name,
            config: entry.config,
            weight: (entry.weight / rawCellSum) * cellCoverage
          });
        }
        for (const bg of climateWeights) {
          const existing = merged.get(bg.name);
          if (existing) existing.weight += bg.weight * bgCoverage;
          else merged.set(bg.name, { name: bg.name, config: bg.config, weight: bg.weight * bgCoverage });
        }

        const results = Array.from(merged.values());
        results.sort((a, b) => b.weight - a.weight);
        return results;
      }
    }

    const candidates = this._scoreBiomesAtPoint(x, z);
    if (candidates.length === 0) {
      const fallback = this.biomeRegistry.get(this.landscape) || { heightShape: "terrain" };
      return [{ name: this.landscape, config: fallback, weight: 1 }];
    }
    let total = 0;
    for (const c of candidates) total += c.score;
    return candidates.map(c => ({ name: c.name, config: c.config, weight: c.score / total }));
  }
  getDominantBiome(x, z) {
    return this.getBiomeWeights(x, z)[0];
  }
  findBiome(biomeName, startX = 0, startZ = 0, maxRadius = 8000, step = 48) {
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
