[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Lighting/AmbientLight](../README.md) / AmbientLight

# Class: AmbientLight

Defined in: [src/3D/Lighting/AmbientLight.js:3](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Lighting/AmbientLight.js#L3)

## Extends

- [`Object`](../../../Object/classes/Object.md)

## Constructors

### Constructor

> **new AmbientLight**(`gameLib`, `scene`, `position`, `__namedParameters`): `AmbientLight`

Defined in: [src/3D/Lighting/AmbientLight.js:4](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Lighting/AmbientLight.js#L4)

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

`AmbientLight`

#### Overrides

[`Object`](../../../Object/classes/Object.md).[`constructor`](../../../Object/classes/Object.md#constructor)

## Properties

### color

> **color**: `number`[]

Defined in: [src/3D/Lighting/AmbientLight.js:9](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Lighting/AmbientLight.js#L9)

***

### direction

> **direction**: [`Rotation`](../../../Rotation/classes/Rotation.md)

Defined in: [src/3D/Lighting/AmbientLight.js:11](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Lighting/AmbientLight.js#L11)

***

### group

> **group**: `any`

Defined in: [src/3D/Object.js:6](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Object.js#L6)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`group`](../../../Object/classes/Object.md#group)

***

### intensity

> **intensity**: `number`

Defined in: [src/3D/Lighting/AmbientLight.js:10](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Lighting/AmbientLight.js#L10)

***

### isLight

> **isLight**: `boolean`

Defined in: [src/3D/Lighting/AmbientLight.js:6](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Lighting/AmbientLight.js#L6)

***

### position

> **position**: `any`

Defined in: [src/3D/Lighting/AmbientLight.js:8](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Lighting/AmbientLight.js#L8)

***

### range

> **range**: `number`

Defined in: [src/3D/Lighting/AmbientLight.js:12](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Lighting/AmbientLight.js#L12)

***

### scene

> **scene**: `any`

Defined in: [src/3D/Object.js:5](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Object.js#L5)

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`scene`](../../../Object/classes/Object.md#scene)

***

### type

> **type**: `string`

Defined in: [src/3D/Lighting/AmbientLight.js:7](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Lighting/AmbientLight.js#L7)

## Methods

### draw()

> **draw**(`camera`): `void`

Defined in: [src/3D/Object.js:10](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Object.js#L10)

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

Defined in: [src/3D/Object.js:8](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Object.js#L8)

#### Returns

`void`

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`setup`](../../../Object/classes/Object.md#setup)

***

### update()

> **update**(`camera`): `void`

Defined in: [src/3D/Object.js:9](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/3D/Object.js#L9)

#### Parameters

##### camera

`any`

#### Returns

`void`

#### Inherited from

[`Object`](../../../Object/classes/Object.md).[`update`](../../../Object/classes/Object.md#update)
