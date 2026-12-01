[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [3D/ShaderFactory](../README.md) / ShaderFactory

# Class: ShaderFactory

Defined in: [src/3D/ShaderFactory/index.js:9](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/ShaderFactory/index.js#L9)

## Constructors

### Constructor

> **new ShaderFactory**(): `ShaderFactory`

Defined in: [src/3D/ShaderFactory/index.js:10](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/ShaderFactory/index.js#L10)

#### Returns

`ShaderFactory`

## Properties

### FunctionParam

> `static` **FunctionParam**: *typeof* [`FunctionParam`](../FunctionParam/classes/FunctionParam.md)

Defined in: [src/3D/ShaderFactory/index.js:15](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/ShaderFactory/index.js#L15)

***

### Modifiers

> `static` **Modifiers**: *typeof* [`Modifiers`](../Modifiers/classes/Modifiers.md)

Defined in: [src/3D/ShaderFactory/index.js:14](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/ShaderFactory/index.js#L14)

***

### Node

> `static` **Node**: *typeof* [`Node`](../Node/classes/Node.md)

Defined in: [src/3D/ShaderFactory/index.js:13](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/ShaderFactory/index.js#L13)

***

### NodeTypes

> `static` **NodeTypes**: *typeof* [`NodeTypes`](../NodeTypes/NodeTypes/classes/NodeTypes.md)

Defined in: [src/3D/ShaderFactory/index.js:18](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/ShaderFactory/index.js#L18)

***

### PrecisionTypes

> `static` **PrecisionTypes**: `object`

Defined in: [src/3D/ShaderFactory/index.js:17](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/ShaderFactory/index.js#L17)

#### HIGH

> **HIGH**: `string` = `"highp"`

#### LOW

> **LOW**: `string` = `"lowp"`

#### MEDIUM

> **MEDIUM**: `string` = `"mediump"`

***

### Program

> `static` **Program**: *typeof* [`Program`](../Program/classes/Program.md)

Defined in: [src/3D/ShaderFactory/index.js:19](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/ShaderFactory/index.js#L19)

***

### VariableTypes

> `static` **VariableTypes**: `object`

Defined in: [src/3D/ShaderFactory/index.js:16](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/ShaderFactory/index.js#L16)

#### BOOL

> **BOOL**: `string` = `"bool"`

#### DOUBLE

> **DOUBLE**: `string` = `"double"`

#### FLOAT

> **FLOAT**: `string` = `"float"`

#### INT

> **INT**: `string` = `"int"`

#### MATRIX

> **MATRIX**: `object`

##### MATRIX.2

> **2**: `string` = `"mat2"`

##### MATRIX.3

> **3**: `string` = `"mat3"`

##### MATRIX.4

> **4**: `string` = `"mat4"`

##### MATRIX.custom

> **custom**: (`rows`, `cols`) => `string`

###### Parameters

###### rows

`any`

###### cols

`any`

###### Returns

`string`

#### SAMPLER

> **SAMPLER**: `object`

##### SAMPLER.2D

> **2D**: `string` = `"sampler2D"`

#### UINT

> **UINT**: `string` = `"uint"`

#### VECTOR

> **VECTOR**: `object`

##### VECTOR.BOOL

> **BOOL**: `object`

##### VECTOR.BOOL.2

> **2**: `string` = `"bvec2"`

##### VECTOR.BOOL.3

> **3**: `string` = `"bvec3"`

##### VECTOR.BOOL.4

> **4**: `string` = `"bvec4"`

##### VECTOR.DOUBLE

> **DOUBLE**: `object`

##### VECTOR.DOUBLE.2

> **2**: `string` = `"dvec2"`

##### VECTOR.DOUBLE.3

> **3**: `string` = `"dvec3"`

##### VECTOR.DOUBLE.4

> **4**: `string` = `"dvec4"`

##### VECTOR.FLOAT

> **FLOAT**: `object`

##### VECTOR.FLOAT.2

> **2**: `string` = `"vec2"`

##### VECTOR.FLOAT.3

> **3**: `string` = `"vec3"`

##### VECTOR.FLOAT.4

> **4**: `string` = `"vec4"`

##### VECTOR.INT

> **INT**: `object`

##### VECTOR.INT.2

> **2**: `string` = `"ivec2"`

##### VECTOR.INT.3

> **3**: `string` = `"ivec3"`

##### VECTOR.INT.4

> **4**: `string` = `"ivec4"`

##### VECTOR.UINT

> **UINT**: `object`

##### VECTOR.UINT.2

> **2**: `string` = `"uvec2"`

##### VECTOR.UINT.3

> **3**: `string` = `"uvec3"`

##### VECTOR.UINT.4

> **4**: `string` = `"uvec4"`

#### VOID

> **VOID**: `string` = `"void"`

## Methods

### compileFactory()

> `static` **compileFactory**(`shaderFactoryProgram`): `string`

Defined in: [src/3D/ShaderFactory/index.js:20](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/3D/ShaderFactory/index.js#L20)

#### Parameters

##### shaderFactoryProgram

`any`

#### Returns

`string`
