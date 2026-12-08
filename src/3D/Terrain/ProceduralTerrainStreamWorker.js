import { updateChunksInWorker } from "./ProceduralTerrainWorker.js"

const yieldToFrame = () => new Promise(resolve => {
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => resolve());
  else setTimeout(resolve, 0);
});

async function terrainWorker(terrain, gameLib, scene, position, radius = 1, options = {}) {
  const x = position && Number(position.x);
  const z = position && Number(position.z);
  if (!terrain || typeof terrain.generateChunkMesh !== "function") {
    throw new TypeError("terrainWorker requires a ProceduralTerrain instance.");
  }
  if (!gameLib || typeof gameLib.addObject !== "function") {
    throw new TypeError("terrainWorker requires a GameLib instance.");
  }
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    throw new TypeError("terrainWorker position must contain finite x and z values.");
  }
  if (!Number.isInteger(radius) || radius < 0) {
    throw new TypeError("terrainWorker radius must be a non-negative integer.");
  }
  terrain.gameLib = gameLib;

  const streamGenId = (terrain._streamGenId = (terrain._streamGenId || 0) + 1);
  const maxMeshesPerFrame = Math.max(1, Math.floor(options.maxMeshesPerFrame ?? 4));
  const chunks = await updateChunksInWorker(terrain, x, z, radius);

  // Abort if a newer stream request or world reset happened while the worker was running
  if (terrain._streamGenId !== streamGenId) return [];

  const activeKeys = new Set(chunks.map((chunk) => chunk.key));
  let builtThisFrame = 0;

  for (const chunk of chunks) {
    if (terrain._streamGenId !== streamGenId) return [];
    if (chunk.mesh && (chunk.mesh._disposed || chunk.mesh.scene !== scene)) {
      gameLib.removeObject(chunk.mesh);
      chunk.mesh.dispose();
      chunk.mesh = null;
    }
    if (!chunk.mesh) {
      chunk.mesh = terrain.generateChunkMesh(gameLib, scene, chunk.chunkX, chunk.chunkZ, { lodLevel: chunk.lodLevel });
      builtThisFrame++;
      if (builtThisFrame >= maxMeshesPerFrame) {
        builtThisFrame = 0;
        await yieldToFrame();
      }
    }
    terrain.streamedChunks.set(chunk.key, chunk);
  }

  for (const key2 of Array.from(terrain.streamedChunks.keys())) {
    if (!activeKeys.has(key2)) {
      terrain.unloadChunk(...key2.split(":").map(Number));
    }
  }

  return chunks.map((chunk) => chunk.mesh);
}

export { terrainWorker }
