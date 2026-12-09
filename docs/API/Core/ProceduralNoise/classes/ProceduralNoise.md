[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [Core/ProceduralNoise](../README.md) / ProceduralNoise

# Class: ProceduralNoise

Defined in: [src/Core/ProceduralNoise.js:1](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/ProceduralNoise.js#L1)

## Constructors

### Constructor

> **new ProceduralNoise**(`seed?`): `ProceduralNoise`

Defined in: [src/Core/ProceduralNoise.js:2](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/ProceduralNoise.js#L2)

#### Parameters

##### seed?

`number` = `0`

#### Returns

`ProceduralNoise`

## Properties

### seed

> **seed**: `number`

Defined in: [src/Core/ProceduralNoise.js:2](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/ProceduralNoise.js#L2)

## Methods

### fbm()

> **fbm**(`x`, `y?`, `octaves?`, `lacunarity?`, `persistence?`): `number`

Defined in: [src/Core/ProceduralNoise.js:18](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/ProceduralNoise.js#L18)

#### Parameters

##### x

`any`

##### y?

`number` = `0`

##### octaves?

`number` = `4`

##### lacunarity?

`number` = `2`

##### persistence?

`number` = `0.5`

#### Returns

`number`

***

### fbm2D()

> **fbm2D**(`x`, `y?`, `octaves?`, `lacunarity?`, `persistence?`): `number`

Defined in: [src/Core/ProceduralNoise.js:28](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/ProceduralNoise.js#L28)

#### Parameters

##### x

`any`

##### y?

`number` = `0`

##### octaves?

`number` = `4`

##### lacunarity?

`number` = `2`

##### persistence?

`number` = `0.5`

#### Returns

`number`

***

### hash()

> **hash**(`x`, `y?`): `number`

Defined in: [src/Core/ProceduralNoise.js:3](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/ProceduralNoise.js#L3)

#### Parameters

##### x

`any`

##### y?

`number` = `0`

#### Returns

`number`

***

### range()

> **range**(`x`, `y?`, `octaves?`): `number`

Defined in: [src/Core/ProceduralNoise.js:45](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/ProceduralNoise.js#L45)

#### Parameters

##### x

`any`

##### y?

`number` = `0`

##### octaves?

`number` = `4`

#### Returns

`number`

***

### ridged2D()

> **ridged2D**(`x`, `y?`, `octaves?`, `lacunarity?`, `persistence?`): `number`

Defined in: [src/Core/ProceduralNoise.js:31](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/ProceduralNoise.js#L31)

#### Parameters

##### x

`any`

##### y?

`number` = `0`

##### octaves?

`number` = `4`

##### lacunarity?

`number` = `2`

##### persistence?

`number` = `0.5`

#### Returns

`number`

***

### smooth()

> **smooth**(`t`): `number`

Defined in: [src/Core/ProceduralNoise.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/ProceduralNoise.js#L9)

#### Parameters

##### t

`any`

#### Returns

`number`

***

### valueNoise()

> **valueNoise**(`x`, `y?`): `number`

Defined in: [src/Core/ProceduralNoise.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/ProceduralNoise.js#L10)

#### Parameters

##### x

`any`

##### y?

`number` = `0`

#### Returns

`number`
