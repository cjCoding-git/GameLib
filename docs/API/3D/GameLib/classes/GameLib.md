[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [3D/GameLib](../README.md) / GameLib

# Class: GameLib

Defined in: [src/3D/GameLib.js:8](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L8)

## Extends

- `GameLibBase`

## Constructors

### Constructor

> **new GameLib**(`renderCanvas`, `renderCtx`, `options`): `GameLib`

Defined in: [src/3D/GameLib.js:9](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L9)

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

Defined in: [src/3D/GameLib.js:37](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L37)

***

### fps

> **fps**: `number` \| `undefined`

Defined in: [src/3D/GameLib.js:34](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L34)

***

### fullscreenManager

> **fullscreenManager**: [`FullscreenManager`](../../../Core/FullscreenManager/classes/FullscreenManager.md) \| `undefined`

Defined in: [src/3D/GameLib.js:39](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L39)

***

### inputManager

> **inputManager**: [`InputManager`](../../../Core/InputManager/classes/InputManager.md) \| `undefined`

Defined in: [src/3D/GameLib.js:38](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L38)

***

### physics

> **physics**: [`World`](../../Physics/World/classes/World.md) \| `undefined`

Defined in: [src/3D/GameLib.js:35](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L35)

***

### physicsWorld

> **physicsWorld**: [`World`](../../Physics/World/classes/World.md) \| `undefined`

Defined in: [src/3D/GameLib.js:36](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L36)

## Accessors

### options

#### Get Signature

> **get** **options**(): `any`

Defined in: [src/3D/GameLib.js:102](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L102)

##### Returns

`any`

***

### webgl

#### Get Signature

> **get** **webgl**(): `any`

Defined in: [src/3D/GameLib.js:99](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L99)

##### Returns

`any`

## Methods

### addHook()

> **addHook**(`event`, `hook`): `void`

Defined in: [src/Core/GameLibBase.js:13](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/GameLibBase.js#L13)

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

Defined in: [src/3D/GameLib.js:174](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L174)

#### Parameters

##### object

`any`

#### Returns

`any`

***

### addUIObject()

> **addUIObject**(`object`): `any`

Defined in: [src/3D/GameLib.js:245](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L245)

#### Parameters

##### object

`any`

#### Returns

`any`

***

### callHook()

> **callHook**(`type`): `void`

Defined in: [src/Core/GameLibBase.js:19](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/GameLibBase.js#L19)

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

Defined in: [src/3D/GameLib.js:215](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L215)

#### Returns

`void`

***

### compileShader()

> **compileShader**(`type`, `source`): `any`

Defined in: [src/3D/GameLib.js:115](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L115)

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

Defined in: [src/3D/GameLib.js:134](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L134)

#### Parameters

##### shaders

...`any`[]

#### Returns

`any`

***

### disableFog()

> **disableFog**(): `GameLib`

Defined in: [src/3D/GameLib.js:81](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L81)

#### Returns

`GameLib`

***

### draw()

> **draw**(): `void`

Defined in: [src/3D/GameLib.js:224](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L224)

#### Returns

`void`

***

### enableFog()

> **enableFog**(`fogOrMode`, `options?`): `any`

Defined in: [src/3D/GameLib.js:76](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L76)

#### Parameters

##### fogOrMode

`any`

##### options?

\{ \}

#### Returns

`any`

***

### fillWindow()

> **fillWindow**(): `void`

Defined in: [src/3D/GameLib.js:293](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L293)

#### Returns

`void`

***

### getAttributeLocation()

> **getAttributeLocation**(`program`, `name`, `forceMode?`): `any`

Defined in: [src/3D/GameLib.js:154](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L154)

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

Defined in: [src/3D/GameLib.js:108](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L108)

#### Returns

`number`[] \| `undefined`

***

### getFog()

> **getFog**(): `any`

Defined in: [src/3D/GameLib.js:73](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L73)

#### Returns

`any`

***

### getLights()

> **getLights**(`scene`): `any`[]

Defined in: [src/3D/GameLib.js:297](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L297)

#### Parameters

##### scene

`any`

#### Returns

`any`[]

***

### getObjects()

> **getObjects**(): `any`[] \| `undefined`

Defined in: [src/3D/GameLib.js:184](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L184)

#### Returns

`any`[] \| `undefined`

***

### getOpaqueClearColor()

> **getOpaqueClearColor**(): `number`[]

Defined in: [src/3D/GameLib.js:111](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L111)

#### Returns

`number`[]

***

### getSkybox()

> **getSkybox**(): `any`

Defined in: [src/3D/GameLib.js:85](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L85)

#### Returns

`any`

***

### getUIObjects()

> **getUIObjects**(): `any`[]

Defined in: [src/3D/GameLib.js:248](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L248)

#### Returns

`any`[]

***

### listen()

> **listen**(`type`, `callback`): `void`

Defined in: [src/3D/GameLib.js:271](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L271)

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

Defined in: [src/3D/GameLib.js:254](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L254)

#### Returns

`void`

***

### normalizeSpeed()

> **normalizeSpeed**(`speed`, `expectedFramerate?`): `number`

Defined in: [src/3D/GameLib.js:54](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L54)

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

Defined in: [src/3D/GameLib.js:260](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L260)

#### Returns

`void`

***

### removeObject()

> **removeObject**(`data`): `void`

Defined in: [src/3D/GameLib.js:187](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L187)

#### Parameters

##### data

`any`

#### Returns

`void`

***

### removeUIObject()

> **removeUIObject**(`id`): `void`

Defined in: [src/3D/GameLib.js:251](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L251)

#### Parameters

##### id

`any`

#### Returns

`void`

***

### resizeToWindow()

> **resizeToWindow**(): `void`

Defined in: [src/3D/GameLib.js:284](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L284)

#### Returns

`void`

***

### setActive()

> **setActive**(`active`): `void`

Defined in: [src/Core/GameLibBase.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/GameLibBase.js#L7)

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

Defined in: [src/3D/GameLib.js:150](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L150)

#### Parameters

##### camera

`any`

#### Returns

`void`

***

### setClearColor()

> **setClearColor**(`color`): `void`

Defined in: [src/3D/GameLib.js:105](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L105)

#### Parameters

##### color

`any`

#### Returns

`void`

***

### setFog()

> **setFog**(`fogOrMode`, `options?`): `any`

Defined in: [src/3D/GameLib.js:61](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L61)

#### Parameters

##### fogOrMode

`any`

##### options?

\{ \}

#### Returns

`any`

***

### setLoadingConfig()

> **setLoadingConfig**(`config`): `void`

Defined in: [src/3D/GameLib.js:88](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L88)

#### Parameters

##### config

`any`

#### Returns

`void`

***

### setProgramAttribute()

> **setProgramAttribute**(`program`, `name`, `buffer`, `num`, `type`, `normalize?`, `stride?`, `offset?`, `forceMode?`): `void`

Defined in: [src/3D/GameLib.js:164](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L164)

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

Defined in: [src/Core/GameLibBase.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/Core/GameLibBase.js#L10)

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

Defined in: [src/3D/GameLib.js:267](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L267)

#### Parameters

##### scene

`any`

#### Returns

`void`

***

### setSkybox()

> **setSkybox**(`skybox`): `void`

Defined in: [src/3D/GameLib.js:58](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L58)

#### Parameters

##### skybox

`any`

#### Returns

`void`

***

### stopLoading()

> **stopLoading**(): `void`

Defined in: [src/3D/GameLib.js:263](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L263)

#### Returns

`void`

***

### update()

> **update**(): `void`

Defined in: [src/3D/GameLib.js:194](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L194)

#### Returns

`void`

***

### updateFPS()

> **updateFPS**(): `void`

Defined in: [src/3D/GameLib.js:45](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L45)

#### Returns

`void`

***

### useProgram()

> **useProgram**(`program`): `void`

Defined in: [src/3D/GameLib.js:146](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L146)

#### Parameters

##### program

`any`

#### Returns

`void`

***

### getContext()

> `static` **getContext**(`canvas`, `webgl2?`): `any`

Defined in: [src/3D/GameLib.js:92](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/GameLib.js#L92)

#### Parameters

##### canvas

`any`

##### webgl2?

`boolean` = `true`

#### Returns

`any`
