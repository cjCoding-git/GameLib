import { ProceduralTerrain, LandscapeGenerator } from "./ProceduralTerrain.js"
import { terrainWorker } from "./ProceduralTerrainStreamWorker.js"
import { installTerrainOptimizations } from "./TerrainOptimizations.js"

installTerrainOptimizations(ProceduralTerrain);

export { generateChunkInWorker, updateChunksInWorker } from "./ProceduralTerrainWorker.js"
export { streamTerrainInWorker }
class Terrain {
  static ProceduralTerrain = ProceduralTerrain;
  static LandscapeGenerator = LandscapeGenerator;
  static stream = terrainWorker;
}
export { Terrain, ProceduralTerrain, LandscapeGenerator }
