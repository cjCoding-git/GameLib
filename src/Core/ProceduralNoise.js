class ProceduralNoise {
  constructor(seed=0) { this.seed = Number(seed) || 0; }
  hash(x, y=0) {
    var value = Math.imul(x ^ (x >>> 16) ^ this.seed, 374761393);
    value = Math.imul(value ^ (value >>> 13) ^ y, 1274126177);
    value ^= value >>> 16;
    return (value >>> 0) / 4294967295;
  }
  smooth(t) { return t * t * (3 - 2 * t); }
  valueNoise(x, y=0) {
    var x0 = Math.floor(x), y0 = Math.floor(y);
    var tx = this.smooth(x - x0), ty = this.smooth(y - y0);
    var a = this.hash(x0, y0), b = this.hash(x0 + 1, y0);
    var c = this.hash(x0, y0 + 1), d = this.hash(x0 + 1, y0 + 1);
    var top = a + (b - a) * tx, bottom = c + (d - c) * tx;
    return top + (bottom - top) * ty;
  }
  fbm(x, y=0, octaves=4, lacunarity=2, persistence=0.5) {
    var result = 0, amplitude = 1, frequency = 1, total = 0;
    for (var i = 0; i < octaves; i++) {
      result += this.valueNoise(x * frequency, y * frequency) * amplitude;
      total += amplitude;
      amplitude *= persistence;
      frequency *= lacunarity;
    }
    return total ? result / total : 0;
  }
  fbm2D(x, y=0, octaves=4, lacunarity=2, persistence=0.5) {
    return this.fbm(x, y, octaves, lacunarity, persistence);
  }
  ridged2D(x, y=0, octaves=4, lacunarity=2, persistence=0.5) {
    var result = 0, amplitude = 1, frequency = 1, total = 0, weight = 1;
    for (var i = 0; i < octaves; i++) {
      var signal = 1 - Math.abs(2 * this.valueNoise(x * frequency, y * frequency) - 1);
      signal *= signal;
      signal *= weight;
      weight = Math.max(0, Math.min(1, signal * 2));
      result += signal * amplitude;
      total += amplitude;
      amplitude *= persistence;
      frequency *= lacunarity;
    }
    return total ? result / total : 0;
  }
  range(x, y=0, octaves=4) {
    return this.fbm2D(x, y, octaves) * 2 - 1;
  }
}
export { ProceduralNoise }
