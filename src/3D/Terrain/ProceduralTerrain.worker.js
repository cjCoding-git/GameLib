import { ProceduralTerrain } from "./ProceduralTerrain.js";

self.onmessage = event => {
  try {
    const { options, chunks: requests } = event.data;
    const terrain = new ProceduralTerrain(options);
    const transferables = [];

    const chunks = requests.map(({ chunkX = 0, chunkZ = 0, lodLevel = 0, stitching = null }) => {
      const chunk = terrain.generateChunk(chunkX, chunkZ, lodLevel, stitching);

      // Convert geometry arrays to TypedArrays for zero-copy transfer
      const positions = chunk.positions instanceof Float32Array ? chunk.positions : new Float32Array(chunk.positions);
      const normals = chunk.normals instanceof Float32Array ? chunk.normals : new Float32Array(chunk.normals);
      const uv = chunk.uv instanceof Float32Array ? chunk.uv : new Float32Array(chunk.uv);
      const colors = chunk.colors instanceof Float32Array ? chunk.colors : new Float32Array(chunk.colors);
      const indices = chunk.indices instanceof Uint32Array || chunk.indices instanceof Uint16Array
        ? chunk.indices
        : (positions.length / 3 > 65535 ? new Uint32Array(chunk.indices) : new Uint16Array(chunk.indices));
      const propPoints = chunk.propPoints instanceof Float32Array
        ? chunk.propPoints
        : new Float32Array(chunk.propPoints || 0);

      chunk.positions = positions;
      chunk.normals = normals;
      chunk.uv = uv;
      chunk.colors = colors;
      chunk.indices = indices;
      chunk.propPoints = propPoints;
      chunk.geometry = { positions, normals, uv, colors, indices };

      transferables.push(
        positions.buffer,
        normals.buffer,
        uv.buffer,
        colors.buffer,
        indices.buffer,
        propPoints.buffer
      );

      return chunk;
    });

    self.postMessage({ chunks }, transferables);
  } catch (error) {
    self.postMessage({ error: error && error.message ? error.message : String(error) });
  }
};
