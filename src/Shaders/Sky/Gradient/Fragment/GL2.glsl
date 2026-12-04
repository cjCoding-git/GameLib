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
uniform int uFogEnabled;
uniform vec3 uFogColor;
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

  // Render the moon as a shaded sphere rather than a single bright point.
  vec3 moonDir = normalize(uMoonDirection);
  float moonDot = dot(dir, moonDir);
  const float moonRadius = 0.018;
  const float moonEdge = 0.0007;
  float moonMask = smoothstep(cos(moonRadius + moonEdge), cos(moonRadius - moonEdge), moonDot);
  vec3 moonUpAxis = abs(moonDir.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 moonRight = normalize(cross(moonDir, moonUpAxis));
  vec3 moonUp = normalize(cross(moonRight, moonDir));
  vec2 moonPosition = vec2(dot(dir, moonRight), dot(dir, moonUp)) / max(sin(moonRadius), 0.0001);
  float moonDepth = sqrt(max(1.0 - dot(moonPosition, moonPosition), 0.0));
  vec3 moonNormal = normalize(-moonDir * moonDepth + moonRight * moonPosition.x + moonUp * moonPosition.y);
  float moonLight = max(dot(moonNormal, sunDir), 0.0);
  float lunarMares = sin(moonPosition.x * 11.0 + sin(moonPosition.y * 7.0)) * sin(moonPosition.y * 9.0);
  vec3 lunarColor = mix(vec3(0.34, 0.37, 0.43), vec3(0.68, 0.70, 0.73), 0.72 + lunarMares * 0.08);
  lunarColor *= 0.28 + moonLight * 0.92;
  float moonGlow = pow(max(moonDot, 0.0), 180.0) * 0.12;
  skyColor += (lunarColor * moonMask + vec3(0.55, 0.65, 0.85) * moonGlow) * uNightFactor;

  // Place randomized point-like stars on the celestial sphere. Measuring radial
  // distance from each point keeps them round instead of aligning them to a grid.
  vec3 starCell = floor(dir * 240.0);
  float starRandom = starHash(starCell);
  vec3 starOffset = vec3(
    starHash(starCell + vec3(17.0, 3.0, 11.0)),
    starHash(starCell + vec3(5.0, 19.0, 7.0)),
    starHash(starCell + vec3(13.0, 23.0, 29.0))
  ) * 0.7 + 0.15;
  vec3 starCenter = normalize((starCell + starOffset) / 240.0);
  float starRadius = mix(0.10, 0.24, starHash(starCell + vec3(31.0, 7.0, 19.0)));
  float starDistance = length(dir - starCenter) * 240.0;
  float starShape = 1.0 - smoothstep(starRadius - 0.035, starRadius + 0.035, starDistance);
  float stars = step(0.992, starRandom) * starShape * uNightFactor;
  stars *= smoothstep(-0.12, 0.12, y);
  skyColor += vec3(stars);
  if (uFogEnabled == 1) skyColor = uFogColor;
  outColor = vec4(skyColor, 1.0);
}
