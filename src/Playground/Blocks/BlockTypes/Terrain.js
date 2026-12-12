import { PinTypes } from "./Types.js";

class TerrainBlocks {
  constructor() {
    throw new GameLibCore.Error("Class TerrainBlocks may not be constructed!");
  }

  // --- Root Terrain AST Output ---
  static TERRAIN_ROOT = {
    id: "terrain.ast.root",
    category: "Terrain Output",
    label: "Terrain AST Output",
    isOutput: true,
    inputs: [
      { id: "seed", label: "World Seed", type: PinTypes.NUMBER, defaultValue: 1337 },
      { id: "height", label: "Height AST", type: PinTypes.TERRAIN_AST_SCALAR, defaultValue: 0 },
      { id: "waterEnabled", label: "Enable Water", type: PinTypes.BOOLEAN, defaultValue: true },
      { id: "waterLevel", label: "Water Level", type: PinTypes.NUMBER, defaultValue: -1.5 },
      { id: "biomes", label: "Biomes", type: PinTypes.ARRAY, defaultValue: [] },
      { id: "features", label: "Features", type: PinTypes.ARRAY, defaultValue: [] }
    ],
    outputs: [{ id: "ast", label: "Terrain AST", type: PinTypes.TERRAIN_AST_SCRIPT }],
    buildAST: (n, inp) => ({
      type: "TerrainScript",
      version: 1,
      seed: inp.seed,
      water: {
        enabled: inp.waterEnabled,
        level: inp.waterLevel
      },
      height: inp.height,
      biomes: inp.biomes,
      features: inp.features
    })
  };

  // --- Coordinate & Domain Nodes ---
  static SAMPLE_COORD = {
    id: "terrain.ast.sampleCoord",
    category: "Terrain Coordinates",
    label: "World Sample Coord (X, Z/Y)",
    inputs: [],
    outputs: [
      { id: "coord", label: "Coord", type: PinTypes.TERRAIN_AST_COORD },
      { id: "x", label: "X", type: PinTypes.TERRAIN_AST_SCALAR },
      { id: "z", label: "Z / Y", type: PinTypes.TERRAIN_AST_SCALAR }
    ],
    buildAST: (_n, _inp, pinId) => {
      if (pinId === "x") return { op: "coordX" };
      if (pinId === "z") return { op: "coordZ" };
      return { op: "coord" };
    }
  };

  static SCALE_COORD = {
    id: "terrain.ast.scaleCoord",
    category: "Terrain Coordinates",
    label: "Scale Sample Frequency",
    inputs: [
      { id: "coord", label: "Coord", type: PinTypes.TERRAIN_AST_COORD },
      { id: "frequency", label: "Frequency", type: PinTypes.NUMBER, defaultValue: 0.01 },
      { id: "offsetX", label: "Offset X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "offsetZ", label: "Offset Z", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "coord", label: "Coord", type: PinTypes.TERRAIN_AST_COORD }],
    buildAST: (_n, inp) => ({
      op: "scaleCoord",
      coord: inp.coord || { op: "coord" },
      frequency: inp.frequency,
      offset: [inp.offsetX, inp.offsetZ]
    })
  };

  static DOMAIN_WARP = {
    id: "terrain.ast.domainWarp",
    category: "Terrain Coordinates",
    label: "Domain Warp Coord",
    inputs: [
      { id: "coord", label: "Coord", type: PinTypes.TERRAIN_AST_COORD },
      { id: "seedOffset", label: "Seed Offset", type: PinTypes.NUMBER, defaultValue: 42 },
      { id: "frequency", label: "Warp Freq", type: PinTypes.NUMBER, defaultValue: 0.02 },
      { id: "strength", label: "Warp Strength", type: PinTypes.NUMBER, defaultValue: 15.0 }
    ],
    outputs: [{ id: "coord", label: "Warped Coord", type: PinTypes.TERRAIN_AST_COORD }],
    buildAST: (_n, inp) => ({
      op: "domainWarp",
      coord: inp.coord || { op: "coord" },
      seedOffset: inp.seedOffset,
      frequency: inp.frequency,
      strength: inp.strength
    })
  };

  // --- ProceduralNoise AST Nodes (Backed by GameLibCore.ProceduralNoise) ---
  static NOISE_FBM_2D = {
    id: "terrain.ast.fbm2D",
    category: "Terrain Noise",
    label: "FBM 2D Noise",
    inputs: [
      { id: "coord", label: "Coord", type: PinTypes.TERRAIN_AST_COORD },
      { id: "seedOffset", label: "Seed Offset", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "octaves", label: "Octaves", type: PinTypes.NUMBER, defaultValue: 4 },
      { id: "lacunarity", label: "Lacunarity", type: PinTypes.NUMBER, defaultValue: 2.0 },
      { id: "gain", label: "Gain", type: PinTypes.NUMBER, defaultValue: 0.5 }
    ],
    outputs: [{ id: "value", label: "Value", type: PinTypes.TERRAIN_AST_SCALAR }],
    buildAST: (_n, inp) => ({
      op: "fbm2D",
      coord: inp.coord || { op: "coord" },
      seedOffset: inp.seedOffset,
      octaves: inp.octaves,
      lacunarity: inp.lacunarity,
      gain: inp.gain
    })
  };

  static NOISE_RIDGED_2D = {
    id: "terrain.ast.ridged2D",
    category: "Terrain Noise",
    label: "Ridged Multifractal 2D",
    inputs: [
      { id: "coord", label: "Coord", type: PinTypes.TERRAIN_AST_COORD },
      { id: "seedOffset", label: "Seed Offset", type: PinTypes.NUMBER, defaultValue: 101 },
      { id: "octaves", label: "Octaves", type: PinTypes.NUMBER, defaultValue: 4 },
      { id: "lacunarity", label: "Lacunarity", type: PinTypes.NUMBER, defaultValue: 2.0 },
      { id: "gain", label: "Gain", type: PinTypes.NUMBER, defaultValue: 0.5 }
    ],
    outputs: [{ id: "value", label: "Value", type: PinTypes.TERRAIN_AST_SCALAR }],
    buildAST: (_n, inp) => ({
      op: "ridged2D",
      coord: inp.coord || { op: "coord" },
      seedOffset: inp.seedOffset,
      octaves: inp.octaves,
      lacunarity: inp.lacunarity,
      gain: inp.gain
    })
  };

  static NOISE_VALUE_2D = {
    id: "terrain.ast.valueNoise2D",
    category: "Terrain Noise",
    label: "Value Noise 2D",
    inputs: [
      { id: "coord", label: "Coord", type: PinTypes.TERRAIN_AST_COORD },
      { id: "seedOffset", label: "Seed Offset", type: PinTypes.NUMBER, defaultValue: 7 }
    ],
    outputs: [{ id: "value", label: "Value", type: PinTypes.TERRAIN_AST_SCALAR }],
    buildAST: (_n, inp) => ({
      op: "valueNoise2D",
      coord: inp.coord || { op: "coord" },
      seedOffset: inp.seedOffset
    })
  };

  // --- Heightfield Math & Shaping Operations ---
  static MATH_BINARY = {
    id: "terrain.ast.math",
    category: "Terrain Shaping",
    label: "AST Math (Add / Mul / Min / Max)",
    inputs: [
      { id: "op", label: "Operation", type: PinTypes.STRING, defaultValue: "add", options: ["add", "sub", "mul", "div", "min", "max", "pow"] },
      { id: "a", label: "A", type: PinTypes.TERRAIN_AST_SCALAR, defaultValue: 0 },
      { id: "b", label: "B", type: PinTypes.TERRAIN_AST_SCALAR, defaultValue: 1 }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.TERRAIN_AST_SCALAR }],
    buildAST: (n, inp) => ({
      op: n.data.op || "add",
      a: inp.a,
      b: inp.b
    })
  };

  static BLEND_HEIGHTS = {
    id: "terrain.ast.blend",
    category: "Terrain Shaping",
    label: "Blend / Lerp Heights",
    inputs: [
      { id: "a", label: "Height A", type: PinTypes.TERRAIN_AST_SCALAR, defaultValue: 0 },
      { id: "b", label: "Height B", type: PinTypes.TERRAIN_AST_SCALAR, defaultValue: 10 },
      { id: "mask", label: "Mask (0-1)", type: PinTypes.TERRAIN_AST_SCALAR, defaultValue: 0.5 }
    ],
    outputs: [{ id: "height", label: "Blended", type: PinTypes.TERRAIN_AST_SCALAR }],
    buildAST: (_n, inp) => ({
      op: "lerp",
      a: inp.a,
      b: inp.b,
      t: inp.mask
    })
  };

  static CLAMP_REMAP = {
    id: "terrain.ast.remap",
    category: "Terrain Shaping",
    label: "Remap & Clamp Range",
    inputs: [
      { id: "value", label: "Input", type: PinTypes.TERRAIN_AST_SCALAR, defaultValue: 0 },
      { id: "inMin", label: "In Min", type: PinTypes.NUMBER, defaultValue: -1 },
      { id: "inMax", label: "In Max", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "outMin", label: "Out Min", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "outMax", label: "Out Max", type: PinTypes.NUMBER, defaultValue: 20 },
      { id: "clamp", label: "Clamp", type: PinTypes.BOOLEAN, defaultValue: true }
    ],
    outputs: [{ id: "value", label: "Result", type: PinTypes.TERRAIN_AST_SCALAR }],
    buildAST: (_n, inp) => ({
      op: "remap",
      value: inp.value,
      inMin: inp.inMin,
      inMax: inp.inMax,
      outMin: inp.outMin,
      outMax: inp.outMax,
      clamp: inp.clamp
    })
  };

  static TERRACE = {
    id: "terrain.ast.terrace",
    category: "Terrain Shaping",
    label: "Terrace / Step Heights",
    inputs: [
      { id: "height", label: "Height", type: PinTypes.TERRAIN_AST_SCALAR, defaultValue: 0 },
      { id: "steps", label: "Step Count", type: PinTypes.NUMBER, defaultValue: 6 },
      { id: "smoothness", label: "Smoothness (0-1)", type: PinTypes.NUMBER, defaultValue: 0.25 }
    ],
    outputs: [{ id: "height", label: "Terraced", type: PinTypes.TERRAIN_AST_SCALAR }],
    buildAST: (_n, inp) => ({
      op: "terrace",
      height: inp.height,
      steps: inp.steps,
      smoothness: inp.smoothness
    })
  };

  static RADIAL_FALLOFF = {
    id: "terrain.ast.islandFalloff",
    category: "Terrain Shaping",
    label: "Island Radial Falloff",
    inputs: [
      { id: "coord", label: "Coord", type: PinTypes.TERRAIN_AST_COORD },
      { id: "radius", label: "Island Radius", type: PinTypes.NUMBER, defaultValue: 250 },
      { id: "falloffPower", label: "Falloff Power", type: PinTypes.NUMBER, defaultValue: 2.0 }
    ],
    outputs: [{ id: "mask", label: "Mask (0-1)", type: PinTypes.TERRAIN_AST_SCALAR }],
    buildAST: (_n, inp) => ({
      op: "radialFalloff",
      coord: inp.coord || { op: "coord" },
      radius: inp.radius,
      power: inp.falloffPower
    })
  };

  // --- Biomes & Scatter Features ---
  static BIOME_RULE = {
    id: "terrain.ast.biomeRule",
    category: "Terrain Biomes & Features",
    label: "Biome Rule Node",
    inputs: [
      { id: "name", label: "Biome Name", type: PinTypes.STRING, defaultValue: "plains" },
      { id: "minHeight", label: "Min Height", type: PinTypes.NUMBER, defaultValue: -1.5 },
      { id: "maxHeight", label: "Max Height", type: PinTypes.NUMBER, defaultValue: 12.0 },
      { id: "moisture", label: "Moisture AST", type: PinTypes.TERRAIN_AST_SCALAR, defaultValue: 0.5 },
      { id: "minMoisture", label: "Min Moisture", type: PinTypes.NUMBER, defaultValue: 0.0 },
      { id: "maxMoisture", label: "Max Moisture", type: PinTypes.NUMBER, defaultValue: 1.0 },
      { id: "color", label: "Surface Color", type: PinTypes.COLOR_RGBA, defaultValue: [0.3, 0.65, 0.25, 1.0] }
    ],
    outputs: [{ id: "biome", label: "Biome Rule", type: PinTypes.TERRAIN_AST_BIOME }],
    buildAST: (_n, inp) => ({
      op: "biomeRule",
      name: inp.name,
      heightRange: [inp.minHeight, inp.maxHeight],
      moisture: inp.moisture,
      moistureRange: [inp.minMoisture, inp.maxMoisture],
      color: inp.color
    })
  };

  static FEATURE_RULE = {
    id: "terrain.ast.featureRule",
    category: "Terrain Biomes & Features",
    label: "Scatter Feature Rule",
    inputs: [
      { id: "featureId", label: "Feature / Model ID", type: PinTypes.STRING, defaultValue: "pine_tree" },
      { id: "biomeName", label: "Biome Filter", type: PinTypes.STRING, defaultValue: "plains" },
      { id: "density", label: "Density (0-1)", type: PinTypes.NUMBER, defaultValue: 0.15 },
      { id: "minScale", label: "Min Scale", type: PinTypes.NUMBER, defaultValue: 0.8 },
      { id: "maxScale", label: "Max Scale", type: PinTypes.NUMBER, defaultValue: 1.3 },
      { id: "maxSlope", label: "Max Slope", type: PinTypes.NUMBER, defaultValue: 0.45 }
    ],
    outputs: [{ id: "feature", label: "Feature Rule", type: PinTypes.TERRAIN_AST_FEATURE }],
    buildAST: (_n, inp) => ({
      op: "featureRule",
      featureId: inp.featureId,
      biome: inp.biomeName,
      density: inp.density,
      scaleRange: [inp.minScale, inp.maxScale],
      maxSlope: inp.maxSlope
    })
  };

  static getAll() {
    return Object.values(TerrainBlocks).filter((v) => v && typeof v === "object" && v.id);
  }
}

export { TerrainBlocks };
