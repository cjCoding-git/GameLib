precision mediump float;
varying vec3 vTexCoords;
uniform samplerCube uSkybox;
uniform int uFogEnabled;
uniform vec3 uFogColor;
void main() {
  vec3 skyColor = textureCube(uSkybox, vTexCoords).rgb;
  if (uFogEnabled == 1) skyColor = uFogColor;
  gl_FragColor = vec4(skyColor, 1.0);
}
