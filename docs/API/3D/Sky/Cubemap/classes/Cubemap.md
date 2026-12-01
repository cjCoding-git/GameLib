[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Sky/Cubemap](../README.md) / Cubemap

# Class: Cubemap

Defined in: [src/3D/Sky/Cubemap.js:7](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Cubemap.js#L7)

## Extends

- [`Skybox`](../../Skybox/classes/Skybox.md)

## Constructors

### Constructor

> **new Cubemap**(`gameLib`, `faceUrls?`): `Cubemap`

Defined in: [src/3D/Sky/Cubemap.js:8](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Cubemap.js#L8)

#### Parameters

##### gameLib

`any`

##### faceUrls?

`null` = `null`

#### Returns

`Cubemap`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`constructor`](../../Skybox/classes/Skybox.md#constructor)

## Properties

### \_gameLib

> **\_gameLib**: `any`

Defined in: [src/3D/Sky/Skybox.js:7](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L7)

#### Inherited from

[`Equirectangular`](../../Equirectangular/classes/Equirectangular.md).[`_gameLib`](../../Equirectangular/classes/Equirectangular.md#_gamelib)

***

### \_gl

> **\_gl**: `any`

Defined in: [src/3D/Sky/Skybox.js:8](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L8)

#### Inherited from

[`Equirectangular`](../../Equirectangular/classes/Equirectangular.md).[`_gl`](../../Equirectangular/classes/Equirectangular.md#_gl)

***

### \_program

> **\_program**: `any`

Defined in: [src/3D/Sky/Skybox.js:10](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L10)

#### Inherited from

[`Equirectangular`](../../Equirectangular/classes/Equirectangular.md).[`_program`](../../Equirectangular/classes/Equirectangular.md#_program)

***

### \_texture

> **\_texture**: `any`

Defined in: [src/3D/Sky/Cubemap.js:13](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Cubemap.js#L13)

***

### \_vbo

> **\_vbo**: `any`

Defined in: [src/3D/Sky/Skybox.js:9](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L9)

#### Inherited from

[`Equirectangular`](../../Equirectangular/classes/Equirectangular.md).[`_vbo`](../../Equirectangular/classes/Equirectangular.md#_vbo)

## Methods

### \_bindUniforms()

> **\_bindUniforms**(`projectionMatrix`, `viewNoTranslation`): `void`

Defined in: [src/3D/Sky/Cubemap.js:42](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Cubemap.js#L42)

#### Parameters

##### projectionMatrix

`any`

##### viewNoTranslation

`any`

#### Returns

`void`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`_bindUniforms`](../../Skybox/classes/Skybox.md#_binduniforms)

***

### \_initBuffers()

> **\_initBuffers**(): `void`

Defined in: [src/3D/Sky/Skybox.js:16](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L16)

#### Returns

`void`

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`_initBuffers`](../../Skybox/classes/Skybox.md#_initbuffers)

***

### \_initProgram()

> **\_initProgram**(`vsSource`, `fsSource`): `void`

Defined in: [src/3D/Sky/Skybox.js:30](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L30)

#### Parameters

##### vsSource

`any`

##### fsSource

`any`

#### Returns

`void`

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`_initProgram`](../../Skybox/classes/Skybox.md#_initprogram)

***

### getEnvironmentTexture()

> **getEnvironmentTexture**(): `any`

Defined in: [src/3D/Sky/Cubemap.js:49](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Cubemap.js#L49)

#### Returns

`any`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`getEnvironmentTexture`](../../Skybox/classes/Skybox.md#getenvironmenttexture)

***

### loadCubemap()

> **loadCubemap**(`faceUrls`): `Cubemap`

Defined in: [src/3D/Sky/Cubemap.js:18](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Cubemap.js#L18)

#### Parameters

##### faceUrls

`any`

#### Returns

`Cubemap`

***

### render()

> **render**(`projectionMatrix`, `viewMatrix`): `void`

Defined in: [src/3D/Sky/Skybox.js:41](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L41)

#### Parameters

##### projectionMatrix

`any`

##### viewMatrix

`any`

#### Returns

`void`

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`render`](../../Skybox/classes/Skybox.md#render)
