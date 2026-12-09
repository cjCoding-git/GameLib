[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Terrain/TerrainOptimizations](../README.md) / installTerrainOptimizations

# Function: installTerrainOptimizations()

> **installTerrainOptimizations**(`ProceduralTerrain`): `void`

Defined in: [src/3D/Terrain/TerrainOptimizations.js:13](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Terrain/TerrainOptimizations.js#L13)

Installs safe, opt-in-by-default terrain generation and feature batching
improvements on the public ProceduralTerrain class.

Height samples are memoized only for one synchronous chunk build. This avoids
repeated noise evaluation for biome, normal and feature queries without
retaining unbounded data or changing the generated height values.

## Parameters

### ProceduralTerrain

`any`

## Returns

`void`
