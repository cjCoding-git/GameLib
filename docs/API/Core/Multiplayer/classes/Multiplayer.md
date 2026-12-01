[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [Core/Multiplayer](../README.md) / Multiplayer

# Class: Multiplayer

Defined in: [src/Core/Multiplayer.js:2](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L2)

## Constructors

### Constructor

> **new Multiplayer**(`options?`): `Multiplayer`

Defined in: [src/Core/Multiplayer.js:3](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L3)

#### Parameters

##### options?

\{ \}

#### Returns

`Multiplayer`

## Properties

### \_closeListener

> **\_closeListener**: ((`connection`) => `any`) \| `undefined`

Defined in: [src/Core/Multiplayer.js:26](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L26)

***

### \_connectListener

> **\_connectListener**: ((`connection`) => `any`) \| `undefined`

Defined in: [src/Core/Multiplayer.js:20](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L20)

***

### \_dataListener

> **\_dataListener**: ((`data`, `connection`) => `any`) \| `undefined`

Defined in: [src/Core/Multiplayer.js:14](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L14)

***

### network

> **network**: [`PeerNetwork`](../../Network/PeerNetwork/classes/PeerNetwork.md)

Defined in: [src/Core/Multiplayer.js:4](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L4)

## Methods

### bindDataCallback()

> **bindDataCallback**(`callback`): `Multiplayer`

Defined in: [src/Core/Multiplayer.js:12](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L12)

#### Parameters

##### callback

`any`

#### Returns

`Multiplayer`

***

### closePeer()

> **closePeer**(`peerId`): [`PeerNetwork`](../../Network/PeerNetwork/classes/PeerNetwork.md)

Defined in: [src/Core/Multiplayer.js:44](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L44)

#### Parameters

##### peerId

`any`

#### Returns

[`PeerNetwork`](../../Network/PeerNetwork/classes/PeerNetwork.md)

***

### connectPeer()

> **connectPeer**(`peerId`, `peerOptions?`): `Promise`\<`any`\>

Defined in: [src/Core/Multiplayer.js:34](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L34)

#### Parameters

##### peerId

`any`

##### peerOptions?

\{ \}

#### Returns

`Promise`\<`any`\>

***

### createPeer()

> **createPeer**(`peerOptions?`): `Promise`\<`any`\>

Defined in: [src/Core/Multiplayer.js:30](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L30)

#### Parameters

##### peerOptions?

\{ \}

#### Returns

`Promise`\<`any`\>

***

### destroy()

> **destroy**(): [`PeerNetwork`](../../Network/PeerNetwork/classes/PeerNetwork.md)

Defined in: [src/Core/Multiplayer.js:50](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L50)

#### Returns

[`PeerNetwork`](../../Network/PeerNetwork/classes/PeerNetwork.md)

***

### getConnectedIds()

> **getConnectedIds**(): `any`[]

Defined in: [src/Core/Multiplayer.js:9](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L9)

#### Returns

`any`[]

***

### getPeerId()

> **getPeerId**(): `any`

Defined in: [src/Core/Multiplayer.js:6](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L6)

#### Returns

`any`

***

### isPeerDisconnected()

> **isPeerDisconnected**(): `boolean`

Defined in: [src/Core/Multiplayer.js:47](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L47)

#### Returns

`boolean`

***

### sendToAll()

> **sendToAll**(`data`): `number`

Defined in: [src/Core/Multiplayer.js:38](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L38)

#### Parameters

##### data

`any`

#### Returns

`number`

***

### sendToPeer()

> **sendToPeer**(`data`, `peerId`): `number` \| `boolean`

Defined in: [src/Core/Multiplayer.js:41](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L41)

#### Parameters

##### data

`any`

##### peerId

`any`

#### Returns

`number` \| `boolean`

***

### setConnectPeerCallback()

> **setConnectPeerCallback**(`callback`): `Multiplayer`

Defined in: [src/Core/Multiplayer.js:18](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L18)

#### Parameters

##### callback

`any`

#### Returns

`Multiplayer`

***

### setPeerCloseCallback()

> **setPeerCloseCallback**(`callback`): `Multiplayer`

Defined in: [src/Core/Multiplayer.js:24](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/Core/Multiplayer.js#L24)

#### Parameters

##### callback

`any`

#### Returns

`Multiplayer`
