[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Physics/Collider](../README.md) / Collider

# Class: Collider

Defined in: [src/3D/Physics/Collider.js:3](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L3)

## Extended by

- [`BoxCollider`](../../BoxCollider/classes/BoxCollider.md)
- [`SphereCollider`](../../SphereCollider/classes/SphereCollider.md)

## Constructors

### Constructor

> **new Collider**(`target?`, `options?`): `Collider`

Defined in: [src/3D/Physics/Collider.js:4](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L4)

#### Parameters

##### target?

`null` = `null`

##### options?

\{ \}

#### Returns

`Collider`

## Properties

### isTrigger

> **isTrigger**: `boolean`

Defined in: [src/3D/Physics/Collider.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L10)

***

### offset

> **offset**: `any`

Defined in: [src/3D/Physics/Collider.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L6)

***

### offsetX

> **offsetX**: `any`

Defined in: [src/3D/Physics/Collider.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L7)

***

### offsetY

> **offsetY**: `any`

Defined in: [src/3D/Physics/Collider.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L8)

***

### offsetZ

> **offsetZ**: `any`

Defined in: [src/3D/Physics/Collider.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L9)

***

### target

> **target**: `any`

Defined in: [src/3D/Physics/Collider.js:5](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L5)

## Methods

### contains()

> **contains**(`x`, `y`, `z`): `boolean`

Defined in: [src/3D/Physics/Collider.js:20](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L20)

#### Parameters

##### x

`any`

##### y

`any`

##### z

`any`

#### Returns

`boolean`

***

### getBounds()

> **getBounds**(): `object`

Defined in: [src/3D/Physics/Collider.js:16](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L16)

#### Returns

`object`

##### min

> **min**: `object`

###### min.x

> **x**: `any` = `center.x`

###### min.y

> **y**: `any` = `center.y`

###### min.z

> **z**: `any` = `center.z`

##### max

> **max**: `object`

###### max.x

> **x**: `any` = `center.x`

###### max.y

> **y**: `any` = `center.y`

###### max.z

> **z**: `any` = `center.z`

***

### getCenter()

> **getCenter**(): `object`

Defined in: [src/3D/Physics/Collider.js:12](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L12)

#### Returns

`object`

##### x

> **x**: `any`

##### y

> **y**: `any`

##### z

> **z**: `any`
