[**@cjcoding-git/gamelib**](../../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../../README.md) / [3D/Geometry/ModelLoaders/GMLLoader](../README.md) / GMLLoader

# Class: GMLLoader

Defined in: [src/3D/Geometry/ModelLoaders/GMLLoader.js:5](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Geometry/ModelLoaders/GMLLoader.js#L5)

## Constructors

### Constructor

> **new GMLLoader**(): `GMLLoader`

Defined in: [src/3D/Geometry/ModelLoaders/GMLLoader.js:6](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Geometry/ModelLoaders/GMLLoader.js#L6)

#### Returns

`GMLLoader`

## Properties

### MAGIC

> `static` **MAGIC**: `string` = `"GML1"`

Defined in: [src/3D/Geometry/ModelLoaders/GMLLoader.js:9](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Geometry/ModelLoaders/GMLLoader.js#L9)

***

### VERSION

> `static` **VERSION**: `number` = `1`

Defined in: [src/3D/Geometry/ModelLoaders/GMLLoader.js:10](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Geometry/ModelLoaders/GMLLoader.js#L10)

## Methods

### createGroup()

> `static` **createGroup**(`gameLib`, `scene`, `model`): [`Group`](../../../../Group/classes/Group.md)

Defined in: [src/3D/Geometry/ModelLoaders/GMLLoader.js:22](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Geometry/ModelLoaders/GMLLoader.js#L22)

#### Parameters

##### gameLib

`any`

##### scene

`any`

##### model

`any`

#### Returns

[`Group`](../../../../Group/classes/Group.md)

***

### load()

> `static` **load**(`url`, `options?`): `Promise`\<[`Group`](../../../../Group/classes/Group.md) \| \{ `format`: `string`; `meshes`: `object`[]; `version`: `number`; \}\>

Defined in: [src/3D/Geometry/ModelLoaders/GMLLoader.js:11](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Geometry/ModelLoaders/GMLLoader.js#L11)

#### Parameters

##### url

`any`

##### options?

\{ \}

#### Returns

`Promise`\<[`Group`](../../../../Group/classes/Group.md) \| \{ `format`: `string`; `meshes`: `object`[]; `version`: `number`; \}\>

***

### parse()

> `static` **parse**(`input`, `gameLib`, `scene`): [`Group`](../../../../Group/classes/Group.md) \| \{ `format`: `string`; `meshes`: `object`[]; `version`: `number`; \}

Defined in: [src/3D/Geometry/ModelLoaders/GMLLoader.js:49](https://github.com/cjCoding-git/GameLib/blob/294c844fca85e7316e56841547450fff188e51f9/src/3D/Geometry/ModelLoaders/GMLLoader.js#L49)

#### Parameters

##### input

`any`

##### gameLib

`any`

##### scene

`any`

#### Returns

[`Group`](../../../../Group/classes/Group.md) \| \{ `format`: `string`; `meshes`: `object`[]; `version`: `number`; \}
