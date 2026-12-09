[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [3D/Material](../README.md) / Material

# Class: Material

Defined in: [src/3D/Material.js:18](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L18)

## Constructors

### Constructor

> **new Material**(`gameLib`, `shader?`): `Material`

Defined in: [src/3D/Material.js:19](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L19)

#### Parameters

##### gameLib

`any`

##### shader?

`null` = `null`

#### Returns

`Material`

## Properties

### color

> **color**: `any`[] \| `null`

Defined in: [src/3D/Material.js:26](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L26)

***

### gameLib

> **gameLib**: `any`

Defined in: [src/3D/Material.js:23](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L23)

***

### gradient

> **gradient**: \{ `source`: `any`; `axis`: `any`; `stops`: ((`number` \| `any`[])[] \| `null`)[]; \} \| `null`

Defined in: [src/3D/Material.js:27](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L27)

***

### hasColor

> **hasColor**: `boolean`

Defined in: [src/3D/Material.js:25](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L25)

***

### program

> **program**: `any`

Defined in: [src/3D/Material.js:24](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L24)

***

### texture

> **texture**: `any`

Defined in: [src/3D/Material.js:28](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L28)

***

### textureUnit

> **textureUnit**: `number`

Defined in: [src/3D/Material.js:29](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L29)

***

### uniforms

> **uniforms**: `object`

Defined in: [src/3D/Material.js:30](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L30)

***

### webGL1FragmentShader

> `static` **webGL1FragmentShader**: `any` = `GL1Fragment`

Defined in: [src/3D/Material.js:101](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L101)

***

### webGL1VertexShader

> `static` **webGL1VertexShader**: `any` = `GL1Vertex`

Defined in: [src/3D/Material.js:100](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L100)

***

### webGL2FragmentShader

> `static` **webGL2FragmentShader**: `any` = `GL2Fragment`

Defined in: [src/3D/Material.js:103](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L103)

***

### webGL2VertexShader

> `static` **webGL2VertexShader**: `any` = `GL2Vertex`

Defined in: [src/3D/Material.js:102](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L102)

## Accessors

### standardFragmentShader

#### Get Signature

> **get** `static` **standardFragmentShader**(): `any`

Defined in: [src/3D/Material.js:107](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L107)

##### Returns

`any`

***

### standardVertexShader

#### Get Signature

> **get** `static` **standardVertexShader**(): `any`

Defined in: [src/3D/Material.js:104](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L104)

##### Returns

`any`

## Methods

### bindUniforms()

> **bindUniforms**(`gl`, `program`, `camera?`): `void`

Defined in: [src/3D/Material.js:54](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L54)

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

Defined in: [src/3D/Material.js:152](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L152)

#### Parameters

##### gameLib?

`any` = `...`

#### Returns

`any`

***

### getVertexColors()

> **getVertexColors**(`geometry`): `Float32Array`\<`ArrayBuffer`\>

Defined in: [src/3D/Material.js:217](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L217)

#### Parameters

##### geometry

`any`

#### Returns

`Float32Array`\<`ArrayBuffer`\>

***

### interpolateGradient()

> **interpolateGradient**(`value`): `number` \| `any`[]

Defined in: [src/3D/Material.js:194](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L194)

#### Parameters

##### value

`any`

#### Returns

`number` \| `any`[]

***

### setColor()

> **setColor**(`color`): `Material`

Defined in: [src/3D/Material.js:158](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L158)

#### Parameters

##### color

`any`

#### Returns

`Material`

***

### setEmissive()

> **setEmissive**(`color`): `Material`

Defined in: [src/3D/Material.js:45](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L45)

#### Parameters

##### color

`any`

#### Returns

`Material`

***

### setGradient()

> **setGradient**(`stops`, `options?`): `Material`

Defined in: [src/3D/Material.js:168](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L168)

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

Defined in: [src/3D/Material.js:41](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L41)

#### Parameters

##### metallic

`any`

#### Returns

`Material`

***

### setRoughness()

> **setRoughness**(`roughness`): `Material`

Defined in: [src/3D/Material.js:37](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L37)

#### Parameters

##### roughness

`any`

#### Returns

`Material`

***

### setSpecular()

> **setSpecular**(`color`, `shininess?`): `Material`

Defined in: [src/3D/Material.js:49](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L49)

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

Defined in: [src/3D/Material.js:164](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L164)

#### Parameters

##### texture

`any`

#### Returns

`Material`

***

### createStandardProgram()

> `static` **createStandardProgram**(`gameLib`): `any`

Defined in: [src/3D/Material.js:128](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L128)

#### Parameters

##### gameLib

`any`

#### Returns

`any`

***

### getDefaultProgram()

> `static` **getDefaultProgram**(`gameLib`): `any`

Defined in: [src/3D/Material.js:149](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L149)

#### Parameters

##### gameLib

`any`

#### Returns

`any`

***

### interpolate()

> `static` **interpolate**(`a`, `b`, `t`): `any`

Defined in: [src/3D/Material.js:125](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L125)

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

Defined in: [src/3D/Material.js:113](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L113)

#### Parameters

##### color

`any`

#### Returns

`any`[]

***

### normalizeNumber()

> `static` **normalizeNumber**(`num`, `backup`, `max?`): `number`

Defined in: [src/3D/Material.js:110](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Material.js#L110)

#### Parameters

##### num

`any`

##### backup

`any`

##### max?

`number` = `1.0`

#### Returns

`number`
