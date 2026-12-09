[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [2D/GameLib](../README.md) / GameLib

# Class: GameLib

Defined in: [src/2D/GameLib.js:10](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L10)

## Extends

- `GameLibBase`

## Constructors

### Constructor

> **new GameLib**(`renderCanvas`, `renderCtx`, `viewportCanvas`, `viewportCtx`, `options`): `GameLib`

Defined in: [src/2D/GameLib.js:11](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L11)

#### Parameters

##### renderCanvas

`any`

##### renderCtx

`any`

##### viewportCanvas

`any`

##### viewportCtx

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

Defined in: [src/2D/GameLib.js:41](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L41)

***

### clearColor

> **clearColor**: `string` \| `undefined`

Defined in: [src/2D/GameLib.js:19](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L19)

***

### fps

> **fps**: `number` \| `undefined`

Defined in: [src/2D/GameLib.js:38](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L38)

***

### fullscreenManager

> **fullscreenManager**: [`FullscreenManager`](../../../Core/FullscreenManager/classes/FullscreenManager.md) \| `undefined`

Defined in: [src/2D/GameLib.js:34](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L34)

***

### inputManager

> **inputManager**: [`InputManager`](../../../Core/InputManager/classes/InputManager.md) \| `undefined`

Defined in: [src/2D/GameLib.js:31](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L31)

***

### oncontextmenu

> **oncontextmenu**: `any`

Defined in: [src/2D/GameLib.js:30](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L30)

***

### physics

> **physics**: [`World`](../../Physics/World/classes/World.md) \| `undefined`

Defined in: [src/2D/GameLib.js:39](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L39)

***

### physicsWorld

> **physicsWorld**: [`World`](../../Physics/World/classes/World.md) \| `undefined`

Defined in: [src/2D/GameLib.js:40](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L40)

## Accessors

### canvas

#### Get Signature

> **get** **canvas**(): `any`

Defined in: [src/2D/GameLib.js:134](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L134)

##### Returns

`any`

***

### ctx

#### Get Signature

> **get** **ctx**(): `any`

Defined in: [src/2D/GameLib.js:137](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L137)

##### Returns

`any`

***

### renderables

#### Get Signature

> **get** **renderables**(): `any`[] \| `undefined`

Defined in: [src/2D/GameLib.js:131](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L131)

##### Returns

`any`[] \| `undefined`

***

### sprites

#### Get Signature

> **get** **sprites**(): `any`[] \| `undefined`

Defined in: [src/2D/GameLib.js:128](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L128)

##### Returns

`any`[] \| `undefined`

***

### viewportCanvas

#### Get Signature

> **get** **viewportCanvas**(): `any`

Defined in: [src/2D/GameLib.js:140](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L140)

##### Returns

`any`

***

### viewportCtx

#### Get Signature

> **get** **viewportCtx**(): `any`

Defined in: [src/2D/GameLib.js:143](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L143)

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

### addRenderable()

> **addRenderable**(`renderable`): `void`

Defined in: [src/2D/GameLib.js:121](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L121)

#### Parameters

##### renderable

`any`

#### Returns

`void`

***

### addSprite()

> **addSprite**(`sprite`): `void`

Defined in: [src/2D/GameLib.js:186](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L186)

#### Parameters

##### sprite

`any`

#### Returns

`void`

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

### checkButtons()

> **checkButtons**(`evt`): `void`

Defined in: [src/2D/GameLib.js:85](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L85)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### clearCanvas()

> **clearCanvas**(`clearViewport?`): `void`

Defined in: [src/2D/GameLib.js:193](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L193)

#### Parameters

##### clearViewport?

`boolean` = `true`

#### Returns

`void`

***

### clearRenderablesOfType()

> **clearRenderablesOfType**(`renderableClass`): `void`

Defined in: [src/2D/GameLib.js:183](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L183)

#### Parameters

##### renderableClass

`any`

#### Returns

`void`

***

### contextMenu()

> **contextMenu**(`evt`): `void`

Defined in: [src/2D/GameLib.js:56](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L56)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### draw()

> **draw**(): `void`

Defined in: [src/2D/GameLib.js:257](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L257)

#### Returns

`void`

***

### drawGrid()

> **drawGrid**(`size`, `color`): `void`

Defined in: [src/2D/GameLib.js:240](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L240)

#### Parameters

##### size

`any`

##### color

`any`

#### Returns

`void`

***

### fillWindow()

> **fillWindow**(): `void`

Defined in: [src/2D/GameLib.js:333](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L333)

#### Returns

`void`

***

### getRenderablesOfType()

> **getRenderablesOfType**(`renderableClass`): `any`[]

Defined in: [src/2D/GameLib.js:180](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L180)

#### Parameters

##### renderableClass

`any`

#### Returns

`any`[]

***

### getScene()

> **getScene**(): `string` \| `undefined`

Defined in: [src/2D/GameLib.js:107](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L107)

#### Returns

`string` \| `undefined`

***

### getSpritesOfType()

> **getSpritesOfType**(`spriteClass`): `any`[]

Defined in: [src/2D/GameLib.js:177](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L177)

#### Parameters

##### spriteClass

`any`

#### Returns

`any`[]

***

### hoverButtons()

> **hoverButtons**(`evt`): `void`

Defined in: [src/2D/GameLib.js:66](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L66)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### listen()

> **listen**(`type`, `callback`): `void`

Defined in: [src/2D/GameLib.js:311](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L311)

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

Defined in: [src/2D/GameLib.js:204](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L204)

#### Returns

`void`

***

### moveViewport()

> **moveViewport**(`dx`, `dy`): `void`

Defined in: [src/2D/GameLib.js:146](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L146)

#### Parameters

##### dx

`any`

##### dy

`any`

#### Returns

`void`

***

### moveViewportTo()

> **moveViewportTo**(`x`, `y`): `void`

Defined in: [src/2D/GameLib.js:149](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L149)

#### Parameters

##### x

`any`

##### y

`any`

#### Returns

`void`

***

### moveViewportToSprite()

> **moveViewportToSprite**(`sprite`): `void`

Defined in: [src/2D/GameLib.js:152](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L152)

#### Parameters

##### sprite

`any`

#### Returns

`void`

***

### normalizeSpeed()

> **normalizeSpeed**(`speed`, `expectedFramerate?`): `number`

Defined in: [src/2D/GameLib.js:52](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L52)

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

Defined in: [src/2D/GameLib.js:305](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L305)

#### Returns

`void`

***

### renderBackground()

> **renderBackground**(): `void`

Defined in: [src/2D/GameLib.js:234](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L234)

#### Returns

`void`

***

### renderViewport()

> **renderViewport**(): `void`

Defined in: [src/2D/GameLib.js:173](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L173)

#### Returns

`void`

***

### resizeToWindow()

> **resizeToWindow**(): `void`

Defined in: [src/2D/GameLib.js:324](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L324)

#### Returns

`void`

***

### resizeViewPort()

> **resizeViewPort**(`size`): `void`

Defined in: [src/2D/GameLib.js:201](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L201)

#### Parameters

##### size

`any`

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

### setBackground()

> **setBackground**(`image`, `scene`, `repeat?`): `void`

Defined in: [src/2D/GameLib.js:228](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L228)

#### Parameters

##### image

`any`

##### scene

`any`

##### repeat?

`string` = `"repeat"`

#### Returns

`void`

***

### setClearColor()

> **setClearColor**(`color`): `void`

Defined in: [src/2D/GameLib.js:231](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L231)

#### Parameters

##### color

`any`

#### Returns

`void`

***

### setLoadingScreen()

> **setLoadingScreen**(`config`): `void`

Defined in: [src/2D/GameLib.js:308](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L308)

#### Parameters

##### config

`any`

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

Defined in: [src/2D/GameLib.js:102](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L102)

#### Parameters

##### scene

`any`

#### Returns

`void`

***

### stopLoading()

> **stopLoading**(): `void`

Defined in: [src/2D/GameLib.js:210](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L210)

#### Returns

`void`

***

### update()

> **update**(): `void`

Defined in: [src/2D/GameLib.js:214](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L214)

#### Returns

`void`

***

### updateFPS()

> **updateFPS**(): `void`

Defined in: [src/2D/GameLib.js:46](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L46)

#### Returns

`void`

***

### cursor()

> `static` **cursor**(`cursorType`): `void`

Defined in: [src/2D/GameLib.js:63](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L63)

#### Parameters

##### cursorType

`any`

#### Returns

`void`

***

### getContext()

> `static` **getContext**(`canvas`): `any`

Defined in: [src/2D/GameLib.js:110](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L110)

#### Parameters

##### canvas

`any`

#### Returns

`any`

***

### spriteImage()

> `static` **spriteImage**(`sprite`, `url`): `any`

Defined in: [src/2D/GameLib.js:115](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/2D/GameLib.js#L115)

#### Parameters

##### sprite

`any`

##### url

`any`

#### Returns

`any`
