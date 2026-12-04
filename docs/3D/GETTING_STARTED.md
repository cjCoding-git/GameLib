# Getting Started
This guide is to help you get started with the GameLib 3D engine.

## 1. Create a Canvas
To begin, you need to create a canvas. It is easiest to add it directly to the HTML code of your page:
```html
<canvas width="500" height="500" id="yourCanvas"></canvas>
```
You can replace width and height with your desired dimensions.

## 2. Get the Context
Next, you need to get the rendering context of your canvas, to use it in your JavaScript code. To do this, first you need to obtain a reference to the element.
```javascript
var canvas = document.querySelector("#yourCanvas");
```
Then, you need to get the WebGL rendering context from the canvas. To do this, GameLib provides a function to get the context from your canvas:
```javascript
var ctx = GameLib3D.GameLib.getContext(canvas, webgl2);
```
Where **canvas** is your canvas reference and **webGL2** controls whether or not the context will be configured to use WebGL1 or WebGL2.

## 3. Create the Engine Instance
After getting the context, you need to create an instance of the 3D Engine. To do this, use:
```javascript
var gl = new GameLib3D.GameLib(canvas, ctx, options);
```
Where **canvas** is your canvas, **ctx** is the rendering context for the canvas, and **options** is an object. Available options are:
- **webGL2:** Whether or not to configure the game engine to use WebGL 2.

## Procedural terrain

`GameLib3D.ProceduralTerrain` generates terrain geometry and can create and register
renderable chunk meshes. Supply a `GameLib3D.Material` when creating a mesh:

```javascript
var terrain = new GameLib3D.ProceduralTerrain({
  seed: 42,
  noiseMode: "ridged",
  domainWarp: { amplitude: 2, frequency: 0.02 },
  palette: {
    grass: [0.2, 0.5, 0.2, 1],
    rock: [0.4, 0.38, 0.35, 1],
    snow: [0.9, 0.92, 0.95, 1]
  },
  elevationThresholds: { water: -2, sand: 0, rock: 4, snow: 6 },
  water: { enabled: true, level: -2, color: [0.08, 0.25, 0.4, 1] }
});

var mesh = terrain.generateChunkMesh(game, scene, 0, 0, {
  material: terrainMaterial,
  lodLevel: 0
});
mesh.dispose(); // Releases GPU buffers and unregisters the mesh.
```

`updateChunks(x, z, radius)` selects distance-based LOD and stitches neighboring
chunk edges. `lodLevels` is an alias for the segment counts in `lodSegments`.
Use `stream(game, scene, camera.transform.position, radius)` to create and
register visible meshes, swap LODs, and dispose chunks as they leave the radius.
Meshes use biome materials when supplied and otherwise share a generated
standard material. `generateChunkMesh` accepts `{ material, lodLevel }`; the legacy
`createChunkMesh(game, scene, x, z, material, lodLevel)` signature is also
supported. Mesh geometry includes world-space normals, UVs, and vertex colors.

`ProceduralNoise.fbm()` and `fbm2D()` return normalized values in `[0, 1]`;
`range()` maps those values to `[-1, 1]`. Noise shaping modes include `fbm`
(the default), `ridged`, `terraced`, and
`archipelago`. Terracing accepts `{ step, strength }`; archipelago masking can
be configured with `macroBasin: { frequency, threshold, falloff }`. `palette`
colors blend toward rock on steep slopes, and configured water tints underwater
terrain by depth. `water.enabled` creates one camera-following water plane per
GameLib instance when a chunk mesh is created.

Custom prop rules can be passed as an array, for example
`[{ type: "cactus", biomes: ["sand"], probability: 0.2, maxSlope: 25 }]`.
`setSpawnDensity(type, value)` scales a type's spawn probability. Generated
features are returned in `chunk.features` and grouped by type in
`chunk.featureBatches`. To merge feature prototype geometries into one draw
mesh per type, call `createFeatureMeshes(game, scene, chunk, prototypes)`,
where each prototype contains a local-space `geometry` and a `material`.
`registerBiome(name, config)` adds or overrides a preset. Config may contain
`heightFn(x, z, noise, heightScale)`, `waterLevel`, `waterColor`, `palette`,
`slopeRockThreshold`, and `spawns`. Slope thresholds at or below `Math.PI / 2`
are interpreted as radians; larger values are degrees.

First-person controls follow the camera pitch by default and clamp pitch to
±85°. Set `moveOnGround: true` to opt into horizontal-only forward movement.
`GameLib3D.Geometry.merge(meshes)` also combines geometry and applies each
mesh's transform, for single-draw-call prop batches sharing one material.
