import { GameLibCore } from "../../Core/index.js"
import { TerrainFunctions } from "../../Core/TerrainFunctions.js"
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
    this.materials = options.materials || options.biomeMaterials || {};
    this.spawnScale = options.spawnScale ?? options.featureScale ?? 1;

    this.heightFnSource = this._normalizeScript(options.heightFnSource ?? options.heightFn);
    this.heightFn = typeof options.heightFn === "function" ? options.heightFn : null;

    this.spawnLocations = options.spawnLocations || options.spawnWhere || null;
    this.spawnLocationsSource = this._normalizeScript(options.spawnLocationsSource ?? this.spawnLocations);

    this.spawnRules = options.spawnRules || options.spawns || null;
    this.spawnRulesSource = this._normalizeScript(options.spawnRulesSource ?? this.spawnRules);

    this.featureGeneratorSource = null;
    this.featureGenerator = null;
    const rawFeatureGen = options.featureGeneratorSource ?? options.featureGenerator ?? options.features ?? null;
    const fgAst = this._normalizeScript(rawFeatureGen);
    if (fgAst) {
      this.featureGeneratorSource = fgAst;
      this.featureGenerator = this.runTerrainScript.bind(this, fgAst);
    } else if (typeof rawFeatureGen === "function") {
      this.featureGenerator = rawFeatureGen;
    }
  }

  _normalizeScript(source) {
    if (!source) return null;
    if (typeof source === "string") {
      try {
        source = JSON.parse(source);
      } catch {
        return null;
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
      throw new Error("Invalid terrain script AST: expected { params, body }.");
    }
    if (script.params[0] === "terrain" && args[0] !== this) {
      args = [this, ...args];
    }
    return TerrainFunctions.execute(this, script, args);
  }

  get type() {
    return "2d";
  }

  configure(options={}) {
    if (options.seed != null) { this.seed = options.seed; this.noise = options.noise || new GameLibCore.ProceduralNoise(this.seed); }
    if (options.noise != null) this.noise = options.noise;
    if (options.scale != null) this.scale = options.scale;
    if (options.terrainScale != null) this.terrainScale = Math.max(0.01, Number(options.terrainScale) || 1);
    if (options.worldScale != null) this.terrainScale = Math.max(0.01, Number(options.terrainScale) || 1);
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
    if (options.materials != null) this.materials = options.materials;
    if (options.biomeMaterials != null) this.materials = options.biomeMaterials;
    if (options.spawnScale != null) this.spawnScale = options.spawnScale;
    if (options.featureScale != null) this.spawnScale = options.featureScale;

    if (options.heightFnSource != null || options.heightFn != null) {
      const rawHeight = options.heightFnSource ?? options.heightFn;
      this.heightFnSource = this._normalizeScript(rawHeight);
      this.heightFn = typeof rawHeight === "function" ? rawHeight : null;
    }

    if (options.featureGeneratorSource != null) {
      this.featureGeneratorSource = this._normalizeScript(options.featureGeneratorSource);
      this.featureGenerator = this.featureGeneratorSource
        ? this.runTerrainScript.bind(this, this.featureGeneratorSource)
        : null;
    } else if (options.featureGenerator != null || options.features != null) {
      const rawFg = options.featureGenerator ?? options.features;
      const fgAst = this._normalizeScript(rawFg);
      this.featureGeneratorSource = fgAst;
      this.featureGenerator = fgAst
        ? this.runTerrainScript.bind(this, fgAst)
        : (typeof rawFg === "function" ? rawFg : null);
    }

    if (options.spawnRulesSource != null || options.spawnRules != null || options.spawns != null) {
      const rawRules = options.spawnRulesSource ?? options.spawnRules ?? options.spawns;
      this.spawnRules = rawRules;
      this.spawnRulesSource = this._normalizeScript(rawRules);
    }

    if (options.spawnLocationsSource != null || options.spawnLocations != null || options.spawnWhere != null) {
      const rawLocs = options.spawnLocationsSource ?? options.spawnLocations ?? options.spawnWhere;
      this.spawnLocations = rawLocs;
      this.spawnLocationsSource = this._normalizeScript(rawLocs);
    }

    return this;
  }

  setScale(scale) { this.scale = Number(scale); return this; }
  setTerrainScale(scale) { this.terrainScale = Math.max(0.01, Number(scale) || 1); return this; }
  setWorldScale(scale) { return this.setTerrainScale(scale); }
  setSmoothing(enabled) { this.smoothing = Boolean(enabled); return this; }
  setTerracing(options=true) { this.terrace = options; return this; }
  setHeightScale(heightScale) { this.heightScale = Number(heightScale); return this; }
  setHeightFn(fnOrAst) {
    this.heightFnSource = this._normalizeScript(fnOrAst);
    this.heightFn = typeof fnOrAst === "function" ? fnOrAst : null;
    return this;
  }
  setHeightFunction(fnOrAst) { return this.setHeightFn(fnOrAst); }
  setLandscape(landscape) { this.landscape = landscape; return this; }
  setBiome(landscape) { return this.setLandscape(landscape); }
  setMaterials(materials) { this.materials = materials || {}; return this; }
  setBiomeMaterials(materials) { return this.setMaterials(materials); }
  setSpawnRules(rules) {
    this.spawnRules = rules || null;
    this.spawnRulesSource = this._normalizeScript(this.spawnRules);
    return this;
  }
  setSpawns(rules) { return this.setSpawnRules(rules); }
  setSpawnScale(scale) { this.spawnScale = Math.max(0.01, Number(scale) || 1); return this; }
  setFeatureScale(scale) { return this.setSpawnScale(scale); }
  setSpawnLocations(locations) {
    this.spawnLocations = locations || null;
    this.spawnLocationsSource = this._normalizeScript(this.spawnLocations);
    return this;
  }
  setSpawnWhere(locations) { return this.setSpawnLocations(locations); }
  setFeatureGenerator(generator) {
    const fgAst = this._normalizeScript(generator);
    if (fgAst) {
      this.featureGeneratorSource = fgAst;
      this.featureGenerator = this.runTerrainScript.bind(this, fgAst);
    } else {
      this.featureGeneratorSource = null;
      this.featureGenerator = typeof generator === "function" ? generator : null;
    }
    return this;
  }

  getHeight(x, y=0) {
    var sampleScale = this.scale / this.terrainScale;
    var height;

    if (this.heightFnSource || this.heightFn) {
      var args = [
        x / this.terrainScale,
        y / this.terrainScale,
        this.noise,
        this.heightScale,
        this.octaves
      ];
      var customHeight = this.heightFnSource
        ? this.runTerrainScript(this.heightFnSource, ...args)
        : this.heightFn(...args);
      if (!Number.isFinite(customHeight)) {
        throw new Error("Terrain heightFn must return a finite number.");
      }
      height = customHeight * this.terrainScale;
    } else {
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
      height = value * this.heightScale * this.terrainScale;
    }

    if (this.terrace) {
      var options = typeof this.terrace === "object" ? this.terrace : {};
      var step = Math.max(0.001, options.step ?? this.heightScale * this.terrainScale / 8);
      var amount = Math.max(0, Math.min(1, options.strength ?? 1));
      var quantized = Math.round(height / step) * step;
      height += (quantized - height) * amount;
    }
    if (this.flatAreaRemoval) {
      var detail = (this.noise.fbm(x * sampleScale * 5.5 + 181.1, y * sampleScale * 5.5 + 337.7, 3) - 0.5);
      height += detail * Math.max(Math.abs(this.heightScale) * this.terrainScale * 0.012, 0.01);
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
    if (!this.spawnLocations && !this.spawnLocationsSource) return true;
    if (this.spawnLocationsSource) return this.runTerrainScript(this.spawnLocationsSource, x, y) !== false;
    if (typeof this.spawnLocations === "function") return this.spawnLocations(x, y) !== false;
    if (Array.isArray(this.spawnLocations)) return this.spawnLocations.some(location => {
      var locAst = this._normalizeScript(location);
      if (locAst) return this.runTerrainScript(locAst, x, y) !== false;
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
    if (!this.spawnRules && !this.spawnRulesSource) return true;
    if (this.spawnRulesSource) return this.runTerrainScript(this.spawnRulesSource, biome, x, y) !== false;
    if (typeof this.spawnRules === "function") return this.spawnRules(biome, x, y) !== false;
    var rule = this.spawnRules[biome] ?? this.spawnRules.types?.[biome] ?? this.spawnRules;
    if (rule === false) return false;
    if (rule == null) return true;
    if (typeof rule === "number") return this.noise.hash(x, y) < rule;
    var ruleAst = this._normalizeScript(rule);
    if (ruleAst) return this.runTerrainScript(ruleAst, x, y, biome) !== false;
    if (typeof rule === "object") {
      if (rule.enabled === false) return false;
      if (rule.probability != null && this.noise.hash(x, y) >= rule.probability) return false;
      var whereAst = this._normalizeScript(rule.whereSource ?? rule.where);
      if (whereAst && this.runTerrainScript(whereAst, x, y, biome) === false) return false;
      if (!whereAst && typeof rule.where === "function" && rule.where(x, y) === false) return false;
    }
    return true;
  }

  _serializeWorkerConfig() {
    return {
      seed: this.seed,
      scale: this.scale,
      terrainScale: this.terrainScale,
      octaves: this.octaves,
      heightScale: this.heightScale,
      terrace: this.terrace,
      smoothing: this.smoothing,
      flatAreaRemoval: this.flatAreaRemoval,
      landscape: this.landscape,
      materials: this.materials,
      spawnScale: this.spawnScale,
      heightFnSource: this.heightFnSource || null,
      featureGeneratorSource: this.featureGeneratorSource || null,
      spawnRules: typeof this.spawnRules === "function" ? null : this.spawnRules,
      spawnRulesSource: this.spawnRulesSource || null,
      spawnLocations: typeof this.spawnLocations === "function" ? null : this.spawnLocations,
      spawnLocationsSource: this.spawnLocationsSource || null
    };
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
          if (feature && this._spawnAllows(feature.biome || biome, worldX, worldY)) {
            features.push({ x: worldX, y: worldY, ...feature });
          }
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
