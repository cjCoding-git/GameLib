[**@cjcoding-git/gamelib**](../../../../README.md)

***

[@cjcoding-git/gamelib](../../../../README.md) / [3D/Sky/Gradient](../README.md) / Gradient

# Class: Gradient

Defined in: [src/3D/Sky/Gradient.js:6](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L6)

## Extends

- [`Skybox`](../../Skybox/classes/Skybox.md)

## Constructors

### Constructor

> **new Gradient**(`gameLib`, `options?`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:7](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L7)

#### Parameters

##### gameLib

`any`

##### options?

\{ \}

#### Returns

`Gradient`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`constructor`](../../Skybox/classes/Skybox.md#constructor)

## Properties

### gradientParams

> **gradientParams**: `Gradient` \| `undefined`

Defined in: [src/3D/Sky/Gradient.js:79](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L79)

***

### groundColor

> **groundColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:75](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L75)

***

### horizonColor

> **horizonColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:74](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L74)

***

### moonDirection

> **moonDirection**: `number`[] \| `undefined`

Defined in: [src/3D/Sky/Gradient.js:61](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L61)

***

### nightFactor

> **nightFactor**: `number` \| `undefined`

Defined in: [src/3D/Sky/Gradient.js:68](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L68)

***

### palettes

> **palettes**: `object`

Defined in: [src/3D/Sky/Gradient.js:16](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L16)

#### day

> **day**: `object`

##### day.zenith

> **zenith**: `any`

##### day.horizon

> **horizon**: `any`

##### day.ground

> **ground**: `any`

##### day.sun

> **sun**: `any`

#### sunrise

> **sunrise**: `object`

##### sunrise.zenith

> **zenith**: `any`

##### sunrise.horizon

> **horizon**: `any`

##### sunrise.ground

> **ground**: `any`

##### sunrise.sun

> **sun**: `any`

#### sunset

> **sunset**: `object`

##### sunset.zenith

> **zenith**: `any`

##### sunset.horizon

> **horizon**: `any`

##### sunset.ground

> **ground**: `any`

##### sunset.sun

> **sun**: `any`

#### night

> **night**: `object`

##### night.zenith

> **zenith**: `any`

##### night.horizon

> **horizon**: `any`

##### night.ground

> **ground**: `any`

##### night.sun

> **sun**: `any`

***

### starIntensity

> **starIntensity**: `number` \| `undefined`

Defined in: [src/3D/Sky/Gradient.js:78](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L78)

***

### sunColor

> **sunColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:76](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L76)

***

### sunDirection

> **sunDirection**: `any`

Defined in: [src/3D/Sky/Gradient.js:56](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L56)

***

### sunExponent

> **sunExponent**: `number` \| `undefined`

Defined in: [src/3D/Sky/Gradient.js:77](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L77)

***

### timeOfDay

> **timeOfDay**: `any`

Defined in: [src/3D/Sky/Gradient.js:14](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L14)

***

### timeScale

> **timeScale**: `any`

Defined in: [src/3D/Sky/Gradient.js:15](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L15)

***

### zenithColor

> **zenithColor**: `any`

Defined in: [src/3D/Sky/Gradient.js:73](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L73)

## Methods

### getEnvironmentTexture()

> **getEnvironmentTexture**(): `null`

Defined in: [src/3D/Sky/Gradient.js:191](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L191)

#### Returns

`null`

#### Overrides

[`Skybox`](../../Skybox/classes/Skybox.md).[`getEnvironmentTexture`](../../Skybox/classes/Skybox.md#getenvironmenttexture)

***

### render()

> **render**(`projectionMatrix`, `viewMatrix`): `void`

Defined in: [src/3D/Sky/Skybox.js:47](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Skybox.js#L47)

#### Parameters

##### projectionMatrix

`any`

##### viewMatrix

`any`

#### Returns

`void`

#### Inherited from

[`Skybox`](../../Skybox/classes/Skybox.md).[`render`](../../Skybox/classes/Skybox.md#render)

***

### setColors()

> **setColors**(`__namedParameters`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:94](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L94)

#### Parameters

##### \_\_namedParameters

###### zenith

`any`

###### horizon

`any`

###### ground

`any`

#### Returns

`Gradient`

***

### setDayColors()

> **setDayColors**(`palette`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:106](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L106)

#### Parameters

##### palette

`any`

#### Returns

`Gradient`

***

### setNightColors()

> **setNightColors**(`palette`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:118](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L118)

#### Parameters

##### palette

`any`

#### Returns

`Gradient`

***

### setSun()

> **setSun**(`direction`, `color?`, `exponent?`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:100](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L100)

#### Parameters

##### direction

`any`

##### color?

`number`[] = `...`

##### exponent?

`number` = `256`

#### Returns

`Gradient`

***

### setSunriseColors()

> **setSunriseColors**(`palette`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:110](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L110)

#### Parameters

##### palette

`any`

#### Returns

`Gradient`

***

### setSunsetColors()

> **setSunsetColors**(`palette`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:114](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L114)

#### Parameters

##### palette

`any`

#### Returns

`Gradient`

***

### setTimeOfDay()

> **setTimeOfDay**(`hour`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:53](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L53)

#### Parameters

##### hour

`any`

#### Returns

`Gradient`

***

### setTimeScale()

> **setTimeScale**(`hoursPerSecond`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:82](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L82)

#### Parameters

##### hoursPerSecond

`any`

#### Returns

`Gradient`

***

### syncAtmosphere()

> **syncAtmosphere**(`sunLight?`, `ambientLight?`, `fog?`, `options?`): `Gradient`

Defined in: [src/3D/Sky/Gradient.js:160](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L160)

#### Parameters

##### sunLight?

`null` = `null`

##### ambientLight?

`null` = `null`

##### fog?

`null` = `null`

##### options?

\{ \}

#### Returns

`Gradient`

***

### update()

> **update**(`deltaMilliseconds`): `void`

Defined in: [src/3D/Sky/Gradient.js:86](https://github.com/cjCoding-git/GameLib/blob/45907121137fd33857d9e0fa4cdb50836eab5e2b/src/3D/Sky/Gradient.js#L86)

#### Parameters

##### deltaMilliseconds

`any`

#### Returns

`void`
