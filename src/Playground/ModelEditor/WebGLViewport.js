function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`WebGL Shader Error: ${info}`);
  }
  return shader;
}

function createProgram(gl, vsSource, fsSource) {
  const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`WebGL Program Error: ${info}`);
  }
  return prog;
}

function mat4Identity() {
  const out = new Float32Array(16);
  out[0] = out[5] = out[10] = out[15] = 1;
  return out;
}

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4LookAt(eye, target, up) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const out = new Float32Array(16);
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let i = 0; i < 4; i++) {
    const ai0 = a[i], ai1 = a[i + 4], ai2 = a[i + 8], ai3 = a[i + 12];
    out[i] = ai0 * b[0] + ai1 * b[1] + ai2 * b[2] + ai3 * b[3];
    out[i + 4] = ai0 * b[4] + ai1 * b[5] + ai2 * b[6] + ai3 * b[7];
    out[i + 8] = ai0 * b[8] + ai1 * b[9] + ai2 * b[10] + ai3 * b[11];
    out[i + 12] = ai0 * b[12] + ai1 * b[13] + ai2 * b[14] + ai3 * b[15];
  }
  return out;
}

function mat4Invert(m) {
  const inv = new Float32Array(16);
  inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
  inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
  inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
  inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
  inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
  inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
  inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
  inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
  inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
  inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
  inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
  inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
  inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
  inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
  inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
  inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];

  let det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12];
  if (Math.abs(det) < 1e-10) return mat4Identity();
  det = 1.0 / det;
  for (let i = 0; i < 16; i++) inv[i] *= det;
  return inv;
}

function hexToRgbFloat(hex) {
  const clean = String(hex || "#ffffff").replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.padEnd(6, "0");
  const num = parseInt(full.slice(0, 6), 16) || 0;
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const MESH_VS = `
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aUv;

uniform mat4 uViewProj;

varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUv;

void main() {
  vWorldPos = aPosition;
  vNormal = aNormal;
  vUv = aUv;
  gl_Position = uViewProj * vec4(aPosition, 1.0);
}
`;

const MESH_FS = `
precision mediump float;

varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUv;

uniform int uShadingMode; // 0 = clay, 1 = lit/material, 2 = uv checker
uniform vec3 uBaseColor;
uniform float uRoughness;
uniform float uMetalness;
uniform float uOpacity;
uniform vec3 uCameraPos;
uniform sampler2D uTexture;
uniform int uHasTexture;

void main() {
  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uCameraPos - vWorldPos);

  vec3 albedo = uBaseColor;
  if (uShadingMode == 0) {
    albedo = vec3(0.76, 0.56, 0.48);
  } else if (uShadingMode == 2) {
    vec2 cell = floor(vUv * 12.0);
    float checker = mod(cell.x + cell.y, 2.0);
    albedo = mix(vec3(0.18, 0.24, 0.34), vec3(0.88, 0.92, 0.98), checker);
  } else if (uHasTexture == 1) {
    albedo *= texture2D(uTexture, vUv).rgb;
  }

  vec3 keyDir = normalize(vec3(0.55, 0.85, 0.45));
  vec3 fillDir = normalize(vec3(-0.6, 0.25, -0.5));
  vec3 skyColor = vec3(0.95, 0.97, 1.0);
  vec3 groundColor = vec3(0.32, 0.36, 0.42);

  float hemi = N.y * 0.5 + 0.5;
  vec3 ambient = mix(groundColor, skyColor, hemi) * 0.48;

  float diffKey = max(dot(N, keyDir), 0.0);
  float diffFill = max(dot(N, fillDir), 0.0) * 0.32;

  vec3 H = normalize(keyDir + V);
  float shininess = mix(96.0, 6.0, clamp(uRoughness, 0.05, 1.0));
  float spec = pow(max(dot(N, H), 0.0), shininess) * mix(0.28, 0.75, uMetalness);

  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.18;

  vec3 color = albedo * (ambient + diffKey * 0.78 + diffFill) + vec3(spec + rim);
  gl_FragColor = vec4(color, uOpacity);
}
`;

const LINE_VS = `
attribute vec3 aPosition;
attribute vec4 aColor;
uniform mat4 uViewProj;
varying vec4 vColor;
void main() {
  vColor = aColor;
  gl_Position = uViewProj * vec4(aPosition, 1.0);
}
`;

const LINE_FS = `
precision mediump float;
varying vec4 vColor;
void main() {
  gl_FragColor = vColor;
}
`;

class WebGLViewport {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl =
      canvas.getContext("webgl2", { antialias: true, alpha: false }) ||
      canvas.getContext("webgl", { antialias: true, alpha: false });

    if (!this.gl) {
      throw new Error("WebGL is not supported in this browser.");
    }

    const gl = this.gl;
    if (!(gl instanceof WebGL2RenderingContext)) {
      gl.getExtension("OES_element_index_uint");
    }

    this.meshProg = createProgram(gl, MESH_VS, MESH_FS);
    this.lineProg = createProgram(gl, LINE_VS, LINE_FS);

    this.meshLoc = {
      aPosition: gl.getAttribLocation(this.meshProg, "aPosition"),
      aNormal: gl.getAttribLocation(this.meshProg, "aNormal"),
      aUv: gl.getAttribLocation(this.meshProg, "aUv"),
      uViewProj: gl.getUniformLocation(this.meshProg, "uViewProj"),
      uShadingMode: gl.getUniformLocation(this.meshProg, "uShadingMode"),
      uBaseColor: gl.getUniformLocation(this.meshProg, "uBaseColor"),
      uRoughness: gl.getUniformLocation(this.meshProg, "uRoughness"),
      uMetalness: gl.getUniformLocation(this.meshProg, "uMetalness"),
      uOpacity: gl.getUniformLocation(this.meshProg, "uOpacity"),
      uCameraPos: gl.getUniformLocation(this.meshProg, "uCameraPos"),
      uTexture: gl.getUniformLocation(this.meshProg, "uTexture"),
      uHasTexture: gl.getUniformLocation(this.meshProg, "uHasTexture")
    };

    this.lineLoc = {
      aPosition: gl.getAttribLocation(this.lineProg, "aPosition"),
      aColor: gl.getAttribLocation(this.lineProg, "aColor"),
      uViewProj: gl.getUniformLocation(this.lineProg, "uViewProj")
    };

    this.posBuffer = gl.createBuffer();
    this.normBuffer = gl.createBuffer();
    this.uvBuffer = gl.createBuffer();
    this.idxBuffer = gl.createBuffer();
    this.wireIdxBuffer = gl.createBuffer();
    this.indexCount = 0;
    this.wireIndexCount = 0;

    this.gridBuffer = gl.createBuffer();
    this.gridVertexCount = 0;
    this._buildGridGeometry();

    this.cursorBuffer = gl.createBuffer();
    this.cursorVertexCount = 0;

    this.texture = gl.createTexture();
    this.hasTexture = false;
    this._loadedTextureAssetId = null;

    this.camera = {
      target: [0, 0, 0],
      yaw: 0.65,
      pitch: 0.42,
      distance: 2.8
    };

    this.shadingMode = "clay"; // "clay" | "lit" | "uv"
    this.showWireframe = false;
    this.showGrid = true;
    this.meshBaseColor = [1, 1, 1];
    this.hasAssignedMaterial = false;
    this.materialProps = {
      color: "#94a3b8",
      roughness: 0.55,
      metalness: 0.1,
      opacity: 1.0
    };

    this._viewProj = mat4Identity();
    this._invViewProj = mat4Identity();
    this._eyePos = [0, 1.5, 2.5];
  }

  destroy() {
    const gl = this.gl;
    if (!gl) return;
    gl.deleteBuffer(this.posBuffer);
    gl.deleteBuffer(this.normBuffer);
    gl.deleteBuffer(this.uvBuffer);
    gl.deleteBuffer(this.idxBuffer);
    gl.deleteBuffer(this.wireIdxBuffer);
    gl.deleteBuffer(this.gridBuffer);
    gl.deleteBuffer(this.cursorBuffer);
    gl.deleteTexture(this.texture);
    gl.deleteProgram(this.meshProg);
    gl.deleteProgram(this.lineProg);
  }

  _buildGridGeometry() {
    const gl = this.gl;
    const data = [];
    const pushLine = (x0, y0, z0, x1, y1, z1, r, g, b, a) => {
      data.push(x0, y0, z0, r, g, b, a, x1, y1, z1, r, g, b, a);
    };

    const extent = 4;
    const step = 0.5;
    for (let i = -extent; i <= extent; i += step) {
      if (Math.abs(i) < 1e-5) continue;
      const major = Math.abs(Math.round(i) - i) < 1e-5;
      const c = major ? 0.78 : 0.86;
      pushLine(i, 0, -extent, i, 0, extent, c, c, c + 0.03, 1);
      pushLine(-extent, 0, i, extent, 0, i, c, c, c + 0.03, 1);
    }

    pushLine(-extent, 0, 0, extent, 0, 0, 0.86, 0.25, 0.25, 0.9);
    pushLine(0, 0, -extent, 0, 0, extent, 0.22, 0.45, 0.88, 0.9);

    const arr = new Float32Array(data);
    this.gridVertexCount = arr.length / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gridBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
  }

  uploadMesh(mesh) {
    const gl = this.gl;
    if (Array.isArray(mesh.color) && mesh.color.length >= 3) {
      this.meshBaseColor = [mesh.color[0], mesh.color[1], mesh.color[2]];
    } else {
      this.meshBaseColor = [1, 1, 1];
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.DYNAMIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.normBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.DYNAMIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.uvs, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    this.indexCount = mesh.indices.length;

    const wire = new Uint32Array(mesh.indices.length * 2);
    for (let i = 0, w = 0; i < mesh.indices.length; i += 3) {
      const a = mesh.indices[i];
      const b = mesh.indices[i + 1];
      const c = mesh.indices[i + 2];
      wire[w++] = a; wire[w++] = b;
      wire[w++] = b; wire[w++] = c;
      wire[w++] = c; wire[w++] = a;
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.wireIdxBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, wire, gl.STATIC_DRAW);
    this.wireIndexCount = wire.length;
  }

  updateDeformedBuffers(mesh) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.positions);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.normBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.normals);
  }

  async setMaterial(material, project) {
    if (!material) {
      this.hasAssignedMaterial = false;
      this.materialProps = { color: "#94a3b8", roughness: 0.55, metalness: 0.1, opacity: 1.0 };
      this.hasTexture = false;
      this._loadedTextureAssetId = null;
      return;
    }

    this.hasAssignedMaterial = true;
    this.materialProps = {
      color: material.color || "#ffffff",
      roughness: typeof material.roughness === "number" ? material.roughness : 0.6,
      metalness: typeof material.metalness === "number" ? material.metalness : 0.1,
      opacity: typeof material.opacity === "number" ? material.opacity : 1.0
    };

    const texId = material.textureAssetId || null;
    if (!texId || !project) {
      this.hasTexture = false;
      this._loadedTextureAssetId = null;
      return;
    }

    if (texId === this._loadedTextureAssetId && this.hasTexture) return;
    const blob = await project.getAssetBlob(texId);
    if (!(blob instanceof Blob)) {
      this.hasTexture = false;
      return;
    }

    const url = URL.createObjectURL(blob);
    await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const gl = this.gl;
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        this.hasTexture = true;
        this._loadedTextureAssetId = texId;
        resolve();
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        this.hasTexture = false;
        resolve();
      };
      img.src = url;
    });
  }

  frameBounds(bounds) {
    if (!bounds) return;
    this.camera.target = [...bounds.center];
    this.camera.distance = Math.max(0.6, bounds.radius * 2.8);
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    if (!rect) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.gl.viewport(0, 0, w, h);
  }

  _updateMatrices() {
    const { target, yaw, pitch, distance } = this.camera;
    const cosPitch = Math.cos(pitch);
    const ex = target[0] + distance * cosPitch * Math.sin(yaw);
    const ey = target[1] + distance * Math.sin(pitch);
    const ez = target[2] + distance * cosPitch * Math.cos(yaw);
    this._eyePos = [ex, ey, ez];

    const aspect = Math.max(0.1, this.canvas.width / Math.max(1, this.canvas.height));
    const proj = mat4Perspective((45 * Math.PI) / 180, aspect, 0.02, 200);
    const view = mat4LookAt(this._eyePos, target, [0, 1, 0]);
    this._viewProj = mat4Multiply(proj, view);
    this._invViewProj = mat4Invert(this._viewProj);
  }

  getCameraBasis() {
    const { yaw, pitch } = this.camera;
    const right = [Math.cos(yaw), 0, -Math.sin(yaw)];
    const forward = [-Math.cos(pitch) * Math.sin(yaw), -Math.sin(pitch), -Math.cos(pitch) * Math.cos(yaw)];
    const up = [
      right[1] * forward[2] - right[2] * forward[1],
      right[2] * forward[0] - right[0] * forward[2],
      right[0] * forward[1] - right[1] * forward[0]
    ];
    return { right, up, forward };
  }

  screenToRay(clientX, clientY) {
    this._updateMatrices();
    const rect = this.canvas.getBoundingClientRect();
    const ndcX = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ndcY = 1 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2;

    const unproject = (z) => {
      const m = this._invViewProj;
      const w = m[3] * ndcX + m[7] * ndcY + m[11] * z + m[15] || 1;
      return [
        (m[0] * ndcX + m[4] * ndcY + m[8] * z + m[12]) / w,
        (m[1] * ndcX + m[5] * ndcY + m[9] * z + m[13]) / w,
        (m[2] * ndcX + m[6] * ndcY + m[10] * z + m[14]) / w
      ];
    };

    const nearPt = unproject(-1);
    const farPt = unproject(1);
    let dx = farPt[0] - nearPt[0];
    let dy = farPt[1] - nearPt[1];
    let dz = farPt[2] - nearPt[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    dx /= len; dy /= len; dz /= len;

    return { origin: nearPt, dir: [dx, dy, dz] };
  }

  raycastMesh(clientX, clientY, mesh) {
    if (!mesh || !mesh.indices || mesh.indices.length === 0) return null;
    const { origin, dir } = this.screenToRay(clientX, clientY);
    const pos = mesh.positions;
    const idx = mesh.indices;

    let closestT = Infinity;
    let hitPoint = null;
    let hitNormal = null;

    for (let i = 0; i < idx.length; i += 3) {
      const i0 = idx[i] * 3;
      const i1 = idx[i + 1] * 3;
      const i2 = idx[i + 2] * 3;

      const v0x = pos[i0], v0y = pos[i0 + 1], v0z = pos[i0 + 2];
      const e1x = pos[i1] - v0x, e1y = pos[i1 + 1] - v0y, e1z = pos[i1 + 2] - v0z;
      const e2x = pos[i2] - v0x, e2y = pos[i2 + 1] - v0y, e2z = pos[i2 + 2] - v0z;

      const hx = dir[1] * e2z - dir[2] * e2y;
      const hy = dir[2] * e2x - dir[0] * e2z;
      const hz = dir[0] * e2y - dir[1] * e2x;

      const a = e1x * hx + e1y * hy + e1z * hz;
      if (a > -1e-7 && a < 1e-7) continue;

      const f = 1.0 / a;
      const sx = origin[0] - v0x;
      const sy = origin[1] - v0y;
      const sz = origin[2] - v0z;
      const u = f * (sx * hx + sy * hy + sz * hz);
      if (u < 0.0 || u > 1.0) continue;

      const qx = sy * e1z - sz * e1y;
      const qy = sz * e1x - sx * e1z;
      const qz = sx * e1y - sy * e1x;
      const v = f * (dir[0] * qx + dir[1] * qy + dir[2] * qz);
      if (v < 0.0 || u + v > 1.0) continue;

      const t = f * (e2x * qx + e2y * qy + e2z * qz);
      if (t > 1e-4 && t < closestT) {
        closestT = t;
        hitPoint = [origin[0] + dir[0] * t, origin[1] + dir[1] * t, origin[2] + dir[2] * t];
        let nx = e1y * e2z - e1z * e2y;
        let ny = e1z * e2x - e1x * e2z;
        let nz = e1x * e2y - e1y * e2x;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;
        if (nx * dir[0] + ny * dir[1] + nz * dir[2] > 0) {
          nx = -nx; ny = -ny; nz = -nz;
        }
        hitNormal = [nx, ny, nz];
      }
    }

    return hitPoint ? { point: hitPoint, normal: hitNormal, distance: closestT } : null;
  }

  setBrushCursor(hit, radius, symmetry = { x: false, y: false, z: false }, isSmoothOverride = false) {
    if (!hit) {
      this.cursorVertexCount = 0;
      return;
    }

    const mirrors = [[1, 1, 1]];
    if (symmetry.x) mirrors.push([-1, 1, 1]);
    if (symmetry.y) mirrors.push([1, -1, 1]);
    if (symmetry.z) mirrors.push([1, 1, -1]);

    const color = isSmoothOverride ? [0.16, 0.72, 0.45, 0.95] : [0.15, 0.42, 0.95, 0.95];
    const segs = 40;
    const verts = [];

    for (const [mx, my, mz] of mirrors) {
      const p = [hit.point[0] * mx, hit.point[1] * my, hit.point[2] * mz];
      const n = [hit.normal[0] * mx, hit.normal[1] * my, hit.normal[2] * mz];
      const nLen = Math.hypot(n[0], n[1], n[2]) || 1;
      n[0] /= nLen; n[1] /= nLen; n[2] /= nLen;

      const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      let tx = ref[1] * n[2] - ref[2] * n[1];
      let ty = ref[2] * n[0] - ref[0] * n[2];
      let tz = ref[0] * n[1] - ref[1] * n[0];
      const tLen = Math.hypot(tx, ty, tz) || 1;
      tx /= tLen; ty /= tLen; tz /= tLen;

      const bx = n[1] * tz - n[2] * ty;
      const by = n[2] * tx - n[0] * tz;
      const bz = n[0] * ty - n[1] * tx;

      const lift = 0.004;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0) * radius, s0 = Math.sin(a0) * radius;
        const c1 = Math.cos(a1) * radius, s1 = Math.sin(a1) * radius;

        verts.push(
          p[0] + tx * c0 + bx * s0 + n[0] * lift,
          p[1] + ty * c0 + by * s0 + n[1] * lift,
          p[2] + tz * c0 + bz * s0 + n[2] * lift,
          ...color,
          p[0] + tx * c1 + bx * s1 + n[0] * lift,
          p[1] + ty * c1 + by * s1 + n[1] * lift,
          p[2] + tz * c1 + bz * s1 + n[2] * lift,
          ...color
        );
      }
    }

    const arr = new Float32Array(verts);
    this.cursorVertexCount = arr.length / 7;
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cursorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
  }

  render() {
    const gl = this.gl;
    if (!gl) return;
    this.resize();
    this._updateMatrices();

    gl.clearColor(0.945, 0.96, 0.98, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);

    // 1. Ground Grid
    if (this.showGrid && this.gridVertexCount > 0) {
      gl.useProgram(this.lineProg);
      gl.uniformMatrix4fv(this.lineLoc.uViewProj, false, this._viewProj);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.gridBuffer);
      gl.enableVertexAttribArray(this.lineLoc.aPosition);
      gl.vertexAttribPointer(this.lineLoc.aPosition, 3, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(this.lineLoc.aColor);
      gl.vertexAttribPointer(this.lineLoc.aColor, 4, gl.FLOAT, false, 28, 12);
      gl.drawArrays(gl.LINES, 0, this.gridVertexCount);
    }

    // 2. Main 3D Mesh
    if (this.indexCount > 0) {
      gl.useProgram(this.meshProg);
      gl.uniformMatrix4fv(this.meshLoc.uViewProj, false, this._viewProj);
      gl.uniform3fv(this.meshLoc.uCameraPos, this._eyePos);

      const modeInt = this.shadingMode === "lit" ? 1 : this.shadingMode === "uv" ? 2 : 0;
      const baseColor = this.hasAssignedMaterial
        ? hexToRgbFloat(this.materialProps.color)
        : this.meshBaseColor;
      gl.uniform1i(this.meshLoc.uShadingMode, modeInt);
      gl.uniform3fv(this.meshLoc.uBaseColor, baseColor);
      gl.uniform1f(this.meshLoc.uRoughness, this.materialProps.roughness);
      gl.uniform1f(this.meshLoc.uMetalness, this.materialProps.metalness);
      gl.uniform1f(this.meshLoc.uOpacity, this.materialProps.opacity);

      if (this.hasTexture) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        gl.uniform1i(this.meshLoc.uTexture, 0);
        gl.uniform1i(this.meshLoc.uHasTexture, 1);
      } else {
        gl.uniform1i(this.meshLoc.uHasTexture, 0);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
      gl.enableVertexAttribArray(this.meshLoc.aPosition);
      gl.vertexAttribPointer(this.meshLoc.aPosition, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.normBuffer);
      gl.enableVertexAttribArray(this.meshLoc.aNormal);
      gl.vertexAttribPointer(this.meshLoc.aNormal, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
      gl.enableVertexAttribArray(this.meshLoc.aUv);
      gl.vertexAttribPointer(this.meshLoc.aUv, 2, gl.FLOAT, false, 0, 0);

      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.0, 1.0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuffer);
      gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_INT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);

      if (this.showWireframe && this.wireIndexCount > 0) {
        gl.useProgram(this.lineProg);
        gl.uniformMatrix4fv(this.lineLoc.uViewProj, false, this._viewProj);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
        gl.enableVertexAttribArray(this.lineLoc.aPosition);
        gl.vertexAttribPointer(this.lineLoc.aPosition, 3, gl.FLOAT, false, 0, 0);
        gl.disableVertexAttribArray(this.lineLoc.aColor);
        gl.vertexAttrib4f(this.lineLoc.aColor, 0.08, 0.14, 0.24, 0.45);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.wireIdxBuffer);
        gl.drawElements(gl.LINES, this.wireIndexCount, gl.UNSIGNED_INT, 0);
      }
    }

    // 3. 3D Sculpt Brush Ring Cursor
    if (this.cursorVertexCount > 0) {
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(this.lineProg);
      gl.uniformMatrix4fv(this.lineLoc.uViewProj, false, this._viewProj);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.cursorBuffer);
      gl.enableVertexAttribArray(this.lineLoc.aPosition);
      gl.vertexAttribPointer(this.lineLoc.aPosition, 3, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(this.lineLoc.aColor);
      gl.vertexAttribPointer(this.lineLoc.aColor, 4, gl.FLOAT, false, 28, 12);
      gl.drawArrays(gl.LINES, 0, this.cursorVertexCount);
      gl.enable(gl.DEPTH_TEST);
    }
  }
}

export { WebGLViewport };
