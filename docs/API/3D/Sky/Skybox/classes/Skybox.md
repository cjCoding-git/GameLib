[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Sky/Skybox](../README.md) / Skybox

# Class: Skybox

Defined in: [src/3D/Sky/Skybox.js:2](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L2)

## Extended by

- [`Cubemap`](../../Cubemap/classes/Cubemap.md)
- [`Equirectangular`](../../Equirectangular/classes/Equirectangular.md)
- [`Gradient`](../../Gradient/classes/Gradient.md)

## Constructors

### Constructor

> **new Skybox**(`gameLib`, `vertexSource?`, `fragmentSource?`): `Skybox`

Defined in: [src/3D/Sky/Skybox.js:3](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L3)

#### Parameters

##### gameLib

`any`

##### vertexSource?

`null` = `null`

##### fragmentSource?

`null` = `null`

#### Returns

`Skybox`

## Properties

### \_gameLib

> **\_gameLib**: `any`

Defined in: [src/3D/Sky/Skybox.js:7](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L7)

***

### \_gl

> **\_gl**: `any`

Defined in: [src/3D/Sky/Skybox.js:8](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L8)

***

### \_program

> **\_program**: `any`

Defined in: [src/3D/Sky/Skybox.js:10](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L10)

***

### \_vbo

> **\_vbo**: `any`

Defined in: [src/3D/Sky/Skybox.js:9](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L9)

## Methods

### \_bindUniforms()

> **\_bindUniforms**(`projectionMatrix`, `viewNoTranslation`): `void`

Defined in: [src/3D/Sky/Skybox.js:36](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L36)

#### Parameters

##### projectionMatrix

`any`

##### viewNoTranslation

`any`

#### Returns

`void`

***

### \_initBuffers()

> **\_initBuffers**(): `void`

Defined in: [src/3D/Sky/Skybox.js:16](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L16)

#### Returns

`void`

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

***

### getEnvironmentTexture()

> **getEnvironmentTexture**(): `null`

Defined in: [src/3D/Sky/Skybox.js:58](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Sky/Skybox.js#L58)

#### Returns

`null`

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
