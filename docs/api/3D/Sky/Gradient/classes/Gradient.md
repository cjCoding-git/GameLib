[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Sky/Gradient](../README.md) / Gradient

# Class: Gradient

Defined in: [src/3D/Sky/Gradient.js:7](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L7)

## Extends

- [`Skybox`](../../Skybox/classes/Skybox.md)

## Constructors

### Constructor

> **new Gradient**(`gameLib`, `options?`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:8](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L8)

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

### \_gameLib

> **\_gameLib**: `any`

Defined in: [src/3D/Sky/Skybox.js:7](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Skybox.js#L7)

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`_gameLib`](../../Skybox/classes/Skybox.md#_gamelib)

***

### \_gl

> **\_gl**: `any`

Defined in: [src/3D/Sky/Skybox.js:8](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Skybox.js#L8)

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`_gl`](../../Skybox/classes/Skybox.md#_gl)

***

### \_program

> **\_program**: `any`

Defined in: [src/3D/Sky/Skybox.js:10](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Skybox.js#L10)

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`_program`](../../Skybox/classes/Skybox.md#_program)

***

### \_vbo

> **\_vbo**: `any`

Defined in: [src/3D/Sky/Skybox.js:9](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Skybox.js#L9)

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`_vbo`](../../Skybox/classes/Skybox.md#_vbo)

***

### groundColor

> **groundColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:15](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L15)

***

### horizonColor

> **horizonColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:14](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L14)

***

### sunColor

> **sunColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:17](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L17)

***

### sunDirection

> **sunDirection**: `any`

Defined in: [src/3D/Sky/Gradient.js:16](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L16)

***

### sunExponent

> **sunExponent**: `any`

Defined in: [src/3D/Sky/Gradient.js:18](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L18)

***

### zenithColor

> **zenithColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:13](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L13)

## Methods

### \_bindUniforms()

> **\_bindUniforms**(`projectionMatrix`, `viewNoTranslation`): `void`

Defined in: [src/3D/Sky/Gradient.js:32](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L32)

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

Defined in: [src/3D/Sky/Skybox.js:16](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Skybox.js#L16)

#### Returns

`void`

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`_initBuffers`](../../Skybox/classes/Skybox.md#_initbuffers)

***

### \_initProgram()

> **\_initProgram**(`vsSource`, `fsSource`): `void`

Defined in: [src/3D/Sky/Skybox.js:30](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Skybox.js#L30)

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

> **getEnvironmentTexture**(): `null`

Defined in: [src/3D/Sky/Gradient.js:42](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L42)

#### Returns

`null`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`getEnvironmentTexture`](../../Skybox/classes/Skybox.md#getenvironmenttexture)

***

### render()

> **render**(`projectionMatrix`, `viewMatrix`): `void`

Defined in: [src/3D/Sky/Skybox.js:41](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Skybox.js#L41)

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

Defined in: [src/3D/Sky/Gradient.js:20](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L20)

#### Parameters

##### \_\_namedParameters

###### ground

`any`

###### horizon

`any`

###### zenith

`any`

#### Returns

`Gradient`

***

### setSun()

> **setSun**(`direction`, `color?`, `exponent?`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:26](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/Sky/Gradient.js#L26)

#### Parameters

##### direction

`any`

##### color?

`number`[] = `...`

##### exponent?

`number` = `256.0`

#### Returns

`Gradient`
