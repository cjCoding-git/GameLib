[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [3D/Material](../README.md) / Material

# Class: Material

Defined in: [src/3D/Material.js:6](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L6)

## Constructors

### Constructor

> **new Material**(`gameLib`, `shader?`): `Material`

Defined in: [src/3D/Material.js:7](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L7)

#### Parameters

##### gameLib

`any`

##### shader?

`null` = `null`

#### Returns

`Material`

## Properties

### \_emissive

> **\_emissive**: `number`[]

Defined in: [src/3D/Material.js:21](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L21)

***

### \_metallic

> **\_metallic**: `number`

Defined in: [src/3D/Material.js:20](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L20)

***

### \_roughness

> **\_roughness**: `number`

Defined in: [src/3D/Material.js:19](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L19)

***

### \_shininess

> **\_shininess**: `number`

Defined in: [src/3D/Material.js:23](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L23)

***

### \_specular

> **\_specular**: `number`[]

Defined in: [src/3D/Material.js:22](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L22)

***

### color

> **color**: `any`[] \| `null`

Defined in: [src/3D/Material.js:14](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L14)

***

### gameLib

> **gameLib**: `any`

Defined in: [src/3D/Material.js:11](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L11)

***

### gradient

> **gradient**: \{ `axis`: `any`; `source`: `any`; `stops`: ((`number` \| `any`[])[] \| `null`)[]; \} \| `null`

Defined in: [src/3D/Material.js:15](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L15)

***

### hasColor

> **hasColor**: `boolean`

Defined in: [src/3D/Material.js:13](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L13)

***

### program

> **program**: `any`

Defined in: [src/3D/Material.js:12](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L12)

***

### texture

> **texture**: `any`

Defined in: [src/3D/Material.js:16](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L16)

***

### textureUnit

> **textureUnit**: `number`

Defined in: [src/3D/Material.js:17](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L17)

***

### uniforms

> **uniforms**: `object`

Defined in: [src/3D/Material.js:18](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L18)

***

### webGL1FragmentShader

> `static` **webGL1FragmentShader**: `any` = `GL1Fragment`

Defined in: [src/3D/Material.js:89](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L89)

***

### webGL1VertexShader

> `static` **webGL1VertexShader**: `any` = `GL1Vertex`

Defined in: [src/3D/Material.js:88](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L88)

***

### webGL2FragmentShader

> `static` **webGL2FragmentShader**: `any` = `GL2Fragment`

Defined in: [src/3D/Material.js:91](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L91)

***

### webGL2VertexShader

> `static` **webGL2VertexShader**: `any` = `GL2Vertex`

Defined in: [src/3D/Material.js:90](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L90)

## Accessors

### standardFragmentShader

#### Get Signature

> **get** `static` **standardFragmentShader**(): `any`

Defined in: [src/3D/Material.js:95](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L95)

##### Returns

`any`

***

### standardVertexShader

#### Get Signature

> **get** `static` **standardVertexShader**(): `any`

Defined in: [src/3D/Material.js:92](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L92)

##### Returns

`any`

## Methods

### bindUniforms()

> **bindUniforms**(`gl`, `program`, `camera?`): `void`

Defined in: [src/3D/Material.js:42](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L42)

#### Parameters

##### gl

`any`

##### program

`any`

##### camera?

`null` = `null`

#### Returns

`void`

***

### ensureProgram()

> **ensureProgram**(`gameLib?`): `any`

Defined in: [src/3D/Material.js:140](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L140)

#### Parameters

##### gameLib?

`any` = `...`

#### Returns

`any`

***

### getVertexColors()

> **getVertexColors**(`geometry`): `Float32Array`\<`ArrayBuffer`\>

Defined in: [src/3D/Material.js:205](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L205)

#### Parameters

##### geometry

`any`

#### Returns

`Float32Array`\<`ArrayBuffer`\>

***

### interpolateGradient()

> **interpolateGradient**(`value`): `number` \| `any`[]

Defined in: [src/3D/Material.js:182](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L182)

#### Parameters

##### value

`any`

#### Returns

`number` \| `any`[]

***

### setColor()

> **setColor**(`color`): `Material`

Defined in: [src/3D/Material.js:146](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L146)

#### Parameters

##### color

`any`

#### Returns

`Material`

***

### setEmissive()

> **setEmissive**(`color`): `Material`

Defined in: [src/3D/Material.js:33](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L33)

#### Parameters

##### color

`any`

#### Returns

`Material`

***

### setGradient()

> **setGradient**(`stops`, `options?`): `Material`

Defined in: [src/3D/Material.js:156](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L156)

#### Parameters

##### stops

`any`

##### options?

\{ \}

#### Returns

`Material`

***

### setMetallic()

> **setMetallic**(`metallic`): `Material`

Defined in: [src/3D/Material.js:29](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L29)

#### Parameters

##### metallic

`any`

#### Returns

`Material`

***

### setRoughness()

> **setRoughness**(`roughness`): `Material`

Defined in: [src/3D/Material.js:25](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L25)

#### Parameters

##### roughness

`any`

#### Returns

`Material`

***

### setSpecular()

> **setSpecular**(`color`, `shininess?`): `Material`

Defined in: [src/3D/Material.js:37](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L37)

#### Parameters

##### color

`any`

##### shininess?

`number` = `...`

#### Returns

`Material`

***

### setTexture()

> **setTexture**(`texture`): `Material`

Defined in: [src/3D/Material.js:152](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L152)

#### Parameters

##### texture

`any`

#### Returns

`Material`

***

### createStandardProgram()

> `static` **createStandardProgram**(`gameLib`): `any`

Defined in: [src/3D/Material.js:116](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L116)

#### Parameters

##### gameLib

`any`

#### Returns

`any`

***

### getDefaultProgram()

> `static` **getDefaultProgram**(`gameLib`): `any`

Defined in: [src/3D/Material.js:137](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L137)

#### Parameters

##### gameLib

`any`

#### Returns

`any`

***

### interpolate()

> `static` **interpolate**(`a`, `b`, `t`): `any`

Defined in: [src/3D/Material.js:113](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L113)

#### Parameters

##### a

`any`

##### b

`any`

##### t

`any`

#### Returns

`any`

***

### normalizeColor()

> `static` **normalizeColor**(`color`): `any`[]

Defined in: [src/3D/Material.js:101](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L101)

#### Parameters

##### color

`any`

#### Returns

`any`[]

***

### normalizeNumber()

> `static` **normalizeNumber**(`num`, `backup`, `max?`): `number`

Defined in: [src/3D/Material.js:98](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Material.js#L98)

#### Parameters

##### num

`any`

##### backup

`any`

##### max?

`number` = `1.0`

#### Returns

`number`
