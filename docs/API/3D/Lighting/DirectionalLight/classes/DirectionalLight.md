[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Lighting/DirectionalLight](../README.md) / DirectionalLight

# Class: DirectionalLight

Defined in: [src/3D/Lighting/DirectionalLight.js:3](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Lighting/DirectionalLight.js#L3)

## Extends

- [`Object`](../../../Object/classes/Object.md)

## Constructors

### Constructor

> **new DirectionalLight**(`gameLib`, `scene`, `position`, `__namedParameters`): `DirectionalLight`

Defined in: [src/3D/Lighting/DirectionalLight.js:4](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Lighting/DirectionalLight.js#L4)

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

###### intensity?

`number` = `1`

###### direction?

[`Rotation`](../../../Rotation/classes/Rotation.md) = `...`

###### range?

`number` = `10`

#### Returns

`DirectionalLight`

#### Overrides

[`Object`](../../../Object/classes/Object.md).[`constructor`](../../../Object/classes/Object.md#constructor)

## Properties

### color

> **color**: `number`[]

Defined in: [src/3D/Lighting/DirectionalLight.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Lighting/DirectionalLight.js#L9)

***

### direction

> **direction**: [`Rotation`](../../../Rotation/classes/Rotation.md)

Defined in: [src/3D/Lighting/DirectionalLight.js:11](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Lighting/DirectionalLight.js#L11)

***

### group

> **group**: `any`

Defined in: [src/3D/Object.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Object.js#L6)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`group`](../../../Object/classes/Object.md#group)

***

### intensity

> **intensity**: `number`

Defined in: [src/3D/Lighting/DirectionalLight.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Lighting/DirectionalLight.js#L10)

***

### isLight

> **isLight**: `boolean`

Defined in: [src/3D/Lighting/DirectionalLight.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Lighting/DirectionalLight.js#L6)

***

### position

> **position**: `any`

Defined in: [src/3D/Lighting/DirectionalLight.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Lighting/DirectionalLight.js#L8)

***

### range

> **range**: `number`

Defined in: [src/3D/Lighting/DirectionalLight.js:12](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Lighting/DirectionalLight.js#L12)

***

### scene

> **scene**: `any`

Defined in: [src/3D/Object.js:5](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Object.js#L5)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`scene`](../../../Object/classes/Object.md#scene)

***

### type

> **type**: `string`

Defined in: [src/3D/Lighting/DirectionalLight.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Lighting/DirectionalLight.js#L7)

## Methods

### draw()

> **draw**(`camera`): `void`

Defined in: [src/3D/Object.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Object.js#L10)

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

Defined in: [src/3D/Object.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Object.js#L8)

#### Returns

`void`

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`setup`](../../../Object/classes/Object.md#setup)

***

### update()

> **update**(`camera`): `void`

Defined in: [src/3D/Object.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Object.js#L9)

#### Parameters

##### camera

`any`

#### Returns

`void`

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`update`](../../../Object/classes/Object.md#update)
