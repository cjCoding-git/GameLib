import { updateChunksInWorker } from "./ProceduralTerrainWorker.js"

async function streamTerrainInWorker(terrain, gameLib, scene, position, radius=1) {
  const x = position && Number(position.x);
  const z = position && Number(position.z);
  if (!terrain || typeof terrain.generateChunkMesh !== "function") {
    throw new TypeError("streamTerrainInWorker requires a ProceduralTerrain instance.");
  }
  if (!gameLib || typeof gameLib.addObject !== "function") {
    throw new TypeError("streamTerrainInWorker requires a GameLib instance.");
  }
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    throw new TypeError("streamTerrainInWorker position must contain finite x and z values.");
  }
  if (!Number.isInteger(radius) || radius < 0) {
    throw new TypeError("streamTerrainInWorker radius must be a non-negative integer.");
  }

  // Generate chunk geometry off the main thread; create GPU meshes on the main thread.
  const chunks = await updateChunksInWorker(terrain, x, z, radius);
  const activeKeys = new Set(chunks.map(chunk => chunk.key));
  for (const chunk of chunks) {
    if (chunk.mesh && (chunk.mesh._disposed || chunk.mesh.scene !== scene)) chunk.mesh.dispose();
    if (!chunk.mesh) {
      terrain.generateChunkMesh(gameLib, scene, chunk.chunkX, chunk.chunkZ, { lodLevel: chunk.lodLevel });
    }
    terrain.streamedChunks.set(chunk.key, chunk);
  }
  for (const key of terrain.streamedChunks.keys()) {
    if (!activeKeys.has(key)) terrain.unloadChunk(...key.split(":").map(Number));
  }
  return chunks.map(chunk => chunk.mesh);
}

export { streamTerrainInWorker }
