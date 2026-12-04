import { GameLibCore } from "../../Core/index.js"

class ProceduralTerrain {
  constructor(options={}) {
    this.seed = options.seed ?? 0;
    this.scale = options.scale ?? 0.08;
    this.octaves = options.octaves ?? 5;
    this.heightScale = options.heightScale ?? 1;
    this.landscape = options.landscape || options.biome || "terrain";
    this.noise = options.noise || new GameLibCore.ProceduralNoise(this.seed);
    this.featureGenerator = options.featureGenerator || options.features || null;
  }
  getHeight(x, y=0) {
    var broad = this.noise.fbm(x * this.scale, y * this.scale, this.octaves);
    var value = broad * 2 - 1;
    if (this.landscape === "mountains") value = value * value * (value < 0 ? -1 : 1) * 1.5;
    if (this.landscape === "plains") value *= 0.35;
    if (this.landscape === "desert") value = broad * 0.6 - 0.15;
    return value * this.heightScale;
  }
  getBiome(x, y=0) {
    var height = this.getHeight(x, y);
    if (height < -0.2) return "water";
    if (height < 0) return "sand";
    if (height > 0.65) return "snow";
    if (height > 0.4) return "rock";
    return "grass";
  }
  generateChunk(chunkX=0, chunkY=0, width=16, height=16) {
    var originX = chunkX * width, originY = chunkY * height;
    var cells = [];
    var features = [];
    for (var y = 0; y < height; y++) {
      var row = [];
      for (var x = 0; x < width; x++) {
        var worldX = originX + x, worldY = originY + y;
        var elevation = this.getHeight(worldX, worldY);
        var biome = this.getBiome(worldX, worldY);
        row.push({ x: worldX, y: worldY, height: elevation, biome });
        if (this.featureGenerator) {
          var feature = this.featureGenerator(worldX, worldY, elevation, biome);
          if (feature) features.push(feature);
        } else if (biome === "grass" && this.noise.hash(worldX, worldY) > 0.985) {
          features.push({ type: "tree", x: worldX, y: worldY });
        } else if (biome === "water" && this.noise.hash(worldX + 17, worldY + 31) > 0.994) {
          features.push({ type: "river", x: worldX, y: worldY });
        }
      }
      cells.push(row);
    }
    return { chunkX, chunkY, originX, originY, width, height, cells, features };
  }
  generate(width=16, height=16, originX=0, originY=0) {
    return this.generateChunk(Math.floor(originX / width), Math.floor(originY / height), width, height);
  }
  generateGrid(width=16, height=16, originX=0, originY=0) {
    return this.generate(width, height, originX, originY).cells;
  }
  getTile(x, y) {
    return { x, y, height: this.getHeight(x, y), biome: this.getBiome(x, y) };
  }
}
class LandscapeGenerator extends ProceduralTerrain {}
export { ProceduralTerrain, LandscapeGenerator }
