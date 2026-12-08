import workerSource from "./ProceduralTerrain.worker.js?worker"

function workerOptions(terrain) {
  if (typeof terrain._serializeWorkerConfig === "function") {
    const serialized = terrain._serializeWorkerConfig();
    if (terrain.water) {
      serialized.water = {
        ...serialized.water,
        size: terrain.water.size
      };
    }
    return serialized;
  }

  // Fallback if _serializeWorkerConfig is unavailable
  const biomes = {};
  for (const [name, config] of terrain.biomeRegistry) {
    const { heightFn, conditions, ...rest } = config;
    const workerConfig = { ...rest };
    if (typeof heightFn === "function") {
      workerConfig.heightFnSource = heightFn.toString();
    } else if (typeof config.heightFnSource === "string") {
      workerConfig.heightFnSource = config.heightFnSource;
    }
    if (conditions && typeof conditions === "object") {
      const { where, ...cloneableConditions } = conditions;
      if (typeof where === "function") {
        cloneableConditions.whereSource = where.toString();
      }
      workerConfig.conditions = cloneableConditions;
    }
    biomes[name] = workerConfig;
  }

  const safeWater = terrain.water
    ? { enabled: terrain.water.enabled, level: terrain.water.level, color: terrain.water.color, size: terrain.water.size }
    : undefined;

  return {
    seed: terrain.seed,
    worldScale: terrain.worldScale,
    smoothness: terrain.smoothness,
    scale: terrain.scale,
    heightScale: terrain.heightScale,
    octaves: terrain.octaves,
    chunkSize: terrain.chunkSize,
    segmentSize: terrain.segmentSize,
    lodDistances: terrain.lodDistances,
    lodSegments: terrain.lodSegments,
    landscape: terrain.landscape,
    multiBiome: Boolean(terrain.multiBiome),
    biomeScale: terrain.biomeScale,
    biomeBlend: terrain.biomeBlend,
    activeBiomes: terrain.activeBiomes,
    biomes,
    lodLevels: terrain.lodLevels,
    palette: terrain.palette,
    elevationThresholds: terrain.elevationThresholds,
    waterLevel: terrain.waterLevel,
    water: safeWater,
    noiseMode: terrain.noiseMode,
    domainWarp: terrain.domainWarp,
    terrace: terrain.terrace,
    macroBasin: terrain.macroBasin,
    featureRules: terrain.featureRules,
    featureDensity: terrain.featureDensity,
    featureJitter: terrain.featureJitter,
    spawnRules: Array.isArray(terrain.spawnRules) ? terrain.spawnRules : null,
    spawnDensity: terrain.spawnDensity,
    spawnScale: terrain.spawnScale,
    spawnLocations: typeof terrain.spawnLocations === "function" ? null : terrain.spawnLocations,
    featureGeneratorSource: typeof terrain.featureGenerator === "function"
      ? terrain.featureGenerator.toString()
      : null,
  };
}

function runWorker(options, chunks) {
  if (typeof Worker !== "function" || typeof Blob !== "function" || !globalThis.URL?.createObjectURL) {
    return Promise.reject(new Error("Terrain worker generation requires browser Worker and Blob support."));
  }
  return new Promise((resolve, reject) => {
    const blobUrl = URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" }));
    let worker;
    try {
      worker = new Worker(blobUrl);
    } catch (error) {
      URL.revokeObjectURL(blobUrl);
      reject(error);
      return;
    }
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      worker.terminate();
      URL.revokeObjectURL(blobUrl);
      callback(value);
    };
    worker.onmessage = event => {
      if (event.data && event.data.error) finish(reject, new Error(event.data.error));
      else finish(resolve, event.data.chunks);
    };
    worker.onerror = event => {
      event.preventDefault?.();
      finish(reject, new Error(event.message || "Terrain worker failed."));
    };
    worker.onmessageerror = () => finish(reject, new Error("Could not read the terrain worker response."));
    try {
      worker.postMessage({ options, chunks });
    } catch (error) {
      finish(reject, error);
    }
  });
}

function generateChunkInWorker(terrain, chunkX = 0, chunkZ = 0, lodLevel = 0) {
  const key = chunkX + ":" + chunkZ;
  const stitching = terrain._stitchEdgesFromNeighbors(chunkX, chunkZ, lodLevel);
  let options;
  try {
    options = workerOptions(terrain);
  } catch (error) {
    return Promise.reject(error);
  }
  return runWorker(options, [{ chunkX, chunkZ, lodLevel, stitching }])
    .then(chunks => {
      const chunk = chunks[0];
      const prev = terrain.chunks.get(key);
      if (prev?.mesh) {
        if (terrain.gameLib && typeof terrain.gameLib.removeObject === "function") terrain.gameLib.removeObject(prev.mesh);
        prev.mesh.dispose();
      }
      terrain.chunks.set(key, chunk);
      return chunk;
    });
}

function updateChunksInWorker(terrain, centerX, centerZ, radius = 1) {
  const centerChunkX = Math.floor(centerX / terrain.chunkSize);
  const centerChunkZ = Math.floor(centerZ / terrain.chunkSize);
  const desired = new Map();
  for (let z = centerChunkZ - radius; z <= centerChunkZ + radius; z++) {
    for (let x = centerChunkX - radius; x <= centerChunkX + radius; x++) {
      const chunkCenterX = (x + 0.5) * terrain.chunkSize;
      const chunkCenterZ = (z + 0.5) * terrain.chunkSize;
      const distance = Math.hypot(centerX - chunkCenterX, centerZ - chunkCenterZ);
      desired.set(x + ":" + z, { x, z, lodLevel: terrain.getLODLevel(distance) });
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const entry of desired.values()) {
      for (const [dx, dz] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        const neighbor = desired.get((entry.x + dx) + ":" + (entry.z + dz));
        if (!neighbor) continue;
        if (entry.lodLevel > neighbor.level + 1) { entry.lodLevel = neighbor.level + 1; changed = true; }
        if (neighbor.lodLevel > entry.lodLevel + 1) { neighbor.lodLevel = entry.lodLevel + 1; changed = true; }
      }
    }
  }
  const chunks = [];
  for (const entry of desired.values()) {
    const stitchEdges = {}, edgeSegments = {};
    for (const [name, dx, dz] of [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]]) {
      const neighbor = desired.get((entry.x + dx) + ":" + (entry.z + dz));
      if (neighbor && neighbor.lodLevel > entry.lodLevel) {
        stitchEdges[name] = true;
        edgeSegments[name] = terrain._getSegments(neighbor.lodLevel);
      }
    }
    chunks.push({ chunkX: entry.x, chunkZ: entry.z, lodLevel: entry.lodLevel, stitching: { stitchEdges, edgeSegments } });
  }
  let options;
  try {
    options = workerOptions(terrain);
  } catch (error) {
    return Promise.reject(error);
  }
  return runWorker(options, chunks)
    .then(generated => {
      for (const chunk of generated) {
        const prev = terrain.chunks.get(chunk.key);
        chunk.mesh = prev?.mesh || null;
        chunk._needsMeshSwap = true;
        terrain.chunks.set(chunk.key, chunk);
        terrain.streamedChunks.set(chunk.key, chunk);
      }
      return generated;
    });
}

export { generateChunkInWorker, updateChunksInWorker }
