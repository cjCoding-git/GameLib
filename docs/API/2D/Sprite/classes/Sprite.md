[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [2D/Sprite](../README.md) / Sprite

# Class: Sprite

Defined in: [src/2D/Sprite.js:3](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L3)

## Extends

- [`Box`](../../Box/classes/Box.md)

## Constructors

### Constructor

> **new Sprite**(`pos`, `size`, `scene`): `Sprite`

Defined in: [src/2D/Sprite.js:4](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L4)

#### Parameters

##### pos

`any`

##### size

`any`

##### scene

`any`

#### Returns

`Sprite`

#### Overrides

[`Box`](../../Box/classes/Box.md).[`constructor`](../../Box/classes/Box.md#constructor)

## Properties

### coord

> **coord**: `any`

Defined in: [src/2D/Box.js:3](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L3)

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`coord`](../../Box/classes/Box.md#coord)

***

### ctx

> **ctx**: `any`

Defined in: [src/2D/Sprite.js:12](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L12)

***

### fillColor

> **fillColor**: `string`

Defined in: [src/2D/Sprite.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L8)

***

### gameLib

> **gameLib**: [`GameLib`](../../GameLib/classes/GameLib.md)

Defined in: [src/2D/Sprite.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L10)

***

### image

> **image**: `any`

Defined in: [src/2D/Sprite.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L7)

***

### rotation

> **rotation**: `number`

Defined in: [src/2D/Sprite.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L9)

***

### scene

> **scene**: `any`

Defined in: [src/2D/Sprite.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L6)

***

### size

> **size**: `any`

Defined in: [src/2D/Box.js:4](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L4)

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`size`](../../Box/classes/Box.md#size)

***

### triggers

> **triggers**: `any`[]

Defined in: [src/2D/Sprite.js:13](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L13)

## Accessors

### height

#### Get Signature

> **get** **height**(): `any`

Defined in: [src/2D/Box.js:27](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L27)

##### Returns

`any`

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`height`](../../Box/classes/Box.md#height)

***

### width

#### Get Signature

> **get** **width**(): `any`

Defined in: [src/2D/Box.js:24](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L24)

##### Returns

`any`

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`width`](../../Box/classes/Box.md#width)

***

### x

#### Get Signature

> **get** **x**(): `any`

Defined in: [src/2D/Box.js:18](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L18)

##### Returns

`any`

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`x`](../../Box/classes/Box.md#x)

***

### y

#### Get Signature

> **get** **y**(): `any`

Defined in: [src/2D/Box.js:21](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L21)

##### Returns

`any`

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`y`](../../Box/classes/Box.md#y)

## Methods

### addTrigger()

> **addTrigger**(`triggerID`, `callback`): `void`

Defined in: [src/2D/Sprite.js:54](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L54)

#### Parameters

##### triggerID

`any`

##### callback

`any`

#### Returns

`void`

***

### checkBounds()

> **checkBounds**(): `void`

Defined in: [src/2D/Sprite.js:62](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L62)

#### Returns

`void`

***

### checkCollision()

> **checkCollision**(`otherBox`): `boolean`

Defined in: [src/2D/Box.js:30](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L30)

#### Parameters

##### otherBox

`any`

#### Returns

`boolean`

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`checkCollision`](../../Box/classes/Box.md#checkcollision)

***

### draw()

> **draw**(): `void`

Defined in: [src/2D/Sprite.js:42](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L42)

#### Returns

`void`

***

### drawHitbox()

> **drawHitbox**(): `void`

Defined in: [src/2D/Sprite.js:80](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L80)

#### Returns

`void`

***

### move()

> **move**(`dx`, `dy`): `void`

Defined in: [src/2D/Box.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L6)

#### Parameters

##### dx

`any`

##### dy

`any`

#### Returns

`void`

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`move`](../../Box/classes/Box.md#move)

***

### moveAway()

> **moveAway**(`other`, `speed`): `void`

Defined in: [src/2D/Sprite.js:28](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L28)

#### Parameters

##### other

`any`

##### speed

`any`

#### Returns

`void`

***

### moveTo()

> **moveTo**(`x`, `y`): `void`

Defined in: [src/2D/Box.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L9)

#### Parameters

##### x

`any`

##### y

`any`

#### Returns

`void`

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`moveTo`](../../Box/classes/Box.md#moveto)

***

### moveToward()

> **moveToward**(`other`, `speed`): `void`

Defined in: [src/2D/Sprite.js:15](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L15)

#### Parameters

##### other

`any`

##### speed

`any`

#### Returns

`void`

***

### resize()

> **resize**(`dw`, `dh`): `void`

Defined in: [src/2D/Box.js:12](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L12)

#### Parameters

##### dw

`any`

##### dh

`any`

#### Returns

`void`

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`resize`](../../Box/classes/Box.md#resize)

***

### resizeTo()

> **resizeTo**(`w`, `h`): `void`

Defined in: [src/2D/Box.js:15](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Box.js#L15)

#### Parameters

##### w

`any`

##### h

`any`

#### Returns

`void`

#### Inherited from

[`Box`](../../Box/classes/Box.md).[`resizeTo`](../../Box/classes/Box.md#resizeto)

***

### trigger()

> **trigger**(`triggerID`): `void`

Defined in: [src/2D/Sprite.js:57](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L57)

#### Parameters

##### triggerID

`any`

#### Returns

`void`

***

### update()

> **update**(): `void`

Defined in: [src/2D/Sprite.js:41](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Sprite.js#L41)

#### Returns

`void`
