#version 300 es
precision mediump float;
in vec3 vTexCoords;
uniform samplerCube uSkybox;
uniform int uFogEnabled;
uniform vec3 uFogColor;
out vec4 outColor;
void main() {
  vec3 skyColor = texture(uSkybox, vTexCoords).rgb;
  if (uFogEnabled == 1) skyColor = uFogColor;
  outColor = vec4(skyColor, 1.0);
}
