[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [Core/Store](../README.md) / Store

# Class: Store

Defined in: [src/Core/Store.js:2](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L2)

## Constructors

### Constructor

> **new Store**(`name`, ...`indexes`): `Store`

Defined in: [src/Core/Store.js:3](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L3)

#### Parameters

##### name

`any`

##### indexes

...`any`[]

#### Returns

`Store`

## Properties

### \_get

> **\_get**: `any`

Defined in: [src/Core/Store.js:6](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L6)

***

### \_indexes

> **\_indexes**: `any`[]

Defined in: [src/Core/Store.js:5](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L5)

***

### \_name

> **\_name**: `any`

Defined in: [src/Core/Store.js:4](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L4)

***

### \_storage

> **\_storage**: `any`

Defined in: [src/Core/Store.js:7](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L7)

## Accessors

### indexes

#### Get Signature

> **get** **indexes**(): `any`[]

Defined in: [src/Core/Store.js:12](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L12)

##### Returns

`any`[]

***

### name

#### Get Signature

> **get** **name**(): `any`

Defined in: [src/Core/Store.js:9](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L9)

##### Returns

`any`

## Methods

### add()

> **add**(`json`): `void`

Defined in: [src/Core/Store.js:27](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L27)

#### Parameters

##### json

`any`

#### Returns

`void`

***

### delete()

> **delete**(`key`): `void`

Defined in: [src/Core/Store.js:24](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L24)

#### Parameters

##### key

`any`

#### Returns

`void`

***

### get()

> **get**(`key`): `Promise`\<`any`\>

Defined in: [src/Core/Store.js:30](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L30)

#### Parameters

##### key

`any`

#### Returns

`Promise`\<`any`\>

***

### set()

> **set**(`json`): `void`

Defined in: [src/Core/Store.js:21](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L21)

#### Parameters

##### json

`any`

#### Returns

`void`

***

### setGet()

> **setGet**(`func`): `void`

Defined in: [src/Core/Store.js:18](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L18)

#### Parameters

##### func

`any`

#### Returns

`void`

***

### setStorage()

> **setStorage**(`storage`): `void`

Defined in: [src/Core/Store.js:15](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Store.js#L15)

#### Parameters

##### storage

`any`

#### Returns

`void`
