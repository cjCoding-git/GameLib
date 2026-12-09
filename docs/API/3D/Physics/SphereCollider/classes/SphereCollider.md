[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Physics/SphereCollider](../README.md) / SphereCollider

# Class: SphereCollider

Defined in: [src/3D/Physics/SphereCollider.js:4](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/SphereCollider.js#L4)

## Extends

- [`Collider`](../../Collider/classes/Collider.md)

## Constructors

### Constructor

> **new SphereCollider**(`target?`, `options?`): `SphereCollider`

Defined in: [src/3D/Physics/SphereCollider.js:5](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/SphereCollider.js#L5)

#### Parameters

##### target?

`null` = `null`

##### options?

\{ \}

#### Returns

`SphereCollider`

#### Overrides

[`Collider`](../../Collider/classes/Collider.md).[`constructor`](../../Collider/classes/Collider.md#constructor)

## Properties

### isTrigger

> **isTrigger**: `boolean`

Defined in: [src/3D/Physics/Collider.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L10)

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`isTrigger`](../../Collider/classes/Collider.md#istrigger)

***

### offset

> **offset**: `any`

Defined in: [src/3D/Physics/Collider.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L6)

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`offset`](../../Collider/classes/Collider.md#offset)

***

### offsetX

> **offsetX**: `any`

Defined in: [src/3D/Physics/Collider.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L7)

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`offsetX`](../../Collider/classes/Collider.md#offsetx)

***

### offsetY

> **offsetY**: `any`

Defined in: [src/3D/Physics/Collider.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L8)

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`offsetY`](../../Collider/classes/Collider.md#offsety)

***

### offsetZ

> **offsetZ**: `any`

Defined in: [src/3D/Physics/Collider.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L9)

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`offsetZ`](../../Collider/classes/Collider.md#offsetz)

***

### radius

> **radius**: `any`

Defined in: [src/3D/Physics/SphereCollider.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/SphereCollider.js#L7)

***

### target

> **target**: `any`

Defined in: [src/3D/Physics/Collider.js:5](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L5)

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`target`](../../Collider/classes/Collider.md#target)

## Methods

### contains()

> **contains**(`x`, `y`, `z`): `boolean`

Defined in: [src/3D/Physics/SphereCollider.js:23](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/SphereCollider.js#L23)

#### Parameters

##### x

`any`

##### y

`any`

##### z

`any`

#### Returns

`boolean`

#### Overrides

[`Collider`](../../Collider/classes/Collider.md).[`contains`](../../Collider/classes/Collider.md#contains)

***

### getBounds()

> **getBounds**(): `object`

Defined in: [src/3D/Physics/SphereCollider.js:15](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/SphereCollider.js#L15)

#### Returns

`object`

##### min

> **min**: `object`

###### min.x

> **x**: `number`

###### min.y

> **y**: `number`

###### min.z

> **z**: `number`

##### max

> **max**: `object`

###### max.x

> **x**: `any`

###### max.y

> **y**: `any`

###### max.z

> **z**: `any`

#### Overrides

[`Collider`](../../Collider/classes/Collider.md).[`getBounds`](../../Collider/classes/Collider.md#getbounds)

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

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`getCenter`](../../Collider/classes/Collider.md#getcenter)

***

### getRadius()

> **getRadius**(): `any`

Defined in: [src/3D/Physics/SphereCollider.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/SphereCollider.js#L9)

#### Returns

`any`
