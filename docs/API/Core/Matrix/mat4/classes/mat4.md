[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [Core/Matrix/mat4](../README.md) / mat4

# Class: mat4

Defined in: [src/Core/Matrix/mat4.js:2](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L2)

## Constructors

### Constructor

> **new mat4**(): `mat4`

#### Returns

`mat4`

## Properties

### EPSILON

> `static` **EPSILON**: `number` = `1e-6`

Defined in: [src/Core/Matrix/mat4.js:6](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L6)

## Methods

### varructor()

> **varructor**(): `void`

Defined in: [src/Core/Matrix/mat4.js:3](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L3)

#### Returns

`void`

***

### blank()

> `static` **blank**(): `Float32Array`\<`ArrayBuffer`\>

Defined in: [src/Core/Matrix/mat4.js:7](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L7)

#### Returns

`Float32Array`\<`ArrayBuffer`\>

***

### create()

> `static` **create**(`out?`): `Float32Array`\<`ArrayBuffer`\>

Defined in: [src/Core/Matrix/mat4.js:10](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L10)

#### Parameters

##### out?

`Float32Array`\<`ArrayBuffer`\> = `...`

#### Returns

`Float32Array`\<`ArrayBuffer`\>

***

### invert()

> `static` **invert**(`out`, `a`): `any`

Defined in: [src/Core/Matrix/mat4.js:120](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L120)

#### Parameters

##### out

`any`

##### a

`any`

#### Returns

`any`

***

### multiply()

> `static` **multiply**(`out`, `a`, `b`): `any`

Defined in: [src/Core/Matrix/mat4.js:17](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L17)

#### Parameters

##### out

`any`

##### a

`any`

##### b

`any`

#### Returns

`any`

***

### perspective()

> `static` **perspective**(`out`, `fovy`, `aspect`, `near`, `far`): `any`

Defined in: [src/Core/Matrix/mat4.js:158](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L158)

#### Parameters

##### out

`any`

##### fovy

`any`

##### aspect

`any`

##### near

`any`

##### far

`any`

#### Returns

`any`

***

### rotateX()

> `static` **rotateX**(`out`, `a`, `rad`): `any`

Defined in: [src/Core/Matrix/mat4.js:42](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L42)

#### Parameters

##### out

`any`

##### a

`any`

##### rad

`any`

#### Returns

`any`

***

### rotateY()

> `static` **rotateY**(`out`, `a`, `rad`): `any`

Defined in: [src/Core/Matrix/mat4.js:61](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L61)

#### Parameters

##### out

`any`

##### a

`any`

##### rad

`any`

#### Returns

`any`

***

### rotateZ()

> `static` **rotateZ**(`out`, `a`, `rad`): `any`

Defined in: [src/Core/Matrix/mat4.js:80](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L80)

#### Parameters

##### out

`any`

##### a

`any`

##### rad

`any`

#### Returns

`any`

***

### scale()

> `static` **scale**(`out`, `a`, `v`): `any`

Defined in: [src/Core/Matrix/mat4.js:99](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L99)

#### Parameters

##### out

`any`

##### a

`any`

##### v

`any`

#### Returns

`any`

***

### translate()

> `static` **translate**(`out`, `a`, `v`): `any`

Defined in: [src/Core/Matrix/mat4.js:31](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L31)

#### Parameters

##### out

`any`

##### a

`any`

##### v

`any`

#### Returns

`any`

***

### transpose()

> `static` **transpose**(`out`, `a`): `any`

Defined in: [src/Core/Matrix/mat4.js:111](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/Matrix/mat4.js#L111)

#### Parameters

##### out

`any`

##### a

`any`

#### Returns

`any`
