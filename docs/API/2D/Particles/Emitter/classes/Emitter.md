[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [2D/Particles/Emitter](../README.md) / Emitter

# Class: Emitter

Defined in: [src/2D/Particles/Emitter.js:4](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L4)

## Extends

- [`Renderable`](../../../Renderable/classes/Renderable.md)

## Constructors

### Constructor

> **new Emitter**(`options?`, `scene?`): `Emitter`

Defined in: [src/2D/Particles/Emitter.js:5](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L5)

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

### gameLib

> **gameLib**: [`GameLib`](../../../GameLib/classes/GameLib.md)

Defined in: [src/2D/Renderable.js:4](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Renderable.js#L4)

#### Inherited from

[`UIElement`](../../../UI/UIElement/classes/UIElement.md).[`gameLib`](../../../UI/UIElement/classes/UIElement.md#gamelib)

***

### options

> **options**: [`EmitterOptions`](../../EmitterOptions/classes/EmitterOptions.md)

Defined in: [src/2D/Particles/Emitter.js:12](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L12)

***

### overlay

> **overlay**: `boolean`

Defined in: [src/2D/Renderable.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Renderable.js#L9)

#### Inherited from

[`UIElement`](../../../UI/UIElement/classes/UIElement.md).[`overlay`](../../../UI/UIElement/classes/UIElement.md#overlay)

***

### position

> **position**: `number`[]

Defined in: [src/2D/Particles/Emitter.js:18](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L18)

***

### scene

> **scene**: `any`

Defined in: [src/2D/Renderable.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Renderable.js#L10)

#### Inherited from

[`UIElement`](../../../UI/UIElement/classes/UIElement.md).[`scene`](../../../UI/UIElement/classes/UIElement.md#scene)

## Accessors

### isPlaying

#### Get Signature

> **get** **isPlaying**(): `boolean`

Defined in: [src/2D/Particles/Emitter.js:28](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L28)

##### Returns

`boolean`

***

### particles

#### Get Signature

> **get** **particles**(): `any`[]

Defined in: [src/2D/Particles/Emitter.js:27](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L27)

##### Returns

`any`[]

## Methods

### clearParticles()

> **clearParticles**(): `void`

Defined in: [src/2D/Particles/Emitter.js:32](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L32)

#### Returns

`void`

***

### draw()

> **draw**(): `void`

Defined in: [src/2D/Particles/Emitter.js:102](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L102)

#### Returns

`void`

#### Overrides

[`Renderable`](../../../Renderable/classes/Renderable.md).[`draw`](../../../Renderable/classes/Renderable.md#draw)

***

### emit()

> **emit**(`count?`): `any`[]

Defined in: [src/2D/Particles/Emitter.js:33](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L33)

#### Parameters

##### count?

`number` = `1`

#### Returns

`any`[]

***

### isActive()

> **isActive**(): `boolean`

Defined in: [src/2D/Renderable.js:21](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Renderable.js#L21)

#### Returns

`boolean`

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`isActive`](../../../Renderable/classes/Renderable.md#isactive)

***

### makeOverlay()

> **makeOverlay**(): `void`

Defined in: [src/2D/Renderable.js:12](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Renderable.js#L12)

#### Returns

`void`

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`makeOverlay`](../../../Renderable/classes/Renderable.md#makeoverlay)

***

### overlaySkipped()

> **overlaySkipped**(): `void`

Defined in: [src/2D/Renderable.js:17](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Renderable.js#L17)

#### Returns

`void`

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`overlaySkipped`](../../../Renderable/classes/Renderable.md#overlayskipped)

***

### pause()

> **pause**(): `Emitter`

Defined in: [src/2D/Particles/Emitter.js:30](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L30)

#### Returns

`Emitter`

***

### play()

> **play**(): `Emitter`

Defined in: [src/2D/Particles/Emitter.js:29](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L29)

#### Returns

`Emitter`

***

### setActive()

> **setActive**(`active`): `void`

Defined in: [src/2D/Renderable.js:24](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Renderable.js#L24)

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

Defined in: [src/2D/Renderable.js:18](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Renderable.js#L18)

#### Returns

`boolean`

#### Inherited from

[`Renderable`](../../../Renderable/classes/Renderable.md).[`shouldRender`](../../../Renderable/classes/Renderable.md#shouldrender)

***

### stop()

> **stop**(`clear?`): `Emitter`

Defined in: [src/2D/Particles/Emitter.js:31](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L31)

#### Parameters

##### clear?

`boolean` = `false`

#### Returns

`Emitter`

***

### update()

> **update**(`deltaMs?`): `any`[]

Defined in: [src/2D/Particles/Emitter.js:73](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/Particles/Emitter.js#L73)

#### Parameters

##### deltaMs?

`number` = `...`

#### Returns

`any`[]
