class Fog {
  constructor(mode="objects", options={}) {
    if (typeof mode === "object" && mode !== null) {
      options = mode;
      mode = options.mode || "objects";
    }
    this.mode = mode === "skybox" || mode === "sky" || mode === "obscure" ? "skybox" : "objects";
    this.enabled = options.enabled !== false;
    this.color = this._normalizeColor(options.color || [0.7, 0.8, 0.9]);
    this.start = options.start ?? options.near ?? 10;
    this.end = Math.max(this.start + 0.0001, options.end ?? options.far ?? 50);
  }
  _normalizeColor(color) {
    if (!Array.isArray(color)) return [0.7, 0.8, 0.9];
    if (color.length === 3) return [color[0], color[1], color[2]];
    if (color.length >= 4) return [color[0], color[1], color[2]];
    return [0.7, 0.8, 0.9];
  }
  setMode(mode) { this.mode = mode === "skybox" || mode === "sky" || mode === "obscure" ? "skybox" : "objects"; return this; }
  setColor(color) { this.color = this._normalizeColor(color); return this; }
  setRange(start, end) { this.start = start; this.end = Math.max(start + 0.0001, end); return this; }
  enable() { this.enabled = true; return this; }
  disable() { this.enabled = false; return this; }
  bind(gl, program) {
    var enabledLocation = gl.getUniformLocation(program, "uFogEnabled");
    var modeLocation = gl.getUniformLocation(program, "uFogMode");
    var colorLocation = gl.getUniformLocation(program, "uFogColor");
    var startLocation = gl.getUniformLocation(program, "uFogStart");
    var endLocation = gl.getUniformLocation(program, "uFogEnd");
    if (enabledLocation !== null) gl.uniform1i(enabledLocation, this.enabled ? 1 : 0);
    if (modeLocation !== null) gl.uniform1i(modeLocation, this.mode === "skybox" ? 1 : 0);
    if (colorLocation !== null) gl.uniform3fv(colorLocation, new Float32Array(this.color));
    if (startLocation !== null) gl.uniform1f(startLocation, this.start);
    if (endLocation !== null) gl.uniform1f(endLocation, this.end);
  }
  apply(gl, program) { this.bind(gl, program); }
  setRangeForChunkRadius(radius, chunkSize = 32) {
    const maxVisibleDist = (radius + 0.35) * chunkSize;
    const start = Math.max(24, maxVisibleDist * 0.42);
    const end = Math.max(start + 24, maxVisibleDist * 0.92);
    return this.setRange(start, end);
  }
}
export { Fog }
