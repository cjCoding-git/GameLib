[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Sky/Gradient](../README.md) / Gradient

# Class: Gradient

Defined in: [src/3D/Sky/Gradient.js:7](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L7)

## Extends

- [`Skybox`](../../Skybox/classes/Skybox.md)

## Constructors

### Constructor

> **new Gradient**(`gameLib`, `options?`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:8](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L8)

#### Parameters

##### gameLib

`any`

##### options?

\{ \}

#### Returns

`Gradient`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`constructor`](../../Skybox/classes/Skybox.md#constructor)

## Properties

### groundColor

> **groundColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:15](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L15)

***

### horizonColor

> **horizonColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:14](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L14)

***

### sunColor

> **sunColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:17](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L17)

***

### sunDirection

> **sunDirection**: `any`

Defined in: [src/3D/Sky/Gradient.js:16](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L16)

***

### sunExponent

> **sunExponent**: `any`

Defined in: [src/3D/Sky/Gradient.js:18](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L18)

***

### zenithColor

> **zenithColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:13](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L13)

## Methods

### getEnvironmentTexture()

> **getEnvironmentTexture**(): `null`

Defined in: [src/3D/Sky/Gradient.js:42](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L42)

#### Returns

`null`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`getEnvironmentTexture`](../../Skybox/classes/Skybox.md#getenvironmenttexture)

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

***

### setColors()

> **setColors**(`__namedParameters`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:20](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L20)

#### Parameters

##### \_\_namedParameters

###### zenith

`any`

###### horizon

`any`

###### ground

`any`

#### Returns

`Gradient`

***

### setSun()

> **setSun**(`direction`, `color?`, `exponent?`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:26](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Sky/Gradient.js#L26)

#### Parameters

##### direction

`any`

##### color?

`number`[] = `...`

##### exponent?

`number` = `256.0`

#### Returns

`Gradient`
