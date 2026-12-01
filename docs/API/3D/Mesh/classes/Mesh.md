[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [3D/Mesh](../README.md) / Mesh

# Class: Mesh

Defined in: [src/3D/Mesh.js:4](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Mesh.js#L4)

## Extends

- [`Object`](../../Object/classes/Object.md)

## Constructors

### Constructor

> **new Mesh**(`gameLib`, `scene`, `geometryData`, `material`): `Mesh`

Defined in: [src/3D/Mesh.js:5](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Mesh.js#L5)

#### Parameters

##### gameLib

`any`

##### scene

`any`

##### geometryData

`any`

##### material

`any`

#### Returns

`Mesh`

#### Overrides

[`Object`](../../Object/classes/Object.md).[`constructor`](../../Object/classes/Object.md#constructor)

## Properties

### \_gameLib

> **\_gameLib**: `any`

Defined in: [src/3D/Object.js:3](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L3)

#### Inherited from

[`Object`](../../Object/classes/Object.md).[`_gameLib`](../../Object/classes/Object.md#_gamelib)

***

### \_gl

> **\_gl**: `any`

Defined in: [src/3D/Object.js:4](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L4)

#### Inherited from

[`Object`](../../Object/classes/Object.md).[`_gl`](../../Object/classes/Object.md#_gl)

***

### buffers

> **buffers**: `object`

Defined in: [src/3D/Mesh.js:10](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Mesh.js#L10)

***

### geometry

> **geometry**: `any`

Defined in: [src/3D/Mesh.js:9](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Mesh.js#L9)

***

### group

> **group**: `any`

Defined in: [src/3D/Object.js:6](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L6)

#### Inherited from

[`Object`](../../Object/classes/Object.md).[`group`](../../Object/classes/Object.md#group)

***

### indexCount

> **indexCount**: `any`

Defined in: [src/3D/Mesh.js:34](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Mesh.js#L34)

***

### material

> **material**: `any`

Defined in: [src/3D/Mesh.js:8](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Mesh.js#L8)

***

### scene

> **scene**: `any`

Defined in: [src/3D/Object.js:5](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L5)

#### Inherited from

[`Object`](../../Object/classes/Object.md).[`scene`](../../Object/classes/Object.md#scene)

***

### transform

> **transform**: [`Transform`](../../Transform/classes/Transform.md)

Defined in: [src/3D/Mesh.js:7](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Mesh.js#L7)

## Methods

### draw()

> **draw**(`camera`): `void`

Defined in: [src/3D/Mesh.js:36](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Mesh.js#L36)

#### Parameters

##### camera

`any`

#### Returns

`void`

#### Overrides

[`Object`](../../Object/classes/Object.md).[`draw`](../../Object/classes/Object.md#draw)

***

### setup()

> **setup**(): `void`

Defined in: [src/3D/Mesh.js:12](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Mesh.js#L12)

#### Returns

`void`

#### Overrides

[`Object`](../../Object/classes/Object.md).[`setup`](../../Object/classes/Object.md#setup)

***

### update()

> **update**(`camera`): `void`

Defined in: [src/3D/Object.js:9](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L9)

#### Parameters

##### camera

`any`

#### Returns

`void`

#### Inherited from

[`Object`](../../Object/classes/Object.md).[`update`](../../Object/classes/Object.md#update)
