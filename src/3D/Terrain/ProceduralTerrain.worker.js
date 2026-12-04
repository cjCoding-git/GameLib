import { ProceduralTerrain } from "./ProceduralTerrain.js";

self.onmessage = event => {
  try {
    const { options, chunks: requests } = event.data;
    const terrain = new ProceduralTerrain(options);
    const chunks = requests.map(({ chunkX=0, chunkZ=0, lodLevel=0, stitching=null }) =>
      terrain.generateChunk(chunkX, chunkZ, lodLevel, stitching)
    );
    self.postMessage({ chunks });
  } catch (error) {
    self.postMessage({ error: error && error.message ? error.message : String(error) });
  }
};
