[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [2D/GameLib](../README.md) / GameLib

# Class: GameLib

Defined in: [src/2D/GameLib.js:10](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L10)

## Extends

- [`GameLibBase`](../../../Core/classes/GameLibCore.md#gamelibbase)

## Constructors

### Constructor

> **new GameLib**(`renderCanvas`, `renderCtx`, `viewportCanvas`, `viewportCtx`): `GameLib`

Defined in: [src/2D/GameLib.js:11](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L11)

#### Parameters

##### renderCanvas

`any`

##### renderCtx

`any`

##### viewportCanvas

`any`

##### viewportCtx

`any`

#### Returns

`GameLib`

#### Overrides

`GameLibCore.GameLibBase.constructor`

## Properties

### \_active

> **\_active**: `boolean`

Defined in: [src/Core/GameLibBase.js:3](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/GameLibBase.js#L3)

#### Inherited from

[`GameLib`](../../../3D/GameLib/classes/GameLib.md).[`_active`](../../../3D/GameLib/classes/GameLib.md#_active)

***

### \_background

> **\_background**: \{ \} \| `undefined`

Defined in: [src/2D/GameLib.js:28](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L28)

***

### \_hooks

> **\_hooks**: `object`

Defined in: [src/Core/GameLibBase.js:5](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/GameLibBase.js#L5)

#### Inherited from

`GameLibCore.GameLibBase._hooks`

***

### \_lastTimestamp

> **\_lastTimestamp**: `number` \| `undefined`

Defined in: [src/2D/GameLib.js:36](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L36)

***

### \_listeners

> **\_listeners**: \{ \} \| `undefined`

Defined in: [src/2D/GameLib.js:35](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L35)

***

### \_loadingScreen

> **\_loadingScreen**: \{ `accentColor`: `string`; `background`: `string`; `font`: `string`; `logo`: `null`; `logoHeight`: `number`; `logoWidth`: `number`; `mutedTextColor`: `string`; `padding`: `number`; `progress`: `null`; `progressColor`: `string`; `progressHeight`: `number`; `progressTrackColor`: `string`; `progressWidth`: `number`; `status`: `string`; `textColor`: `string`; `title`: `string`; `titleFont`: `string`; \} \| `undefined`

Defined in: [src/2D/GameLib.js:29](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L29)

***

### \_renderables

> **\_renderables**: `any`[] \| `undefined`

Defined in: [src/2D/GameLib.js:27](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L27)

***

### \_renderCanvas

> **\_renderCanvas**: `any`

Defined in: [src/2D/GameLib.js:21](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L21)

***

### \_renderCtx

> **\_renderCtx**: `any`

Defined in: [src/2D/GameLib.js:22](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L22)

***

### \_renderCtxstrokeStyle

> **\_renderCtxstrokeStyle**: `any`

Defined in: [src/2D/GameLib.js:233](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L233)

***

### \_rendering

> **\_rendering**: `boolean`

Defined in: [src/Core/GameLibBase.js:4](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/GameLibBase.js#L4)

#### Inherited from

[`GameLib`](../../../3D/GameLib/classes/GameLib.md).[`_rendering`](../../../3D/GameLib/classes/GameLib.md#_rendering)

***

### \_scene

> **\_scene**: `string` \| `undefined`

Defined in: [src/2D/GameLib.js:17](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L17)

***

### \_sprites

> **\_sprites**: `any`[] \| `undefined`

Defined in: [src/2D/GameLib.js:18](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L18)

***

### \_viewport

> **\_viewport**: [`Box`](../../Box/classes/Box.md) \| `undefined`

Defined in: [src/2D/GameLib.js:26](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L26)

***

### \_viewportCanvas

> **\_viewportCanvas**: `any`

Defined in: [src/2D/GameLib.js:24](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L24)

***

### \_viewportCtx

> **\_viewportCtx**: `any`

Defined in: [src/2D/GameLib.js:25](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L25)

***

### clearColor

> **clearColor**: `string` \| `undefined`

Defined in: [src/2D/GameLib.js:19](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L19)

***

### fps

> **fps**: `number` \| `undefined`

Defined in: [src/2D/GameLib.js:37](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L37)

***

### inputManager

> **inputManager**: [`InputManager`](../../../Core/InputManager/classes/InputManager.md) \| `undefined`

Defined in: [src/2D/GameLib.js:31](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L31)

***

### oncontextmenu

> **oncontextmenu**: `any`

Defined in: [src/2D/GameLib.js:30](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L30)

## Accessors

### canvas

#### Get Signature

> **get** **canvas**(): `any`

Defined in: [src/2D/GameLib.js:129](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L129)

##### Returns

`any`

***

### ctx

#### Get Signature

> **get** **ctx**(): `any`

Defined in: [src/2D/GameLib.js:132](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L132)

##### Returns

`any`

***

### renderables

#### Get Signature

> **get** **renderables**(): `any`[] \| `undefined`

Defined in: [src/2D/GameLib.js:126](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L126)

##### Returns

`any`[] \| `undefined`

***

### sprites

#### Get Signature

> **get** **sprites**(): `any`[] \| `undefined`

Defined in: [src/2D/GameLib.js:123](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L123)

##### Returns

`any`[] \| `undefined`

***

### viewportCanvas

#### Get Signature

> **get** **viewportCanvas**(): `any`

Defined in: [src/2D/GameLib.js:135](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L135)

##### Returns

`any`

***

### viewportCtx

#### Get Signature

> **get** **viewportCtx**(): `any`

Defined in: [src/2D/GameLib.js:138](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L138)

##### Returns

`any`

## Methods

### \_fire()

> **\_fire**(`type`): `void`

Defined in: [src/2D/GameLib.js:307](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L307)

#### Parameters

##### type

`any`

#### Returns

`void`

***

### addHook()

> **addHook**(`event`, `hook`): `void`

Defined in: [src/Core/GameLibBase.js:13](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/GameLibBase.js#L13)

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

Defined in: [src/2D/GameLib.js:116](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L116)

#### Parameters

##### renderable

`any`

#### Returns

`void`

***

### addSprite()

> **addSprite**(`sprite`): `void`

Defined in: [src/2D/GameLib.js:181](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L181)

#### Parameters

##### sprite

`any`

#### Returns

`void`

***

### callHook()

> **callHook**(`type`): `void`

Defined in: [src/Core/GameLibBase.js:19](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/GameLibBase.js#L19)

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

Defined in: [src/2D/GameLib.js:81](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L81)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### clearCanvas()

> **clearCanvas**(`clearViewport?`): `void`

Defined in: [src/2D/GameLib.js:188](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L188)

#### Parameters

##### clearViewport?

`boolean` = `true`

#### Returns

`void`

***

### clearRenderablesOfType()

> **clearRenderablesOfType**(`renderableClass`): `void`

Defined in: [src/2D/GameLib.js:178](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L178)

#### Parameters

##### renderableClass

`any`

#### Returns

`void`

***

### contextMenu()

> **contextMenu**(`evt`): `void`

Defined in: [src/2D/GameLib.js:52](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L52)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### draw()

> **draw**(): `void`

Defined in: [src/2D/GameLib.js:249](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L249)

#### Returns

`void`

***

### drawGrid()

> **drawGrid**(`size`, `color`): `void`

Defined in: [src/2D/GameLib.js:232](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L232)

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

Defined in: [src/2D/GameLib.js:325](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L325)

#### Returns

`void`

***

### getRenderablesOfType()

> **getRenderablesOfType**(`renderableClass`): `any`[]

Defined in: [src/2D/GameLib.js:175](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L175)

#### Parameters

##### renderableClass

`any`

#### Returns

`any`[]

***

### getScene()

> **getScene**(): `string` \| `undefined`

Defined in: [src/2D/GameLib.js:102](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L102)

#### Returns

`string` \| `undefined`

***

### getSpritesOfType()

> **getSpritesOfType**(`spriteClass`): `any`[]

Defined in: [src/2D/GameLib.js:172](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L172)

#### Parameters

##### spriteClass

`any`

#### Returns

`any`[]

***

### hoverButtons()

> **hoverButtons**(`evt`): `void`

Defined in: [src/2D/GameLib.js:62](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L62)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### listen()

> **listen**(`type`, `callback`): `void`

Defined in: [src/2D/GameLib.js:303](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L303)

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

Defined in: [src/2D/GameLib.js:199](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L199)

#### Returns

`void`

***

### moveViewport()

> **moveViewport**(`dx`, `dy`): `void`

Defined in: [src/2D/GameLib.js:141](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L141)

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

Defined in: [src/2D/GameLib.js:144](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L144)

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

Defined in: [src/2D/GameLib.js:147](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L147)

#### Parameters

##### sprite

`any`

#### Returns

`void`

***

### normalizeSpeed()

> **normalizeSpeed**(`speed`, `expectedFramerate?`): `number`

Defined in: [src/2D/GameLib.js:48](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L48)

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

Defined in: [src/2D/GameLib.js:297](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L297)

#### Returns

`void`

***

### renderBackground()

> **renderBackground**(): `void`

Defined in: [src/2D/GameLib.js:226](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L226)

#### Returns

`void`

***

### renderViewport()

> **renderViewport**(): `void`

Defined in: [src/2D/GameLib.js:168](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L168)

#### Returns

`void`

***

### resizeToWindow()

> **resizeToWindow**(): `void`

Defined in: [src/2D/GameLib.js:316](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L316)

#### Returns

`void`

***

### resizeViewPort()

> **resizeViewPort**(`size`): `void`

Defined in: [src/2D/GameLib.js:196](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L196)

#### Parameters

##### size

`any`

#### Returns

`void`

***

### setActive()

> **setActive**(`active`): `void`

Defined in: [src/Core/GameLibBase.js:7](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/GameLibBase.js#L7)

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

Defined in: [src/2D/GameLib.js:220](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L220)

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

Defined in: [src/2D/GameLib.js:223](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L223)

#### Parameters

##### color

`any`

#### Returns

`void`

***

### setLoadingScreen()

> **setLoadingScreen**(`config`): `void`

Defined in: [src/2D/GameLib.js:300](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L300)

#### Parameters

##### config

`any`

#### Returns

`void`

***

### setRendering()

> **setRendering**(`rendering`): `void`

Defined in: [src/Core/GameLibBase.js:10](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/GameLibBase.js#L10)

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

Defined in: [src/2D/GameLib.js:98](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L98)

#### Parameters

##### scene

`any`

#### Returns

`void`

***

### stopLoading()

> **stopLoading**(): `void`

Defined in: [src/2D/GameLib.js:205](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L205)

#### Returns

`void`

***

### update()

> **update**(): `void`

Defined in: [src/2D/GameLib.js:208](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L208)

#### Returns

`void`

***

### updateFPS()

> **updateFPS**(): `void`

Defined in: [src/2D/GameLib.js:42](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L42)

#### Returns

`void`

***

### cursor()

> `static` **cursor**(`cursorType`): `void`

Defined in: [src/2D/GameLib.js:59](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L59)

#### Parameters

##### cursorType

`any`

#### Returns

`void`

***

### getContext()

> `static` **getContext**(`canvas`): `any`

Defined in: [src/2D/GameLib.js:105](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L105)

#### Parameters

##### canvas

`any`

#### Returns

`any`

***

### spriteImage()

> `static` **spriteImage**(`sprite`, `url`): `any`

Defined in: [src/2D/GameLib.js:110](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/2D/GameLib.js#L110)

#### Parameters

##### sprite

`any`

##### url

`any`

#### Returns

`any`
