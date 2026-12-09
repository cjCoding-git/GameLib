[**@cjcoding-git/gamelib**](../../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../../README.md) / [Core/Analytics/EventTypes/CustomEvent](../README.md) / CustomEvent

# Class: CustomEvent

Defined in: [src/Core/Analytics/EventTypes/CustomEvent.js:2](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/Analytics/EventTypes/CustomEvent.js#L2)

## Extends

- [`Event`](../../../Event/classes/Event.md)

## Constructors

### Constructor

> **new CustomEvent**(`name`, `properties?`): `CustomEvent`

Defined in: [src/Core/Analytics/EventTypes/CustomEvent.js:3](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/Analytics/EventTypes/CustomEvent.js#L3)

#### Parameters

##### name

`any`

##### properties?

\{ \}

#### Returns

`CustomEvent`

#### Overrides

[`Event`](../../../Event/classes/Event.md).[`constructor`](../../../Event/classes/Event.md#constructor)

## Properties

### eventName

> **eventName**: `any`

Defined in: [src/Core/Analytics/EventTypes/CustomEvent.js:5](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/Analytics/EventTypes/CustomEvent.js#L5)

***

### id

> **id**: `` `${string}-${string}-${string}-${string}-${string}` ``

Defined in: [src/Core/Analytics/Event.js:33](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/Analytics/Event.js#L33)

#### Inherited from

[`Event`](../../../Event/classes/Event.md).[`id`](../../../Event/classes/Event.md#id)

***

### name

> **name**: `any`

Defined in: [src/Core/Analytics/Event.js:34](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/Analytics/Event.js#L34)

#### Inherited from

[`Event`](../../../Event/classes/Event.md).[`name`](../../../Event/classes/Event.md#name)

***

### properties

> **properties**: `object`

Defined in: [src/Core/Analytics/EventTypes/CustomEvent.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/Analytics/EventTypes/CustomEvent.js#L6)

***

### runtime

> **runtime**: `object`

Defined in: [src/Core/Analytics/Event.js:37](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/Analytics/Event.js#L37)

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

#### Inherited from

[`Event`](../../../Event/classes/Event.md).[`runtime`](../../../Event/classes/Event.md#runtime)

***

### sessionId

> **sessionId**: `any`

Defined in: [src/Core/Analytics/Event.js:32](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/Analytics/Event.js#L32)

#### Inherited from

[`Event`](../../../Event/classes/Event.md).[`sessionId`](../../../Event/classes/Event.md#sessionid)

***

### timestamp

> **timestamp**: `number`

Defined in: [src/Core/Analytics/Event.js:35](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/Analytics/Event.js#L35)

#### Inherited from

[`Event`](../../../Event/classes/Event.md).[`timestamp`](../../../Event/classes/Event.md#timestamp)
