import { GameLibCore } from "../../Core/index.js";
import { TerrainFunctions } from "../../Core/TerrainFunctions.js";
import { Box } from "../Box.js";
import { Coord } from "../Coord.js";
import { Size } from "../Size.js";
import { Renderable } from "../Renderable.js";
import { Sprite } from "../Sprite.js";
import { generateChunksInWorker } from "./ProceduralTerrainWorker.js";

const DEFAULT_2D_PALETTE = {
  water: "#14426b",
  sand: "#b89e66",
  grass: "#3d7a33",
  rock: "#615c57",
  snow: "#e0e8f0"
};

class TerrainChunkRenderable extends Renderable {
  constructor(gameLib, scene, chunk, bounds, canvas) {
    super(scene, bounds.coord, bounds.size);
    this.gameLib = gameLib;
    this.scene = scene;
    this.chunk = chunk;
    this.bounds = bounds;
    this.canvas = canvas;
    this.overlay = false;
    this._active = true;
  }

  isActive() {
    return this._active;
  }

  shouldRender() {
    if (!this._active || !this.canvas) return false;
    const viewport = this.gameLib?._viewport;
    return viewport ? this.bounds.checkCollision(viewport) : true;
  }

  draw() {
    if (!this.canvas || !this.gameLib?.ctx) return;
    this.gameLib.ctx.drawImage(
      this.canvas,
      this.bounds.x,
      this.bounds.y,
      this.bounds.width,
      this.bounds.height
    );
  }
}

class TerrainFeatureSprite extends Sprite {
  constructor(gameLib, scene, feature, prototype, tileSize) {
    const width = prototype?.width ?? feature.width ?? tileSize;
    const height = prototype?.height ?? feature.height ?? tileSize;
    const offsetX = prototype?.offsetX ?? 0;
    const offsetY = prototype?.offsetY ?? 0;
    const scale = Number.isFinite(feature.scale) ? feature.scale : 1;
    const scaledW = width * scale;
    const scaledH = height * scale;
    const px = feature.x * tileSize + offsetX - (scaledW - tileSize) * 0.5;
    const py = feature.y * tileSize + offsetY - (scaledH - tileSize) * 0.5;

    const coord = new Coord(px, py);
    const size = new Size(scaledW, scaledH);
    super(scene, coord, size, prototype?.image || null);

    this.gameLib = gameLib;
    this.scene = scene;
    this.coord = coord;
    this.size = size;
    this.box = new Box(coord, size);
    this.image = prototype?.image || null;
    this.color = prototype?.color || null;
    this.feature = feature;
    this.yaw = feature.yaw ?? 0;
  }

  checkCollision(otherBox) {
    return this.box.checkCollision(otherBox);
  }

  update() {}

  draw() {
    const ctx = this.gameLib?.ctx;
    if (!ctx) return;

    if (this.yaw) {
      const cx = this.coord.x + this.size.width * 0.5;
      const cy = this.coord.y + this.size.height * 0.5;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.yaw);
      if (this.image) {
        ctx.drawImage(this.image, -this.size.width * 0.5, -this.size.height * 0.5, this.size.width, this.size.height);
      } else if (this.color) {
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size.width * 0.5, -this.size.height * 0.5, this.size.width, this.size.height);
      }
      ctx.restore();
      return;
    }

    if (this.image) {
      ctx.drawImage(this.image, this.coord.x, this.coord.y, this.size.width, this.size.height);
    } else if (this.color) {
      ctx.fillStyle = this.color;
      ctx.fillRect(this.coord.x, this.coord.y, this.size.width, this.size.height);
    }
  }
}

class ProceduralTerrain {
  constructor(options = {}) {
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

    this.tileSize = Math.max(1, Number(options.tileSize ?? 16) || 16);
    this.chunkWidth = Math.max(1, Math.floor(options.chunkWidth ?? options.chunkSize ?? 16));
    this.chunkHeight = Math.max(1, Math.floor(options.chunkHeight ?? options.chunkSize ?? 16));
    this.waterLevel = options.waterLevel ?? -0.2;
    this.elevationThresholds = options.elevationThresholds || options.biomeThresholds || {};
    this.palette = { ...DEFAULT_2D_PALETTE, ...(options.palette || options.biomePalette || {}) };
    this.materials = options.materials || options.biomeMaterials || {};
    this.spawnScale = options.spawnScale ?? options.featureScale ?? 1;

    this.chunks = new Map();
    this.streamedChunks = new Map();
    this.gameLib = options.gameLib || null;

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
      } catch (e) {
        throw new GameLibCore.Error(`Invalid terrain script JSON: ${e.message}`);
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
      throw new GameLibCore.Error("Invalid terrain script AST: expected { params, body }.");
    }
    if (script.params[0] === "terrain" && args[0] !== this) {
      args = [this, ...args];
    }
    return TerrainFunctions.execute(this, script, args);
  }

  get type() {
    return "2d";
  }

  configure(options = {}) {
    if (options.seed != null) { this.seed = options.seed; this.noise = options.noise || new GameLibCore.ProceduralNoise(this.seed); }
    if (options.noise != null) this.noise = options.noise;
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
    if (options.tileSize != null) this.tileSize = Math.max(1, Number(options.tileSize) || 16);
    if (options.chunkSize != null) {
      this.chunkWidth = Math.max(1, Math.floor(options.chunkSize));
      this.chunkHeight = Math.max(1, Math.floor(options.chunkSize));
    }
    if (options.chunkWidth != null) this.chunkWidth = Math.max(1, Math.floor(options.chunkWidth));
    if (options.chunkHeight != null) this.chunkHeight = Math.max(1, Math.floor(options.chunkHeight));
    if (options.waterLevel != null) this.waterLevel = Number(options.waterLevel);
    if (options.elevationThresholds != null) this.elevationThresholds = options.elevationThresholds;
    if (options.biomeThresholds != null) this.elevationThresholds = options.biomeThresholds;
    if (options.palette != null) this.palette = { ...this.palette, ...options.palette };
    if (options.biomePalette != null) this.palette = { ...this.palette, ...options.biomePalette };
    if (options.materials != null) this.materials = options.materials;
    if (options.biomeMaterials != null) this.materials = options.biomeMaterials;
    if (options.spawnScale != null) this.spawnScale = options.spawnScale;
    if (options.featureScale != null) this.spawnScale = options.featureScale;
    if (options.gameLib != null) this.gameLib = options.gameLib;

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

    this.clearChunks();
    return this;
  }

  setScale(scale) { this.scale = Number(scale); this.clearChunks(); return this; }
  setTerrainScale(scale) { this.terrainScale = Math.max(0.01, Number(scale) || 1); this.clearChunks(); return this; }
  setWorldScale(scale) { return this.setTerrainScale(scale); }
  setTileSize(tileSize) { this.tileSize = Math.max(1, Number(tileSize) || 16); this.clearChunks(); return this; }
  setSmoothing(enabled) { this.smoothing = Boolean(enabled); this.clearChunks(); return this; }
  setTerracing(options = true) { this.terrace = options; this.clearChunks(); return this; }
  setHeightScale(heightScale) { this.heightScale = Number(heightScale); this.clearChunks(); return this; }
  setWaterLevel(level) { this.waterLevel = Number(level); this.clearChunks(); return this; }
  setPalette(palette) { this.palette = { ...DEFAULT_2D_PALETTE, ...(palette || {}) }; this.clearChunks(); return this; }
  setElevationThresholds(thresholds) { this.elevationThresholds = thresholds || {}; this.clearChunks(); return this; }
  setHeightFn(fnOrAst) {
    this.heightFnSource = this._normalizeScript(fnOrAst);
    this.heightFn = typeof fnOrAst === "function" ? fnOrAst : null;
    this.clearChunks();
    return this;
  }
  setHeightFunction(fnOrAst) { return this.setHeightFn(fnOrAst); }
  setLandscape(landscape) { this.landscape = landscape; this.clearChunks(); return this; }
  setBiome(landscape) { return this.setLandscape(landscape); }
  setMaterials(materials) { this.materials = materials || {}; this.clearChunks(); return this; }
  setBiomeMaterials(materials) { return this.setMaterials(materials); }
  setSpawnRules(rules) {
    this.spawnRules = rules || null;
    this.spawnRulesSource = this._normalizeScript(this.spawnRules);
    this.clearChunks();
    return this;
  }
  setSpawns(rules) { return this.setSpawnRules(rules); }
  setSpawnScale(scale) { this.spawnScale = Math.max(0.01, Number(scale) || 1); this.clearChunks(); return this; }
  setFeatureScale(scale) { return this.setSpawnScale(scale); }
  setSpawnLocations(locations) {
    this.spawnLocations = locations || null;
    this.spawnLocationsSource = this._normalizeScript(this.spawnLocations);
    this.clearChunks();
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
    this.clearChunks();
    return this;
  }

  worldToTile(px, py) {
    return new Coord(Math.floor(px / this.tileSize), Math.floor(py / this.tileSize));
  }

  tileToWorld(tileX, tileY) {
    return new Coord(tileX * this.tileSize, tileY * this.tileSize);
  }

  getHeight(x, y = 0) {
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
        throw new GameLibCore.Error("Terrain heightFn must return a finite number.");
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

  getBiomeThresholds() {
    return {
      water: this.elevationThresholds.water ?? this.waterLevel,
      sand: this.elevationThresholds.sand ?? 0,
      rock: this.elevationThresholds.rock ?? 0.4,
      snow: this.elevationThresholds.snow ?? 0.65
    };
  }

  getBiome(x, y = 0) {
    var height = this.getHeight(x, y);
    var thresholds = this.getBiomeThresholds();
    if (height < thresholds.water) return "water";
    if (height < thresholds.sand) return "sand";
    if (height > thresholds.snow) return "snow";
    if (height > thresholds.rock) return "rock";
    return "grass";
  }

  getMaterial(biome) {
    return this.materials && this.materials[biome] != null ? this.materials[biome] : null;
  }

  getBiomeMaterial(biome) {
    return this.getMaterial(biome);
  }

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
      tileSize: this.tileSize,
      chunkWidth: this.chunkWidth,
      chunkHeight: this.chunkHeight,
      waterLevel: this.waterLevel,
      elevationThresholds: this.elevationThresholds,
      palette: this.palette,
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

  generateChunk(chunkX = 0, chunkY = 0, width = this.chunkWidth, height = this.chunkHeight) {
    var key = chunkX + ":" + chunkY;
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
    var bounds = new Box(
      new Coord(originX * this.tileSize, originY * this.tileSize),
      new Size(width * this.tileSize, height * this.tileSize)
    );
    var chunk = { key, chunkX, chunkY, originX, originY, width, height, bounds, cells, features };
    this.chunks.set(key, chunk);
    return chunk;
  }

  _renderChunkToCanvas(chunk) {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = chunk.width * this.tileSize;
    canvas.height = chunk.height * this.tileSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    for (let y = 0; y < chunk.height; y++) {
      const row = chunk.cells[y];
      for (let x = 0; x < chunk.width; x++) {
        const cell = row[x];
        const mat = cell.material;
        const px = x * this.tileSize;
        const py = y * this.tileSize;

        if (mat && typeof mat === "object" && (mat instanceof HTMLImageElement || mat instanceof HTMLCanvasElement || mat.width)) {
          ctx.drawImage(mat, px, py, this.tileSize, this.tileSize);
        } else {
          ctx.fillStyle = (typeof mat === "string" ? mat : mat?.color) || this.palette[cell.biome] || DEFAULT_2D_PALETTE.grass;
          ctx.fillRect(px, py, this.tileSize, this.tileSize);
        }
      }
    }
    return canvas;
  }

  _removeChunkFromEngine(chunk, gameLib = this.gameLib) {
    if (!chunk || !gameLib) return;
    if (chunk.renderable && Array.isArray(gameLib._renderables)) {
      const idx = gameLib._renderables.indexOf(chunk.renderable);
      if (idx !== -1) gameLib._renderables.splice(idx, 1);
    }
    chunk.renderable = null;

    if (Array.isArray(chunk.featureSprites) && Array.isArray(gameLib._sprites)) {
      for (const sprite of chunk.featureSprites) {
        const idx = gameLib._sprites.indexOf(sprite);
        if (idx !== -1) gameLib._sprites.splice(idx, 1);
      }
    }
    chunk.featureSprites = null;
  }

  generateChunkRenderable(gameLib, scene, chunkX = 0, chunkY = 0, options = {}) {
    if (!gameLib || typeof gameLib.addRenderable !== "function") {
      throw new GameLibCore.Error("ProceduralTerrain.generateChunkRenderable requires a GameLib2D instance.");
    }
    this.gameLib = gameLib;
    const width = options.width ?? this.chunkWidth;
    const height = options.height ?? this.chunkHeight;
    const key = chunkX + ":" + chunkY;
    const cached = this.chunks.get(key);
    const chunk = (cached && !options.forceRebuild)
      ? cached
      : this.generateChunk(chunkX, chunkY, width, height);

    if (chunk.renderable) {
      this._removeChunkFromEngine(chunk, gameLib);
    }

    const targetScene = scene ?? gameLib.getScene();
    const canvas = this._renderChunkToCanvas(chunk);
    const renderable = new TerrainChunkRenderable(gameLib, targetScene, chunk, chunk.bounds, canvas);
    gameLib.addRenderable(renderable);
    chunk.renderable = renderable;

    if (options.featurePrototypes) {
      this.createFeatureSprites(gameLib, targetScene, chunk, options.featurePrototypes);
    }

    return renderable;
  }

  createFeatureSprites(gameLib, scene, chunk, prototypes = {}) {
    if (!gameLib || typeof gameLib.addSprite !== "function") {
      throw new GameLibCore.Error("ProceduralTerrain.createFeatureSprites requires a GameLib2D instance.");
    }
    this.gameLib = gameLib;

    if (Array.isArray(chunk.featureSprites) && Array.isArray(gameLib._sprites)) {
      for (const existing of chunk.featureSprites) {
        const idx = gameLib._sprites.indexOf(existing);
        if (idx !== -1) gameLib._sprites.splice(idx, 1);
      }
    }

    const targetScene = scene ?? gameLib.getScene();
    const sprites = [];
    for (const feature of chunk.features || []) {
      const proto = prototypes[feature.type];
      if (!proto) continue;
      const sprite = new TerrainFeatureSprite(gameLib, targetScene, feature, proto, this.tileSize);
      gameLib.addSprite(sprite);
      sprites.push(sprite);
    }
    chunk.featureSprites = sprites;
    return sprites;
  }

  unloadChunk(chunkX, chunkY) {
    const key = chunkX + ":" + chunkY;
    const chunk = this.chunks.get(key) || this.streamedChunks.get(key);
    if (chunk) {
      this._removeChunkFromEngine(chunk, this.gameLib);
    }
    this.chunks.delete(key);
    this.streamedChunks.delete(key);
    return chunk || null;
  }

  clearChunks() {
    for (const chunk of this.chunks.values()) {
      this._removeChunkFromEngine(chunk, this.gameLib);
    }
    this.chunks.clear();
    this.streamedChunks.clear();
    return this;
  }

  generate(width = this.chunkWidth, height = this.chunkHeight, originX = 0, originY = 0) {
    return this.generateChunk(Math.floor(originX / width), Math.floor(originY / height), width, height);
  }

  generateGrid(width = this.chunkWidth, height = this.chunkHeight, originX = 0, originY = 0) {
    return this.generate(width, height, originX, originY).cells;
  }

  getTile(x, y) {
    var biome = this.getBiome(x, y);
    return { x, y, height: this.getHeight(x, y), biome, material: this.getMaterial(biome) };
  }

  getTileAtWorld(px, py) {
    const tile = this.worldToTile(px, py);
    return this.getTile(tile.x, tile.y);
  }

  stream(gameLibOrTarget, sceneOrRadius = 1, radius = 1, width = this.chunkWidth, height = this.chunkHeight) {
    // Mode 1: GameLib2D instance with _viewport (Box)
    if (gameLibOrTarget && typeof gameLibOrTarget.addRenderable === "function") {
      const gameLib = gameLibOrTarget;
      this.gameLib = gameLib;
      const scene = typeof sceneOrRadius === "string" ? sceneOrRadius : gameLib.getScene();
      const padRadius = typeof sceneOrRadius === "number" ? sceneOrRadius : radius;
      const viewport = gameLib._viewport;
      const chunkPxW = width * this.tileSize;
      const chunkPxH = height * this.tileSize;

      const minChunkX = Math.floor(viewport.x / chunkPxW) - padRadius;
      const maxChunkX = Math.floor((viewport.x + viewport.width) / chunkPxW) + padRadius;
      const minChunkY = Math.floor(viewport.y / chunkPxH) - padRadius;
      const maxChunkY = Math.floor((viewport.y + viewport.height) / chunkPxH) + padRadius;

      const activeKeys = new Set();
      const renderables = [];

      for (let cy = minChunkY; cy <= maxChunkY; cy++) {
        for (let cx = minChunkX; cx <= maxChunkX; cx++) {
          const key = cx + ":" + cy;
          activeKeys.add(key);
          const cached = this.chunks.get(key);
          if (cached && cached.renderable && cached.renderable.scene === scene) {
            this.streamedChunks.set(key, cached);
            renderables.push(cached.renderable);
          } else {
            const renderable = this.generateChunkRenderable(gameLib, scene, cx, cy, { width, height });
            this.streamedChunks.set(key, renderable.chunk);
            renderables.push(renderable);
          }
        }
      }

      for (const key of Array.from(this.streamedChunks.keys())) {
        if (!activeKeys.has(key)) {
          const [ux, uy] = key.split(":").map(Number);
          this.unloadChunk(ux, uy);
        }
      }

      return renderables;
    }

    // Mode 2: Worker / raw coordinate or Box/Sprite target fallback
    const padRadius = typeof sceneOrRadius === "number" ? sceneOrRadius : radius;
    const position = gameLibOrTarget?.coord || gameLibOrTarget?.position || gameLibOrTarget;
    const px = Number(position?.x ?? 0);
    const py = Number(position?.y ?? position?.z ?? 0);
    const centerX = Math.floor(px / (width * this.tileSize));
    const centerY = Math.floor(py / (height * this.tileSize));
    const chunks = [];
    for (let chunkY = centerY - padRadius; chunkY <= centerY + padRadius; chunkY++) {
      for (let chunkX = centerX - padRadius; chunkX <= centerX + padRadius; chunkX++) {
        chunks.push({ chunkX, chunkY, width, height });
      }
    }
    return generateChunksInWorker(this, chunks);
  }

  streamAroundViewport(gameLib, scene, radius = 1, width = this.chunkWidth, height = this.chunkHeight) {
    return this.stream(gameLib, scene, radius, width, height);
  }
}

class LandscapeGenerator extends ProceduralTerrain {}
export { ProceduralTerrain, LandscapeGenerator, TerrainChunkRenderable, TerrainFeatureSprite };
