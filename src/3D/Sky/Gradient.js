import { Skybox } from "./Skybox.js";
import GL1Vertex from "../../Shaders/Sky/Gradient/Vertex/GL1.glsl";
import GL2Vertex from "../../Shaders/Sky/Gradient/Vertex/GL2.glsl";
import GL1Fragment from "../../Shaders/Sky/Gradient/Fragment/GL1.glsl";
import GL2Fragment from "../../Shaders/Sky/Gradient/Fragment/GL2.glsl";
class Gradient extends Skybox {
  constructor(gameLib, options = {}) {
    var webGL2 = gameLib.options && gameLib.options.webGL2 !== false;
    super(
      gameLib,
      webGL2 ? GL2Vertex : GL1Vertex,
      webGL2 ? GL2Fragment : GL1Fragment
    );
    this.timeOfDay = options.timeOfDay ?? 12;
    this.timeScale = options.timeScale ?? 0;
    this.palettes = {
      day: this._normalizePalette(options.day, {
        zenith: [0.10, 0.35, 0.80],
        horizon: [0.70, 0.85, 0.95],
        ground: [0.20, 0.20, 0.20],
        sun: [1.0, 0.9, 0.7]
      }),
      sunrise: this._normalizePalette(options.sunrise, {
        zenith: [0.25, 0.45, 0.75],
        horizon: [1.00, 0.55, 0.35],
        ground: [0.20, 0.16, 0.14],
        sun: [1.0, 0.75, 0.45]
      }),
      sunset: this._normalizePalette(options.sunset, {
        zenith: [0.20, 0.28, 0.55],
        horizon: [1.00, 0.38, 0.22],
        ground: [0.18, 0.14, 0.12],
        sun: [1.0, 0.45, 0.25]
      }),
      night: this._normalizePalette(options.night, {
        zenith: [0.015, 0.025, 0.10],
        horizon: [0.05, 0.07, 0.16],
        ground: [0.015, 0.015, 0.025],
        sun: [0.05, 0.08, 0.15]
      })
    };
    this.setTimeOfDay(this.timeOfDay);
  }
  _normalizePalette(palette, defaults) {
    palette = palette || {};
    return {
      zenith: palette.zenith || defaults.zenith,
      horizon: palette.horizon || defaults.horizon,
      ground: palette.ground || defaults.ground,
      sun: palette.sun || palette.sunColor || defaults.sun
    };
  }
  setTimeOfDay(hour) {
    this.timeOfDay = ((Number(hour) || 0) % 24 + 24) % 24;
    var angle = ((this.timeOfDay - 6) / 24) * Math.PI * 2;
    this.sunDirection = [
      Math.cos(angle),
      Math.sin(angle),
      -0.35
    ];
    this.moonDirection = [
      -this.sunDirection[0],
      -this.sunDirection[1],
      -this.sunDirection[2]
    ];
    var dayPhase = this.timeOfDay >= 6 && this.timeOfDay <= 18;
    var nightHeight = Math.sin(angle);
    this.nightFactor = Math.max(
      0,
      Math.min(1, (-nightHeight + 0.12) / 0.24)
    );
    var palette = this._getPaletteAtTime(this.timeOfDay);
    this.zenithColor = palette.zenith;
    this.horizonColor = palette.horizon;
    this.groundColor = palette.ground;
    this.sunColor = palette.sun;
    this.sunExponent = 256;
    this.starIntensity = this.nightFactor;
    this.gradientParams = this;
    return this;
  }
  setTimeScale(hoursPerSecond) {
    this.timeScale = hoursPerSecond;
    return this;
  }
  update(deltaMilliseconds) {
    if (this.timeScale !== 0) {
      // GameLib supplies frame delta in milliseconds; timeScale is hours per second.
      this.setTimeOfDay(
        this.timeOfDay + (deltaMilliseconds / 1000) * this.timeScale
      );
    }
  }
  setColors({ zenith, horizon, ground }) {
    if (zenith) this.zenithColor = zenith;
    if (horizon) this.horizonColor = horizon;
    if (ground) this.groundColor = ground;
    return this;
  }
  setSun(direction, color = [1, 0.9, 0.7], exponent = 256) {
    this.sunDirection = direction;
    this.sunColor = color;
    this.sunExponent = exponent;
    return this;
  }
  setDayColors(palette) {
    this.palettes.day = this._normalizePalette(palette, this.palettes.day);
    return this.setTimeOfDay(this.timeOfDay);
  }
  setSunriseColors(palette) {
    this.palettes.sunrise = this._normalizePalette(palette, this.palettes.sunrise);
    return this.setTimeOfDay(this.timeOfDay);
  }
  setSunsetColors(palette) {
    this.palettes.sunset = this._normalizePalette(palette, this.palettes.sunset);
    return this.setTimeOfDay(this.timeOfDay);
  }
  setNightColors(palette) {
    this.palettes.night = this._normalizePalette(palette, this.palettes.night);
    return this.setTimeOfDay(this.timeOfDay);
  }
  _mix(a, b, t) {
    t = Math.max(0, Math.min(1, t));
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    ];
  }
  _mixPalette(a, b, t) {
    return {
      zenith: this._mix(a.zenith, b.zenith, t),
      horizon: this._mix(a.horizon, b.horizon, t),
      ground: this._mix(a.ground, b.ground, t),
      sun: this._mix(a.sun, b.sun, t)
    };
  }
  _getPaletteAtTime(hour) {
    var { night, sunrise, day, sunset } = this.palettes;
    if (hour < 5) return night;
    if (hour < 7) return this._mixPalette(night, sunrise, (hour - 5) / 2);
    if (hour < 9) return this._mixPalette(sunrise, day, (hour - 7) / 2);
    if (hour < 16) return day;
    if (hour < 18) return this._mixPalette(day, sunset, (hour - 16) / 2);
    if (hour < 20) return this._mixPalette(sunset, night, (hour - 18) / 2);
    return night;
  }
  _bindUniforms(projectionMatrix, viewNoTranslation) {
    super._bindUniforms(projectionMatrix, viewNoTranslation);
    var gl = this._gl;
    gl.uniform3fv(gl.getUniformLocation(this._program, "uZenithColor"), this.zenithColor);
    gl.uniform3fv(gl.getUniformLocation(this._program, "uHorizonColor"), this.horizonColor);
    gl.uniform3fv(gl.getUniformLocation(this._program, "uGroundColor"), this.groundColor);
    gl.uniform3fv(gl.getUniformLocation(this._program, "uSunDirection"), this.sunDirection);
    gl.uniform3fv(gl.getUniformLocation(this._program, "uMoonDirection"), this.moonDirection);
    gl.uniform3fv(gl.getUniformLocation(this._program, "uSunColor"), this.sunColor);
    gl.uniform1f(gl.getUniformLocation(this._program, "uSunExponent"), this.sunExponent);
    gl.uniform1f(gl.getUniformLocation(this._program, "uNightFactor"), this.nightFactor);
  }
  syncAtmosphere(sunLight = null, ambientLight = null, fog = null, options = {}) {
    const tint = options.fogTint || [1, 1, 1];
    const sunDir = this.sunDirection || [0.4, 0.8, -0.35];
    const sunHeight = Math.max(-0.2, sunDir[1]);
    const dayBrightness = Math.max(0.08, Math.min(1.0, (sunHeight + 0.15) * 1.15));
    const horizon = this.horizonColor || [0.7, 0.85, 0.95];

    if (sunLight) {
      sunLight.direction = { x: sunDir[0], y: Math.max(0.15, sunDir[1]), z: sunDir[2] };
      sunLight.color = this.sunColor || [1.0, 0.95, 0.85];
      sunLight.intensity = (options.minSunIntensity ?? 0.25) + dayBrightness * (options.sunIntensityRange ?? 0.95);
    }

    if (ambientLight) {
      ambientLight.color = [
        0.24 + horizon[0] * tint[0] * 0.55,
        0.26 + horizon[1] * tint[1] * 0.55,
        0.32 + horizon[2] * tint[2] * 0.55
      ];
      ambientLight.intensity = (options.minAmbientIntensity ?? 0.25) + dayBrightness * (options.ambientIntensityRange ?? 0.35);
    }

    if (fog && typeof fog.setColor === "function") {
      fog.setColor([
        horizon[0] * tint[0],
        horizon[1] * tint[1],
        horizon[2] * tint[2]
      ]);
    }
    return this;
  }
  getEnvironmentTexture() {
    return null;
  }
}
export { Gradient };
