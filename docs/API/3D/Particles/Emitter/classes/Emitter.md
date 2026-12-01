[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Particles/Emitter](../README.md) / Emitter

# Class: Emitter

Defined in: [src/3D/Particles/Emitter.js:12](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L12)

## Extends

- [`Object`](../../../Object/classes/Object.md)

## Constructors

### Constructor

> **new Emitter**(`gameLib`, `scene`, `transform?`, `options?`): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:13](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L13)

#### Parameters

##### gameLib

`any`

##### scene

`any`

##### transform?

[`Transform`](../../../Transform/classes/Transform.md) = `...`

##### options?

[`EmitterOptions`](../../EmitterOptions/classes/EmitterOptions.md) = `...`

#### Returns

`Emitter`

#### Overrides

[`Object`](../../../Object/classes/Object.md).[`constructor`](../../../Object/classes/Object.md#constructor)

## Properties

### \_buffer

> **\_buffer**: `any`

Defined in: [src/3D/Particles/Emitter.js:24](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L24)

***

### \_colorLocation

> **\_colorLocation**: `any`

Defined in: [src/3D/Particles/Emitter.js:144](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L144)

***

### \_elapsed

> **\_elapsed**: `number`

Defined in: [src/3D/Particles/Emitter.js:19](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L19)

***

### \_emitAccumulator

> **\_emitAccumulator**: `number`

Defined in: [src/3D/Particles/Emitter.js:18](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L18)

***

### \_gameLib

> **\_gameLib**: `any`

Defined in: [src/3D/Object.js:3](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L3)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`_gameLib`](../../../Object/classes/Object.md#_gamelib)

***

### \_gl

> **\_gl**: `any`

Defined in: [src/3D/Object.js:4](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L4)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`_gl`](../../../Object/classes/Object.md#_gl)

***

### \_lastTime

> **\_lastTime**: `number` \| `null`

Defined in: [src/3D/Particles/Emitter.js:20](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L20)

***

### \_matrixLocation

> **\_matrixLocation**: `any`

Defined in: [src/3D/Particles/Emitter.js:148](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L148)

***

### \_outlineColorLocation

> **\_outlineColorLocation**: `any`

Defined in: [src/3D/Particles/Emitter.js:146](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L146)

***

### \_outlineColorUniformLocation

> **\_outlineColorUniformLocation**: `any`

Defined in: [src/3D/Particles/Emitter.js:150](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L150)

***

### \_outlineWidthLocation

> **\_outlineWidthLocation**: `any`

Defined in: [src/3D/Particles/Emitter.js:147](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L147)

***

### \_outlineWidthUniformLocation

> **\_outlineWidthUniformLocation**: `any`

Defined in: [src/3D/Particles/Emitter.js:151](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L151)

***

### \_particles

> **\_particles**: `any`[]

Defined in: [src/3D/Particles/Emitter.js:17](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L17)

***

### \_playing

> **\_playing**: `boolean`

Defined in: [src/3D/Particles/Emitter.js:21](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L21)

***

### \_positionLocation

> **\_positionLocation**: `any`

Defined in: [src/3D/Particles/Emitter.js:143](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L143)

***

### \_program

> **\_program**: `any`

Defined in: [src/3D/Particles/Emitter.js:23](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L23)

***

### \_shapeLocation

> **\_shapeLocation**: `any`

Defined in: [src/3D/Particles/Emitter.js:149](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L149)

***

### \_sizeLocation

> **\_sizeLocation**: `any`

Defined in: [src/3D/Particles/Emitter.js:145](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L145)

***

### group

> **group**: `any`

Defined in: [src/3D/Object.js:6](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L6)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`group`](../../../Object/classes/Object.md#group)

***

### options

> **options**: [`EmitterOptions`](../../EmitterOptions/classes/EmitterOptions.md)

Defined in: [src/3D/Particles/Emitter.js:16](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L16)

***

### scene

> **scene**: `any`

Defined in: [src/3D/Object.js:5](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L5)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`scene`](../../../Object/classes/Object.md#scene)

***

### transform

> **transform**: [`Transform`](../../../Transform/classes/Transform.md)

Defined in: [src/3D/Particles/Emitter.js:15](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L15)

## Accessors

### isPlaying

#### Get Signature

> **get** **isPlaying**(): `boolean`

Defined in: [src/3D/Particles/Emitter.js:27](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L27)

##### Returns

`boolean`

***

### particles

#### Get Signature

> **get** **particles**(): `any`[]

Defined in: [src/3D/Particles/Emitter.js:26](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L26)

##### Returns

`any`[]

## Methods

### \_initialize()

> **\_initialize**(): `boolean`

Defined in: [src/3D/Particles/Emitter.js:115](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L115)

#### Returns

`boolean`

***

### \_resolveParticleShape()

> **\_resolveParticleShape**(`shape`): `any`

Defined in: [src/3D/Particles/Emitter.js:32](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L32)

#### Parameters

##### shape

`any`

#### Returns

`any`

***

### \_spawnPosition()

> **\_spawnPosition**(): `number`[]

Defined in: [src/3D/Particles/Emitter.js:52](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L52)

#### Returns

`number`[]

***

### clearParticles()

> **clearParticles**(): `void`

Defined in: [src/3D/Particles/Emitter.js:31](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L31)

#### Returns

`void`

***

### draw()

> **draw**(`camera`): `void`

Defined in: [src/3D/Particles/Emitter.js:154](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L154)

#### Parameters

##### camera

`any`

#### Returns

`void`

#### Overrides

[`Object`](../../../Object/classes/Object.md).[`draw`](../../../Object/classes/Object.md#draw)

***

### emit()

> **emit**(`count?`): `any`[]

Defined in: [src/3D/Particles/Emitter.js:74](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L74)

#### Parameters

##### count?

`number` = `1`

#### Returns

`any`[]

***

### pause()

> **pause**(): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:29](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L29)

#### Returns

`Emitter`

***

### play()

> **play**(): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:28](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L28)

#### Returns

`Emitter`

***

### setup()

> **setup**(): `void`

Defined in: [src/3D/Object.js:8](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L8)

#### Returns

`void`

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`setup`](../../../Object/classes/Object.md#setup)

***

### stop()

> **stop**(`clear?`): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:30](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L30)

#### Parameters

##### clear?

`boolean` = `false`

#### Returns

`Emitter`

***

### update()

> **update**(`deltaMs?`): `any`[]

Defined in: [src/3D/Particles/Emitter.js:89](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Particles/Emitter.js#L89)

#### Parameters

##### deltaMs?

`number` = `...`

#### Returns

`any`[]

#### Overrides

[`Object`](../../../Object/classes/Object.md).[`update`](../../../Object/classes/Object.md#update)
