[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [2D/Physics/World](../README.md) / World

# Class: World

Defined in: [src/2D/Physics/World.js:5](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L5)

## Constructors

### Constructor

> **new World**(`options?`): `World`

Defined in: [src/2D/Physics/World.js:6](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L6)

#### Parameters

##### options?

\{ \}

#### Returns

`World`

## Properties

### bodies

> **bodies**: `any`[]

Defined in: [src/2D/Physics/World.js:15](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L15)

***

### collisions

> **collisions**: `any`[]

Defined in: [src/2D/Physics/World.js:16](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L16)

***

### gravity

> **gravity**: `object`

Defined in: [src/2D/Physics/World.js:8](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L8)

#### x

> **x**: `any`

#### y

> **y**: `any`

***

### listeners

> **listeners**: `object`

Defined in: [src/2D/Physics/World.js:18](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L18)

#### collision

> **collision**: `never`[] = `[]`

#### collisionenter

> **collisionenter**: `never`[] = `[]`

#### collisionstay

> **collisionstay**: `never`[] = `[]`

#### collisionexit

> **collisionexit**: `never`[] = `[]`

## Accessors

### mode

#### Get Signature

> **get** **mode**(): `string`

Defined in: [src/2D/Physics/World.js:20](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L20)

##### Returns

`string`

#### Set Signature

> **set** **mode**(`value`): `void`

Defined in: [src/2D/Physics/World.js:21](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L21)

##### Parameters

###### value

`string`

##### Returns

`void`

## Methods

### add()

> **add**(`body`): `any`

Defined in: [src/2D/Physics/World.js:40](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L40)

#### Parameters

##### body

`any`

#### Returns

`any`

***

### addBody()

> **addBody**(`body`): `any`

Defined in: [src/2D/Physics/World.js:31](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L31)

#### Parameters

##### body

`any`

#### Returns

`any`

***

### checkCollision()

> **checkCollision**(`a`, `b`): `boolean`

Defined in: [src/2D/Physics/World.js:184](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L184)

#### Parameters

##### a

`any`

##### b

`any`

#### Returns

`boolean`

***

### on()

> **on**(`type`, `callback`): `World`

Defined in: [src/2D/Physics/World.js:42](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L42)

#### Parameters

##### type

`any`

##### callback

`any`

#### Returns

`World`

***

### onCollision()

> **onCollision**(`callback`): `World`

Defined in: [src/2D/Physics/World.js:47](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L47)

#### Parameters

##### callback

`any`

#### Returns

`World`

***

### onCollisionEnter()

> **onCollisionEnter**(`callback`): `World`

Defined in: [src/2D/Physics/World.js:48](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L48)

#### Parameters

##### callback

`any`

#### Returns

`World`

***

### onCollisionExit()

> **onCollisionExit**(`callback`): `World`

Defined in: [src/2D/Physics/World.js:50](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L50)

#### Parameters

##### callback

`any`

#### Returns

`World`

***

### onCollisionStay()

> **onCollisionStay**(`callback`): `World`

Defined in: [src/2D/Physics/World.js:49](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L49)

#### Parameters

##### callback

`any`

#### Returns

`World`

***

### overlap()

> **overlap**(`colliderOrPoint`, `y`): `any`[]

Defined in: [src/2D/Physics/World.js:177](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L177)

#### Parameters

##### colliderOrPoint

`any`

##### y

`any`

#### Returns

`any`[]

***

### queryPoint()

> **queryPoint**(`x`, `y`): `any`[]

Defined in: [src/2D/Physics/World.js:183](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L183)

#### Parameters

##### x

`any`

##### y

`any`

#### Returns

`any`[]

***

### raycast()

> **raycast**(`startX`, `startY`, `endX`, `endY`): \{ `body`: `any`; `collider`: `any`; `distance`: `number`; `point`: \{ `x`: `any`; `y`: `any`; \}; \} \| `null`

Defined in: [src/2D/Physics/World.js:189](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L189)

#### Parameters

##### startX

`any`

##### startY

`any`

##### endX

`any`

##### endY

`any`

#### Returns

\{ `body`: `any`; `collider`: `any`; `distance`: `number`; `point`: \{ `x`: `any`; `y`: `any`; \}; \} \| `null`

***

### remove()

> **remove**(`body`): `void`

Defined in: [src/2D/Physics/World.js:41](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L41)

#### Parameters

##### body

`any`

#### Returns

`void`

***

### removeBody()

> **removeBody**(`body`): `void`

Defined in: [src/2D/Physics/World.js:39](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L39)

#### Parameters

##### body

`any`

#### Returns

`void`

***

### step()

> **step**(`deltaTime`): `object`[]

Defined in: [src/2D/Physics/World.js:55](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/World.js#L55)

#### Parameters

##### deltaTime

`any`

#### Returns

`object`[]
