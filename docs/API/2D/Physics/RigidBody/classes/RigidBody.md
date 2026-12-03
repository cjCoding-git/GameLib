[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [2D/Physics/RigidBody](../README.md) / RigidBody

# Class: RigidBody

Defined in: [src/2D/Physics/RigidBody.js:6](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L6)

## Constructors

### Constructor

> **new RigidBody**(`targetOrOptions?`, `maybeOptions?`): `RigidBody`

Defined in: [src/2D/Physics/RigidBody.js:7](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L7)

#### Parameters

##### targetOrOptions?

`null` = `null`

##### maybeOptions?

\{ \}

#### Returns

`RigidBody`

## Properties

### acceleration

> **acceleration**: `object`

Defined in: [src/2D/Physics/RigidBody.js:24](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L24)

#### x

> **x**: `any`

#### y

> **y**: `any`

***

### angularVelocity

> **angularVelocity**: `any`

Defined in: [src/2D/Physics/RigidBody.js:35](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L35)

***

### colliders

> **colliders**: `any`[]

Defined in: [src/2D/Physics/RigidBody.js:36](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L36)

***

### inertia

> **inertia**: `any`

Defined in: [src/2D/Physics/RigidBody.js:50](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L50)

***

### inverseInertia

> **inverseInertia**: `number`

Defined in: [src/2D/Physics/RigidBody.js:52](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L52)

***

### inverseMass

> **inverseMass**: `number`

Defined in: [src/2D/Physics/RigidBody.js:27](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L27)

***

### isStatic

> **isStatic**: `boolean`

Defined in: [src/2D/Physics/RigidBody.js:28](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L28)

***

### isTrigger

> **isTrigger**: `boolean`

Defined in: [src/2D/Physics/RigidBody.js:29](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L29)

***

### mass

> **mass**: `any`

Defined in: [src/2D/Physics/RigidBody.js:25](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L25)

***

### material

> **material**: `any`

Defined in: [src/2D/Physics/RigidBody.js:31](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L31)

***

### onCollision

> **onCollision**: `any`

Defined in: [src/2D/Physics/RigidBody.js:37](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L37)

***

### position

> **position**: `object`

Defined in: [src/2D/Physics/RigidBody.js:17](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L17)

#### x

> **x**: `any`

#### y

> **y**: `any`

***

### restitution

> **restitution**: `number`

Defined in: [src/2D/Physics/RigidBody.js:30](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L30)

***

### rotation

> **rotation**: `any`

Defined in: [src/2D/Physics/RigidBody.js:34](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L34)

***

### target

> **target**: `any`

Defined in: [src/2D/Physics/RigidBody.js:13](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L13)

***

### velocity

> **velocity**: `object`

Defined in: [src/2D/Physics/RigidBody.js:22](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L22)

#### x

> **x**: `any`

#### y

> **y**: `any`

## Accessors

### friction

#### Get Signature

> **get** **friction**(): `any`

Defined in: [src/2D/Physics/RigidBody.js:78](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L78)

##### Returns

`any`

#### Set Signature

> **set** **friction**(`value`): `void`

Defined in: [src/2D/Physics/RigidBody.js:79](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L79)

##### Parameters

###### value

`any`

##### Returns

`void`

## Methods

### addCollider()

> **addCollider**(`collider`): `any`

Defined in: [src/2D/Physics/RigidBody.js:54](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L54)

#### Parameters

##### collider

`any`

#### Returns

`any`

***

### applyAngularImpulse()

> **applyAngularImpulse**(`impulse`): `void`

Defined in: [src/2D/Physics/RigidBody.js:74](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L74)

#### Parameters

##### impulse

`any`

#### Returns

`void`

***

### applyForce()

> **applyForce**(`fx`, `fy`): `void`

Defined in: [src/2D/Physics/RigidBody.js:64](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L64)

#### Parameters

##### fx

`any`

##### fy

`any`

#### Returns

`void`

***

### applyImpulse()

> **applyImpulse**(`ix`, `iy`): `void`

Defined in: [src/2D/Physics/RigidBody.js:69](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L69)

#### Parameters

##### ix

`any`

##### iy

`any`

#### Returns

`void`

***

### getCenter()

> **getCenter**(): `object`

Defined in: [src/2D/Physics/RigidBody.js:80](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L80)

#### Returns

`object`

##### x

> **x**: `any` = `position.x`

##### y

> **y**: `any` = `position.y`

***

### setPosition()

> **setPosition**(`x`, `y`): `void`

Defined in: [src/2D/Physics/RigidBody.js:59](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L59)

#### Parameters

##### x

`any`

##### y

`any`

#### Returns

`void`

***

### syncPositionFromTarget()

> **syncPositionFromTarget**(): `void`

Defined in: [src/2D/Physics/RigidBody.js:98](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L98)

#### Returns

`void`

***

### syncTarget()

> **syncTarget**(): `void`

Defined in: [src/2D/Physics/RigidBody.js:105](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/2D/Physics/RigidBody.js#L105)

#### Returns

`void`
