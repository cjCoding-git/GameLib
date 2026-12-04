function workerOptions(terrain) {
  return {
    seed: terrain.seed,
    scale: terrain.scale,
    heightScale: terrain.heightScale,
    octaves: terrain.octaves,
    chunkSize: terrain.chunkSize,
    segmentSize: terrain.segmentSize,
    lodDistances: terrain.lodDistances,
    lodSegments: terrain.lodSegments,
    landscape: terrain.landscape,
    materials: terrain.materials,
    spawnRules: terrain.spawnRules,
    spawnScale: terrain.spawnScale,
    spawnLocations: terrain.spawnLocations
  };
}

function runWorker(workerUrl, options, chunks) {
  if (typeof Worker !== "function") {
    return Promise.reject(new Error("Terrain worker generation requires browser module Worker support."));
  }
  return new Promise((resolve, reject) => {
    var worker;
    try {
      worker = new Worker(workerUrl, { type: "module" });
    } catch (error) {
      reject(error);
      return;
    }
    var finish = (callback, value) => {
      worker.terminate();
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

function generateChunkInWorker(terrain, chunkX=0, chunkZ=0, lodLevel=0) {
  const key = chunkX + ":" + chunkZ;
  return runWorker(new URL("./ProceduralTerrain.worker.js", import.meta.url), workerOptions(terrain), [{ chunkX, chunkZ, lodLevel }])
    .then(chunks => {
      const chunk = chunks[0];
      terrain.chunks.set(key, chunk);
      return chunk;
    });
}

function updateChunksInWorker(terrain, centerX, centerZ, radius=1) {
  const centerChunkX = Math.floor(centerX / terrain.chunkSize);
  const centerChunkZ = Math.floor(centerZ / terrain.chunkSize);
  const chunks = [];
  for (let z = centerChunkZ - radius; z <= centerChunkZ + radius; z++) {
    for (let x = centerChunkX - radius; x <= centerChunkX + radius; x++) {
      const chunkCenterX = (x + 0.5) * terrain.chunkSize;
      const chunkCenterZ = (z + 0.5) * terrain.chunkSize;
      const distance = Math.hypot(centerX - chunkCenterX, centerZ - chunkCenterZ);
      chunks.push({ chunkX: x, chunkZ: z, lodLevel: terrain.getLODLevel(distance) });
    }
  }
  return runWorker(new URL("./ProceduralTerrain.worker.js", import.meta.url), workerOptions(terrain), chunks)
    .then(generated => {
      for (const chunk of generated) terrain.chunks.set(chunk.key, chunk);
      return generated;
    });
}

export { generateChunkInWorker, updateChunksInWorker }
