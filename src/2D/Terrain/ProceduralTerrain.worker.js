import { ProceduralTerrain } from "./ProceduralTerrain.js"

self.onmessage = event => {
  try {
    const { options, chunks: requests } = event.data;
    const terrain = new ProceduralTerrain(options);
    const chunks = requests.map(({ chunkX=0, chunkY=0, width=16, height=16 }) =>
      terrain.generateChunk(chunkX, chunkY, width, height)
    );
    self.postMessage({ chunks });
  } catch (error) {
    self.postMessage({ error: error && error.message ? error.message : String(error) });
  }
};
