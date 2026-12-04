import { ProceduralTerrain, LandscapeGenerator } from "./ProceduralTerrain.js"
export { generateChunkInWorker, generateChunksInWorker } from "./ProceduralTerrainWorker.js"
class Terrain {
  static ProceduralTerrain = ProceduralTerrain;
  static LandscapeGenerator = LandscapeGenerator;
}
export { Terrain, ProceduralTerrain, LandscapeGenerator }
