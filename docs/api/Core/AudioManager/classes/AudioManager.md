[**@cjcoding-git/gamelib**](../../../README.md)

***

[@cjcoding-git/gamelib](../../../README.md) / [Core/AudioManager](../README.md) / AudioManager

# Class: AudioManager

Defined in: [src/Core/AudioManager.js:2](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L2)

## Constructors

### Constructor

> **new AudioManager**(): `AudioManager`

Defined in: [src/Core/AudioManager.js:3](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L3)

#### Returns

`AudioManager`

## Properties

### \_activeLoopingSoundPool

> **\_activeLoopingSoundPool**: \{ \} \| `undefined`

Defined in: [src/Core/AudioManager.js:11](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L11)

***

### \_audioCtx

> **\_audioCtx**: `AudioContext` \| `undefined`

Defined in: [src/Core/AudioManager.js:17](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L17)

***

### \_currentMusic

> **\_currentMusic**: `any`

Defined in: [src/Core/AudioManager.js:12](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L12)

***

### \_loopingSoundPool

> **\_loopingSoundPool**: \{ \} \| `undefined`

Defined in: [src/Core/AudioManager.js:9](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L9)

***

### \_musicOffset

> **\_musicOffset**: `number` \| `undefined`

Defined in: [src/Core/AudioManager.js:15](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L15)

***

### \_musicPaused

> **\_musicPaused**: `boolean` \| `undefined`

Defined in: [src/Core/AudioManager.js:13](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L13)

***

### \_musicPool

> **\_musicPool**: `any`[] \| `undefined`

Defined in: [src/Core/AudioManager.js:8](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L8)

***

### \_musicSource

> **\_musicSource**: `AudioBufferSourceNode` \| `null`

Defined in: [src/Core/AudioManager.js:14](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L14)

***

### \_musicStartedAt

> **\_musicStartedAt**: `number` \| `undefined`

Defined in: [src/Core/AudioManager.js:16](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L16)

***

### \_sfxPool

> **\_sfxPool**: \{ \} \| `undefined`

Defined in: [src/Core/AudioManager.js:10](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L10)

## Methods

### addSong()

> **addSong**(`url`): `Promise`\<`void`\>

Defined in: [src/Core/AudioManager.js:55](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L55)

#### Parameters

##### url

`any`

#### Returns

`Promise`\<`void`\>

***

### bindEvents()

> **bindEvents**(): `void`

Defined in: [src/Core/AudioManager.js:22](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L22)

#### Returns

`void`

***

### loadLoopingSound()

> **loadLoopingSound**(`name`, `url`): `Promise`\<`void`\>

Defined in: [src/Core/AudioManager.js:33](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L33)

#### Parameters

##### name

`any`

##### url

`any`

#### Returns

`Promise`\<`void`\>

***

### loadSfx()

> **loadSfx**(`name`, `url`): `Promise`\<`void`\>

Defined in: [src/Core/AudioManager.js:130](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L130)

#### Parameters

##### name

`any`

##### url

`any`

#### Returns

`Promise`\<`void`\>

***

### nextSong()

> **nextSong**(): `void`

Defined in: [src/Core/AudioManager.js:90](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L90)

#### Returns

`void`

***

### pauseMusic()

> **pauseMusic**(): `void`

Defined in: [src/Core/AudioManager.js:122](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L122)

#### Returns

`void`

***

### playLoopingSound()

> **playLoopingSound**(`name`): `void`

Defined in: [src/Core/AudioManager.js:37](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L37)

#### Parameters

##### name

`any`

#### Returns

`void`

***

### playMusic()

> **playMusic**(): `Promise`\<`void`\>

Defined in: [src/Core/AudioManager.js:99](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L99)

#### Returns

`Promise`\<`void`\>

***

### playSfx()

> **playSfx**(`name`, `speed?`, `gain?`): `void`

Defined in: [src/Core/AudioManager.js:134](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L134)

#### Parameters

##### name

`any`

##### speed?

`number` = `1`

##### gain?

`number` = `1.5`

#### Returns

`void`

***

### resumeMusic()

> **resumeMusic**(): `Promise`\<`void`\>

Defined in: [src/Core/AudioManager.js:114](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L114)

#### Returns

`Promise`\<`void`\>

***

### startCurrentMusic()

> **startCurrentMusic**(): `void`

Defined in: [src/Core/AudioManager.js:70](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L70)

#### Returns

`void`

***

### stopCurrentMusicSource()

> **stopCurrentMusicSource**(): `void`

Defined in: [src/Core/AudioManager.js:60](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L60)

#### Returns

`void`

***

### stopLoopingSound()

> **stopLoopingSound**(`name`): `void`

Defined in: [src/Core/AudioManager.js:49](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L49)

#### Parameters

##### name

`any`

#### Returns

`void`

***

### visibilityChange()

> **visibilityChange**(): `void`

Defined in: [src/Core/AudioManager.js:26](https://github.com/cjCoding-git/GameLib/blob/bb46177f260a3df5e6ba0fd5edf5081fab8655f2/src/Core/AudioManager.js#L26)

#### Returns

`void`
