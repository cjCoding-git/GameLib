[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [2D/Physics/CircleCollider](../README.md) / CircleCollider

# Class: CircleCollider

Defined in: [src/2D/Physics/CircleCollider.js:4](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/CircleCollider.js#L4)

## Extends

- [`Collider`](../../Collider/classes/Collider.md)

## Constructors

### Constructor

> **new CircleCollider**(`target?`, `options?`): `CircleCollider`

Defined in: [src/2D/Physics/CircleCollider.js:5](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/CircleCollider.js#L5)

#### Parameters

##### target?

`null` = `null`

##### options?

\{ \}

#### Returns

`CircleCollider`

#### Overrides

[`Collider`](../../Collider/classes/Collider.md).[`constructor`](../../Collider/classes/Collider.md#constructor)

## Properties

### isTrigger

> **isTrigger**: `boolean`

Defined in: [src/2D/Physics/Collider.js:8](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L8)

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`isTrigger`](../../Collider/classes/Collider.md#istrigger)

***

### offsetX

> **offsetX**: `any`

Defined in: [src/2D/Physics/Collider.js:6](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L6)

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`offsetX`](../../Collider/classes/Collider.md#offsetx)

***

### offsetY

> **offsetY**: `any`

Defined in: [src/2D/Physics/Collider.js:7](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L7)

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`offsetY`](../../Collider/classes/Collider.md#offsety)

***

### radius

> **radius**: `any`

Defined in: [src/2D/Physics/CircleCollider.js:7](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/CircleCollider.js#L7)

***

### target

> **target**: `any`

Defined in: [src/2D/Physics/Collider.js:5](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L5)

#### Inherited from

[`Collider`](../../Collider/classes/Collider.md).[`target`](../../Collider/classes/Collider.md#target)

## Methods

### contains()

> **contains**(`x`, `y`): `boolean`

Defined in: [src/2D/Physics/CircleCollider.js:17](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/CircleCollider.js#L17)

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

Defined in: [src/2D/Physics/CircleCollider.js:13](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/CircleCollider.js#L13)

#### Returns

`object`

##### x

> **x**: `number`

##### y

> **y**: `number`

##### width

> **width**: `number`

##### height

> **height**: `number`

#### Overrides

[`Collider`](../../Collider/classes/Collider.md).[`getBounds`](../../Collider/classes/Collider.md#getbounds)

***

### getCenter()

> **getCenter**(): `object`

Defined in: [src/2D/Physics/CircleCollider.js:9](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/CircleCollider.js#L9)

#### Returns

`object`

##### x

> **x**: `any` = `position.x`

##### y

> **y**: `any` = `position.y`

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
