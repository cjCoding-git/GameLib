[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Terrain/ProceduralTerrain](../README.md) / LandscapeGenerator

# Class: LandscapeGenerator

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1403](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1403)

## Extends

- [`ProceduralTerrain`](ProceduralTerrain.md)

## Constructors

### Constructor

> **new LandscapeGenerator**(`options?`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:26](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L26)

#### Parameters

##### options?

\{ \}

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`constructor`](ProceduralTerrain.md#constructor)

## Properties

### activeBiomes

> **activeBiomes**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:89](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L89)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`activeBiomes`](ProceduralTerrain.md#activebiomes)

***

### biomeBlend

> **biomeBlend**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:88](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L88)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`biomeBlend`](ProceduralTerrain.md#biomeblend)

***

### biomeRegistry

> **biomeRegistry**: `Map`\<`string`, \{ `heightShape`: `string`; `macroBasin?`: `undefined`; \} \| \{ `heightShape`: `string`; `macroBasin`: `boolean`; \}\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:69](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L69)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`biomeRegistry`](ProceduralTerrain.md#biomeregistry)

***

### biomeScale

> **biomeScale**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:87](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L87)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`biomeScale`](ProceduralTerrain.md#biomescale)

***

### biomeSizeScale

> **biomeSizeScale**: `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:65](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L65)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`biomeSizeScale`](ProceduralTerrain.md#biomesizescale)

***

### chunks

> **chunks**: `Map`\<`any`, `any`\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:62](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L62)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`chunks`](ProceduralTerrain.md#chunks)

***

### chunkSize

> **chunkSize**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:33](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L33)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`chunkSize`](ProceduralTerrain.md#chunksize)

***

### defaultMaterials

> **defaultMaterials**: `Map`\<`any`, `any`\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:67](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L67)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`defaultMaterials`](ProceduralTerrain.md#defaultmaterials)

***

### domainWarp

> **domainWarp**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:53](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L53)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`domainWarp`](ProceduralTerrain.md#domainwarp)

***

### elevationThresholds

> **elevationThresholds**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:49](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L49)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`elevationThresholds`](ProceduralTerrain.md#elevationthresholds)

***

### featureGenerator

> **featureGenerator**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:46](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L46)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`featureGenerator`](ProceduralTerrain.md#featuregenerator)

***

### flatAreaRemoval

> **flatAreaRemoval**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:56](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L56)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`flatAreaRemoval`](ProceduralTerrain.md#flatarearemoval)

***

### gameLib

> **gameLib**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:1019](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L1019)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`gameLib`](ProceduralTerrain.md#gamelib)

***

### heightScale

> **heightScale**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:31](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L31)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`heightScale`](ProceduralTerrain.md#heightscale)

***

### islandRadius

> **islandRadius**: `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:83](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L83)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`islandRadius`](ProceduralTerrain.md#islandradius)

***

### landscape

> **landscape**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:44](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L44)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`landscape`](ProceduralTerrain.md#landscape)

***

### lodDistances

> **lodDistances**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:43](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L43)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`lodDistances`](ProceduralTerrain.md#loddistances)

***

### lodLevels

> **lodLevels**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:42](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L42)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`lodLevels`](ProceduralTerrain.md#lodlevels)

***

### lodSegments

> **lodSegments**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:35](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L35)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`lodSegments`](ProceduralTerrain.md#lodsegments)

***

### macroBasin

> **macroBasin**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:57](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L57)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`macroBasin`](ProceduralTerrain.md#macrobasin)

***

### materials

> **materials**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:47](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L47)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`materials`](ProceduralTerrain.md#materials)

***

### maxHeight

> **maxHeight**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:85](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L85)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`maxHeight`](ProceduralTerrain.md#maxheight)

***

### minHeight

> **minHeight**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:84](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L84)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`minHeight`](ProceduralTerrain.md#minheight)

***

### multiBiome

> **multiBiome**: `boolean`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:86](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L86)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`multiBiome`](ProceduralTerrain.md#multibiome)

***

### noise

> **noise**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:45](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L45)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`noise`](ProceduralTerrain.md#noise)

***

### noiseMode

> **noiseMode**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:52](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L52)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`noiseMode`](ProceduralTerrain.md#noisemode)

***

### octaves

> **octaves**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:32](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L32)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`octaves`](ProceduralTerrain.md#octaves)

***

### offsetY

> **offsetY**: `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:82](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L82)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`offsetY`](ProceduralTerrain.md#offsety)

***

### palette

> **palette**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:48](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L48)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`palette`](ProceduralTerrain.md#palette)

***

### ridgeMix

> **ridgeMix**: `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:81](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L81)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`ridgeMix`](ProceduralTerrain.md#ridgemix)

***

### scale

> **scale**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:28](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L28)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`scale`](ProceduralTerrain.md#scale)

***

### seed

> **seed**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:27](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L27)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`seed`](ProceduralTerrain.md#seed)

***

### segmentSize

> **segmentSize**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:34](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L34)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`segmentSize`](ProceduralTerrain.md#segmentsize)

***

### smoothing

> **smoothing**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:55](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L55)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`smoothing`](ProceduralTerrain.md#smoothing)

***

### spawnDensity

> **spawnDensity**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:59](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L59)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`spawnDensity`](ProceduralTerrain.md#spawndensity)

***

### spawnLocations

> **spawnLocations**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:61](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L61)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`spawnLocations`](ProceduralTerrain.md#spawnlocations)

***

### spawnRules

> **spawnRules**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:58](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L58)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`spawnRules`](ProceduralTerrain.md#spawnrules)

***

### spawnScale

> **spawnScale**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:60](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L60)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`spawnScale`](ProceduralTerrain.md#spawnscale)

***

### streamedChunks

> **streamedChunks**: `Map`\<`any`, `any`\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:68](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L68)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`streamedChunks`](ProceduralTerrain.md#streamedchunks)

***

### terrace

> **terrace**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:54](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L54)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`terrace`](ProceduralTerrain.md#terrace)

***

### terrainScale

> **terrainScale**: `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:29](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L29)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`terrainScale`](ProceduralTerrain.md#terrainscale)

***

### water

> **water**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:51](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L51)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`water`](ProceduralTerrain.md#water)

***

### waterLevel

> **waterLevel**: `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:50](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L50)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`waterLevel`](ProceduralTerrain.md#waterlevel)

***

### waterMaterials

> **waterMaterials**: `Map`\<`any`, `any`\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:63](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L63)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`waterMaterials`](ProceduralTerrain.md#watermaterials)

***

### waterMeshes

> **waterMeshes**: `Map`\<`any`, `any`\>

Defined in: [src/3D/Terrain/ProceduralTerrain.js:64](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L64)

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`waterMeshes`](ProceduralTerrain.md#watermeshes)

## Methods

### clearChunks()

> **clearChunks**(): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:554](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L554)

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`clearChunks`](ProceduralTerrain.md#clearchunks)

***

### configure()

> **configure**(`options?`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:109](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L109)

#### Parameters

##### options?

\{ \}

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`configure`](ProceduralTerrain.md#configure)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`createChunkMesh`](ProceduralTerrain.md#createchunkmesh)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`createFeatureMeshes`](ProceduralTerrain.md#createfeaturemeshes)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`createWaterMesh`](ProceduralTerrain.md#createwatermesh)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`findBiome`](ProceduralTerrain.md#findbiome)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`generate`](ProceduralTerrain.md#generate)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`generateChunk`](ProceduralTerrain.md#generatechunk)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`generateChunkMesh`](ProceduralTerrain.md#generatechunkmesh)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`generateGrid`](ProceduralTerrain.md#generategrid)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getBiome`](ProceduralTerrain.md#getbiome)

***

### getBiomeMaterial()

> **getBiomeMaterial**(`biome`): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:788](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L788)

#### Parameters

##### biome

`any`

#### Returns

`any`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getBiomeMaterial`](ProceduralTerrain.md#getbiomematerial)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getBiomeThresholds`](ProceduralTerrain.md#getbiomethresholds)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getBiomeWeights`](ProceduralTerrain.md#getbiomeweights)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getDominantBiome`](ProceduralTerrain.md#getdominantbiome)

***

### getEffectiveBiomeScale()

> **getEffectiveBiomeScale**(): `number`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:546](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L546)

#### Returns

`number`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getEffectiveBiomeScale`](ProceduralTerrain.md#geteffectivebiomescale)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getHeight`](ProceduralTerrain.md#getheight)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getLODForPosition`](ProceduralTerrain.md#getlodforposition)

***

### getLODLevel()

> **getLODLevel**(`distance`): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:604](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L604)

#### Parameters

##### distance

`any`

#### Returns

`any`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getLODLevel`](ProceduralTerrain.md#getlodlevel)

***

### getMaterial()

> **getMaterial**(`biome`): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:787](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L787)

#### Parameters

##### biome

`any`

#### Returns

`any`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getMaterial`](ProceduralTerrain.md#getmaterial)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getSlopeAngle`](ProceduralTerrain.md#getslopeangle)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getSurfaceNormal`](ProceduralTerrain.md#getsurfacenormal)

***

### getWaterLevel()

> **getWaterLevel**(): `any`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:619](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L619)

#### Returns

`any`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`getWaterLevel`](ProceduralTerrain.md#getwaterlevel)

***

### registerBiome()

> **registerBiome**(`name`, `config?`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:210](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L210)

#### Parameters

##### name

`any`

##### config?

\{ \}

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`registerBiome`](ProceduralTerrain.md#registerbiome)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`sampleClimate`](ProceduralTerrain.md#sampleclimate)

***

### setBiome()

> **setBiome**(`landscape`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:498](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L498)

#### Parameters

##### landscape

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setBiome`](ProceduralTerrain.md#setbiome)

***

### setBiomeMaterials()

> **setBiomeMaterials**(`materials`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:500](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L500)

#### Parameters

##### materials

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setBiomeMaterials`](ProceduralTerrain.md#setbiomematerials)

***

### setBiomeScale()

> **setBiomeScale**(`scale`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:489](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L489)

#### Parameters

##### scale

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setBiomeScale`](ProceduralTerrain.md#setbiomescale)

***

### setBiomeSizeScale()

> **setBiomeSizeScale**(`scale`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:549](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L549)

#### Parameters

##### scale

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setBiomeSizeScale`](ProceduralTerrain.md#setbiomesizescale)

***

### setElevationThresholds()

> **setElevationThresholds**(`thresholds`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:502](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L502)

#### Parameters

##### thresholds

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setElevationThresholds`](ProceduralTerrain.md#setelevationthresholds)

***

### setFeatureGenerator()

> **setFeatureGenerator**(`generator`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:535](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L535)

#### Parameters

##### generator

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setFeatureGenerator`](ProceduralTerrain.md#setfeaturegenerator)

***

### setFeatureScale()

> **setFeatureScale**(`scale`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:532](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L532)

#### Parameters

##### scale

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setFeatureScale`](ProceduralTerrain.md#setfeaturescale)

***

### setHeightScale()

> **setHeightScale**(`heightScale`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:490](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L490)

#### Parameters

##### heightScale

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setHeightScale`](ProceduralTerrain.md#setheightscale)

***

### setLandscape()

> **setLandscape**(`landscape`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:491](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L491)

#### Parameters

##### landscape

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setLandscape`](ProceduralTerrain.md#setlandscape)

***

### setLODOptions()

> **setLODOptions**(`options?`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:536](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L536)

#### Parameters

##### options?

\{ \}

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setLODOptions`](ProceduralTerrain.md#setlodoptions)

***

### setMaterials()

> **setMaterials**(`materials`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:499](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L499)

#### Parameters

##### materials

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setMaterials`](ProceduralTerrain.md#setmaterials)

***

### setPalette()

> **setPalette**(`palette`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:501](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L501)

#### Parameters

##### palette

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setPalette`](ProceduralTerrain.md#setpalette)

***

### setScale()

> **setScale**(`scale`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:478](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L478)

#### Parameters

##### scale

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setScale`](ProceduralTerrain.md#setscale)

***

### setSmoothing()

> **setSmoothing**(`enabled`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:485](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L485)

#### Parameters

##### enabled

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setSmoothing`](ProceduralTerrain.md#setsmoothing)

***

### setSmoothTerrain()

> **setSmoothTerrain**(`enabled`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:486](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L486)

#### Parameters

##### enabled

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setSmoothTerrain`](ProceduralTerrain.md#setsmoothterrain)

***

### setSpawnDensity()

> **setSpawnDensity**(`type`, `density`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:526](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L526)

#### Parameters

##### type

`any`

##### density

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setSpawnDensity`](ProceduralTerrain.md#setspawndensity)

***

### setSpawnLocations()

> **setSpawnLocations**(`locations`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:533](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L533)

#### Parameters

##### locations

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setSpawnLocations`](ProceduralTerrain.md#setspawnlocations)

***

### setSpawnRules()

> **setSpawnRules**(`rules`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:524](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L524)

#### Parameters

##### rules

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setSpawnRules`](ProceduralTerrain.md#setspawnrules)

***

### setSpawns()

> **setSpawns**(`rules`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:525](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L525)

#### Parameters

##### rules

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setSpawns`](ProceduralTerrain.md#setspawns)

***

### setSpawnScale()

> **setSpawnScale**(`scale`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:531](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L531)

#### Parameters

##### scale

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setSpawnScale`](ProceduralTerrain.md#setspawnscale)

***

### setSpawnWhere()

> **setSpawnWhere**(`locations`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:534](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L534)

#### Parameters

##### locations

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setSpawnWhere`](ProceduralTerrain.md#setspawnwhere)

***

### setTerrace()

> **setTerrace**(`options?`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:488](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L488)

#### Parameters

##### options?

`boolean` = `true`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setTerrace`](ProceduralTerrain.md#setterrace)

***

### setTerracing()

> **setTerracing**(`options?`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:487](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L487)

#### Parameters

##### options?

`boolean` = `true`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setTerracing`](ProceduralTerrain.md#setterracing)

***

### setTerrainScale()

> **setTerrainScale**(`scale`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:479](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L479)

#### Parameters

##### scale

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setTerrainScale`](ProceduralTerrain.md#setterrainscale)

***

### setWater()

> **setWater**(`options?`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:503](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L503)

#### Parameters

##### options?

\{ \}

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setWater`](ProceduralTerrain.md#setwater)

***

### setWorldScale()

> **setWorldScale**(`scale`): `LandscapeGenerator`

Defined in: [src/3D/Terrain/ProceduralTerrain.js:484](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/ProceduralTerrain.js#L484)

#### Parameters

##### scale

`any`

#### Returns

`LandscapeGenerator`

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`setWorldScale`](ProceduralTerrain.md#setworldscale)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`stream`](ProceduralTerrain.md#stream)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`streamAroundCamera`](ProceduralTerrain.md#streamaroundcamera)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`unloadChunk`](ProceduralTerrain.md#unloadchunk)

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

#### Inherited from

[`ProceduralTerrain`](ProceduralTerrain.md).[`updateChunks`](ProceduralTerrain.md#updatechunks)
