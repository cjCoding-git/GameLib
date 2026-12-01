[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [Core/Network/PeerNetwork](../README.md) / PeerNetwork

# Class: PeerNetwork

Defined in: [src/Core/Network/PeerNetwork.js:4](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L4)

## Constructors

### Constructor

> **new PeerNetwork**(`options?`): `PeerNetwork`

Defined in: [src/Core/Network/PeerNetwork.js:5](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L5)

#### Parameters

##### options?

\{ \}

#### Returns

`PeerNetwork`

## Properties

### candidates

> **candidates**: `Map`\<`any`, `any`\>

Defined in: [src/Core/Network/PeerNetwork.js:13](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L13)

***

### id

> **id**: `any`

Defined in: [src/Core/Network/PeerNetwork.js:7](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L7)

***

### links

> **links**: `Map`\<`any`, `any`\>

Defined in: [src/Core/Network/PeerNetwork.js:11](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L11)

***

### listeners

> **listeners**: `Map`\<`any`, `any`\>

Defined in: [src/Core/Network/PeerNetwork.js:12](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L12)

***

### options

> **options**: `object`

Defined in: [src/Core/Network/PeerNetwork.js:6](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L6)

***

### peers

> **peers**: `Map`\<`any`, `any`\>

Defined in: [src/Core/Network/PeerNetwork.js:10](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L10)

***

### socket

> **socket**: `any`

Defined in: [src/Core/Network/PeerNetwork.js:9](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L9)

***

### state

> **state**: `string`

Defined in: [src/Core/Network/PeerNetwork.js:14](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L14)

***

### token

> **token**: `any`

Defined in: [src/Core/Network/PeerNetwork.js:8](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L8)

## Methods

### broadcast()

> **broadcast**(`data`): `number`

Defined in: [src/Core/Network/PeerNetwork.js:154](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L154)

#### Parameters

##### data

`any`

#### Returns

`number`

***

### close()

> **close**(`peerId`): `PeerNetwork`

Defined in: [src/Core/Network/PeerNetwork.js:164](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L164)

#### Parameters

##### peerId

`any`

#### Returns

`PeerNetwork`

***

### connect()

> **connect**(`peerId`, `options?`): `Promise`\<`any`\>

Defined in: [src/Core/Network/PeerNetwork.js:107](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L107)

#### Parameters

##### peerId

`any`

##### options?

\{ \}

#### Returns

`Promise`\<`any`\>

***

### destroy()

> **destroy**(): `PeerNetwork`

Defined in: [src/Core/Network/PeerNetwork.js:174](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L174)

#### Returns

`PeerNetwork`

***

### getConnectedIds()

> **getConnectedIds**(): `any`[]

Defined in: [src/Core/Network/PeerNetwork.js:145](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L145)

#### Returns

`any`[]

***

### off()

> **off**(`event`, `listener`): `PeerNetwork`

Defined in: [src/Core/Network/PeerNetwork.js:26](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L26)

#### Parameters

##### event

`any`

##### listener

`any`

#### Returns

`PeerNetwork`

***

### on()

> **on**(`event`, `listener`): `PeerNetwork`

Defined in: [src/Core/Network/PeerNetwork.js:20](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L20)

#### Parameters

##### event

`any`

##### listener

`any`

#### Returns

`PeerNetwork`

***

### send()

> **send**(`peerId`, `data`): `boolean`

Defined in: [src/Core/Network/PeerNetwork.js:148](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L148)

#### Parameters

##### peerId

`any`

##### data

`any`

#### Returns

`boolean`

***

### start()

> **start**(): `Promise`\<`any`\>

Defined in: [src/Core/Network/PeerNetwork.js:30](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/Network/PeerNetwork.js#L30)

#### Returns

`Promise`\<`any`\>
