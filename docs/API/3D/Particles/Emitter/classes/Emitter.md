[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Particles/Emitter](../README.md) / Emitter

# Class: Emitter

Defined in: [src/3D/Particles/Emitter.js:13](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L13)

## Extends

- [`Object`](../../../Object/classes/Object.md)

## Constructors

### Constructor

> **new Emitter**(`gameLib`, `scene`, `transform?`, `options?`): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:14](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L14)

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

Defined in: [src/3D/Object.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Object.js#L6)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`group`](../../../Object/classes/Object.md#group)

***

### options

> **options**: [`EmitterOptions`](../../EmitterOptions/classes/EmitterOptions.md)

Defined in: [src/3D/Particles/Emitter.js:22](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L22)

***

### scene

> **scene**: `any`

Defined in: [src/3D/Object.js:5](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Object.js#L5)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`scene`](../../../Object/classes/Object.md#scene)

***

### transform

> **transform**: [`Transform`](../../../Transform/classes/Transform.md)

Defined in: [src/3D/Particles/Emitter.js:21](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L21)

## Accessors

### isPlaying

#### Get Signature

> **get** **isPlaying**(): `boolean`

Defined in: [src/3D/Particles/Emitter.js:39](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L39)

##### Returns

`boolean`

***

### particles

#### Get Signature

> **get** **particles**(): `any`[]

Defined in: [src/3D/Particles/Emitter.js:38](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L38)

##### Returns

`any`[]

## Methods

### clearParticles()

> **clearParticles**(): `void`

Defined in: [src/3D/Particles/Emitter.js:43](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L43)

#### Returns

`void`

***

### draw()

> **draw**(`camera`): `void`

Defined in: [src/3D/Particles/Emitter.js:166](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L166)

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

Defined in: [src/3D/Particles/Emitter.js:86](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L86)

#### Parameters

##### count?

`number` = `1`

#### Returns

`any`[]

***

### pause()

> **pause**(): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:41](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L41)

#### Returns

`Emitter`

***

### play()

> **play**(): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:40](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L40)

#### Returns

`Emitter`

***

### setup()

> **setup**(): `void`

Defined in: [src/3D/Object.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Object.js#L8)

#### Returns

`void`

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`setup`](../../../Object/classes/Object.md#setup)

***

### stop()

> **stop**(`clear?`): `Emitter`

Defined in: [src/3D/Particles/Emitter.js:42](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L42)

#### Parameters

##### clear?

`boolean` = `false`

#### Returns

`Emitter`

***

### update()

> **update**(`deltaMs?`): `any`[]

Defined in: [src/3D/Particles/Emitter.js:101](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Particles/Emitter.js#L101)

#### Parameters

##### deltaMs?

`number` = `...`

#### Returns

`any`[]

#### Overrides

[`Object`](../../../Object/classes/Object.md).[`update`](../../../Object/classes/Object.md#update)
