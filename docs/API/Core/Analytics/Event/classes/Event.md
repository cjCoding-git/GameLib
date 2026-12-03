[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [Core/Analytics/Event](../README.md) / Event

# Class: Event

Defined in: [src/Core/Analytics/Event.js:30](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Analytics/Event.js#L30)

## Extended by

- [`ConfigChanged`](../../EventTypes/ConfigChanged/classes/ConfigChanged.md)
- [`CreateEngine`](../../EventTypes/CreateEngine/classes/CreateEngine.md)
- [`CustomEvent`](../../EventTypes/CustomEvent/classes/CustomEvent.md)
- [`EngineError`](../../EventTypes/EngineError/classes/EngineError.md)
- [`FeatureUsed`](../../EventTypes/FeatureUsed/classes/FeatureUsed.md)
- [`LoadFinish`](../../EventTypes/LoadFinish/classes/LoadFinish.md)
- [`LoadStart`](../../EventTypes/LoadStart/classes/LoadStart.md)
- [`PerformanceSummary`](../../EventTypes/PerformanceSummary/classes/PerformanceSummary.md)

## Constructors

### Constructor

> **new Event**(`name`, `properties?`): `Event`

Defined in: [src/Core/Analytics/Event.js:31](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Analytics/Event.js#L31)

#### Parameters

##### name

`any`

##### properties?

\{ \}

#### Returns

`Event`

## Properties

### id

> **id**: `` `${string}-${string}-${string}-${string}-${string}` ``

Defined in: [src/Core/Analytics/Event.js:33](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Analytics/Event.js#L33)

***

### name

> **name**: `any`

Defined in: [src/Core/Analytics/Event.js:34](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Analytics/Event.js#L34)

***

### runtime

> **runtime**: `object`

Defined in: [src/Core/Analytics/Event.js:37](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Analytics/Event.js#L37)

#### gameLibVersion

> **gameLibVersion**: `string` = `"1.2.2"`

#### browser

> **browser**: `string`

#### os

> **os**: `string`

#### deviceClass

> **deviceClass**: `string`

#### graphicsSupport

> **graphicsSupport**: `object`

##### graphicsSupport.canvas2d

> **canvas2d**: `boolean`

##### graphicsSupport.webgl1

> **webgl1**: `boolean`

##### graphicsSupport.webgl2

> **webgl2**: `boolean`

##### graphicsSupport.offscreenCanvas

> **offscreenCanvas**: `boolean`

##### graphicsSupport.webgpu

> **webgpu**: `boolean`

##### graphicsSupport.htmlInCanvas

> **htmlInCanvas**: `boolean`

***

### sessionId

> **sessionId**: `any`

Defined in: [src/Core/Analytics/Event.js:32](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Analytics/Event.js#L32)

***

### timestamp

> **timestamp**: `number`

Defined in: [src/Core/Analytics/Event.js:35](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Analytics/Event.js#L35)
