[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Physics/World](../README.md) / World

# Class: World

Defined in: [src/3D/Physics/World.js:5](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L5)

## Constructors

### Constructor

> **new World**(`options?`): `World`

Defined in: [src/3D/Physics/World.js:6](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L6)

#### Parameters

##### options?

\{ \}

#### Returns

`World`

## Properties

### bodies

> **bodies**: `any`[]

Defined in: [src/3D/Physics/World.js:9](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L9)

***

### collisions

> **collisions**: `any`[]

Defined in: [src/3D/Physics/World.js:10](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L10)

***

### gravity

> **gravity**: `object`

Defined in: [src/3D/Physics/World.js:8](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L8)

#### x

> **x**: `any`

#### y

> **y**: `any`

#### z

> **z**: `any`

***

### listeners

> **listeners**: `object`

Defined in: [src/3D/Physics/World.js:12](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L12)

#### collision

> **collision**: `never`[] = `[]`

#### collisionenter

> **collisionenter**: `never`[] = `[]`

#### collisionstay

> **collisionstay**: `never`[] = `[]`

#### collisionexit

> **collisionexit**: `never`[] = `[]`

## Methods

### add()

> **add**(`body`): `any`

Defined in: [src/3D/Physics/World.js:23](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L23)

#### Parameters

##### body

`any`

#### Returns

`any`

***

### addBody()

> **addBody**(`body`): `any`

Defined in: [src/3D/Physics/World.js:14](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L14)

#### Parameters

##### body

`any`

#### Returns

`any`

***

### checkCollision()

> **checkCollision**(`a`, `b`): `boolean`

Defined in: [src/3D/Physics/World.js:209](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L209)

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

Defined in: [src/3D/Physics/World.js:25](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L25)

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

Defined in: [src/3D/Physics/World.js:30](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L30)

#### Parameters

##### callback

`any`

#### Returns

`World`

***

### onCollisionEnter()

> **onCollisionEnter**(`callback`): `World`

Defined in: [src/3D/Physics/World.js:31](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L31)

#### Parameters

##### callback

`any`

#### Returns

`World`

***

### onCollisionExit()

> **onCollisionExit**(`callback`): `World`

Defined in: [src/3D/Physics/World.js:33](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L33)

#### Parameters

##### callback

`any`

#### Returns

`World`

***

### onCollisionStay()

> **onCollisionStay**(`callback`): `World`

Defined in: [src/3D/Physics/World.js:32](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L32)

#### Parameters

##### callback

`any`

#### Returns

`World`

***

### overlap()

> **overlap**(`colliderOrPoint`, `y`, `z`): `any`[]

Defined in: [src/3D/Physics/World.js:201](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L201)

#### Parameters

##### colliderOrPoint

`any`

##### y

`any`

##### z

`any`

#### Returns

`any`[]

***

### queryPoint()

> **queryPoint**(`x`, `y`, `z`): `any`[]

Defined in: [src/3D/Physics/World.js:208](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L208)

#### Parameters

##### x

`any`

##### y

`any`

##### z

`any`

#### Returns

`any`[]

***

### raycast()

> **raycast**(`origin`, `direction`, `maxDistance?`): \{ `body`: `any`; `collider`: `any`; `distance`: `number`; `point`: \{ `x`: `any`; `y`: `any`; `z`: `any`; \}; \} \| `null`

Defined in: [src/3D/Physics/World.js:214](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L214)

#### Parameters

##### origin

`any`

##### direction

`any`

##### maxDistance?

`number` = `Infinity`

#### Returns

\{ `body`: `any`; `collider`: `any`; `distance`: `number`; `point`: \{ `x`: `any`; `y`: `any`; `z`: `any`; \}; \} \| `null`

***

### remove()

> **remove**(`body`): `void`

Defined in: [src/3D/Physics/World.js:24](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L24)

#### Parameters

##### body

`any`

#### Returns

`void`

***

### removeBody()

> **removeBody**(`body`): `void`

Defined in: [src/3D/Physics/World.js:22](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L22)

#### Parameters

##### body

`any`

#### Returns

`void`

***

### step()

> **step**(`deltaTime`): `object`[]

Defined in: [src/3D/Physics/World.js:38](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Physics/World.js#L38)

#### Parameters

##### deltaTime

`any`

#### Returns

`object`[]
