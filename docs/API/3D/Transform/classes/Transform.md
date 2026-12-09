[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [3D/Transform](../README.md) / Transform

# Class: Transform

Defined in: [src/3D/Transform.js:5](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L5)

## Constructors

### Constructor

> **new Transform**(`position?`, `rotation?`, `scale?`): `Transform`

Defined in: [src/3D/Transform.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L6)

#### Parameters

##### position?

[`Position`](../../Position/classes/Position.md) = `...`

##### rotation?

[`Rotation`](../../Rotation/classes/Rotation.md) = `...`

##### scale?

[`Scale`](../../Scale/classes/Scale.md) = `...`

#### Returns

`Transform`

## Properties

### group

> **group**: `any`

Defined in: [src/3D/Transform.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L10)

***

### position

> **position**: [`Position`](../../Position/classes/Position.md)

Defined in: [src/3D/Transform.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L7)

***

### rotation

> **rotation**: [`Rotation`](../../Rotation/classes/Rotation.md)

Defined in: [src/3D/Transform.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L8)

***

### scale

> **scale**: [`Scale`](../../Scale/classes/Scale.md)

Defined in: [src/3D/Transform.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L9)

## Methods

### clone()

> **clone**(): `Transform`

Defined in: [src/3D/Transform.js:12](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L12)

#### Returns

`Transform`

***

### getGroupTransform()

> **getGroupTransform**(): `any`

Defined in: [src/3D/Transform.js:22](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L22)

#### Returns

`any`

***

### getModelMatrix()

> **getModelMatrix**(): `Float32Array`\<`ArrayBuffer`\>

Defined in: [src/3D/Transform.js:32](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L32)

#### Returns

`Float32Array`\<`ArrayBuffer`\>

***

### getNormalMatrix()

> **getNormalMatrix**(`modelViewMatrix`): `Float32Array`\<`ArrayBuffer`\>

Defined in: [src/3D/Transform.js:48](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L48)

#### Parameters

##### modelViewMatrix

`any`

#### Returns

`Float32Array`\<`ArrayBuffer`\>

***

### rotate()

> **rotate**(`x`, `y`, `z`): `void`

Defined in: [src/3D/Transform.js:29](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L29)

#### Parameters

##### x

`any`

##### y

`any`

##### z

`any`

#### Returns

`void`

***

### setGroup()

> **setGroup**(`group`): `void`

Defined in: [src/3D/Transform.js:19](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L19)

#### Parameters

##### group

`any`

#### Returns

`void`

***

### translate()

> **translate**(`x`, `y`, `z`): `void`

Defined in: [src/3D/Transform.js:26](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Transform.js#L26)

#### Parameters

##### x

`any`

##### y

`any`

##### z

`any`

#### Returns

`void`
