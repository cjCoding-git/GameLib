[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [2D/Particles/Emitter](../README.md) / Emitter

# Class: Emitter

Defined in: [src/2D/Particles/Emitter.js:4](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L4)

## Extends

- [`Renderable`](../../../Renderable/classes/Renderable.md)

## Constructors

### Constructor

> **new Emitter**(`options?`, `scene?`): `Emitter`

Defined in: [src/2D/Particles/Emitter.js:5](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L5)

#### Parameters

##### options?

[`EmitterOptions`](../../EmitterOptions/classes/EmitterOptions.md) = `...`

##### scene?

`null` = `null`

#### Returns

`Emitter`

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

### \_elapsed

> **\_elapsed**: `number`

Defined in: [src/2D/Particles/Emitter.js:14](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L14)

***

### \_emitAccumulator

> **\_emitAccumulator**: `number`

Defined in: [src/2D/Particles/Emitter.js:13](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L13)

***

### \_lastFrameTime

> **\_lastFrameTime**: `number` \| `null`

Defined in: [src/2D/Particles/Emitter.js:15](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L15)

***

### \_particles

> **\_particles**: `any`[]

Defined in: [src/2D/Particles/Emitter.js:12](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L12)

***

### \_playing

> **\_playing**: `boolean`

Defined in: [src/2D/Particles/Emitter.js:16](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L16)

***

### gameLib

> **gameLib**: [`GameLib`](../../../GameLib/classes/GameLib.md)

Defined in: [src/2D/Renderable.js:4](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L4)

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`gameLib`](../../../Renderable/classes/Renderable.md#gamelib)

***

### options

> **options**: [`EmitterOptions`](../../EmitterOptions/classes/EmitterOptions.md)

Defined in: [src/2D/Particles/Emitter.js:11](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L11)

***

### overlay

> **overlay**: `boolean`

Defined in: [src/2D/Renderable.js:9](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L9)

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`overlay`](../../../Renderable/classes/Renderable.md#overlay)

***

### position

> **position**: `number`[]

Defined in: [src/2D/Particles/Emitter.js:17](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L17)

***

### scene

> **scene**: `any`

Defined in: [src/2D/Renderable.js:10](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Renderable.js#L10)

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`scene`](../../../Renderable/classes/Renderable.md#scene)

## Accessors

### isPlaying

#### Get Signature

> **get** **isPlaying**(): `boolean`

Defined in: [src/2D/Particles/Emitter.js:21](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L21)

##### Returns

`boolean`

***

### particles

#### Get Signature

> **get** **particles**(): `any`[]

Defined in: [src/2D/Particles/Emitter.js:20](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L20)

##### Returns

`any`[]

## Methods

### \_getSpawnPosition()

> **\_getSpawnPosition**(): `number`[]

Defined in: [src/2D/Particles/Emitter.js:44](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L44)

#### Returns

`number`[]

***

### clearParticles()

> **clearParticles**(): `void`

Defined in: [src/2D/Particles/Emitter.js:25](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L25)

#### Returns

`void`

***

### draw()

> **draw**(): `void`

Defined in: [src/2D/Particles/Emitter.js:95](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L95)

#### Returns

`void`

#### Overrides

[`Renderable`](../../../Renderable/classes/Renderable.md).[`draw`](../../../Renderable/classes/Renderable.md#draw)

***

### emit()

> **emit**(`count?`): `any`[]

Defined in: [src/2D/Particles/Emitter.js:26](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L26)

#### Parameters

##### count?

`number` = `1`

#### Returns

`any`[]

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

### pause()

> **pause**(): `Emitter`

Defined in: [src/2D/Particles/Emitter.js:23](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L23)

#### Returns

`Emitter`

***

### play()

> **play**(): `Emitter`

Defined in: [src/2D/Particles/Emitter.js:22](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L22)

#### Returns

`Emitter`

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

***

### stop()

> **stop**(`clear?`): `Emitter`

Defined in: [src/2D/Particles/Emitter.js:24](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L24)

#### Parameters

##### clear?

`boolean` = `false`

#### Returns

`Emitter`

***

### update()

> **update**(`deltaMs?`): `any`[]

Defined in: [src/2D/Particles/Emitter.js:66](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/Particles/Emitter.js#L66)

#### Parameters

##### deltaMs?

`number` = `...`

#### Returns

`any`[]
