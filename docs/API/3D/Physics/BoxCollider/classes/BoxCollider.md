[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Physics/BoxCollider](../README.md) / BoxCollider

# Class: BoxCollider

Defined in: [src/3D/Physics/BoxCollider.js:4](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/BoxCollider.js#L4)

## Extends

- [`Collider`](../../Collider/classes/Collider.md)

## Constructors

### Constructor

> **new BoxCollider**(`target?`, `options?`): `BoxCollider`

Defined in: [src/3D/Physics/BoxCollider.js:5](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/BoxCollider.js#L5)

#### Parameters

##### target?

`null` = `null`

##### options?

\{ \}

#### Returns

`BoxCollider`

#### Overrides

[`Collider`](../../Collider/classes/Collider.md).[`constructor`](../../Collider/classes/Collider.md#constructor)

## Properties

### depth

> **depth**: `any`

Defined in: [src/3D/Physics/BoxCollider.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/BoxCollider.js#L10)

***

### height

> **height**: `any`

Defined in: [src/3D/Physics/BoxCollider.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/BoxCollider.js#L9)

***

### isTrigger

> **isTrigger**: `boolean`

Defined in: [src/3D/Physics/Collider.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L10)

#### Inherited from

[`SphereCollider`](../../SphereCollider/classes/SphereCollider.md).[`isTrigger`](../../SphereCollider/classes/SphereCollider.md#istrigger)

***

### offset

> **offset**: `any`

Defined in: [src/3D/Physics/Collider.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L6)

#### Inherited from

[`SphereCollider`](../../SphereCollider/classes/SphereCollider.md).[`offset`](../../SphereCollider/classes/SphereCollider.md#offset)

***

### offsetX

> **offsetX**: `any`

Defined in: [src/3D/Physics/Collider.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L7)

#### Inherited from

[`SphereCollider`](../../SphereCollider/classes/SphereCollider.md).[`offsetX`](../../SphereCollider/classes/SphereCollider.md#offsetx)

***

### offsetY

> **offsetY**: `any`

Defined in: [src/3D/Physics/Collider.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L8)

#### Inherited from

[`SphereCollider`](../../SphereCollider/classes/SphereCollider.md).[`offsetY`](../../SphereCollider/classes/SphereCollider.md#offsety)

***

### offsetZ

> **offsetZ**: `any`

Defined in: [src/3D/Physics/Collider.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L9)

#### Inherited from

[`SphereCollider`](../../SphereCollider/classes/SphereCollider.md).[`offsetZ`](../../SphereCollider/classes/SphereCollider.md#offsetz)

***

### size

> **size**: `any`

Defined in: [src/3D/Physics/BoxCollider.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/BoxCollider.js#L7)

***

### target

> **target**: `any`

Defined in: [src/3D/Physics/Collider.js:5](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/Collider.js#L5)

#### Inherited from

[`SphereCollider`](../../SphereCollider/classes/SphereCollider.md).[`target`](../../SphereCollider/classes/SphereCollider.md#target)

***

### width

> **width**: `any`

Defined in: [src/3D/Physics/BoxCollider.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/BoxCollider.js#L8)

## Methods

### contains()

> **contains**(`x`, `y`, `z`): `boolean`

Defined in: [src/3D/Physics/BoxCollider.js:71](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/BoxCollider.js#L71)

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

### getAxes()

> **getAxes**(): `object`[]

Defined in: [src/3D/Physics/BoxCollider.js:24](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/BoxCollider.js#L24)

#### Returns

`object`[]

***

### getBounds()

> **getBounds**(): `object`

Defined in: [src/3D/Physics/BoxCollider.js:12](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/BoxCollider.js#L12)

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

### getVertices()

> **getVertices**(): `object`[]

Defined in: [src/3D/Physics/BoxCollider.js:52](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Physics/BoxCollider.js#L52)

#### Returns

`object`[]
