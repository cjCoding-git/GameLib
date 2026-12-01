[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Particles/Emitter](../README.md) / Emitter

# Class: Emitter

Defined in: [src/3D/Particles/Emitter.js:12](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L12)

## Extends

- [`Object`](../../../Object/classes/Object.md)

## Constructors

### Constructor

> **new Emitter**(`gameLib`, `scene`, `transform?`, `options?`): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:13](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L13)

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

### group

> **group**: `any`

Defined in: [src/3D/Object.js:6](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Object.js#L6)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`group`](../../../Object/classes/Object.md#group)

***

### options

> **options**: [`EmitterOptions`](../../EmitterOptions/classes/EmitterOptions.md)

Defined in: [src/3D/Particles/Emitter.js:16](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L16)

***

### scene

> **scene**: `any`

Defined in: [src/3D/Object.js:5](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Object.js#L5)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`scene`](../../../Object/classes/Object.md#scene)

***

### transform

> **transform**: [`Transform`](../../../Transform/classes/Transform.md)

Defined in: [src/3D/Particles/Emitter.js:15](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L15)

## Accessors

### isPlaying

#### Get Signature

> **get** **isPlaying**(): `boolean`

Defined in: [src/3D/Particles/Emitter.js:27](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L27)

##### Returns

`boolean`

***

### particles

#### Get Signature

> **get** **particles**(): `any`[]

Defined in: [src/3D/Particles/Emitter.js:26](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L26)

##### Returns

`any`[]

## Methods

### clearParticles()

> **clearParticles**(): `void`

Defined in: [src/3D/Particles/Emitter.js:31](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L31)

#### Returns

`void`

***

### draw()

> **draw**(`camera`): `void`

Defined in: [src/3D/Particles/Emitter.js:154](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L154)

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

Defined in: [src/3D/Particles/Emitter.js:74](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L74)

#### Parameters

##### count?

`number` = `1`

#### Returns

`any`[]

***

### pause()

> **pause**(): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:29](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L29)

#### Returns

`Emitter`

***

### play()

> **play**(): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:28](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L28)

#### Returns

`Emitter`

***

### setup()

> **setup**(): `void`

Defined in: [src/3D/Object.js:8](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Object.js#L8)

#### Returns

`void`

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`setup`](../../../Object/classes/Object.md#setup)

***

### stop()

> **stop**(`clear?`): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:30](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L30)

#### Parameters

##### clear?

`boolean` = `false`

#### Returns

`Emitter`

***

### update()

> **update**(`deltaMs?`): `any`[]

Defined in: [src/3D/Particles/Emitter.js:89](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Particles/Emitter.js#L89)

#### Parameters

##### deltaMs?

`number` = `...`

#### Returns

`any`[]

#### Overrides

[`Object`](../../../Object/classes/Object.md).[`update`](../../../Object/classes/Object.md#update)
