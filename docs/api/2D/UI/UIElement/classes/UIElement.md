[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [2D/UI/UIElement](../README.md) / UIElement

# Class: UIElement

Defined in: [src/2D/UI/UIElement.js:2](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/UI/UIElement.js#L2)

## Extends

- [`Renderable`](../../../Renderable/classes/Renderable.md)

## Constructors

### Constructor

> **new UIElement**(`scene`): `UIElement`

Defined in: [src/2D/UI/UIElement.js:3](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/UI/UIElement.js#L3)

#### Parameters

##### scene

`any`

#### Returns

`UIElement`

#### Overrides

[`Renderable`](../../../Renderable/classes/Renderable.md).[`constructor`](../../../Renderable/classes/Renderable.md#constructor)

## Properties

### \_active

> **\_active**: `boolean`

Defined in: [src/2D/Renderable.js:6](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L6)

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`_active`](../../../Renderable/classes/Renderable.md#_active)

***

### \_canvas

> **\_canvas**: `any`

Defined in: [src/2D/Renderable.js:7](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L7)

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`_canvas`](../../../Renderable/classes/Renderable.md#_canvas)

***

### \_ctx

> **\_ctx**: `any`

Defined in: [src/2D/Renderable.js:8](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L8)

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`_ctx`](../../../Renderable/classes/Renderable.md#_ctx)

***

### gameLib

> **gameLib**: [`GameLib`](../../../GameLib/classes/GameLib.md)

Defined in: [src/2D/Renderable.js:4](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L4)

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`gameLib`](../../../Renderable/classes/Renderable.md#gamelib)

***

### overlay

> **overlay**: `boolean`

Defined in: [src/2D/Renderable.js:9](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L9)

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`overlay`](../../../Renderable/classes/Renderable.md#overlay)

***

### scene

> **scene**: `any`

Defined in: [src/2D/Renderable.js:10](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L10)

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`scene`](../../../Renderable/classes/Renderable.md#scene)

## Methods

### draw()

> **draw**(): `void`

Defined in: [src/2D/Renderable.js:27](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L27)

#### Returns

`void`

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`draw`](../../../Renderable/classes/Renderable.md#draw)

***

### isActive()

> **isActive**(): `boolean`

Defined in: [src/2D/Renderable.js:21](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L21)

#### Returns

`boolean`

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`isActive`](../../../Renderable/classes/Renderable.md#isactive)

***

### makeOverlay()

> **makeOverlay**(): `void`

Defined in: [src/2D/Renderable.js:12](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L12)

#### Returns

`void`

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`makeOverlay`](../../../Renderable/classes/Renderable.md#makeoverlay)

***

### overlaySkipped()

> **overlaySkipped**(): `void`

Defined in: [src/2D/Renderable.js:17](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L17)

#### Returns

`void`

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`overlaySkipped`](../../../Renderable/classes/Renderable.md#overlayskipped)

***

### setActive()

> **setActive**(`active`): `void`

Defined in: [src/2D/Renderable.js:24](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L24)

#### Parameters

##### active

`any`

#### Returns

`void`

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`setActive`](../../../Renderable/classes/Renderable.md#setactive)

***

### shouldRender()

> **shouldRender**(): `boolean`

Defined in: [src/2D/Renderable.js:18](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L18)

#### Returns

`boolean`

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`shouldRender`](../../../Renderable/classes/Renderable.md#shouldrender)
