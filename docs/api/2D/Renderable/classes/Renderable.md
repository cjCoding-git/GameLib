[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [2D/Renderable](../README.md) / Renderable

# Class: Renderable

Defined in: [src/2D/Renderable.js:2](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L2)

## Extended by

- [`Emitter`](../../Particles/Emitter/classes/Emitter.md)
- [`Button`](../../UI/Button/classes/Button.md)
- [`TextInput`](../../UI/TextInput/classes/TextInput.md)
- [`UIElement`](../../UI/UIElement/classes/UIElement.md)

## Constructors

### Constructor

> **new Renderable**(`scene`): `Renderable`

Defined in: [src/2D/Renderable.js:3](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L3)

#### Parameters

##### scene

`any`

#### Returns

`Renderable`

## Properties

### \_active

> **\_active**: `boolean`

Defined in: [src/2D/Renderable.js:6](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L6)

***

### \_canvas

> **\_canvas**: `any`

Defined in: [src/2D/Renderable.js:7](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L7)

***

### \_ctx

> **\_ctx**: `any`

Defined in: [src/2D/Renderable.js:8](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L8)

***

### gameLib

> **gameLib**: [`GameLib`](../../GameLib/classes/GameLib.md)

Defined in: [src/2D/Renderable.js:4](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L4)

***

### overlay

> **overlay**: `boolean`

Defined in: [src/2D/Renderable.js:9](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L9)

***

### scene

> **scene**: `any`

Defined in: [src/2D/Renderable.js:10](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L10)

## Methods

### draw()

> **draw**(): `void`

Defined in: [src/2D/Renderable.js:27](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L27)

#### Returns

`void`

***

### isActive()

> **isActive**(): `boolean`

Defined in: [src/2D/Renderable.js:21](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L21)

#### Returns

`boolean`

***

### makeOverlay()

> **makeOverlay**(): `void`

Defined in: [src/2D/Renderable.js:12](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L12)

#### Returns

`void`

***

### overlaySkipped()

> **overlaySkipped**(): `void`

Defined in: [src/2D/Renderable.js:17](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L17)

#### Returns

`void`

***

### setActive()

> **setActive**(`active`): `void`

Defined in: [src/2D/Renderable.js:24](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L24)

#### Parameters

##### active

`any`

#### Returns

`void`

***

### shouldRender()

> **shouldRender**(): `boolean`

Defined in: [src/2D/Renderable.js:18](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L18)

#### Returns

`boolean`
