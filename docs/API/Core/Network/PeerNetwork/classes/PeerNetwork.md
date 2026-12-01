[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [Core/Network/PeerNetwork](../README.md) / PeerNetwork

# Class: PeerNetwork

Defined in: [src/Core/Network/PeerNetwork.js:4](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L4)

## Constructors

### Constructor

> **new PeerNetwork**(`options?`): `PeerNetwork`

Defined in: [src/Core/Network/PeerNetwork.js:5](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L5)

#### Parameters

##### options?

\{ \}

#### Returns

`PeerNetwork`

## Properties

### \_closed

> **\_closed**: `boolean`

Defined in: [src/Core/Network/PeerNetwork.js:18](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L18)

***

### \_heartbeat

> **\_heartbeat**: `any`

Defined in: [src/Core/Network/PeerNetwork.js:17](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L17)

***

### \_ready

> **\_ready**: `Promise`\<`any`\> \| `null`

Defined in: [src/Core/Network/PeerNetwork.js:15](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L15)

***

### \_rejectReady

> **\_rejectReady**: `any`

Defined in: [src/Core/Network/PeerNetwork.js:16](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L16)

***

### candidates

> **candidates**: `Map`\<`any`, `any`\>

Defined in: [src/Core/Network/PeerNetwork.js:13](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L13)

***

### id

> **id**: `any`

Defined in: [src/Core/Network/PeerNetwork.js:7](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L7)

***

### links

> **links**: `Map`\<`any`, `any`\>

Defined in: [src/Core/Network/PeerNetwork.js:11](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L11)

***

### listeners

> **listeners**: `Map`\<`any`, `any`\>

Defined in: [src/Core/Network/PeerNetwork.js:12](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L12)

***

### options

> **options**: `object`

Defined in: [src/Core/Network/PeerNetwork.js:6](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L6)

***

### peers

> **peers**: `Map`\<`any`, `any`\>

Defined in: [src/Core/Network/PeerNetwork.js:10](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L10)

***

### socket

> **socket**: `any`

Defined in: [src/Core/Network/PeerNetwork.js:9](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L9)

***

### state

> **state**: `string`

Defined in: [src/Core/Network/PeerNetwork.js:14](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L14)

***

### token

> **token**: `any`

Defined in: [src/Core/Network/PeerNetwork.js:8](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L8)

## Methods

### \_acceptAnswer()

> **\_acceptAnswer**(`payload`): `Promise`\<`void`\>

Defined in: [src/Core/Network/PeerNetwork.js:341](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L341)

#### Parameters

##### payload

`any`

#### Returns

`Promise`\<`void`\>

***

### \_acceptCandidate()

> **\_acceptCandidate**(`payload`): `Promise`\<`void`\>

Defined in: [src/Core/Network/PeerNetwork.js:351](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L351)

#### Parameters

##### payload

`any`

#### Returns

`Promise`\<`void`\>

***

### \_acceptOffer()

> **\_acceptOffer**(`peerId`, `payload`): `Promise`\<`void`\>

Defined in: [src/Core/Network/PeerNetwork.js:322](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L322)

#### Parameters

##### peerId

`any`

##### payload

`any`

#### Returns

`Promise`\<`void`\>

***

### \_brokerUrl()

> **\_brokerUrl**(): `string`

Defined in: [src/Core/Network/PeerNetwork.js:192](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L192)

#### Returns

`string`

***

### \_drainCandidates()

> **\_drainCandidates**(`link`): `Promise`\<`void`\>

Defined in: [src/Core/Network/PeerNetwork.js:365](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L365)

#### Parameters

##### link

`any`

#### Returns

`Promise`\<`void`\>

***

### \_emit()

> **\_emit**(`event`, ...`args`): `void`

Defined in: [src/Core/Network/PeerNetwork.js:396](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L396)

#### Parameters

##### event

`any`

##### args

...`any`[]

#### Returns

`void`

***

### \_end()

> **\_end**(`link`, `notifyPeer`): `void`

Defined in: [src/Core/Network/PeerNetwork.js:375](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L375)

#### Parameters

##### link

`any`

##### notifyPeer

`any`

#### Returns

`void`

***

### \_fail()

> **\_fail**(`link`, `error`): `void`

Defined in: [src/Core/Network/PeerNetwork.js:370](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L370)

#### Parameters

##### link

`any`

##### error

`any`

#### Returns

`void`

***

### \_newLink()

> **\_newLink**(`peerId`, `connectionId`, `options?`): `object`

Defined in: [src/Core/Network/PeerNetwork.js:239](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L239)

#### Parameters

##### peerId

`any`

##### connectionId

`any`

##### options?

\{ \}

#### Returns

`object`

##### channel

> **channel**: `null` = `null`

##### close

> **close**: () => `void`

###### Returns

`void`

##### connectionId

> **connectionId**: `any`

##### emit

> **emit**: (`name`, ...`args`) => `void`

###### Parameters

###### name

`any`

###### args

...`any`[]

###### Returns

`void`

##### label

> **label**: `any`

##### metadata

> **metadata**: `any` = `options.metadata`

##### off

> **off**: (`name`, `callback`) => \{ peerId: any; connectionId: any; label: any; metadata: any; serialization: any; reliable: boolean; pc: any; channel: null; open: boolean; on: (name: any, callback: any) =\> ...; once: (name: any, callback: any) =\> ...; off: (name: any, callback: any) =\> ...; emit: (name: any, ...args: any\[\]) =\> void; send: (data: an...

###### Parameters

###### name

`any`

###### callback

`any`

###### Returns

\{ peerId: any; connectionId: any; label: any; metadata: any; serialization: any; reliable: boolean; pc: any; channel: null; open: boolean; on: (name: any, callback: any) =\> ...; once: (name: any, callback: any) =\> ...; off: (name: any, callback: any) =\> ...; emit: (name: any, ...args: any\[\]) =\> void; send: (data: an...

##### on

> **on**: (`name`, `callback`) => \{ peerId: any; connectionId: any; label: any; metadata: any; serialization: any; reliable: boolean; pc: any; channel: null; open: boolean; on: (name: any, callback: any) =\> ...; once: (name: any, callback: any) =\> ...; off: (name: any, callback: any) =\> ...; emit: (name: any, ...args: any\[\]) =\> void; send: (data: an...

###### Parameters

###### name

`any`

###### callback

`any`

###### Returns

\{ peerId: any; connectionId: any; label: any; metadata: any; serialization: any; reliable: boolean; pc: any; channel: null; open: boolean; on: (name: any, callback: any) =\> ...; once: (name: any, callback: any) =\> ...; off: (name: any, callback: any) =\> ...; emit: (name: any, ...args: any\[\]) =\> void; send: (data: an...

##### once

> **once**: (`name`, `callback`) => \{ peerId: any; connectionId: any; label: any; metadata: any; serialization: any; reliable: boolean; pc: any; channel: null; open: boolean; on: (name: any, callback: any) =\> ...; once: (name: any, callback: any) =\> ...; off: (name: any, callback: any) =\> ...; emit: (name: any, ...args: any\[\]) =\> void; send: (data: an...

###### Parameters

###### name

`any`

###### callback

`any`

###### Returns

\{ peerId: any; connectionId: any; label: any; metadata: any; serialization: any; reliable: boolean; pc: any; channel: null; open: boolean; on: (name: any, callback: any) =\> ...; once: (name: any, callback: any) =\> ...; off: (name: any, callback: any) =\> ...; emit: (name: any, ...args: any\[\]) =\> void; send: (data: an...

##### open

> **open**: `boolean` = `false`

##### pc

> **pc**: `any`

##### peerId

> **peerId**: `any`

##### reliable

> **reliable**: `boolean`

##### send

> **send**: (`data`) => `void`

###### Parameters

###### data

`any`

###### Returns

`void`

##### serialization

> **serialization**: `any`

***

### \_route()

> **\_route**(`message`): `void`

Defined in: [src/Core/Network/PeerNetwork.js:210](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L210)

#### Parameters

##### message

`any`

#### Returns

`void`

***

### \_signal()

> **\_signal**(`message`): `void`

Defined in: [src/Core/Network/PeerNetwork.js:207](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L207)

#### Parameters

##### message

`any`

#### Returns

`void`

***

### \_watchChannel()

> **\_watchChannel**(`link`): `void`

Defined in: [src/Core/Network/PeerNetwork.js:298](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L298)

#### Parameters

##### link

`any`

#### Returns

`void`

***

### broadcast()

> **broadcast**(`data`): `number`

Defined in: [src/Core/Network/PeerNetwork.js:154](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L154)

#### Parameters

##### data

`any`

#### Returns

`number`

***

### close()

> **close**(`peerId`): `PeerNetwork`

Defined in: [src/Core/Network/PeerNetwork.js:164](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L164)

#### Parameters

##### peerId

`any`

#### Returns

`PeerNetwork`

***

### connect()

> **connect**(`peerId`, `options?`): `Promise`\<`any`\>

Defined in: [src/Core/Network/PeerNetwork.js:107](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L107)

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

Defined in: [src/Core/Network/PeerNetwork.js:174](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L174)

#### Returns

`PeerNetwork`

***

### getConnectedIds()

> **getConnectedIds**(): `any`[]

Defined in: [src/Core/Network/PeerNetwork.js:145](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L145)

#### Returns

`any`[]

***

### off()

> **off**(`event`, `listener`): `PeerNetwork`

Defined in: [src/Core/Network/PeerNetwork.js:26](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L26)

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

Defined in: [src/Core/Network/PeerNetwork.js:20](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L20)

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

Defined in: [src/Core/Network/PeerNetwork.js:148](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L148)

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

Defined in: [src/Core/Network/PeerNetwork.js:30](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L30)

#### Returns

`Promise`\<`any`\>

***

### \_makeId()

> `static` **\_makeId**(): `string`

Defined in: [src/Core/Network/PeerNetwork.js:402](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L402)

#### Returns

`string`

***

### \_makeToken()

> `static` **\_makeToken**(): `string`

Defined in: [src/Core/Network/PeerNetwork.js:405](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Network/PeerNetwork.js#L405)

#### Returns

`string`
