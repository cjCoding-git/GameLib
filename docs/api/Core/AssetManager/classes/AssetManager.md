[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [Core/AssetManager](../README.md) / AssetManager

# Class: AssetManager

Defined in: [src/Core/AssetManager.js:2](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L2)

## Constructors

### Constructor

> **new AssetManager**(): `AssetManager`

Defined in: [src/Core/AssetManager.js:10](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L10)

#### Returns

`AssetManager`

## Properties

### \_cache

> **\_cache**: `Map`\<`any`, `any`\>

Defined in: [src/Core/AssetManager.js:11](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L11)

***

### \_loaders

> **\_loaders**: `Map`\<`any`, `any`\>

Defined in: [src/Core/AssetManager.js:12](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L12)

***

### \_shared

> `static` **\_shared**: `null` = `null`

Defined in: [src/Core/AssetManager.js:3](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L3)

## Accessors

### shared

#### Get Signature

> **get** `static` **shared**(): `null`

Defined in: [src/Core/AssetManager.js:4](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L4)

##### Returns

`null`

## Methods

### clear()

> **clear**(): `void`

Defined in: [src/Core/AssetManager.js:110](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L110)

#### Returns

`void`

***

### has()

> **has**(`type`, `url`): `boolean`

Defined in: [src/Core/AssetManager.js:104](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L104)

#### Parameters

##### type

`any`

##### url

`any`

#### Returns

`boolean`

***

### load()

> **load**(`type`, `url`, `options?`): `any`

Defined in: [src/Core/AssetManager.js:53](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L53)

#### Parameters

##### type

`any`

##### url

`any`

##### options?

\{ \}

#### Returns

`any`

***

### loadArrayBuffer()

> **loadArrayBuffer**(`url`, `options`): `any`

Defined in: [src/Core/AssetManager.js:80](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L80)

#### Parameters

##### url

`any`

##### options

`any`

#### Returns

`any`

***

### loadBatch()

> **loadBatch**(`manifest`, `onProgress?`): `Promise`\<\{\[`k`: `string`\]: `any`; \}\>

Defined in: [src/Core/AssetManager.js:83](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L83)

#### Parameters

##### manifest

`any`

##### onProgress?

`null` = `null`

#### Returns

`Promise`\<\{\[`k`: `string`\]: `any`; \}\>

***

### loadImage()

> **loadImage**(`url`, `options`): `any`

Defined in: [src/Core/AssetManager.js:71](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L71)

#### Parameters

##### url

`any`

##### options

`any`

#### Returns

`any`

***

### loadJSON()

> **loadJSON**(`url`, `options`): `any`

Defined in: [src/Core/AssetManager.js:74](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L74)

#### Parameters

##### url

`any`

##### options

`any`

#### Returns

`any`

***

### loadText()

> **loadText**(`url`, `options`): `any`

Defined in: [src/Core/AssetManager.js:77](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L77)

#### Parameters

##### url

`any`

##### options

`any`

#### Returns

`any`

***

### registerLoader()

> **registerLoader**(`type`, `loader`): `AssetManager`

Defined in: [src/Core/AssetManager.js:46](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L46)

#### Parameters

##### type

`any`

##### loader

`any`

#### Returns

`AssetManager`

***

### unload()

> **unload**(`type`, `url`): `boolean`

Defined in: [src/Core/AssetManager.js:107](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AssetManager.js#L107)

#### Parameters

##### type

`any`

##### url

`any`

#### Returns

`boolean`
