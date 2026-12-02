#version 300 es
precision mediump float;
in vec3 vTexCoords;
out vec4 outColor;
uniform vec3 uZenithColor;
uniform vec3 uHorizonColor;
uniform vec3 uGroundColor;
uniform vec3 uSunDirection;
uniform vec3 uMoonDirection;
uniform vec3 uSunColor;
uniform float uSunExponent;
uniform float uNightFactor;
float starHash(vec3 position) {
  position = fract(position * 0.1031);
  position += dot(position, position.yzx + 33.33);
  return fract((position.x + position.y) * position.z);
}
void main() {
  vec3 dir = normalize(vTexCoords);
  float y = dir.y;
  vec3 skyColor;
  if (y > 0.0) {
    skyColor = mix(uHorizonColor, uZenithColor, pow(max(y, 0.0), 0.6));
  } else {
    skyColor = mix(uHorizonColor, uGroundColor, pow(max(-y, 0.0), 0.6));
  }
  vec3 sunDir = normalize(uSunDirection);
  float sunDot = max(dot(dir, sunDir), 0.0);
  skyColor += uSunColor * pow(sunDot, uSunExponent);
  vec3 moonDir = normalize(uMoonDirection);
  float moonDot = max(dot(dir, moonDir), 0.0);
  float moon = pow(moonDot, 1024.0) * uNightFactor;
  if (dot(dir, sunDir) > 0.0) {
    moon = 0.0;
  }
  skyColor += vec3(0.75, 0.82, 1.0) * moon;

  vec3 starCell = floor(dir * 240.0);
  float starRandom = starHash(starCell);
  vec2 starOffset = vec2(
    starHash(starCell + vec3(17.0, 3.0, 11.0)),
    starHash(starCell + vec3(5.0, 19.0, 7.0))
  ) - 0.5;
  float starRadius = mix(0.08, 0.20, starHash(starCell + vec3(13.0, 23.0, 29.0)));
  vec2 cellPosition = fract(dir.xy * 240.0) - 0.5;
  float starShape = 1.0 - smoothstep(starRadius - 0.025, starRadius + 0.025, length(cellPosition - starOffset));
  float stars = step(0.995, starRandom) * starShape * uNightFactor;
  stars *= smoothstep(-0.12, 0.12, y);
  skyColor += vec3(stars);
  outColor = vec4(skyColor, 1.0);
}
