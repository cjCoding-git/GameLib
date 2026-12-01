[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Lighting/PointLight](../README.md) / PointLight

# Class: PointLight

Defined in: [src/3D/Lighting/PointLight.js:3](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Lighting/PointLight.js#L3)

## Extends

- [`Object`](../../../Object/classes/Object.md)

## Constructors

### Constructor

> **new PointLight**(`gameLib`, `scene`, `position`, `__namedParameters`): `PointLight`

Defined in: [src/3D/Lighting/PointLight.js:4](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Lighting/PointLight.js#L4)

#### Parameters

##### gameLib

`any`

##### scene

`any`

##### position

`any`

##### \_\_namedParameters

###### color?

`number`[] = `...`

###### direction?

[`Rotation`](../../../Rotation/classes/Rotation.md) = `...`

###### intensity?

`number` = `1`

###### range?

`number` = `10`

#### Returns

`PointLight`

#### Overrides

[`Object`](../../../Object/classes/Object.md).[`constructor`](../../../Object/classes/Object.md#constructor)

## Properties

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

### color

> **color**: `number`[]

Defined in: [src/3D/Lighting/PointLight.js:9](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Lighting/PointLight.js#L9)

***

### direction

> **direction**: [`Rotation`](../../../Rotation/classes/Rotation.md)

Defined in: [src/3D/Lighting/PointLight.js:11](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Lighting/PointLight.js#L11)

***

### group

> **group**: `any`

Defined in: [src/3D/Object.js:6](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L6)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`group`](../../../Object/classes/Object.md#group)

***

### intensity

> **intensity**: `number`

Defined in: [src/3D/Lighting/PointLight.js:10](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Lighting/PointLight.js#L10)

***

### isLight

> **isLight**: `boolean`

Defined in: [src/3D/Lighting/PointLight.js:6](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Lighting/PointLight.js#L6)

***

### position

> **position**: `any`

Defined in: [src/3D/Lighting/PointLight.js:8](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Lighting/PointLight.js#L8)

***

### range

> **range**: `number`

Defined in: [src/3D/Lighting/PointLight.js:12](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Lighting/PointLight.js#L12)

***

### scene

> **scene**: `any`

Defined in: [src/3D/Object.js:5](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L5)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`scene`](../../../Object/classes/Object.md#scene)

***

### type

> **type**: `string`

Defined in: [src/3D/Lighting/PointLight.js:7](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Lighting/PointLight.js#L7)

## Methods

### draw()

> **draw**(`camera`): `void`

Defined in: [src/3D/Object.js:10](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L10)

#### Parameters

##### camera

`any`

#### Returns

`void`

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`draw`](../../../Object/classes/Object.md#draw)

***

### setup()

> **setup**(): `void`

Defined in: [src/3D/Object.js:8](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Object.js#L8)

#### Returns

`void`

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`setup`](../../../Object/classes/Object.md#setup)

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

[`Object`](../../../Object/classes/Object.md).[`update`](../../../Object/classes/Object.md#update)
