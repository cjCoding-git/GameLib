[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [3D/GameLib](../README.md) / GameLib

# Class: GameLib

Defined in: [src/3D/GameLib.js:8](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L8)

## Extends

- `GameLibBase`

## Constructors

### Constructor

> **new GameLib**(`renderCanvas`, `renderCtx`, `options`): `GameLib`

Defined in: [src/3D/GameLib.js:9](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L9)

#### Parameters

##### renderCanvas

`any`

##### renderCtx

`any`

##### options

`any`

#### Returns

`GameLib`

#### Overrides

`GameLibCore.GameLibBase.constructor`

## Properties

### analytics

> **analytics**: `Analytics` \| `undefined`

Defined in: [src/3D/GameLib.js:36](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L36)

***

### fps

> **fps**: `number` \| `undefined`

Defined in: [src/3D/GameLib.js:33](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L33)

***

### physics

> **physics**: [`World`](../../Physics/World/classes/World.md) \| `undefined`

Defined in: [src/3D/GameLib.js:34](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L34)

***

### physicsWorld

> **physicsWorld**: [`World`](../../Physics/World/classes/World.md) \| `undefined`

Defined in: [src/3D/GameLib.js:35](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L35)

## Accessors

### options

#### Get Signature

> **get** **options**(): `any`

Defined in: [src/3D/GameLib.js:75](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L75)

##### Returns

`any`

***

### webgl

#### Get Signature

> **get** **webgl**(): `any`

Defined in: [src/3D/GameLib.js:72](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L72)

##### Returns

`any`

## Methods

### addHook()

> **addHook**(`event`, `hook`): `void`

Defined in: [src/Core/GameLibBase.js:13](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/GameLibBase.js#L13)

#### Parameters

##### event

`any`

##### hook

`any`

#### Returns

`void`

#### Inherited from

`GameLibCore.GameLibBase.addHook`

***

### addObject()

> **addObject**(`object`): `any`

Defined in: [src/3D/GameLib.js:146](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L146)

#### Parameters

##### object

`any`

#### Returns

`any`

***

### addUIObject()

> **addUIObject**(`object`): `any`

Defined in: [src/3D/GameLib.js:199](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L199)

#### Parameters

##### object

`any`

#### Returns

`any`

***

### callHook()

> **callHook**(`type`): `void`

Defined in: [src/Core/GameLibBase.js:19](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/GameLibBase.js#L19)

#### Parameters

##### type

`any`

#### Returns

`void`

#### Inherited from

`GameLibCore.GameLibBase.callHook`

***

### clearCanvas()

> **clearCanvas**(): `void`

Defined in: [src/3D/GameLib.js:174](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L174)

#### Returns

`void`

***

### compileShader()

> **compileShader**(`type`, `source`): `any`

Defined in: [src/3D/GameLib.js:88](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L88)

#### Parameters

##### type

`any`

##### source

`any`

#### Returns

`any`

***

### createProgram()

> **createProgram**(...`shaders`): `any`

Defined in: [src/3D/GameLib.js:107](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L107)

#### Parameters

##### shaders

...`any`[]

#### Returns

`any`

***

### draw()

> **draw**(): `void`

Defined in: [src/3D/GameLib.js:183](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L183)

#### Returns

`void`

***

### fillWindow()

> **fillWindow**(): `void`

Defined in: [src/3D/GameLib.js:247](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L247)

#### Returns

`void`

***

### getAttributeLocation()

> **getAttributeLocation**(`program`, `name`, `forceMode?`): `any`

Defined in: [src/3D/GameLib.js:126](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L126)

#### Parameters

##### program

`any`

##### name

`any`

##### forceMode?

`null` = `null`

#### Returns

`any`

***

### getClearColor()

> **getClearColor**(): `number`[] \| `undefined`

Defined in: [src/3D/GameLib.js:81](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L81)

#### Returns

`number`[] \| `undefined`

***

### getLights()

> **getLights**(`scene`): `any`[]

Defined in: [src/3D/GameLib.js:251](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L251)

#### Parameters

##### scene

`any`

#### Returns

`any`[]

***

### getObjects()

> **getObjects**(): `any`[] \| `undefined`

Defined in: [src/3D/GameLib.js:156](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L156)

#### Returns

`any`[] \| `undefined`

***

### getOpaqueClearColor()

> **getOpaqueClearColor**(): `number`[]

Defined in: [src/3D/GameLib.js:84](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L84)

#### Returns

`number`[]

***

### getSkybox()

> **getSkybox**(): `any`

Defined in: [src/3D/GameLib.js:58](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L58)

#### Returns

`any`

***

### getUIObjects()

> **getUIObjects**(): `any`[]

Defined in: [src/3D/GameLib.js:202](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L202)

#### Returns

`any`[]

***

### listen()

> **listen**(`type`, `callback`): `void`

Defined in: [src/3D/GameLib.js:225](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L225)

#### Parameters

##### type

`any`

##### callback

`any`

#### Returns

`void`

***

### mainloop()

> **mainloop**(): `void`

Defined in: [src/3D/GameLib.js:208](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L208)

#### Returns

`void`

***

### normalizeSpeed()

> **normalizeSpeed**(`speed`, `expectedFramerate?`): `number`

Defined in: [src/3D/GameLib.js:51](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L51)

#### Parameters

##### speed

`any`

##### expectedFramerate?

`number` = `60`

#### Returns

`number`

***

### registerMainloop()

> **registerMainloop**(): `void`

Defined in: [src/3D/GameLib.js:214](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L214)

#### Returns

`void`

***

### removeObject()

> **removeObject**(`id`): `void`

Defined in: [src/3D/GameLib.js:159](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L159)

#### Parameters

##### id

`any`

#### Returns

`void`

***

### removeUIObject()

> **removeUIObject**(`id`): `void`

Defined in: [src/3D/GameLib.js:205](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L205)

#### Parameters

##### id

`any`

#### Returns

`void`

***

### resizeToWindow()

> **resizeToWindow**(): `void`

Defined in: [src/3D/GameLib.js:238](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L238)

#### Returns

`void`

***

### setActive()

> **setActive**(`active`): `void`

Defined in: [src/Core/GameLibBase.js:7](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/GameLibBase.js#L7)

#### Parameters

##### active

`any`

#### Returns

`void`

#### Inherited from

`GameLibCore.GameLibBase.setActive`

***

### setCamera()

> **setCamera**(`camera`): `void`

Defined in: [src/3D/GameLib.js:123](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L123)

#### Parameters

##### camera

`any`

#### Returns

`void`

***

### setClearColor()

> **setClearColor**(`color`): `void`

Defined in: [src/3D/GameLib.js:78](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L78)

#### Parameters

##### color

`any`

#### Returns

`void`

***

### setLoadingConfig()

> **setLoadingConfig**(`config`): `void`

Defined in: [src/3D/GameLib.js:61](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L61)

#### Parameters

##### config

`any`

#### Returns

`void`

***

### setProgramAttribute()

> **setProgramAttribute**(`program`, `name`, `buffer`, `num`, `type`, `normalize?`, `stride?`, `offset?`, `forceMode?`): `void`

Defined in: [src/3D/GameLib.js:136](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L136)

#### Parameters

##### program

`any`

##### name

`any`

##### buffer

`any`

##### num

`any`

##### type

`any`

##### normalize?

`boolean` = `false`

##### stride?

`number` = `0`

##### offset?

`number` = `0`

##### forceMode?

`null` = `null`

#### Returns

`void`

***

### setRendering()

> **setRendering**(`rendering`): `void`

Defined in: [src/Core/GameLibBase.js:10](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/Core/GameLibBase.js#L10)

#### Parameters

##### rendering

`any`

#### Returns

`void`

#### Inherited from

`GameLibCore.GameLibBase.setRendering`

***

### setScene()

> **setScene**(`scene`): `void`

Defined in: [src/3D/GameLib.js:221](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L221)

#### Parameters

##### scene

`any`

#### Returns

`void`

***

### setSkybox()

> **setSkybox**(`skybox`): `void`

Defined in: [src/3D/GameLib.js:55](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L55)

#### Parameters

##### skybox

`any`

#### Returns

`void`

***

### stopLoading()

> **stopLoading**(): `void`

Defined in: [src/3D/GameLib.js:217](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L217)

#### Returns

`void`

***

### update()

> **update**(): `void`

Defined in: [src/3D/GameLib.js:162](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L162)

#### Returns

`void`

***

### updateFPS()

> **updateFPS**(): `void`

Defined in: [src/3D/GameLib.js:42](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L42)

#### Returns

`void`

***

### useProgram()

> **useProgram**(`program`): `void`

Defined in: [src/3D/GameLib.js:119](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L119)

#### Parameters

##### program

`any`

#### Returns

`void`

***

### getContext()

> `static` **getContext**(`canvas`, `webgl2?`): `any`

Defined in: [src/3D/GameLib.js:65](https://github.com/cjCoding-git/GameLib/blob/e68fd40d24322a7576ff6237325ece10e7f8ed76/src/3D/GameLib.js#L65)

#### Parameters

##### canvas

`any`

##### webgl2?

`boolean` = `true`

#### Returns

`any`
