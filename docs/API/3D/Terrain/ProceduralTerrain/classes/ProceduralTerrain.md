[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Terrain/ProceduralTerrain](../README.md) / ProceduralTerrain

# Class: ProceduralTerrain

Defined in: [src/3D/Terrain/ProceduralTerrain.js:25](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L25)

## Extended by

- [`LandscapeGenerator`](LandscapeGenerator.md)

## Constructors

### Constructor

> **new ProceduralTerrain**(`options?`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:26](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L26)

#### Parameters

##### options?

\{ \}

#### Returns

`ProceduralTerrain`

## Properties

### activeBiomes

> **activeBiomes**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:89](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L89)

***

### biomeBlend

> **biomeBlend**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:88](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L88)

***

### biomeRegistry

> **biomeRegistry**: `Map`\<`string`, \{ `heightShape`: `string`; `macroBasin?`: `undefined`; \} \| \{ `heightShape`: `string`; `macroBasin`: `boolean`; \}\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:69](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L69)

***

### biomeScale

> **biomeScale**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:87](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L87)

***

### biomeSizeScale

> **biomeSizeScale**: `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:65](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L65)

***

### chunks

> **chunks**: `Map`\<`any`, `any`\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:62](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L62)

***

### chunkSize

> **chunkSize**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:33](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L33)

***

### defaultMaterials

> **defaultMaterials**: `Map`\<`any`, `any`\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:67](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L67)

***

### domainWarp

> **domainWarp**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:53](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L53)

***

### elevationThresholds

> **elevationThresholds**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:49](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L49)

***

### featureGenerator

> **featureGenerator**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:46](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L46)

***

### flatAreaRemoval

> **flatAreaRemoval**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:56](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L56)

***

### gameLib

> **gameLib**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1019](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1019)

***

### heightScale

> **heightScale**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:31](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L31)

***

### islandRadius

> **islandRadius**: `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:83](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L83)

***

### landscape

> **landscape**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:44](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L44)

***

### lodDistances

> **lodDistances**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:43](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L43)

***

### lodLevels

> **lodLevels**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:42](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L42)

***

### lodSegments

> **lodSegments**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:35](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L35)

***

### macroBasin

> **macroBasin**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:57](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L57)

***

### materials

> **materials**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:47](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L47)

***

### maxHeight

> **maxHeight**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:85](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L85)

***

### minHeight

> **minHeight**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:84](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L84)

***

### multiBiome

> **multiBiome**: `boolean`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:86](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L86)

***

### noise

> **noise**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:45](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L45)

***

### noiseMode

> **noiseMode**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:52](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L52)

***

### octaves

> **octaves**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:32](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L32)

***

### offsetY

> **offsetY**: `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:82](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L82)

***

### palette

> **palette**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:48](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L48)

***

### ridgeMix

> **ridgeMix**: `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:81](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L81)

***

### scale

> **scale**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:28](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L28)

***

### seed

> **seed**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:27](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L27)

***

### segmentSize

> **segmentSize**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:34](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L34)

***

### smoothing

> **smoothing**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:55](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L55)

***

### spawnDensity

> **spawnDensity**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:59](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L59)

***

### spawnLocations

> **spawnLocations**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:61](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L61)

***

### spawnRules

> **spawnRules**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:58](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L58)

***

### spawnScale

> **spawnScale**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:60](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L60)

***

### streamedChunks

> **streamedChunks**: `Map`\<`any`, `any`\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:68](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L68)

***

### terrace

> **terrace**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:54](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L54)

***

### terrainScale

> **terrainScale**: `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:29](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L29)

***

### water

> **water**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:51](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L51)

***

### waterLevel

> **waterLevel**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:50](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L50)

***

### waterMaterials

> **waterMaterials**: `Map`\<`any`, `any`\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:63](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L63)

***

### waterMeshes

> **waterMeshes**: `Map`\<`any`, `any`\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:64](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L64)

## Methods

### clearChunks()

> **clearChunks**(): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:554](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L554)

#### Returns

`ProceduralTerrain`

***

### configure()

> **configure**(`options?`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:109](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L109)

#### Parameters

##### options?

\{ \}

#### Returns

`ProceduralTerrain`

***

### createChunkMesh()

> **createChunkMesh**(`gameLib`, `scene`, `chunkX?`, `chunkZ?`, `material`, `lodLevel?`): [`Mesh`](../../../Mesh/classes/Mesh.md)

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1114](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1114)

#### Parameters

##### gameLib

`any`

##### scene

`any`

##### chunkX?

`number` = `0`

##### chunkZ?

`number` = `0`

##### material

`any`

##### lodLevel?

`number` = `0`

#### Returns

[`Mesh`](../../../Mesh/classes/Mesh.md)

***

### createFeatureMeshes()

> **createFeatureMeshes**(`gameLib`, `scene`, `chunk`, `prototypes`): [`Mesh`](../../../Mesh/classes/Mesh.md)[]

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1071](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1071)

#### Parameters

##### gameLib

`any`

##### scene

`any`

##### chunk

`any`

##### prototypes

`any`

#### Returns

[`Mesh`](../../../Mesh/classes/Mesh.md)[]

***

### createWaterMesh()

> **createWaterMesh**(`gameLib`, `scene`, `material?`): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1125](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1125)

#### Parameters

##### gameLib

`any`

##### scene

`any`

##### material?

`null` = `null`

#### Returns

`any`

***

### findBiome()

> **findBiome**(`biomeName`, `startX?`, `startZ?`, `maxRadius?`, `step?`): \{ `x`: `number`; `z`: `number`; `y`: `number`; `weight`: `any`; `biome`: `any`; \} \| `null`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1383](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1383)

#### Parameters

##### biomeName

`any`

##### startX?

`number` = `0`

##### startZ?

`number` = `0`

##### maxRadius?

`number` = `8000`

##### step?

`number` = `48`

#### Returns

\{ `x`: `number`; `z`: `number`; `y`: `number`; `weight`: `any`; `biome`: `any`; \} \| `null`

***

### generate()

> **generate**(`chunkX?`, `chunkZ?`, `lodLevel?`): `object`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1011](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1011)

#### Parameters

##### chunkX?

`number` = `0`

##### chunkZ?

`number` = `0`

##### lodLevel?

`number` = `0`

#### Returns

`object`

##### positions

> **positions**: `number`[]

##### normals

> **normals**: `number`[]

##### uv

> **uv**: `number`[]

##### colors

> **colors**: `number`[]

##### indices

> **indices**: `number`[]

***

### generateChunk()

> **generateChunk**(`chunkX?`, `chunkZ?`, `lodLevel?`, `stitching?`): `object`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:910](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L910)

#### Parameters

##### chunkX?

`number` = `0`

##### chunkZ?

`number` = `0`

##### lodLevel?

`number` = `0`

##### stitching?

`null` = `null`

#### Returns

`object`

##### key

> **key**: `string`

##### chunkX

> **chunkX**: `number`

##### chunkZ

> **chunkZ**: `number`

##### originX

> **originX**: `number`

##### originZ

> **originZ**: `number`

##### lodLevel

> **lodLevel**: `number` = `level`

##### segments

> **segments**: `number`

##### stitchEdges

> **stitchEdges**: `any`

##### edgeSegments

> **edgeSegments**: `object`

##### stitchSignature

> **stitchSignature**: `string`

##### positions

> **positions**: `number`[]

##### normals

> **normals**: `number`[]

##### uv

> **uv**: `number`[]

##### colors

> **colors**: `number`[]

##### indices

> **indices**: `number`[]

##### features

> **features**: `any`[]

##### featureBatches

> **featureBatches**: `object`

##### geometry

> **geometry**: `object`

###### geometry.positions

> **positions**: `number`[]

###### geometry.normals

> **normals**: `number`[]

###### geometry.uv

> **uv**: `number`[]

###### geometry.colors

> **colors**: `number`[]

###### geometry.indices

> **indices**: `number`[]

***

### generateChunkMesh()

> **generateChunkMesh**(`gameLib`, `scene`, `chunkX?`, `chunkZ?`, `options?`): [`Mesh`](../../../Mesh/classes/Mesh.md)

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1013](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1013)

#### Parameters

##### gameLib

`any`

##### scene

`any`

##### chunkX?

`number` = `0`

##### chunkZ?

`number` = `0`

##### options?

\{ \}

#### Returns

[`Mesh`](../../../Mesh/classes/Mesh.md)

***

### generateGrid()

> **generateGrid**(`chunkX?`, `chunkZ?`, `lodLevel?`): `object`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1012](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1012)

#### Parameters

##### chunkX?

`number` = `0`

##### chunkZ?

`number` = `0`

##### lodLevel?

`number` = `0`

#### Returns

`object`

##### positions

> **positions**: `number`[]

##### normals

> **normals**: `number`[]

##### uv

> **uv**: `number`[]

##### colors

> **colors**: `number`[]

##### indices

> **indices**: `number`[]

***

### getBiome()

> **getBiome**(`x`, `z`): `"water"` \| `"sand"` \| `"snow"` \| `"rock"` \| `"grass"`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:778](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L778)

#### Parameters

##### x

`any`

##### z

`any`

#### Returns

`"water"` \| `"sand"` \| `"snow"` \| `"rock"` \| `"grass"`

***

### getBiomeMaterial()

> **getBiomeMaterial**(`biome`): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:788](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L788)

#### Parameters

##### biome

`any`

#### Returns

`any`

***

### getBiomeThresholds()

> **getBiomeThresholds**(): `object`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:770](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L770)

#### Returns

`object`

##### water

> **water**: `any`

##### sand

> **sand**: `any`

##### rock

> **rock**: `any`

##### snow

> **snow**: `any`

***

### getBiomeWeights()

> **getBiomeWeights**(`x`, `z`): `any`[]

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1291](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1291)

#### Parameters

##### x

`any`

##### z

`any`

#### Returns

`any`[]

***

### getDominantBiome()

> **getDominantBiome**(`x`, `z`): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1380](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1380)

#### Parameters

##### x

`any`

##### z

`any`

#### Returns

`any`

***

### getEffectiveBiomeScale()

> **getEffectiveBiomeScale**(): `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:546](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L546)

#### Returns

`number`

***

### getHeight()

> **getHeight**(`x`, `z`): `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:759](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L759)

#### Parameters

##### x

`any`

##### z

`any`

#### Returns

`number`

***

### getLODForPosition()

> **getLODForPosition**(`x`, `z`): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:613](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L613)

#### Parameters

##### x

`any`

##### z

`any`

#### Returns

`any`

***

### getLODLevel()

> **getLODLevel**(`distance`): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:604](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L604)

#### Parameters

##### distance

`any`

#### Returns

`any`

***

### getMaterial()

> **getMaterial**(`biome`): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:787](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L787)

#### Parameters

##### biome

`any`

#### Returns

`any`

***

### getSlopeAngle()

> **getSlopeAngle**(`x`, `z`): `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:796](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L796)

#### Parameters

##### x

`any`

##### z

`any`

#### Returns

`number`

***

### getSurfaceNormal()

> **getSurfaceNormal**(`x`, `z`, `spacing?`): `number`[]

Defined in: [src/3D/Terrain/ProceduralTerrain.js:789](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L789)

#### Parameters

##### x

`any`

##### z

`any`

##### spacing?

`number` = `...`

#### Returns

`number`[]

***

### getWaterLevel()

> **getWaterLevel**(): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:619](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L619)

#### Returns

`any`

***

### registerBiome()

> **registerBiome**(`name`, `config?`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:210](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L210)

#### Parameters

##### name

`any`

##### config?

\{ \}

#### Returns

`ProceduralTerrain`

***

### sampleClimate()

> **sampleClimate**(`x`, `z`): `object`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1272](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1272)

#### Parameters

##### x

`any`

##### z

`any`

#### Returns

`object`

##### temperature

> **temperature**: `number`

##### moisture

> **moisture**: `number`

##### continentalness

> **continentalness**: `number`

***

### setBiome()

> **setBiome**(`landscape`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:498](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L498)

#### Parameters

##### landscape

`any`

#### Returns

`ProceduralTerrain`

***

### setBiomeMaterials()

> **setBiomeMaterials**(`materials`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:500](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L500)

#### Parameters

##### materials

`any`

#### Returns

`ProceduralTerrain`

***

### setBiomeScale()

> **setBiomeScale**(`scale`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:489](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L489)

#### Parameters

##### scale

`any`

#### Returns

`ProceduralTerrain`

***

### setBiomeSizeScale()

> **setBiomeSizeScale**(`scale`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:549](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L549)

#### Parameters

##### scale

`any`

#### Returns

`ProceduralTerrain`

***

### setElevationThresholds()

> **setElevationThresholds**(`thresholds`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:502](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L502)

#### Parameters

##### thresholds

`any`

#### Returns

`ProceduralTerrain`

***

### setFeatureGenerator()

> **setFeatureGenerator**(`generator`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:535](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L535)

#### Parameters

##### generator

`any`

#### Returns

`ProceduralTerrain`

***

### setFeatureScale()

> **setFeatureScale**(`scale`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:532](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L532)

#### Parameters

##### scale

`any`

#### Returns

`ProceduralTerrain`

***

### setHeightScale()

> **setHeightScale**(`heightScale`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:490](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L490)

#### Parameters

##### heightScale

`any`

#### Returns

`ProceduralTerrain`

***

### setLandscape()

> **setLandscape**(`landscape`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:491](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L491)

#### Parameters

##### landscape

`any`

#### Returns

`ProceduralTerrain`

***

### setLODOptions()

> **setLODOptions**(`options?`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:536](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L536)

#### Parameters

##### options?

\{ \}

#### Returns

`ProceduralTerrain`

***

### setMaterials()

> **setMaterials**(`materials`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:499](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L499)

#### Parameters

##### materials

`any`

#### Returns

`ProceduralTerrain`

***

### setPalette()

> **setPalette**(`palette`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:501](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L501)

#### Parameters

##### palette

`any`

#### Returns

`ProceduralTerrain`

***

### setScale()

> **setScale**(`scale`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:478](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L478)

#### Parameters

##### scale

`any`

#### Returns

`ProceduralTerrain`

***

### setSmoothing()

> **setSmoothing**(`enabled`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:485](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L485)

#### Parameters

##### enabled

`any`

#### Returns

`ProceduralTerrain`

***

### setSmoothTerrain()

> **setSmoothTerrain**(`enabled`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:486](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L486)

#### Parameters

##### enabled

`any`

#### Returns

`ProceduralTerrain`

***

### setSpawnDensity()

> **setSpawnDensity**(`type`, `density`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:526](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L526)

#### Parameters

##### type

`any`

##### density

`any`

#### Returns

`ProceduralTerrain`

***

### setSpawnLocations()

> **setSpawnLocations**(`locations`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:533](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L533)

#### Parameters

##### locations

`any`

#### Returns

`ProceduralTerrain`

***

### setSpawnRules()

> **setSpawnRules**(`rules`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:524](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L524)

#### Parameters

##### rules

`any`

#### Returns

`ProceduralTerrain`

***

### setSpawns()

> **setSpawns**(`rules`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:525](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L525)

#### Parameters

##### rules

`any`

#### Returns

`ProceduralTerrain`

***

### setSpawnScale()

> **setSpawnScale**(`scale`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:531](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L531)

#### Parameters

##### scale

`any`

#### Returns

`ProceduralTerrain`

***

### setSpawnWhere()

> **setSpawnWhere**(`locations`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:534](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L534)

#### Parameters

##### locations

`any`

#### Returns

`ProceduralTerrain`

***

### setTerrace()

> **setTerrace**(`options?`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:488](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L488)

#### Parameters

##### options?

`boolean` = `true`

#### Returns

`ProceduralTerrain`

***

### setTerracing()

> **setTerracing**(`options?`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:487](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L487)

#### Parameters

##### options?

`boolean` = `true`

#### Returns

`ProceduralTerrain`

***

### setTerrainScale()

> **setTerrainScale**(`scale`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:479](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L479)

#### Parameters

##### scale

`any`

#### Returns

`ProceduralTerrain`

***

### setWater()

> **setWater**(`options?`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:503](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L503)

#### Parameters

##### options?

\{ \}

#### Returns

`ProceduralTerrain`

***

### setWorldScale()

> **setWorldScale**(`scale`): `ProceduralTerrain`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:484](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L484)

#### Parameters

##### scale

`any`

#### Returns

`ProceduralTerrain`

***

### stream()

> **stream**(`gameLib`, `scene`, `position`, `radius?`): `any`[]

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1234](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1234)

#### Parameters

##### gameLib

`any`

##### scene

`any`

##### position

`any`

##### radius?

`number` = `1`

#### Returns

`any`[]

***

### streamAroundCamera()

> **streamAroundCamera**(`gameLib`, `scene`, `camera`, `radius?`): `any`[]

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1252](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1252)

#### Parameters

##### gameLib

`any`

##### scene

`any`

##### camera

`any`

##### radius?

`number` = `1`

#### Returns

`any`[]

***

### unloadChunk()

> **unloadChunk**(`chunkX`, `chunkZ`): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1255](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1255)

#### Parameters

##### chunkX

`any`

##### chunkZ

`any`

#### Returns

`any`

***

### updateChunks()

> **updateChunks**(`centerX`, `centerZ`, `radius?`): `any`[]

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1190](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1190)

#### Parameters

##### centerX

`any`

##### centerZ

`any`

##### radius?

`number` = `1`

#### Returns

`any`[]
