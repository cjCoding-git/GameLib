[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [Core/InputManager](../README.md) / InputManager

# Class: InputManager

Defined in: [src/Core/InputManager.js:2](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L2)

## Constructors

### Constructor

> **new InputManager**(): `InputManager`

Defined in: [src/Core/InputManager.js:3](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L3)

#### Returns

`InputManager`

## Properties

### KEYS

> `static` **KEYS**: `object`

Defined in: [src/Core/InputManager.js:19](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L19)

#### ESCAPE

> **ESCAPE**: `number` = `27`

#### BACKTICK

> **BACKTICK**: `number` = `192`

#### ONE

> **ONE**: `number` = `49`

#### TWO

> **TWO**: `number` = `50`

#### THREE

> **THREE**: `number` = `51`

#### FOUR

> **FOUR**: `number` = `52`

#### FIVE

> **FIVE**: `number` = `53`

#### SIX

> **SIX**: `number` = `54`

#### SEVEN

> **SEVEN**: `number` = `55`

#### EIGHT

> **EIGHT**: `number` = `56`

#### NINE

> **NINE**: `number` = `57`

#### ZERO

> **ZERO**: `number` = `48`

#### MINUS

> **MINUS**: `number` = `189`

#### EQUALS

> **EQUALS**: `number` = `187`

#### TAB

> **TAB**: `number` = `9`

#### LEFTBRACKET

> **LEFTBRACKET**: `number` = `219`

#### RIGHTBRACKET

> **RIGHTBRACKET**: `number` = `221`

#### BACKSLASH

> **BACKSLASH**: `number` = `220`

#### META

> **META**: `number` = `91`

#### SEMICOLON

> **SEMICOLON**: `number` = `186`

#### APOSTROPE

> **APOSTROPE**: `number` = `222`

#### ENTER

> **ENTER**: `number` = `13`

#### SHIFT

> **SHIFT**: `number` = `16`

#### COMMA

> **COMMA**: `number` = `188`

#### PERIOD

> **PERIOD**: `number` = `190`

#### SLASH

> **SLASH**: `number` = `191`

#### CONTROL

> **CONTROL**: `number` = `17`

#### ALT

> **ALT**: `number` = `18`

#### UP

> **UP**: `number` = `38`

#### DOWN

> **DOWN**: `number` = `40`

#### LEFT

> **LEFT**: `number` = `37`

#### RIGHT

> **RIGHT**: `number` = `39`

#### SPACE

> **SPACE**: `number` = `32`

#### A

> **A**: `number` = `65`

#### B

> **B**: `number` = `66`

#### C

> **C**: `number` = `67`

#### D

> **D**: `number` = `68`

#### E

> **E**: `number` = `69`

#### F

> **F**: `number` = `70`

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

#### M

> **M**: `number` = `77`

#### N

> **N**: `number` = `78`

#### O

> **O**: `number` = `79`

#### P

> **P**: `number` = `80`

#### Q

> **Q**: `number` = `81`

#### R

> **R**: `number` = `82`

#### S

> **S**: `number` = `83`

#### W

> **W**: `number` = `87`

#### X

> **X**: `number` = `88`

#### Y

> **Y**: `number` = `89`

#### Z

> **Z**: `number` = `90`

## Accessors

### keys

#### Get Signature

> **get** **keys**(): `any`[] \| `undefined`

Defined in: [src/Core/InputManager.js:77](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L77)

##### Returns

`any`[] \| `undefined`

## Methods

### addMouseListener()

> **addMouseListener**(`type`, `callback`): `void`

Defined in: [src/Core/InputManager.js:178](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L178)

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

Defined in: [src/Core/InputManager.js:184](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L184)

#### Returns

`void`

***

### bindKey()

> **bindKey**(`key`, `type`, `name`): `void`

Defined in: [src/Core/InputManager.js:160](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L160)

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

Defined in: [src/Core/InputManager.js:83](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L83)

#### Returns

`void`

***

### click()

> **click**(`evt`): `void`

Defined in: [src/Core/InputManager.js:127](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L127)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### getCanvasMousePos()

> **getCanvasMousePos**(`canvas`): `number`[]

Defined in: [src/Core/InputManager.js:135](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L135)

#### Parameters

##### canvas

`any`

#### Returns

`number`[]

***

### getMousePos()

> **getMousePos**(): (`number` \| `undefined`)[]

Defined in: [src/Core/InputManager.js:132](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L132)

#### Returns

(`number` \| `undefined`)[]

***

### isKeyDown()

> **isKeyDown**(`key`): `boolean`

Defined in: [src/Core/InputManager.js:157](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L157)

#### Parameters

##### key

`any`

#### Returns

`boolean`

***

### keyDown()

> **keyDown**(`evt`): `void`

Defined in: [src/Core/InputManager.js:93](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L93)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### keyUp()

> **keyUp**(`evt`): `void`

Defined in: [src/Core/InputManager.js:86](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L86)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### mouseDown()

> **mouseDown**(`evt`): `void`

Defined in: [src/Core/InputManager.js:117](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L117)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### mouseMove()

> **mouseMove**(`evt`): `void`

Defined in: [src/Core/InputManager.js:112](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L112)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### mouseUp()

> **mouseUp**(`evt`): `void`

Defined in: [src/Core/InputManager.js:122](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L122)

#### Parameters

##### evt

`any`

#### Returns

`void`

***

### registerKeyBindCallback()

> **registerKeyBindCallback**(`name`, `callback`): `void`

Defined in: [src/Core/InputManager.js:167](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L167)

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

Defined in: [src/Core/InputManager.js:80](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L80)

#### Parameters

##### active

`any`

#### Returns

`void`

***

### isKeyDown()

> `static` **isKeyDown**(`key`): `boolean`

Defined in: [src/Core/InputManager.js:171](https://github.com/cjCoding-git/GameLib/blob/689054d16ac5e27cd528a48de5e344cd618e712a/src/Core/InputManager.js#L171)

#### Parameters

##### key

`any`

#### Returns

`boolean`
