import { ProceduralTerrain, LandscapeGenerator } from "./ProceduralTerrain.js"
import { streamTerrainInWorker } from "./ProceduralTerrainStreamWorker.js"
export { generateChunkInWorker, updateChunksInWorker } from "./ProceduralTerrainWorker.js"
export { streamTerrainInWorker }
class Terrain {
  static ProceduralTerrain = ProceduralTerrain;
  static LandscapeGenerator = LandscapeGenerator;
  static streamInWorker = streamTerrainInWorker;
}
export { Terrain, ProceduralTerrain, LandscapeGenerator }
