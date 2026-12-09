function workerOptions(terrain) {
  return {
    seed: terrain.seed,
    scale: terrain.scale,
    terrainScale: terrain.terrainScale,
    octaves: terrain.octaves,
    heightScale: terrain.heightScale,
    landscape: terrain.landscape,
    terrace: terrain.terrace,
    smoothing: terrain.smoothing,
    flatAreaRemoval: terrain.flatAreaRemoval,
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

function generateChunkInWorker(terrain, chunkX=0, chunkY=0, width=16, height=16) {
  return runWorker(new URL("./ProceduralTerrain.worker.js", import.meta.url), workerOptions(terrain), [{ chunkX, chunkY, width, height }])
    .then(chunks => chunks[0]);
}

function generateChunksInWorker(terrain, chunks) {
  return runWorker(new URL("./ProceduralTerrain.worker.js", import.meta.url), workerOptions(terrain), chunks);
}

export { generateChunkInWorker, generateChunksInWorker }
