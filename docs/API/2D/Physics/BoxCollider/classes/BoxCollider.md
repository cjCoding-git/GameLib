[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [2D/Physics/BoxCollider](../README.md) / BoxCollider

# Class: BoxCollider

Defined in: [src/2D/Physics/BoxCollider.js:4](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/BoxCollider.js#L4)

## Extends

- [`Collider`](../../Collider/classes/Collider.md)

## Constructors

### Constructor

> **new BoxCollider**(`target?`, `options?`): `BoxCollider`

Defined in: [src/2D/Physics/BoxCollider.js:5](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/BoxCollider.js#L5)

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

### height

> **height**: `any`

Defined in: [src/2D/Physics/BoxCollider.js:8](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/BoxCollider.js#L8)

***

### isTrigger

> **isTrigger**: `boolean`

Defined in: [src/2D/Physics/Collider.js:8](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L8)

#### Inherited from

[`CircleCollider`](../../CircleCollider/classes/CircleCollider.md).[`isTrigger`](../../CircleCollider/classes/CircleCollider.md#istrigger)

***

### offsetX

> **offsetX**: `any`

Defined in: [src/2D/Physics/Collider.js:6](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L6)

#### Inherited from

[`CircleCollider`](../../CircleCollider/classes/CircleCollider.md).[`offsetX`](../../CircleCollider/classes/CircleCollider.md#offsetx)

***

### offsetY

> **offsetY**: `any`

Defined in: [src/2D/Physics/Collider.js:7](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L7)

#### Inherited from

[`CircleCollider`](../../CircleCollider/classes/CircleCollider.md).[`offsetY`](../../CircleCollider/classes/CircleCollider.md#offsety)

***

### target

> **target**: `any`

Defined in: [src/2D/Physics/Collider.js:5](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L5)

#### Inherited from

[`CircleCollider`](../../CircleCollider/classes/CircleCollider.md).[`target`](../../CircleCollider/classes/CircleCollider.md#target)

***

### width

> **width**: `any`

Defined in: [src/2D/Physics/BoxCollider.js:7](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/BoxCollider.js#L7)

## Methods

### contains()

> **contains**(`x`, `y`): `boolean`

Defined in: [src/2D/Physics/BoxCollider.js:41](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/BoxCollider.js#L41)

#### Parameters

##### x

`any`

##### y

`any`

#### Returns

`boolean`

#### Overrides

[`Collider`](../../Collider/classes/Collider.md).[`contains`](../../Collider/classes/Collider.md#contains)

***

### getBounds()

> **getBounds**(): `object`

Defined in: [src/2D/Physics/BoxCollider.js:10](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/BoxCollider.js#L10)

#### Returns

`object`

##### x

> **x**: `any` = `position.x`

##### y

> **y**: `any` = `position.y`

##### width

> **width**: `any`

##### height

> **height**: `any`

#### Overrides

[`Collider`](../../Collider/classes/Collider.md).[`getBounds`](../../Collider/classes/Collider.md#getbounds)

***

### getCenter()

> **getCenter**(): `object`

Defined in: [src/2D/Physics/BoxCollider.js:17](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/BoxCollider.js#L17)

#### Returns

`object`

##### x

> **x**: `any`

##### y

> **y**: `any`

***

### getPosition()

> **getPosition**(): `object`

Defined in: [src/2D/Physics/Collider.js:10](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L10)

#### Returns

`object`

##### x

> **x**: `any`

##### y

> **y**: `any`

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`getPosition`](../../Collider/classes/Collider.md#getposition)

***

### getRotation()

> **getRotation**(): `any`

Defined in: [src/2D/Physics/BoxCollider.js:21](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/BoxCollider.js#L21)

#### Returns

`any`

***

### getVertices()

> **getVertices**(): `object`[]

Defined in: [src/2D/Physics/BoxCollider.js:24](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/BoxCollider.js#L24)

#### Returns

`object`[]
