[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [Core/InputManager](../README.md) / InputManager

# Class: InputManager

Defined in: [src/Core/InputManager.js:2](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L2)

## Constructors

### Constructor

> **new InputManager**(): `InputManager`

Defined in: [src/Core/InputManager.js:3](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L3)

#### Returns

`InputManager`

## Properties

### \_active

> **\_active**: `boolean` \| `undefined`

Defined in: [src/Core/InputManager.js:11](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L11)

***

### \_keyBindCallbacks

> **\_keyBindCallbacks**: \{ \} \| `undefined`

Defined in: [src/Core/InputManager.js:10](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L10)

***

### \_keyBinds

> **\_keyBinds**: \{ \} \| `undefined`

Defined in: [src/Core/InputManager.js:9](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L9)

***

### \_keys

> **\_keys**: `any`[] \| `undefined`

Defined in: [src/Core/InputManager.js:8](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L8)

***

### \_mouseListeners

> **\_mouseListeners**: `any`[] \| `undefined`

Defined in: [src/Core/InputManager.js:14](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L14)

***

### \_mouseX

> **\_mouseX**: `number` \| `undefined`

Defined in: [src/Core/InputManager.js:12](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L12)

***

### \_mouseY

> **\_mouseY**: `number` \| `undefined`

Defined in: [src/Core/InputManager.js:13](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L13)

***

### KEYS

> `static` **KEYS**: `object`

Defined in: [src/Core/InputManager.js:19](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L19)

#### A

> **A**: `number` = `65`

#### ALT

> **ALT**: `number` = `18`

#### APOSTROPE

> **APOSTROPE**: `number` = `222`

#### B

> **B**: `number` = `66`

#### BACKSLASH

> **BACKSLASH**: `number` = `220`

#### BACKTICK

> **BACKTICK**: `number` = `192`

#### C

> **C**: `number` = `67`

#### COMMA

> **COMMA**: `number` = `188`

#### CONTROL

> **CONTROL**: `number` = `17`

#### D

> **D**: `number` = `68`

#### DOWN

> **DOWN**: `number` = `40`

#### E

> **E**: `number` = `69`

#### EIGHT

> **EIGHT**: `number` = `56`

#### ENTER

> **ENTER**: `number` = `13`

#### EQUALS

> **EQUALS**: `number` = `187`

#### ESCAPE

> **ESCAPE**: `number` = `27`

#### F

> **F**: `number` = `70`

#### FIVE

> **FIVE**: `number` = `53`

#### FOUR

> **FOUR**: `number` = `52`

#### G

> **G**: `number` = `71`

#### H

> **H**: `number` = `72`

#### I

> **I**: `number` = `73`

#### J

> **J**: `number` = `74`

#### K

> **K**: `number` = `75`

#### L

> **L**: `number` = `76`

#### LEFT

> **LEFT**: `number` = `37`

#### LEFTBRACKET

> **LEFTBRACKET**: `number` = `219`

#### M

> **M**: `number` = `77`

#### META

> **META**: `number` = `91`

#### MINUS

> **MINUS**: `number` = `189`

#### N

> **N**: `number` = `78`

#### NINE

> **NINE**: `number` = `57`

#### O

> **O**: `number` = `79`

#### ONE

> **ONE**: `number` = `49`

#### P

> **P**: `number` = `80`

#### PERIOD

> **PERIOD**: `number` = `190`

#### Q

> **Q**: `number` = `81`

#### R

> **R**: `number` = `82`

#### RIGHT

> **RIGHT**: `number` = `39`

#### RIGHTBRACKET

> **RIGHTBRACKET**: `number` = `221`

#### S

> **S**: `number` = `83`

#### SEMICOLON

> **SEMICOLON**: `number` = `186`

#### SEVEN

> **SEVEN**: `number` = `55`

#### SHIFT

> **SHIFT**: `number` = `16`

#### SIX

> **SIX**: `number` = `54`

#### SLASH

> **SLASH**: `number` = `191`

#### SPACE

> **SPACE**: `number` = `32`

#### TAB

> **TAB**: `number` = `9`

#### THREE

> **THREE**: `number` = `51`

#### TWO

> **TWO**: `number` = `50`

#### UP

> **UP**: `number` = `38`

#### W

> **W**: `number` = `87`

#### X

> **X**: `number` = `88`

#### Y

> **Y**: `number` = `89`

#### Z

> **Z**: `number` = `90`

#### ZERO

> **ZERO**: `number` = `48`

## Accessors

### keys

#### Get Signature

> **get** **keys**(): `any`[] \| `undefined`

Defined in: [src/Core/InputManager.js:77](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L77)

##### Returns

`any`[] \| `undefined`

## Methods

### \_callBind()

> **\_callBind**(`keyBindName`): `void`

Defined in: [src/Core/InputManager.js:139](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L139)

#### Parameters

##### keyBindName

`any`

#### Returns

`void`

***

### \_fireMouseListener()

> **\_fireMouseListener**(`type`): `void`

Defined in: [src/Core/InputManager.js:102](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L102)

#### Parameters

##### type

`any`

#### Returns

`void`

***

### \_triggerKeyBind()

> **\_triggerKeyBind**(`key`, `type`): `void`

Defined in: [src/Core/InputManager.js:147](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L147)

#### Parameters

##### key

`any`

##### type

`any`

#### Returns

`void`

***

### addMouseListener()

> **addMouseListener**(`type`, `callback`): `void`

Defined in: [src/Core/InputManager.js:178](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L178)

#### Parameters

##### type

`any`

##### callback

`any`

#### Returns

`void`

***

### bindEvents()

> **bindEvents**(): `void`

Defined in: [src/Core/InputManager.js:184](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L184)

#### Returns

`void`

***

### bindKey()

> **bindKey**(`key`, `type`, `name`): `void`

Defined in: [src/Core/InputManager.js:160](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L160)

#### Parameters

##### key

`any`

##### type

`any`

##### name

`any`

#### Returns

`void`

***

### clearKeys()

> **clearKeys**(): `void`

Defined in: [src/Core/InputManager.js:83](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L83)

#### Returns

`void`

***

### click()

> **click**(`evt`): `void`

Defined in: [src/Core/InputManager.js:127](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L127)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### getCanvasMousePos()

> **getCanvasMousePos**(`canvas`): `number`[]

Defined in: [src/Core/InputManager.js:135](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L135)

#### Parameters

##### canvas

`any`

#### Returns

`number`[]

***

### getMousePos()

> **getMousePos**(): (`number` \| `undefined`)[]

Defined in: [src/Core/InputManager.js:132](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L132)

#### Returns

(`number` \| `undefined`)[]

***

### isKeyDown()

> **isKeyDown**(`key`): `boolean`

Defined in: [src/Core/InputManager.js:157](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L157)

#### Parameters

##### key

`any`

#### Returns

`boolean`

***

### keyDown()

> **keyDown**(`evt`): `void`

Defined in: [src/Core/InputManager.js:93](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L93)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### keyUp()

> **keyUp**(`evt`): `void`

Defined in: [src/Core/InputManager.js:86](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L86)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### mouseDown()

> **mouseDown**(`evt`): `void`

Defined in: [src/Core/InputManager.js:117](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L117)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### mouseMove()

> **mouseMove**(`evt`): `void`

Defined in: [src/Core/InputManager.js:112](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L112)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### mouseUp()

> **mouseUp**(`evt`): `void`

Defined in: [src/Core/InputManager.js:122](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L122)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### registerKeyBindCallback()

> **registerKeyBindCallback**(`name`, `callback`): `void`

Defined in: [src/Core/InputManager.js:167](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L167)

#### Parameters

##### name

`any`

##### callback

`any`

#### Returns

`void`

***

### setActive()

> **setActive**(`active`): `void`

Defined in: [src/Core/InputManager.js:80](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L80)

#### Parameters

##### active

`any`

#### Returns

`void`

***

### isKeyDown()

> `static` **isKeyDown**(`key`): `boolean`

Defined in: [src/Core/InputManager.js:171](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/InputManager.js#L171)

#### Parameters

##### key

`any`

#### Returns

`boolean`
