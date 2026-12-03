[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [2D/Physics/Collider](../README.md) / Collider

# Class: Collider

Defined in: [src/2D/Physics/Collider.js:3](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L3)

## Extended by

- [`BoxCollider`](../../BoxCollider/classes/BoxCollider.md)
- [`CircleCollider`](../../CircleCollider/classes/CircleCollider.md)

## Constructors

### Constructor

> **new Collider**(`target?`, `options?`): `Collider`

Defined in: [src/2D/Physics/Collider.js:4](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L4)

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

Defined in: [src/2D/Physics/Collider.js:8](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L8)

***

### offsetX

> **offsetX**: `any`

Defined in: [src/2D/Physics/Collider.js:6](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L6)

***

### offsetY

> **offsetY**: `any`

Defined in: [src/2D/Physics/Collider.js:7](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L7)

***

### target

> **target**: `any`

Defined in: [src/2D/Physics/Collider.js:5](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L5)

## Methods

### contains()

> **contains**(`x`, `y`): `boolean`

Defined in: [src/2D/Physics/Collider.js:18](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L18)

#### Parameters

##### x

`any`

##### y

`any`

#### Returns

`boolean`

***

### getBounds()

> **getBounds**(): `object`

Defined in: [src/2D/Physics/Collider.js:14](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/Collider.js#L14)

#### Returns

`object`

##### x

> **x**: `any` = `position.x`

##### y

> **y**: `any` = `position.y`

##### width

> **width**: `number` = `0`

##### height

> **height**: `number` = `0`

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
