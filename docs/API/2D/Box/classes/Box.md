[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [2D/Box](../README.md) / Box

# Class: Box

Defined in: [src/2D/Box.js:1](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L1)

## Extended by

- [`Sprite`](../../Sprite/classes/Sprite.md)

## Constructors

### Constructor

> **new Box**(`coord`, `size`): `Box`

Defined in: [src/2D/Box.js:2](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L2)

#### Parameters

##### coord

`any`

##### size

`any`

#### Returns

`Box`

## Properties

### coord

> **coord**: `any`

Defined in: [src/2D/Box.js:3](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L3)

***

### size

> **size**: `any`

Defined in: [src/2D/Box.js:4](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L4)

## Accessors

### height

#### Get Signature

> **get** **height**(): `any`

Defined in: [src/2D/Box.js:27](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L27)

##### Returns

`any`

***

### width

#### Get Signature

> **get** **width**(): `any`

Defined in: [src/2D/Box.js:24](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L24)

##### Returns

`any`

***

### x

#### Get Signature

> **get** **x**(): `any`

Defined in: [src/2D/Box.js:18](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L18)

##### Returns

`any`

***

### y

#### Get Signature

> **get** **y**(): `any`

Defined in: [src/2D/Box.js:21](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L21)

##### Returns

`any`

## Methods

### checkCollision()

> **checkCollision**(`otherBox`): `boolean`

Defined in: [src/2D/Box.js:30](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L30)

#### Parameters

##### otherBox

`any`

#### Returns

`boolean`

***

### move()

> **move**(`dx`, `dy`): `void`

Defined in: [src/2D/Box.js:6](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L6)

#### Parameters

##### dx

`any`

##### dy

`any`

#### Returns

`void`

***

### moveTo()

> **moveTo**(`x`, `y`): `void`

Defined in: [src/2D/Box.js:9](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L9)

#### Parameters

##### x

`any`

##### y

`any`

#### Returns

`void`

***

### resize()

> **resize**(`dw`, `dh`): `void`

Defined in: [src/2D/Box.js:12](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L12)

#### Parameters

##### dw

`any`

##### dh

`any`

#### Returns

`void`

***

### resizeTo()

> **resizeTo**(`w`, `h`): `void`

Defined in: [src/2D/Box.js:15](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/2D/Box.js#L15)

#### Parameters

##### w

`any`

##### h

`any`

#### Returns

`void`
