[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Sky/Cubemap](../README.md) / Cubemap

# Class: Cubemap

Defined in: [src/3D/Sky/Cubemap.js:7](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Sky/Cubemap.js#L7)

## Extends

- [`Skybox`](../../Skybox/classes/Skybox.md)

## Constructors

### Constructor

> **new Cubemap**(`gameLib`, `faceUrls?`): `Cubemap`

Defined in: [src/3D/Sky/Cubemap.js:8](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Sky/Cubemap.js#L8)

#### Parameters

##### gameLib

`any`

##### faceUrls?

`null` = `null`

#### Returns

`Cubemap`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`constructor`](../../Skybox/classes/Skybox.md#constructor)

## Methods

### getEnvironmentTexture()

> **getEnvironmentTexture**(): `any`

Defined in: [src/3D/Sky/Cubemap.js:49](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Sky/Cubemap.js#L49)

#### Returns

`any`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`getEnvironmentTexture`](../../Skybox/classes/Skybox.md#getenvironmenttexture)

***

### loadCubemap()

> **loadCubemap**(`faceUrls`): `Cubemap`

Defined in: [src/3D/Sky/Cubemap.js:18](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Sky/Cubemap.js#L18)

#### Parameters

##### faceUrls

`any`

#### Returns

`Cubemap`

***

### render()

> **render**(`projectionMatrix`, `viewMatrix`): `void`

Defined in: [src/3D/Sky/Skybox.js:41](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Sky/Skybox.js#L41)

#### Parameters

##### projectionMatrix

`any`

##### viewMatrix

`any`

#### Returns

`void`

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`render`](../../Skybox/classes/Skybox.md#render)
