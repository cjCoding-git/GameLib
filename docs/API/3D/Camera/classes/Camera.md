[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [3D/Camera](../README.md) / Camera

# Class: Camera

Defined in: [src/3D/Camera.js:5](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Camera.js#L5)

## Constructors

### Constructor

> **new Camera**(`fovDegrees?`, `near?`, `far?`): `Camera`

Defined in: [src/3D/Camera.js:6](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Camera.js#L6)

#### Parameters

##### fovDegrees?

`number` = `45`

##### near?

`number` = `0.1`

##### far?

`number` = `100.0`

#### Returns

`Camera`

## Properties

### far

> **far**: `number`

Defined in: [src/3D/Camera.js:10](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Camera.js#L10)

***

### fov

> **fov**: `number`

Defined in: [src/3D/Camera.js:8](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Camera.js#L8)

***

### near

> **near**: `number`

Defined in: [src/3D/Camera.js:9](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Camera.js#L9)

***

### transform

> **transform**: [`Transform`](../../Transform/classes/Transform.md)

Defined in: [src/3D/Camera.js:7](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Camera.js#L7)

## Methods

### getProjectionMatrix()

> **getProjectionMatrix**(`aspectRatio`): `Float32Array`\<`ArrayBuffer`\>

Defined in: [src/3D/Camera.js:12](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Camera.js#L12)

#### Parameters

##### aspectRatio

`any`

#### Returns

`Float32Array`\<`ArrayBuffer`\>

***

### getViewMatrix()

> **getViewMatrix**(): `Float32Array`\<`ArrayBuffer`\>

Defined in: [src/3D/Camera.js:17](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Camera.js#L17)

#### Returns

`Float32Array`\<`ArrayBuffer`\>

***

### move()

> **move**(`direction`, `speed?`, `deltaTime?`): `this`

Move in a camera-relative direction. Speed is measured in units per second.

Defined in: [src/3D/Camera.js:72](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/Camera.js#L72)

#### Parameters

##### direction

One of `"forward"`, `"backward"`, `"left"`, or `"right"`.

##### speed?

`number` = `1`

Movement speed in units per second.

##### deltaTime?

`number` = `1`

Elapsed time in seconds.

#### Returns

`this`
