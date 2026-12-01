[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Sky/Equirectangular](../README.md) / Equirectangular

# Class: Equirectangular

Defined in: [src/3D/Sky/Equirectangular.js:7](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Equirectangular.js#L7)

## Extends

- [`Skybox`](../../Skybox/classes/Skybox.md)

## Constructors

### Constructor

> **new Equirectangular**(`gameLib`, `textureUrl?`): `Equirectangular`

Defined in: [src/3D/Sky/Equirectangular.js:8](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Equirectangular.js#L8)

#### Parameters

##### gameLib

`any`

##### textureUrl?

`null` = `null`

#### Returns

`Equirectangular`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`constructor`](../../Skybox/classes/Skybox.md#constructor)

## Methods

### getEnvironmentTexture()

> **getEnvironmentTexture**(): `any`

Defined in: [src/3D/Sky/Equirectangular.js:41](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Equirectangular.js#L41)

#### Returns

`any`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`getEnvironmentTexture`](../../Skybox/classes/Skybox.md#getenvironmenttexture)

***

### loadTexture()

> **loadTexture**(`textureUrl`): `Equirectangular`

Defined in: [src/3D/Sky/Equirectangular.js:18](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Equirectangular.js#L18)

#### Parameters

##### textureUrl

`any`

#### Returns

`Equirectangular`

***

### render()

> **render**(`projectionMatrix`, `viewMatrix`): `void`

Defined in: [src/3D/Sky/Skybox.js:41](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Skybox.js#L41)

#### Parameters

##### projectionMatrix

`any`

##### viewMatrix

`any`

#### Returns

`void`

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`render`](../../Skybox/classes/Skybox.md#render)
