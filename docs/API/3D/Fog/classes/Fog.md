[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [3D/Fog](../README.md) / Fog

# Class: Fog

Defined in: [src/3D/Fog.js:1](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L1)

## Constructors

### Constructor

> **new Fog**(`mode?`, `options?`): `Fog`

Defined in: [src/3D/Fog.js:2](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L2)

#### Parameters

##### mode?

`string` = `"objects"`

##### options?

\{ \}

#### Returns

`Fog`

## Properties

### color

> **color**: `any`[]

Defined in: [src/3D/Fog.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L9)

***

### enabled

> **enabled**: `boolean`

Defined in: [src/3D/Fog.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L8)

***

### end

> **end**: `number`

Defined in: [src/3D/Fog.js:11](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L11)

***

### mode

> **mode**: `string`

Defined in: [src/3D/Fog.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L7)

***

### start

> **start**: `any`

Defined in: [src/3D/Fog.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L10)

## Methods

### apply()

> **apply**(`gl`, `program`): `void`

Defined in: [src/3D/Fog.js:36](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L36)

#### Parameters

##### gl

`any`

##### program

`any`

#### Returns

`void`

***

### bind()

> **bind**(`gl`, `program`): `void`

Defined in: [src/3D/Fog.js:24](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L24)

#### Parameters

##### gl

`any`

##### program

`any`

#### Returns

`void`

***

### disable()

> **disable**(): `Fog`

Defined in: [src/3D/Fog.js:23](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L23)

#### Returns

`Fog`

***

### enable()

> **enable**(): `Fog`

Defined in: [src/3D/Fog.js:22](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L22)

#### Returns

`Fog`

***

### setColor()

> **setColor**(`color`): `Fog`

Defined in: [src/3D/Fog.js:20](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L20)

#### Parameters

##### color

`any`

#### Returns

`Fog`

***

### setMode()

> **setMode**(`mode`): `Fog`

Defined in: [src/3D/Fog.js:19](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L19)

#### Parameters

##### mode

`any`

#### Returns

`Fog`

***

### setRange()

> **setRange**(`start`, `end`): `Fog`

Defined in: [src/3D/Fog.js:21](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L21)

#### Parameters

##### start

`any`

##### end

`any`

#### Returns

`Fog`

***

### setRangeForChunkRadius()

> **setRangeForChunkRadius**(`radius`, `chunkSize?`): `Fog`

Defined in: [src/3D/Fog.js:37](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Fog.js#L37)

#### Parameters

##### radius

`any`

##### chunkSize?

`number` = `32`

#### Returns

`Fog`
