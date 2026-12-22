import requestOverrides from "../Include/RequestOverrides.include"
import { BlockTypes } from "../Blocks/BlockTypes/index.js";
import { GraphCompiler } from "../Blocks/GraphCompiler.js";

const ICONS = {
  resetCam: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
  grid: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>`,
  move: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/></svg>`,
  rotate: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>`,
  scale: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`
};

const PRIMITIVE_NAMES = new Set([
  "box",
  "cube",
  "sphere",
  "cylinder",
  "cone",
  "pyramid",
  "torus",
  "capsule",
  "plane"
]);

function blobToDataUrl(blob) {
  if (!(blob instanceof Blob)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

function resolvePrimitive(obj) {
  const raw = obj?.primitive ?? obj?.shape ?? obj?.geometry ?? obj?.type;
  const norm = typeof raw === "string" ? raw.trim().toLowerCase() : "box";
  if (norm === "cube") return "box";
  return PRIMITIVE_NAMES.has(norm) ? norm : "box";
}

function hexToRgba(hex) {
  if (Array.isArray(hex)) return hex;
  const clean = String(hex || "#ffffff").replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0");
  const num = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(num)) return [1, 1, 1, 1];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255, 1];
}

function sanitizeIdent(raw, fallback = "item") {
  const cleaned = String(raw || fallback)
    .replace(/[^a-zA-Z0-9_$]/g, "_")
    .replace(/^(\d)/, "_$1");
  return cleaned || fallback;
}

function extractGeometryPositions(geom) {
  const verts = geom?.positions ?? geom?.vertices;
  if (!verts || typeof verts.length !== "number" || verts.length === 0) return null;

  if (typeof verts[0] === "number") {
    const stride = Number(geom.stride || geom.vertexStride || 3);
    if (stride >= 3 && verts.length >= stride * 3) {
      const count = Math.floor(verts.length / stride);
      const out = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        out[i * 3] = verts[i * stride];
        out[i * 3 + 1] = verts[i * stride + 1];
        out[i * 3 + 2] = verts[i * stride + 2];
      }
      return out;
    }
  } else if (Array.isArray(verts[0])) {
    const out = new Float32Array(verts.length * 3);
    for (let i = 0; i < verts.length; i++) {
      out[i * 3] = Number(verts[i][0]) || 0;
      out[i * 3 + 1] = Number(verts[i][1]) || 0;
      out[i * 3 + 2] = Number(verts[i][2]) || 0;
    }
    return out;
  } else if (typeof verts[0] === "object" && verts[0] !== null) {
    const out = new Float32Array(verts.length * 3);
    for (let i = 0; i < verts.length; i++) {
      const p = verts[i].position || verts[i];
      out[i * 3] = Number(p.x ?? p[0]) || 0;
      out[i * 3 + 1] = Number(p.y ?? p[1]) || 0;
      out[i * 3 + 2] = Number(p.z ?? p[2]) || 0;
    }
    return out;
  }

  return null;
}

function centerGeometryVertices(geom) {
  const positions = extractGeometryPositions(geom);
  if (!positions || positions.length < 9) return geom;

  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  if (Math.abs(cx) <= 1e-4 && Math.abs(cy) <= 1e-4 && Math.abs(cz) <= 1e-4) return geom;

  const verts = geom.positions ?? geom.vertices;
  if (typeof verts[0] === "number") {
    const stride = Number(geom.stride || geom.vertexStride || 3);
    const count = Math.floor(verts.length / stride);
    for (let i = 0; i < count; i++) {
      verts[i * stride] -= cx;
      verts[i * stride + 1] -= cy;
      verts[i * stride + 2] -= cz;
    }
  } else if (Array.isArray(verts[0])) {
    for (let i = 0; i < verts.length; i++) {
      verts[i][0] -= cx;
      verts[i][1] -= cy;
      verts[i][2] -= cz;
    }
  } else if (typeof verts[0] === "object" && verts[0] !== null) {
    for (let i = 0; i < verts.length; i++) {
      const p = verts[i].position || verts[i];
      if ("x" in p) {
        p.x -= cx;
        p.y -= cy;
        p.z -= cz;
      } else {
        p[0] -= cx;
        p[1] -= cy;
        p[2] -= cz;
      }
    }
  }

  geom.updateBuffers?.();
  geom.upload?.();
  return geom;
}

function getGeometryLocalBounds(geom, fallbackHx, fallbackHy, fallbackHz) {
  const positions = extractGeometryPositions(geom);
  if (positions && positions.length >= 9) {
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i], y = positions[i + 1], z = positions[i + 2];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    if (Number.isFinite(minX) && Number.isFinite(maxX)) {
      return { minX, maxX, minY, maxY, minZ, maxZ };
    }
  }
  return {
    minX: -fallbackHx,
    maxX: fallbackHx,
    minY: -fallbackHy,
    maxY: fallbackHy,
    minZ: -fallbackHz,
    maxZ: fallbackHz
  };
}

const MIGRATED_EXEC_OUT_PINS = {
  "logic.flow.delay": "after",
  "3d.lifecycle.onUpdate": "body",
  "gamelib.event.onStart": "body",
  "gamelib.event.onTick": "body",
  "gamelib.event.onKeyDown": "body"
};

function migrateGraphLinks(graph) {
  if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.links)) return graph;
  const nodeTypeById = new Map(graph.nodes.map((n) => [n.id, n.typeId]));
  const links = graph.links.map((link) => {
    const srcId = link.fromNode ?? link.sourceNode ?? link.from;
    const srcPin = link.fromPin ?? link.sourcePin ?? link.output;
    const mapped = MIGRATED_EXEC_OUT_PINS[nodeTypeById.get(srcId)];
    if (mapped && srcPin === "exec") {
      const next = { ...link };
      if ("fromPin" in next) next.fromPin = mapped;
      if ("sourcePin" in next) next.sourcePin = mapped;
      if ("output" in next) next.output = mapped;
      return next;
    }
    return link;
  });
  return { ...graph, links };
}

function buildExtraLogicBlockDefs() {
  const PT = BlockTypes.PinTypes || {};
  const EXEC = PT.EXEC || "exec";
  const NUMBER = PT.NUMBER || "number";
  const STRING = PT.STRING || "string";
  const BOOLEAN = PT.BOOLEAN || "boolean";
  const ANY = PT.ANY || "any";
  const OBJECT_3D = PT.OBJECT_3D || "object";
  const VEC2 = PT.VEC2 || "vec2";
  const VEC3 = PT.VEC3 || "vec3";

  const resolveTarget = (expr) =>
    !expr || expr === '""' || expr === "null" || expr === "undefined"
      ? "self"
      : `((_t) => (typeof _t === "string" ? (game.getObject(_t) || self) : (_t || self)))(${expr})`;

  return BlockTypes.normalizeBlocks({
    getAll: () => [
      { id: "logic.const.number", inputs: [{ id: "val", defaultValue: 1 }], outputs: [{ id: "value", type: NUMBER }], expr: (_n, inp) => `Number(${inp.val})` },
      { id: "logic.const.int", inputs: [{ id: "val", defaultValue: 0 }], outputs: [{ id: "value", type: NUMBER }], expr: (_n, inp) => `Math.round(Number(${inp.val}))` },
      { id: "logic.const.string", inputs: [{ id: "val", defaultValue: "Hello" }], outputs: [{ id: "value", type: STRING }], expr: (_n, inp) => `String(${inp.val})` },
      { id: "logic.const.boolean", inputs: [{ id: "val", defaultValue: true }], outputs: [{ id: "value", type: BOOLEAN }], expr: (_n, inp) => `Boolean(${inp.val})` },
      { id: "logic.const.color", inputs: [{ id: "val", defaultValue: "#2563eb" }], outputs: [{ id: "value", type: STRING }], expr: (_n, inp) => `String(${inp.val})` },
      { id: "logic.const.vec2", inputs: [{ id: "x", defaultValue: 0 }, { id: "y", defaultValue: 0 }], outputs: [{ id: "vec", type: VEC2 }], expr: (_n, inp) => `[${inp.x}, ${inp.y}]` },
      { id: "logic.const.vec3", inputs: [{ id: "x", defaultValue: 0 }, { id: "y", defaultValue: 0 }, { id: "z", defaultValue: 0 }], outputs: [{ id: "vec", type: VEC3 }], expr: (_n, inp) => `[${inp.x}, ${inp.y}, ${inp.z}]` },
      { id: "logic.const.object", inputs: [{ id: "objId", defaultValue: "" }], outputs: [{ id: "obj", type: OBJECT_3D }], expr: (_n, inp) => `(game.getObject(${inp.objId}) || self)` },
      { id: "logic.const.key", inputs: [{ id: "key", defaultValue: "Space" }], outputs: [{ id: "key", type: STRING }], expr: (_n, inp) => `String(${inp.key})` },
      { id: "3d.lifecycle.onStart", isEvent: true, inputs: [], outputs: [{ id: "exec", type: EXEC }], compile: () => "" },
      { id: "3d.lifecycle.onUpdate", isEvent: true, inputs: [{ id: "phase", defaultValue: "pre-update" }], outputs: [{ id: "body", type: EXEC }], compile: (_n, inp, { body }) => `game.addHook(${inp.phase}, () => {\n${body("body")}\n});` },
      { id: "gamelib.event.onStart", isEvent: true, inputs: [], outputs: [{ id: "body", type: EXEC }], compile: (_n, _inp, { body }) => `game.onStart(() => {\n${body("body")}\n});` },
      { id: "gamelib.event.onTick", isEvent: true, inputs: [], outputs: [{ id: "body", type: EXEC }, { id: "dt", type: NUMBER }, { id: "time", type: NUMBER }], compile: (_n, _inp, { body }) => `game.onTick((dt, time) => {\n${body("body")}\n});` },
      { id: "gamelib.event.onKeyDown", isEvent: true, inputs: [{ id: "key", defaultValue: "Space" }], outputs: [{ id: "body", type: EXEC }], compile: (_n, inp, { body }) => `game.onKeyDown(${inp.key}, () => {\n${body("body")}\n});` },
      { id: "logic.var.set", inputs: [{ id: "exec", type: EXEC }, { id: "name", defaultValue: "score" }, { id: "value", defaultValue: 0 }], outputs: [{ id: "exec", type: EXEC }, { id: "value", type: ANY }], compile: (_n, inp, { vars }) => `const ${vars.value} = ((game.vars = game.vars || {})[${inp.name}] = ${inp.value});` },
      { id: "logic.var.get", inputs: [{ id: "name", defaultValue: "score" }], outputs: [{ id: "value", type: ANY }], expr: (_n, inp) => `(game.vars?.[${inp.name}])` },
      { id: "logic.flow.delay", inputs: [{ id: "exec", type: EXEC }, { id: "seconds", defaultValue: 1 }], outputs: [{ id: "after", type: EXEC }], compile: (_n, inp, { body }) => `setTimeout(() => {\n${body("after")}\n}, Math.max(0, Number(${inp.seconds}) * 1000));` },
      { id: "gamelib.input.isKeyDown", inputs: [{ id: "key", defaultValue: "KeyW" }], outputs: [{ id: "pressed", type: BOOLEAN }], expr: (_n, inp) => `Boolean(game.isKeyDown(${inp.key}))` },
      { id: "gamelib.object.move", inputs: [{ id: "exec", type: EXEC }, { id: "target", defaultValue: "self" }, { id: "dx", defaultValue: 0 }, { id: "dy", defaultValue: 0 }, { id: "dz", defaultValue: 0 }], outputs: [{ id: "exec", type: EXEC }], compile: (_n, inp) => `game.move(${resolveTarget(inp.target)}, ${inp.dx}, ${inp.dy}, ${inp.dz});` },
      { id: "gamelib.object.setPosition", inputs: [{ id: "exec", type: EXEC }, { id: "target", defaultValue: "self" }, { id: "x", defaultValue: 0 }, { id: "y", defaultValue: 0 }, { id: "z", defaultValue: 0 }], outputs: [{ id: "exec", type: EXEC }], compile: (_n, inp) => `game.setPosition(${resolveTarget(inp.target)}, ${inp.x}, ${inp.y}, ${inp.z});` },
      { id: "gamelib.object.rotate", inputs: [{ id: "exec", type: EXEC }, { id: "target", defaultValue: "self" }, { id: "rx", defaultValue: 0 }, { id: "ry", defaultValue: 45 }, { id: "rz", defaultValue: 0 }], outputs: [{ id: "exec", type: EXEC }], compile: (_n, inp) => `game.rotate(${resolveTarget(inp.target)}, ${inp.rx}, ${inp.ry}, ${inp.rz});` },
      { id: "gamelib.physics.setVelocity", inputs: [{ id: "exec", type: EXEC }, { id: "target", defaultValue: "self" }, { id: "vx", defaultValue: 0 }, { id: "vy", defaultValue: 5 }, { id: "vz", defaultValue: 0 }], outputs: [{ id: "exec", type: EXEC }], compile: (_n, inp) => `game.setVelocity(${resolveTarget(inp.target)}, ${inp.vx}, ${inp.vy}, ${inp.vz});` },
      { id: "gamelib.scene.load", inputs: [{ id: "exec", type: EXEC }, { id: "sceneId", defaultValue: "init" }], outputs: [{ id: "exec", type: EXEC }], compile: (_n, inp) => `game.loadScene(${inp.sceneId});` }
    ]
  });
}

function projectPoint3D(point, viewProj, width, height) {
  const x = point[0];
  const y = point[1];
  const z = point[2];
  const cx = viewProj[0] * x + viewProj[4] * y + viewProj[8] * z + viewProj[12];
  const cy = viewProj[1] * x + viewProj[5] * y + viewProj[9] * z + viewProj[13];
  const cw = viewProj[3] * x + viewProj[7] * y + viewProj[11] * z + viewProj[15];
  if (cw <= 0.001) return null;
  const ndcX = cx / cw;
  const ndcY = cy / cw;
  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (-ndcY * 0.5 + 0.5) * height,
    w: cw
  };
}

function multiplyMat4(out, a, b) {
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function invertMat4(out, m) {
  const m00 = m[0], m01 = m[1], m02 = m[2], m03 = m[3];
  const m10 = m[4], m11 = m[5], m12 = m[6], m13 = m[7];
  const m20 = m[8], m21 = m[9], m22 = m[10], m23 = m[11];
  const m30 = m[12], m31 = m[13], m32 = m[14], m33 = m[15];

  const b00 = m00 * m11 - m01 * m10;
  const b01 = m00 * m12 - m02 * m10;
  const b02 = m00 * m13 - m03 * m10;
  const b03 = m01 * m12 - m02 * m11;
  const b04 = m01 * m13 - m03 * m11;
  const b05 = m02 * m13 - m03 * m12;
  const b06 = m20 * m31 - m21 * m30;
  const b07 = m20 * m32 - m22 * m30;
  const b08 = m20 * m33 - m23 * m30;
  const b09 = m21 * m32 - m22 * m31;
  const b10 = m21 * m33 - m23 * m31;
  const b11 = m22 * m33 - m23 * m32;

  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  if (Math.abs(det) < 1e-10) return null;
  det = 1.0 / det;

  out[0] = (m11 * b11 - m12 * b10 + m13 * b09) * det;
  out[1] = (m02 * b10 - m01 * b11 - m03 * b09) * det;
  out[2] = (m31 * b05 - m32 * b04 + m33 * b03) * det;
  out[3] = (m22 * b04 - m21 * b05 - m23 * b03) * det;
  out[4] = (m12 * b08 - m10 * b11 - m13 * b07) * det;
  out[5] = (m00 * b11 - m02 * b08 + m03 * b07) * det;
  out[6] = (m32 * b02 - m30 * b05 - m33 * b01) * det;
  out[7] = (m20 * b05 - m22 * b02 + m23 * b01) * det;
  out[8] = (m10 * b10 - m11 * b08 + m13 * b06) * det;
  out[9] = (m01 * b08 - m00 * b10 - m03 * b06) * det;
  out[10] = (m30 * b04 - m31 * b02 + m33 * b00) * det;
  out[11] = (m21 * b02 - m20 * b04 - m23 * b00) * det;
  out[12] = (m11 * b07 - m10 * b09 - m12 * b06) * det;
  out[13] = (m00 * b09 - m01 * b07 + m02 * b06) * det;
  out[14] = (m31 * b01 - m30 * b03 - m32 * b00) * det;
  out[15] = (m20 * b03 - m21 * b01 + m22 * b00) * det;
  return out;
}

function computeNormalMat3FromMat4(m) {
  const a00 = m[0], a01 = m[1], a02 = m[2];
  const a10 = m[4], a11 = m[5], a12 = m[6];
  const a20 = m[8], a21 = m[9], a22 = m[10];

  const b01 = a22 * a11 - a12 * a21;
  const b11 = -a22 * a10 + a12 * a20;
  const b21 = a21 * a10 - a11 * a20;

  let det = a00 * b01 + a01 * b11 + a02 * b21;
  if (Math.abs(det) < 1e-10) {
    return new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  }
  det = 1.0 / det;

  // Inverse-transpose of upper-left 3x3 in column-major order
  return new Float32Array([
    b01 * det,
    b11 * det,
    b21 * det,
    (-a22 * a01 + a02 * a21) * det,
    (a22 * a00 - a02 * a20) * det,
    (-a21 * a00 + a01 * a20) * det,
    (a12 * a01 - a02 * a11) * det,
    (-a12 * a00 + a02 * a10) * det,
    (a11 * a00 - a01 * a10) * det
  ]);
}

function buildTRSMat4(pos, rotRad, scale) {
  const px = pos?.x || 0, py = pos?.y || 0, pz = pos?.z || 0;
  const rx = rotRad?.x || 0, ry = rotRad?.y || 0, rz = rotRad?.z || 0;
  const sx = scale?.x ?? 1, sy = scale?.y ?? 1, sz = scale?.z ?? 1;

  const cx = Math.cos(rx), sxn = Math.sin(rx);
  const cy = Math.cos(ry), syn = Math.sin(ry);
  const cz = Math.cos(rz), szn = Math.sin(rz);

  // M = T * Rx * Ry * Rz * S (column-major WebGL layout)
  const c0x = cy * cz;
  const c0y = cx * szn + sxn * syn * cz;
  const c0z = sxn * szn - cx * syn * cz;

  const c1x = -cy * szn;
  const c1y = cx * cz - sxn * syn * szn;
  const c1z = sxn * cz + cx * syn * szn;

  const c2x = syn;
  const c2y = -sxn * cy;
  const c2z = cx * cy;

  return new Float32Array([
    c0x * sx, c0y * sx, c0z * sx, 0,
    c1x * sy, c1y * sy, c1z * sy, 0,
    c2x * sz, c2y * sz, c2z * sz, 0,
    px,       py,       pz,       1
  ]);
}

function getMeshModelMatrix(mesh, obj) {
  for (const fn of [
    mesh?.getModelMatrix,
    mesh?.getWorldMatrix,
    mesh?.transform?.getMatrix,
    mesh?.transform?.getModelMatrix
  ]) {
    if (typeof fn === "function") {
      const m = fn.call(fn === mesh?.transform?.getMatrix || fn === mesh?.transform?.getModelMatrix ? mesh.transform : mesh);
      if (m && m.length === 16) return m;
    }
  }
  for (const prop of [mesh?.modelMatrix, mesh?.worldMatrix, mesh?.matrix, mesh?.transform?.matrix]) {
    if (prop && prop.length === 16) return prop;
  }
  if (mesh?.transform) {
    return buildTRSMat4(mesh.transform.position, mesh.transform.rotation, mesh.transform.scale);
  }
  const deg2rad = Math.PI / 180;
  const rot = obj?.transform?.rotation || { x: 0, y: 0, z: 0 };
  return buildTRSMat4(
    obj?.transform?.position,
    { x: (rot.x || 0) * deg2rad, y: (rot.y || 0) * deg2rad, z: (rot.z || 0) * deg2rad },
    obj?.transform?.scale
  );
}

function transformPointMat4(m, x, y, z) {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15] || 1;
  return [
    (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
    (m[1] * x + m[5] * y + m[9] * z + m[13]) / w,
    (m[2] * x + m[6] * y + m[10] * z + m[14]) / w
  ];
}

function transformDirMat4(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8] * z,
    m[1] * x + m[5] * y + m[9] * z,
    m[2] * x + m[6] * y + m[10] * z
  ];
}

function intersectRayTriangle(ro, rd, a, b, c) {
  const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const p = [
    rd[1] * e2[2] - rd[2] * e2[1],
    rd[2] * e2[0] - rd[0] * e2[2],
    rd[0] * e2[1] - rd[1] * e2[0]
  ];
  const det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2];
  if (Math.abs(det) < 1e-8) return null;

  const invDet = 1 / det;
  const tvec = [ro[0] - a[0], ro[1] - a[1], ro[2] - a[2]];
  const u = (tvec[0] * p[0] + tvec[1] * p[1] + tvec[2] * p[2]) * invDet;
  if (u < 0 || u > 1) return null;

  const q = [
    tvec[1] * e1[2] - tvec[2] * e1[1],
    tvec[2] * e1[0] - tvec[0] * e1[2],
    tvec[0] * e1[1] - tvec[1] * e1[0]
  ];
  const v = (rd[0] * q[0] + rd[1] * q[1] + rd[2] * q[2]) * invDet;
  if (v < 0 || u + v > 1) return null;

  const t = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) * invDet;
  return t >= 0 ? t : null;
}

function getRayAxisParameter(ray, axisOrigin, axisDirection) {
  const w = [
    ray.origin[0] - axisOrigin[0],
    ray.origin[1] - axisOrigin[1],
    ray.origin[2] - axisOrigin[2]
  ];
  const b = ray.direction[0] * axisDirection[0] +
    ray.direction[1] * axisDirection[1] +
    ray.direction[2] * axisDirection[2];
  const d = ray.direction[0] * w[0] + ray.direction[1] * w[1] +
    ray.direction[2] * w[2];
  const e = axisDirection[0] * w[0] + axisDirection[1] * w[1] +
    axisDirection[2] * w[2];
  const denom = 1 - b * b;
  if (denom < 1e-6) return null;
  return (e - b * d) / denom;
}

function intersectRayAABB(ro, rd, bMin, bMax) {
  let tmin = -Infinity;
  let tmax = Infinity;
  for (let axis = 0; axis < 3; axis++) {
    const o = ro[axis];
    const d = rd[axis];
    const minV = bMin[axis];
    const maxV = bMax[axis];
    if (Math.abs(d) < 1e-8) {
      if (o < minV || o > maxV) return null;
    } else {
      let t1 = (minV - o) / d;
      let t2 = (maxV - o) / d;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    }
  }
  if (tmax < 0) return null;
  return tmin >= 0 ? tmin : tmax;
}

function projectClippedSegment3D(a, b, viewProj, width, height) {
  const nearW = 0.001;
  const projectClip = (p) => [
    viewProj[0] * p[0] + viewProj[4] * p[1] + viewProj[8] * p[2] + viewProj[12],
    viewProj[1] * p[0] + viewProj[5] * p[1] + viewProj[9] * p[2] + viewProj[13],
    viewProj[3] * p[0] + viewProj[7] * p[1] + viewProj[11] * p[2] + viewProj[15]
  ];

  let c0 = projectClip(a);
  let c1 = projectClip(b);
  if (c0[2] <= nearW && c1[2] <= nearW) return null;

  if (c0[2] <= nearW) {
    const t = (nearW - c0[2]) / (c1[2] - c0[2]);
    c0 = [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, nearW];
  } else if (c1[2] <= nearW) {
    const t = (nearW - c1[2]) / (c0[2] - c1[2]);
    c1 = [c1[0] + (c0[0] - c1[0]) * t, c1[1] + (c0[1] - c1[1]) * t, nearW];
  }

  return [
    { x: ((c0[0] / c0[2]) * 0.5 + 0.5) * width, y: (-(c0[1] / c0[2]) * 0.5 + 0.5) * height },
    { x: ((c1[0] / c1[2]) * 0.5 + 0.5) * width, y: (-(c1[1] / c1[2]) * 0.5 + 0.5) * height }
  ];
}

function distToSegmentSq(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.0001) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return (px - projX) * (px - projX) + (py - projY) * (py - projY);
}

const VIEW_CUBE_FACES = [
  { id: "right",  label: "+X", color: "#dc2626", normal: [ 1,  0,  0], u: [ 0,  0, -1], v: [ 0,  1,  0], yaw: -Math.PI / 2, pitch:  0 },
  { id: "left",   label: "-X", color: "#991b1b", normal: [-1,  0,  0], u: [ 0,  0,  1], v: [ 0,  1,  0], yaw:  Math.PI / 2, pitch:  0 },
  { id: "top",    label: "+Y", color: "#16a34a", normal: [ 0,  1,  0], u: [ 1,  0,  0], v: [ 0,  0, -1], yaw:  null,         pitch: -1.48 },
  { id: "bottom", label: "-Y", color: "#166534", normal: [ 0, -1,  0], u: [ 1,  0,  0], v: [ 0,  0,  1], yaw:  null,         pitch:  1.48 },
  { id: "front",  label: "+Z", color: "#2563eb", normal: [ 0,  0,  1], u: [ 1,  0,  0], v: [ 0,  1,  0], yaw:  0,            pitch:  0 },
  { id: "back",   label: "-Z", color: "#1e40af", normal: [ 0,  0, -1], u: [-1,  0,  0], v: [ 0,  1,  0], yaw:  Math.PI,      pitch:  0 }
];

function vec3Dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function vec3Cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

function vec3Normalize(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function intersectRayPlane(ro, rd, planeOrigin, planeNormal) {
  const denom = vec3Dot(rd, planeNormal);
  if (Math.abs(denom) < 1e-5) return null;
  const diff = [
    planeOrigin[0] - ro[0],
    planeOrigin[1] - ro[1],
    planeOrigin[2] - ro[2]
  ];
  const t = vec3Dot(diff, planeNormal) / denom;
  if (t < 0) return null;
  return [ro[0] + rd[0] * t, ro[1] + rd[1] * t, ro[2] + rd[2] * t];
}

function pointInQuad(px, py, pts) {
  let hasPos = false;
  let hasNeg = false;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const cross = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
    if (cross > 1e-4) hasPos = true;
    else if (cross < -1e-4) hasNeg = true;
    if (hasPos && hasNeg) return false;
  }
  return hasPos || hasNeg;
}

function shortestAngleDelta(rad) {
  if (!Number.isFinite(rad)) return 0;
  let d = rad;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

// Matches buildTRSMat4 order (T * Rx * Ry * Rz * S) so rotation rings match the Inspector values
function getEulerAxes(rotRad) {
  const rx = rotRad?.x || 0;
  const ry = rotRad?.y || 0;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  return [
    { axis: "x", dir: [1, 0, 0], color: "#ef4444", label: "X" },
    { axis: "y", dir: [0, cx, sx], color: "#22c55e", label: "Y" },
    { axis: "z", dir: [sy, -sx * cy, cx * cy], color: "#3b82f6", label: "Z" }
  ];
}

function compileWebGLProgram(gl, vsSource, fsSource) {
  const isWebGL2 = String(gl.getParameter(gl.VERSION)).includes("WebGL 2");
  if (isWebGL2) {
    vsSource = `#version 300 es\n${vsSource
      .replace(/\battribute\b/g, "in")
      .replace(/\bvarying\b/g, "out")}`;
    fsSource = `#version 300 es\n${fsSource
      .replace(/\bvarying\b/g, "in")
      .replace(/\btexture2D\s*\(/g, "texture(")
      .replace(/\bgl_FragColor\b/g, "glbFragColor")
      .replace(/(precision\s+\w+\s+float\s*;)/, "$1\nout vec4 glbFragColor;")}`;
  }
  const vs = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vs, vsSource);
  gl.compileShader(vs);
  if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(vs);
    gl.deleteShader(vs);
    throw new Error(`Vertex shader compile error: ${info}`);
  }

  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(fs, fsSource);
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(fs);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error(`Fragment shader compile error: ${info}`);
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`Shader link error: ${info}`);
  }
  return prog;
}

function createCoordinateGridCanvas(worldSpan = 32) {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, size, size);
  const pxPerUnit = size / worldSpan;
  const half = size / 2;

  // Minor grid lines (every 1 unit)
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.30)";
  ctx.beginPath();
  for (let u = -worldSpan / 2; u <= worldSpan / 2; u += 1) {
    if (u === 0 || u % 4 === 0) continue;
    const p = half + u * pxPerUnit;
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
  }
  ctx.stroke();

  // Major grid lines (every 4 units)
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(203, 213, 225, 0.56)";
  ctx.beginPath();
  for (let u = -worldSpan / 2; u <= worldSpan / 2; u += 4) {
    if (u === 0) continue;
    const p = half + u * pxPerUnit;
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
  }
  ctx.stroke();

  // World X Axis (Red, Z = 0)
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = "rgba(239, 68, 68, 0.92)";
  ctx.beginPath();
  ctx.moveTo(0, half);
  ctx.lineTo(size, half);
  ctx.stroke();

  // World Z Axis (Blue, X = 0)
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = "rgba(59, 130, 246, 0.95)";
  ctx.beginPath();
  ctx.moveTo(half, 0);
  ctx.lineTo(half, size);
  ctx.stroke();

  // Coordinate numbers along X and Z axes
  ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
  ctx.textAlign = "left";
  ctx.textBaseline = "bottom";
  for (let u = -worldSpan / 2 + 4; u <= worldSpan / 2 - 4; u += 4) {
    if (u === 0) continue;
    const p = half + u * pxPerUnit;
    ctx.fillText(String(u), p + 4, half - 4);
    ctx.fillText(String(-u), half + 5, p - 3);
  }

  // Soft radial fade at the outer boundary
  ctx.globalCompositeOperation = "destination-in";
  const grad = ctx.createRadialGradient(half, half, size * 0.26, half, half, size * 0.5);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.78, "rgba(255, 255, 255, 0.85)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = "source-over";

  return canvas;
}

class Viewport {
  static async init() {
    return true;
  }

  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-viewport-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-viewport-styles";
    style.textContent = Viewport.STYLES;
    document.head.appendChild(style);
  }

  constructor(options = {}) {
    this.project = options.project || null;
    this.onSelectObject = typeof options.onSelectObject === "function" ? options.onSelectObject : null;
    this.onObjectChanged = typeof options.onObjectChanged === "function" ? options.onObjectChanged : null;
    this.onLog = typeof options.onLog === "function" ? options.onLog : null;
    this.onTelemetry = typeof options.onTelemetry === "function" ? options.onTelemetry : null;
    this.onCompiledCode = typeof options.onCompiledCode === "function" ? options.onCompiledCode : null;
    this.onStop = typeof options.onStop === "function" ? options.onStop : null;

    this.container = null;
    this.dom = {};
    this.engineCanvas = null;
    this.overlayCanvas = null;
    this.overlayCtx = null;

    // Patched edit-mode GameLib instance (updating & terrain disabled)
    this.editGame = null;
    this.editCamera = null;
    this._editEngineType = null;
    this._editObjectMap = new Map();
    this._screenHitBoxes = [];
    this._gizmoHandles = [];

    // WebGL Shader resources for non-selectable 3D coordinate grid & shader object outlines
    this._glResources = null;
    this._editWebGL2Pref = null;
    this._loggedViewportKeys = new Set();
    this._outlineGeomCache = new WeakMap();

    this.selectedObjectId = null;
    this.showGrid = true;
    this.isPlaying = false;
    this.isPaused = false;

    // 2D & 3D editor camera states
    this.cam2D = { x: 0, y: 0, zoom: 1 };
    this.cam3D = { target: { x: 0, y: 0, z: 0 }, yaw: 0, pitch: -0.35, distance: 12 };

    this.pointerState = null;
    this._editorKeysDown = new Set();
    this._editorFlyRaf = null;
    this._editorLastFlyTime = 0;
    this._resizeObserver = null;

    // Popup preview window state
    this._previewWindow = null;
    this._popupPollTimer = null;
    this._popupInitialized = false;

    this._boundResize = this.resize.bind(this);
    this._boundWindowMouseMove = this._onWindowMouseMove.bind(this);
    this._boundWindowMouseUp = this._onWindowMouseUp.bind(this);
    this._boundWindowBlur = this._cancelPointerInteraction.bind(this);
    this._boundEditorKeyDown = (e) => {
      if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
      this._editorKeysDown.add(e.code);

      if (
        this.project?.engineType !== "2d" &&
        !this.pointerState &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        if (e.code === "KeyW") this._setTransformMode("translate");
        else if (e.code === "KeyE") this._setTransformMode("rotate");
        else if (e.code === "KeyR") this._setTransformMode("scale");
      }
    };
    this._boundEditorKeyUp = (e) => {
      this._editorKeysDown.delete(e.code);
    };
    this._boundPopupMessage = this._onPopupMessage.bind(this);
    this._boundBeforeUnload = () => this._closePopupWindow();

    this.transformMode = "translate"; // "translate" | "rotate" | "scale"
    this._hoveredGizmoAxis = null;
    this._viewCubeBounds = null;
    this._viewCubeFaces = [];
    this._hoveredViewCubeFace = null;

    this._boundPointerLockChange = () => {
      // Prevent orphaned pointer lock if a quick click finishes before lock activates
      if (
        document.pointerLockElement === this.engineCanvas &&
        !this.pointerState?.viewCubeDrag
      ) {
        document.exitPointerLock?.();
      }
    };
    this._boundPointerLockError = () => {};
  }

  _cancelPointerInteraction() {
    cancelAnimationFrame(this._editorFlyRaf);
    this._editorFlyRaf = null;
    this._editorKeysDown.clear();
    if (this.engineCanvas && document.pointerLockElement === this.engineCanvas) {
      document.exitPointerLock?.();
    }
    this.pointerState = null;
    if (this.engineCanvas) this.engineCanvas.style.cursor = "grab";
  }

  _logOnce(key, message, level = "warn") {
    if (this._loggedViewportKeys.has(key)) return;
    this._loggedViewportKeys.add(key);
    this.onLog?.(message, level);
  }

  _isPureProject() {
    return this.project?.config?.projectType === "pure";
  }

  _getPreferredWebGL2() {
    return this.project?.config?.viewport?.webgl2 !== false;
  }

  applyViewportSettings() {
    if (!this.project || this._isPureProject()) return;
    const is3D = this.project.engineType === "3d";
    const preferWebGL2 = this._getPreferredWebGL2();

    if (
      is3D &&
      this.engineCanvas &&
      this._editWebGL2Pref !== null &&
      this._editWebGL2Pref !== preferWebGL2
    ) {
      this._recreateEditCanvasAndBoot();
      return;
    }

    this._syncEditEngineScene();
    this.renderEditPreview();
    void this.compileProjectCode();
  }

  _recreateEditCanvasAndBoot() {
    if (!this.container || !this.engineCanvas) return;
    this._cancelPointerInteraction();
    this._destroyEditEngine();

    const freshCanvas = document.createElement("canvas");
    freshCanvas.className = "glb-vp-canvas";
    freshCanvas.dataset.ref = "engineCanvas";
    this.engineCanvas.replaceWith(freshCanvas);
    this.engineCanvas = freshCanvas;
    this.dom.engineCanvas = freshCanvas;

    this._bindCanvasEvents(freshCanvas);
    this._bootEditEngine();
    this.resize();
    void this.compileProjectCode();
  }

  async mount(container) {
    if (!container) return this;
    Viewport.ensureStyles();
    this.destroy();
    this.container = container;

    const is2D = this.project?.engineType === "2d";

    if (this._isPureProject()) {
      container.innerHTML = `
        <div class="glb-vp-root" style="display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:13px;padding:24px;text-align:center;">
          Pure ${is2D ? "2D" : "3D"} Project — Click <strong style="margin:0 4px;color:#e2e8f0;">Play</strong> to launch the canvas window.
        </div>
      `;
      this.dom = {};
      this.engineCanvas = null;
      this.overlayCanvas = null;
      this.overlayCtx = null;
      this.selectedObjectId = null;

      window.addEventListener("message", this._boundPopupMessage);
      window.addEventListener("beforeunload", this._boundBeforeUnload);

      this.onLog?.(
        `Pure ${is2D ? "2D" : "3D"} launcher ready (no edit-mode scene viewport).`,
        "info"
      );
      void this.compileProjectCode();
      return this;
    }

    container.innerHTML = `
      <div class="glb-vp-root">
        <div class="glb-vp-hud-top" data-ref="editHud">
          <div class="glb-vp-pill" data-ref="modeBadge">
            ${is2D ? "2D Scene Editor (GameLib2D)" : "3D Scene Editor (GameLib3D)"}
          </div>
          <div class="glb-vp-hud-actions">
            ${
              !is2D
                ? `<div class="glb-vp-mode-group" role="group" aria-label="Transform Mode">
                    <button type="button" class="glb-vp-btn active" data-ref="btnModeMove" title="Move (W)">
                      ${ICONS.move}<span>Move</span>
                    </button>
                    <button type="button" class="glb-vp-btn" data-ref="btnModeRotate" title="Rotate (E)">
                      ${ICONS.rotate}<span>Rotate</span>
                    </button>
                    <button type="button" class="glb-vp-btn" data-ref="btnModeScale" title="Scale (R)">
                      ${ICONS.scale}<span>Scale</span>
                    </button>
                  </div>`
                : ""
            }
            <button type="button" class="glb-vp-btn active" data-ref="btnGrid" title="Toggle Coordinate Grid Plane">
              ${ICONS.grid}
              <span>Grid</span>
            </button>
            <button type="button" class="glb-vp-btn" data-ref="btnResetCam" title="Reset Camera">
              ${ICONS.resetCam}
              <span>Reset</span>
            </button>
          </div>
        </div>

        <canvas class="glb-vp-canvas" data-ref="engineCanvas"></canvas>
        <canvas class="glb-vp-overlay" data-ref="overlayCanvas"></canvas>

        <div class="glb-vp-hint" data-ref="controlsHint">
          ${
            is2D
              ? "Drag object: Move · Drag canvas: Pan · Wheel: Zoom"
              : "W/E/R: Move/Rotate/Scale · Left-drag: Orbit · Drag ViewCube: Lock-Orbit · Shift/Mid: Pan · Right+WASD: Fly"
          }
        </div>
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    this.engineCanvas = this.dom.engineCanvas;
    this.overlayCanvas = this.dom.overlayCanvas;
    this.overlayCtx = this.overlayCanvas.getContext("2d");

    const scene = this.project?.getActiveScene();
    this.selectedObjectId = scene?.objects?.[0]?.id || null;

    this._resetCamera();
    this._bindEvents();
    this._bootEditEngine();

    if (typeof ResizeObserver !== "undefined") {
      this._resizeObserver = new ResizeObserver(() => this.resize());
      this._resizeObserver.observe(container);
    }

    this.resize();
    void this.compileProjectCode();
    return this;
  }

  _setTransformMode(mode) {
    if (!["translate", "rotate", "scale"].includes(mode)) return;
    if (this.transformMode === mode) return;
    this.transformMode = mode;
    this._hoveredGizmoAxis = null;
    this.dom.btnModeMove?.classList.toggle("active", mode === "translate");
    this.dom.btnModeRotate?.classList.toggle("active", mode === "rotate");
    this.dom.btnModeScale?.classList.toggle("active", mode === "scale");
    this.renderEditPreview();
  }

  _get3DCameraBasisFromView() {
    const view = this.editCamera?.getViewMatrix?.();
    if (view && view.length === 16) {
      return {
        right: { x: view[0], y: view[4], z: view[8] },
        up: { x: view[1], y: view[5], z: view[9] },
        forward: { x: -view[2], y: -view[6], z: -view[10] }
      };
    }
    return this._get3DCameraBasis();
  }

  _applyObjectTransformToEditMesh(obj) {
    const mesh = this._editObjectMap.get(obj.id);
    if (!mesh?.transform) {
      this._syncEditEngineScene();
      return;
    }
    const deg2rad = Math.PI / 180;
    if (obj.transform?.position && mesh.transform.position) {
      Object.assign(mesh.transform.position, obj.transform.position);
    }
    if (obj.transform?.rotation && typeof obj.transform.rotation === "object" && mesh.transform.rotation) {
      mesh.transform.rotation.x = (obj.transform.rotation.x || 0) * deg2rad;
      mesh.transform.rotation.y = (obj.transform.rotation.y || 0) * deg2rad;
      mesh.transform.rotation.z = (obj.transform.rotation.z || 0) * deg2rad;
    }
    if (obj.transform?.scale && mesh.transform.scale) {
      Object.assign(mesh.transform.scale, obj.transform.scale);
    }
    mesh.transform.updateMatrix?.();
    mesh.updateMatrix?.();
  }

  destroy() {
    this.stop();
    this._cancelPointerInteraction();
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    window.removeEventListener("resize", this._boundResize);
    window.removeEventListener("mousemove", this._boundWindowMouseMove);
    window.removeEventListener("mouseup", this._boundWindowMouseUp);
    window.removeEventListener("blur", this._boundWindowBlur);
    window.removeEventListener("keydown", this._boundEditorKeyDown);
    window.removeEventListener("keyup", this._boundEditorKeyUp);
    window.removeEventListener("message", this._boundPopupMessage);
    window.removeEventListener("beforeunload", this._boundBeforeUnload);
    document.removeEventListener("pointerlockchange", this._boundPointerLockChange);
    document.removeEventListener("pointerlockerror", this._boundPointerLockError);

    this._destroyEditEngine();

    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.engineCanvas = null;
    this.overlayCanvas = null;
    this.overlayCtx = null;
    this._gizmoHandles = [];
    this._viewCubeBounds = null;
    this._viewCubeFaces = [];
    this._hoveredViewCubeFace = null;
    this._hoveredGizmoAxis = null;
    this._screenHitBoxes = [];
    this.dom = {};
  }

  resize() {
    if (!this.container || !this.engineCanvas || !this.overlayCanvas) return;
  
    const rect = this.container.getBoundingClientRect();
    const cssW = Math.floor(rect.width);
    const cssH = Math.floor(rect.height);
    if (cssW <= 0 || cssH <= 0) return;
  
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(cssW * dpr));
    const height = Math.max(1, Math.round(cssH * dpr));
  
    if (this.engineCanvas.width !== width || this.engineCanvas.height !== height) {
      this.engineCanvas.width = width;
      this.engineCanvas.height = height;
    }
    if (this.overlayCanvas.width !== width || this.overlayCanvas.height !== height) {
      this.overlayCanvas.width = width;
      this.overlayCanvas.height = height;
    }
  
    (this.editGame?.webgl || this.editGame?.gl)?.viewport?.(0, 0, width, height);
    this.renderEditPreview();
  }

  loadScene(scene) {
    this.selectedObjectId = scene?.objects?.[0]?.id || null;
    this._syncEditEngineScene();
    this.renderEditPreview();
    void this.compileProjectCode();
  }

  selectObject(objectId) {
    this.selectedObjectId = objectId;
    this._syncEditEngineScene();
    this.renderEditPreview();
  }

  syncObject() {
    this._syncEditEngineScene();
    this.renderEditPreview();
    void this.compileProjectCode();
  }

  syncSceneSettings() {
    this._syncEditEngineScene();
    this.renderEditPreview();
    void this.compileProjectCode();
  }

  addObject(obj) {
    this.selectedObjectId = obj?.id || this.selectedObjectId;
    this._syncEditEngineScene();
    this.renderEditPreview();
    void this.compileProjectCode();
  }

  removeObject(objectId) {
    if (this.selectedObjectId === objectId) {
      this.selectedObjectId = null;
    }
    this._syncEditEngineScene();
    this.renderEditPreview();
    void this.compileProjectCode();
  }

  /* =========================================================================
   * Patched Edit-Mode GameLib Instance (3D & 2D Variants)
   * ========================================================================= */

  _destroyGLResources() {
    const res = this._glResources;
    const gl = res?.gl;
    if (res && gl) {
      try {
        res.gridProgram && gl.deleteProgram(res.gridProgram);
        res.gridPosBuf && gl.deleteBuffer(res.gridPosBuf);
        res.gridUvBuf && gl.deleteBuffer(res.gridUvBuf);
        res.gridTex && gl.deleteTexture(res.gridTex);
        res.solidOutlineProgram && gl.deleteProgram(res.solidOutlineProgram);
        res.edgeOutlineProgram && gl.deleteProgram(res.edgeOutlineProgram);
      } catch {
        // Ignore GL cleanup errors when context is already lost
      }
    }
    this._glResources = null;
    this._outlineGeomCache = new WeakMap();
  }

  _destroyEditEngine() {
    this._destroyGLResources();
    const engineType = this._editEngineType;
    const EngineCtor =
      engineType === "2d"
        ? globalThis.GameLib2D?.GameLib
        : engineType === "3d"
          ? globalThis.GameLib3D?.GameLib
          : null;

    if (this.editGame) {
      const label = engineType === "2d" ? "2D" : "3D";
      try {
        this.editGame.setActive?.(false);
        this.editGame.setRendering?.(false);
        this.editGame.stop?.();
        this.editGame.destroy?.();
      } catch {
        // Ignore cleanup errors on edit instance
      }
      try {
        EngineCtor?.destroy?.();
      } catch {
        // Ignore static singleton reset errors
      }
      this.onLog?.(`Closed ${label} viewport.`, "info");
    }
    this.editGame = null;
    this.editCamera = null;
    this._editEngineType = null;
    this._editObjectMap.clear();
  }

  _bootEditEngine() {
    if (!this.project || !this.engineCanvas) return;
    const is2D = this.project.engineType === "2d";
    const EngineCtor = is2D ? globalThis.GameLib2D?.GameLib : globalThis.GameLib3D?.GameLib;
    if (!EngineCtor) {
      this.onLog?.(
        `${is2D ? "GameLib2D" : "GameLib3D"} not found on global scope. Ensure the GameLib CDN script is loaded.`,
        "warn"
      );
      return;
    }

    const rect = this.container.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round((Math.floor(rect.width) || 960) * dpr));
    const height = Math.max(1, Math.round((Math.floor(rect.height) || 540) * dpr));
    this.engineCanvas.width = width;
    this.engineCanvas.height = height;

    try {
      let game = null;
      if (is2D) {
        const renderCanvas = document.createElement("canvas");
        renderCanvas.width = width;
        renderCanvas.height = height;
        const renderCtx = EngineCtor.getContext(renderCanvas);
        const viewportCtx = EngineCtor.getContext(this.engineCanvas);
        if (!renderCtx || !viewportCtx) {
          throw new Error("Unable to create 2D contexts for edit viewport.");
        }
        game = new EngineCtor(renderCanvas, renderCtx, this.engineCanvas, viewportCtx, {
          canvas: this.engineCanvas,
          width,
          height
        });
      } else {
        const preferWebGL2 = this._getPreferredWebGL2();
        this._editWebGL2Pref = preferWebGL2;
        let gl = preferWebGL2 ? EngineCtor.getContext(this.engineCanvas, true) : null;
        let webGL2 = Boolean(gl);
        if (!gl) {
          gl = EngineCtor.getContext(this.engineCanvas, false);
          webGL2 = false;
          if (preferWebGL2) {
            this.onLog?.("WebGL 2 is unavailable; falling back to WebGL 1.", "warn");
          }
        }
        if (!gl) throw new Error("Unable to create WebGL context for edit viewport.");
        game = new EngineCtor(this.engineCanvas, gl, {
          canvas: this.engineCanvas,
          width,
          height,
          webGL2
        });
      }

      // Patch the edit-mode GameLib instance:
      // 1) Disable simulation/script updates & input polling
      // 2) Disable expensive subsystems such as terrain rendering
      // 3) Hook game.render so editor shaders & overlay always composite on top of every frame
      game.setScene?.("init");
      game.update = () => {};
      if (game.physics) {
        game.physics.update = () => {};
        game.physics.step = () => {};
      }
      if (Array.isArray(game._terrains)) {
        game._terrains.length = 0;
      }
      game.addTerrain = () => null;
      game.inputManager?.setActive?.(false);

      const frameMethod = typeof game.draw === "function" ? "draw" : "render";
      if (typeof game[frameMethod] === "function") {
        const origFrame = game[frameMethod].bind(game);
        game[frameMethod] = (...args) => {
          const gl = game.webgl || game.gl;
          const result = origFrame(...args);
          this._render3DShadersPass();
          this._renderEditorOverlay();
          return result;
        };
      }

      game.setActive?.(true);
      game.setRendering?.(true);

      this.editGame = game;
      this._editEngineType = this.project.engineType;

      if (!is2D && typeof globalThis.GameLib3D?.Camera === "function") {
        const cfg3D = this.project.config.engine?.mode3d || {};
        const cam = new globalThis.GameLib3D.Camera(
          game,
          Number(cfg3D.fov ?? 60),
          Number(cfg3D.near ?? 0.1),
          Number(cfg3D.far ?? 1000)
        );
        game.setCamera?.(cam);
        this.editCamera = cam;
        this._apply3DCamera();
        this._init3DEditorShaders(game.webgl || game.gl);
      }

      this._syncEditEngineScene();
      this._loggedViewportKeys.clear();
      const canvas = this.engineCanvas;
      const sceneLabel = is2D ? "2D" : "3D";

      if (!is2D) {
        canvas.addEventListener("webglcontextlost", (e) => {
          if (this.engineCanvas !== canvas) return;
          e.preventDefault();
          this.onLog?.("Viewport WebGL context lost; awaiting recovery.", "warn");
        });
        canvas.addEventListener("webglcontextrestored", () => {
          if (this.engineCanvas !== canvas) return;
          this.onLog?.("Viewport WebGL context restored; rebuilding shaders.", "info");
          this._init3DEditorShaders(game.webgl || game.gl);
          this.renderEditPreview();
        });
      }

      requestAnimationFrame(() => {
        if (this.editGame !== game || this.engineCanvas !== canvas) return;

        const sceneObjs = this.project?.getActiveScene()?.objects || [];
        const visibleCount = sceneObjs.filter((o) => o.visible !== false).length;
        const gl = is2D ? null : (game.webgl || game.gl || null);
        const count = is2D
          ? (game.sprites?.length ?? game._sprites?.length ?? this._editObjectMap.size)
          : (game.getObjects?.() || game._objects || []).length;

        if (!canvas.isConnected) {
          this.onLog?.("Viewport canvas is detached from the document.", "error");
          return;
        }

        if (canvas.width <= 0 || canvas.height <= 0) {
          this.onLog?.("Viewport initialized with a zero-size canvas.", "warn");
        }

        if (is2D) {
          this.onLog?.(
            `${sceneLabel} viewport ready (Canvas2D, ${canvas.width}×${canvas.height}, ${count} objects).`,
            "info"
          );
          if (visibleCount > 0 && count === 0) {
            this.onLog?.("Active scene has visible items, but 0 objects were synced.", "warn");
          }
          return;
        }

        if (!gl) {
          this.onLog?.("Viewport WebGL context is unavailable.", "error");
          return;
        }

        if (gl.canvas !== canvas) {
          this.onLog?.("Viewport WebGL context is bound to a different canvas element.", "error");
        }

        if (gl.isContextLost?.()) {
          this.onLog?.("Viewport WebGL context is lost.", "error");
          return;
        }

        const backend = String(gl.getParameter(gl.VERSION) || "").includes("WebGL 2")
          ? "WebGL2"
          : "WebGL1";

        this.onLog?.(
          `${sceneLabel} viewport ready (${backend}, ${canvas.width}×${canvas.height}, ${count} objects).`,
          "info"
        );

        if (!this._glResources) {
          this.onLog?.("Editor grid and selection shaders are unavailable.", "warn");
        }
        if (visibleCount > 0 && count === 0) {
          this.onLog?.("Active scene has visible items, but 0 objects were synced.", "warn");
        }

        const vp = gl.getParameter(gl.VIEWPORT);
        if (vp && (vp[2] <= 0 || vp[3] <= 0)) {
          this.onLog?.(`WebGL viewport region is empty (${vp[2]}×${vp[3]}).`, "warn");
        }

        const issues = [];
        if (gl.getParameter(gl.FRAMEBUFFER_BINDING)) issues.push("offscreen framebuffer bound");
        if (gl.isEnabled(gl.SCISSOR_TEST)) issues.push("scissor test enabled");
        const mask = gl.getParameter(gl.COLOR_WRITEMASK);
        if (mask && (!mask[0] || !mask[1] || !mask[2] || !mask[3])) {
          issues.push("color write channel masked");
        }
        if (issues.length > 0) {
          this.onLog?.(`Unexpected WebGL output state: ${issues.join(", ")}.`, "warn");
        }

        const glErr = gl.getError?.();
        if (glErr && glErr !== gl.NO_ERROR) {
          const names = {
            0x0500: "INVALID_ENUM",
            0x0501: "INVALID_VALUE",
            0x0502: "INVALID_OPERATION",
            0x0505: "OUT_OF_MEMORY",
            0x0506: "INVALID_FRAMEBUFFER_OPERATION",
            0x0507: "CONTEXT_LOST_WEBGL"
          };
          this.onLog?.(
            `WebGL reported ${names[glErr] || "error"} (${glErr}) after startup.`,
            "warn"
          );
        }
      });
    } catch (err) {
      this.onLog?.(`Edit viewport initialization failed: ${err.message}`, "error");
    }
  }

  _getViewportAspect() {
    const canvas = this.engineCanvas;
    if (canvas?.clientWidth > 0 && canvas?.clientHeight > 0) {
      return canvas.clientWidth / canvas.clientHeight;
    }
    return (canvas?.width || 1) / Math.max(1, canvas?.height || 1);
  }

  /* =========================================================================
   * WebGL Shaders: Non-Selectable Coordinate Grid Plane & Object Outline Shader
   * ========================================================================= */

  _init3DEditorShaders(gl) {
    if (!gl) return;
    this._destroyGLResources();

    const hasVao = typeof gl.bindVertexArray === "function" && gl.VERTEX_ARRAY_BINDING !== undefined;
    const prevVao = hasVao ? gl.getParameter(gl.VERTEX_ARRAY_BINDING) : null;
    if (hasVao) gl.bindVertexArray(null);

    try {
      // 1. Non-Selectable Coordinate Grid Plane Shader + Procedural Texture
      const gridVs = `
        attribute vec3 aPosition;
        attribute vec2 aUv;
        uniform mat4 uModel;
        uniform mat4 uView;
        uniform mat4 uProjection;
        varying vec2 vUv;
        void main() {
          vUv = aUv;
          gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
        }
      `;
      const gridFs = `
        precision mediump float;
        uniform sampler2D uGridTex;
        varying vec2 vUv;
        void main() {
          vec4 texel = texture2D(uGridTex, vUv);
          if (texel.a < 0.01) discard;
          gl_FragColor = texel;
        }
      `;
      const gridProgram = compileWebGLProgram(gl, gridVs, gridFs);

      const gridPositions = new Float32Array([
        -0.5, 0, -0.5,
         0.5, 0, -0.5,
         0.5, 0,  0.5,
        -0.5, 0, -0.5,
         0.5, 0,  0.5,
        -0.5, 0,  0.5
      ]);
      const gridUvs = new Float32Array([
        0, 0,
        1, 0,
        1, 1,
        0, 0,
        1, 1,
        0, 1
      ]);

      const gridPosBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, gridPosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, gridPositions, gl.STATIC_DRAW);

      const gridUvBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, gridUvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, gridUvs, gl.STATIC_DRAW);

      const gridSpan = 32;
      const gridCanvas = createCoordinateGridCanvas(gridSpan);
      const gridTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, gridTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gridCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);

      // 2. Closed-Solid 3D Object Outline Shader (Back-face smooth-normal hull extrusion)
      const solidOutlineVs = `
        attribute vec3 aPosition;
        attribute vec3 aNormal;
        uniform mat4 uModel;
        uniform mat3 uNormalMatrix;
        uniform mat4 uView;
        uniform mat4 uProjection;
        uniform vec2 uViewport;
        uniform float uOutlineWidth;
        void main() {
          vec4 clipPos = uProjection * uView * uModel * vec4(aPosition, 1.0);
          vec3 worldNormal = normalize(uNormalMatrix * aNormal);
          vec3 viewNormal = mat3(uView) * worldNormal;
          vec2 clipNormal = vec2(uProjection[0][0] * viewNormal.x, uProjection[1][1] * viewNormal.y);
          float len = length(clipNormal);
          if (len > 0.0001) {
            vec2 offset = (clipNormal / len) * (uOutlineWidth / max(uViewport, vec2(1.0))) * 2.0 * clipPos.w;
            clipPos.xy += offset;
          }
          gl_Position = clipPos;
        }
      `;
      const outlineFs = `
        precision mediump float;
        uniform vec4 uOutlineColor;
        void main() {
          gl_FragColor = uOutlineColor;
        }
      `;
      const solidOutlineProgram = compileWebGLProgram(gl, solidOutlineVs, outlineFs);

      // 3. Open-Surface / Plane Boundary Edge Ribbon Shader (Screen-space extruded 3D edges)
      const edgeOutlineVs = `
        attribute vec3 aPosA;
        attribute vec3 aPosB;
        attribute float aSide;
        uniform mat4 uModel;
        uniform mat4 uView;
        uniform mat4 uProjection;
        uniform vec2 uViewport;
        uniform float uOutlineWidth;
        
        void main() {
          vec4 clipA = uProjection * uView * uModel * vec4(aPosA, 1.0);
          vec4 clipB = uProjection * uView * uModel * vec4(aPosB, 1.0);
        
          const float nearW = 0.001;
          if (clipA.w < nearW && clipB.w >= nearW) {
            float t = (nearW - clipA.w) / (clipB.w - clipA.w);
            clipA = mix(clipA, clipB, t);
          } else if (clipB.w < nearW && clipA.w >= nearW) {
            float t = (nearW - clipB.w) / (clipA.w - clipB.w);
            clipB = mix(clipB, clipA, t);
          }
        
          vec2 ndcA = clipA.xy / max(clipA.w, nearW);
          vec2 ndcB = clipB.xy / max(clipB.w, nearW);
          vec2 screenDir = (ndcB - ndcA) * uViewport;
          float len = length(screenDir);
          vec2 perp = len > 0.0001 ? vec2(-screenDir.y, screenDir.x) / len : vec2(0.0, 1.0);
          vec2 offset = perp * aSide * (uOutlineWidth / max(uViewport, vec2(1.0))) * clipA.w;
          clipA.xy += offset;
          gl_Position = clipA;
        }
      `;
      const edgeOutlineProgram = compileWebGLProgram(gl, edgeOutlineVs, outlineFs);

      this._glResources = {
        gl,
        hasVao,
        gridSpan,
        gridProgram,
        gridPosBuf,
        gridUvBuf,
        gridTex,
        gridLoc: {
          aPosition: gl.getAttribLocation(gridProgram, "aPosition"),
          aUv: gl.getAttribLocation(gridProgram, "aUv"),
          uModel: gl.getUniformLocation(gridProgram, "uModel"),
          uView: gl.getUniformLocation(gridProgram, "uView"),
          uProjection: gl.getUniformLocation(gridProgram, "uProjection"),
          uGridTex: gl.getUniformLocation(gridProgram, "uGridTex")
        },
        solidOutlineProgram,
        solidLoc: {
          aPosition: gl.getAttribLocation(solidOutlineProgram, "aPosition"),
          aNormal: gl.getAttribLocation(solidOutlineProgram, "aNormal"),
          uModel: gl.getUniformLocation(solidOutlineProgram, "uModel"),
          uNormalMatrix: gl.getUniformLocation(solidOutlineProgram, "uNormalMatrix"),
          uView: gl.getUniformLocation(solidOutlineProgram, "uView"),
          uProjection: gl.getUniformLocation(solidOutlineProgram, "uProjection"),
          uViewport: gl.getUniformLocation(solidOutlineProgram, "uViewport"),
          uOutlineWidth: gl.getUniformLocation(solidOutlineProgram, "uOutlineWidth"),
          uOutlineColor: gl.getUniformLocation(solidOutlineProgram, "uOutlineColor")
        },
        edgeOutlineProgram,
        edgeLoc: {
          aPosA: gl.getAttribLocation(edgeOutlineProgram, "aPosA"),
          aPosB: gl.getAttribLocation(edgeOutlineProgram, "aPosB"),
          aSide: gl.getAttribLocation(edgeOutlineProgram, "aSide"),
          uModel: gl.getUniformLocation(edgeOutlineProgram, "uModel"),
          uView: gl.getUniformLocation(edgeOutlineProgram, "uView"),
          uProjection: gl.getUniformLocation(edgeOutlineProgram, "uProjection"),
          uViewport: gl.getUniformLocation(edgeOutlineProgram, "uViewport"),
          uOutlineWidth: gl.getUniformLocation(edgeOutlineProgram, "uOutlineWidth"),
          uOutlineColor: gl.getUniformLocation(edgeOutlineProgram, "uOutlineColor")
        }
      };
    } catch (err) {
      this.onLog?.(`Editor shader setup warning: ${err.message}`, "warn");
    } finally {
      if (hasVao) gl.bindVertexArray(prevVao);
    }
  }

  _getOutlineBuffersForGeometry(gl, geom, isPlane) {
    if (!geom) return null;
    const cached = this._outlineGeomCache.get(geom);
    if (cached) return cached;

    const rawVerts = extractGeometryPositions(geom);
    if (!rawVerts || rawVerts.length < 9) return null;

    const rawIndices = geom.indices;
    const hasIndices = rawIndices && rawIndices.length >= 3;
    const triCount = hasIndices ? Math.floor(rawIndices.length / 3) : Math.floor(rawVerts.length / 9);
    if (triCount <= 0) return null;

    const keyFor = (x, y, z) => `${Math.round(x * 10000)},${Math.round(y * 10000)},${Math.round(z * 10000)}`;

    // Open-surface Plane: extract unique boundary edges (edges belonging to only 1 triangle)
    // and build screen-space ribbon quads so the plane outline has zero interior fill or Z-fighting.
    if (isPlane) {
      const edgeCounts = new Map();
      for (let t = 0; t < triCount; t++) {
        const i0 = hasIndices ? rawIndices[t * 3] : t * 3;
        const i1 = hasIndices ? rawIndices[t * 3 + 1] : t * 3 + 1;
        const i2 = hasIndices ? rawIndices[t * 3 + 2] : t * 3 + 2;

        const pts = [
          [rawVerts[i0 * 3], rawVerts[i0 * 3 + 1], rawVerts[i0 * 3 + 2]],
          [rawVerts[i1 * 3], rawVerts[i1 * 3 + 1], rawVerts[i1 * 3 + 2]],
          [rawVerts[i2 * 3], rawVerts[i2 * 3 + 1], rawVerts[i2 * 3 + 2]]
        ];

        for (let e = 0; e < 3; e++) {
          const a = pts[e];
          const b = pts[(e + 1) % 3];
          const ka = keyFor(a[0], a[1], a[2]);
          const kb = keyFor(b[0], b[1], b[2]);
          if (ka === kb) continue;
          const ek = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
          const existing = edgeCounts.get(ek);
          if (existing) existing.count += 1;
          else edgeCounts.set(ek, { a, b, count: 1 });
        }
      }

      const boundaryEdges = [];
      for (const item of edgeCounts.values()) {
        if (item.count === 1) boundaryEdges.push(item);
      }
      if (boundaryEdges.length === 0) return null;

      // 6 vertices (2 triangles) per boundary edge quad
      const vCount = boundaryEdges.length * 6;
      const posA = new Float32Array(vCount * 3);
      const posB = new Float32Array(vCount * 3);
      const sides = new Float32Array(vCount);

      let vi = 0;
      const pushVert = (p0, p1, side) => {
        posA[vi * 3] = p0[0]; posA[vi * 3 + 1] = p0[1]; posA[vi * 3 + 2] = p0[2];
        posB[vi * 3] = p1[0]; posB[vi * 3 + 1] = p1[1]; posB[vi * 3 + 2] = p1[2];
        sides[vi] = side;
        vi++;
      };

      for (const { a, b } of boundaryEdges) {
        pushVert(a, b, -1);
        pushVert(b, a, 1);
        pushVert(b, a, -1);
        pushVert(a, b, -1);
        pushVert(b, a, -1);
        pushVert(a, b, 1);
      }

      const posABuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posABuffer);
      gl.bufferData(gl.ARRAY_BUFFER, posA, gl.STATIC_DRAW);

      const posBBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, posB, gl.STATIC_DRAW);

      const sideBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, sideBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, sides, gl.STATIC_DRAW);

      const entry = {
        mode: "edge",
        posABuffer,
        posBBuffer,
        sideBuffer,
        vertexCount: vCount
      };
      this._outlineGeomCache.set(geom, entry);
      return entry;
    }

    // Closed 3D solids: expand triangles & compute smooth averaged normals for back-face hull extrusion
    const positions = new Float32Array(triCount * 9);
    const smoothNormals = new Float32Array(triCount * 9);
    const normalMap = new Map();

    for (let t = 0; t < triCount; t++) {
      const i0 = hasIndices ? rawIndices[t * 3] : t * 3;
      const i1 = hasIndices ? rawIndices[t * 3 + 1] : t * 3 + 1;
      const i2 = hasIndices ? rawIndices[t * 3 + 2] : t * 3 + 2;

      const x0 = rawVerts[i0 * 3], y0 = rawVerts[i0 * 3 + 1], z0 = rawVerts[i0 * 3 + 2];
      const x1 = rawVerts[i1 * 3], y1 = rawVerts[i1 * 3 + 1], z1 = rawVerts[i1 * 3 + 2];
      const x2 = rawVerts[i2 * 3], y2 = rawVerts[i2 * 3 + 1], z2 = rawVerts[i2 * 3 + 2];

      const base = t * 9;
      positions[base] = x0; positions[base + 1] = y0; positions[base + 2] = z0;
      positions[base + 3] = x1; positions[base + 4] = y1; positions[base + 5] = z1;
      positions[base + 6] = x2; positions[base + 7] = y2; positions[base + 8] = z2;

      const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
      const vx = x2 - x0, vy = y2 - y0, vz = z2 - z0;
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen;
      ny /= nLen;
      nz /= nLen;

      for (const [vxPos, vyPos, vzPos] of [[x0, y0, z0], [x1, y1, z1], [x2, y2, z2]]) {
        const k = keyFor(vxPos, vyPos, vzPos);
        let acc = normalMap.get(k);
        if (!acc) {
          acc = [0, 0, 0];
          normalMap.set(k, acc);
        }
        acc[0] += nx;
        acc[1] += ny;
        acc[2] += nz;
      }
    }

    for (let v = 0; v < triCount * 3; v++) {
      const vx = positions[v * 3];
      const vy = positions[v * 3 + 1];
      const vz = positions[v * 3 + 2];
      const acc = normalMap.get(keyFor(vx, vy, vz)) || [0, 1, 0];
      let nx = acc[0];
      let ny = acc[1];
      let nz = acc[2];
      const len = Math.hypot(nx, ny, nz);
      if (len > 1e-5) {
        nx /= len;
        ny /= len;
        nz /= len;
      } else {
        const rLen = Math.hypot(vx, vy, vz) || 1;
        nx = vx / rLen;
        ny = vy / rLen;
        nz = vz / rLen;
      }
      smoothNormals[v * 3] = nx;
      smoothNormals[v * 3 + 1] = ny;
      smoothNormals[v * 3 + 2] = nz;
    }

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, smoothNormals, gl.STATIC_DRAW);

    const entry = {
      mode: "solid",
      posBuffer,
      normalBuffer,
      vertexCount: triCount * 3
    };
    this._outlineGeomCache.set(geom, entry);
    return entry;
  }

  _render3DShadersPass() {
    const res = this._glResources;
    const cam = this.editCamera;
    const canvas = this.engineCanvas;
    if (!res || !cam || !canvas || this.project?.engineType !== "3d") return;

    const gl = res.gl;
    const width = canvas.width;
    const height = canvas.height;
    if (width <= 0 || height <= 0) return;

    const proj = cam.getProjectionMatrix(this._getViewportAspect());
    const view = cam.getViewMatrix();

    // Save current WebGL state so GameLib3D stays completely unaffected
    const prevProgram = gl.getParameter(gl.CURRENT_PROGRAM);
    const prevVao = res.hasVao ? gl.getParameter(gl.VERTEX_ARRAY_BINDING) : null;
    const prevArrayBuf = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
    const prevActiveTex = gl.getParameter(gl.ACTIVE_TEXTURE);
    const prevTex2D = gl.getParameter(gl.TEXTURE_BINDING_2D);
    const prevBlend = gl.isEnabled(gl.BLEND);
    const prevDepthTest = gl.isEnabled(gl.DEPTH_TEST);
    const prevDepthMask = gl.getParameter(gl.DEPTH_WRITEMASK);
    const prevDepthFunc = gl.getParameter(gl.DEPTH_FUNC);
    const prevCull = gl.isEnabled(gl.CULL_FACE);
    const prevCullMode = gl.getParameter(gl.CULL_FACE_MODE);
    const prevPolyOffset = gl.isEnabled(gl.POLYGON_OFFSET_FILL);

    if (res.hasVao) gl.bindVertexArray(null);

    // 1. Render Non-Selectable Coordinate Grid Plane
    if (this.showGrid) {
      gl.useProgram(res.gridProgram);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(-1, -1);

      const gridModel = buildTRSMat4(
        { x: 0, y: 0, z: 0 },
        { x: 0, y: 0, z: 0 },
        { x: res.gridSpan, y: 1, z: res.gridSpan }
      );
      gl.uniformMatrix4fv(res.gridLoc.uModel, false, gridModel);
      gl.uniformMatrix4fv(res.gridLoc.uView, false, view);
      gl.uniformMatrix4fv(res.gridLoc.uProjection, false, proj);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, res.gridTex);
      gl.uniform1i(res.gridLoc.uGridTex, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, res.gridPosBuf);
      gl.enableVertexAttribArray(res.gridLoc.aPosition);
      gl.vertexAttribPointer(res.gridLoc.aPosition, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, res.gridUvBuf);
      gl.enableVertexAttribArray(res.gridLoc.aUv);
      gl.vertexAttribPointer(res.gridLoc.aUv, 2, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      gl.disableVertexAttribArray(res.gridLoc.aPosition);
      gl.disableVertexAttribArray(res.gridLoc.aUv);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.depthMask(true);
    }

    // 2. Render Shader Outline for Selected 3D Mesh
    const scene = this.project?.getActiveScene();
    const selectedObj = scene?.objects?.find(
      (o) => o.id === this.selectedObjectId && o.visible !== false && o.type === "mesh3d"
    );
    if (selectedObj) {
      const mesh = this._editObjectMap.get(selectedObj.id);
      const isPlane = resolvePrimitive(selectedObj) === "plane";
      const outlineBuffers = this._getOutlineBuffersForGeometry(gl, mesh?.geometry, isPlane);

      if (outlineBuffers) {
        const modelMatrix = getMeshModelMatrix(mesh, selectedObj);
        const dpr = Math.min(2, window.devicePixelRatio || 1);

        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.depthMask(true);
        gl.disable(gl.BLEND);

        if (outlineBuffers.mode === "edge") {
          // Boundary-edge ribbon outline for flat Planes
          gl.useProgram(res.edgeOutlineProgram);
          gl.disable(gl.CULL_FACE);
          gl.enable(gl.POLYGON_OFFSET_FILL);
          gl.polygonOffset(-2.0, -2.0);

          gl.uniformMatrix4fv(res.edgeLoc.uModel, false, modelMatrix);
          gl.uniformMatrix4fv(res.edgeLoc.uView, false, view);
          gl.uniformMatrix4fv(res.edgeLoc.uProjection, false, proj);
          gl.uniform2f(res.edgeLoc.uViewport, width, height);
          gl.uniform1f(res.edgeLoc.uOutlineWidth, 2.75 * dpr);
          gl.uniform4f(res.edgeLoc.uOutlineColor, 0.961, 0.620, 0.043, 1.0);

          gl.bindBuffer(gl.ARRAY_BUFFER, outlineBuffers.posABuffer);
          gl.enableVertexAttribArray(res.edgeLoc.aPosA);
          gl.vertexAttribPointer(res.edgeLoc.aPosA, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, outlineBuffers.posBBuffer);
          gl.enableVertexAttribArray(res.edgeLoc.aPosB);
          gl.vertexAttribPointer(res.edgeLoc.aPosB, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, outlineBuffers.sideBuffer);
          gl.enableVertexAttribArray(res.edgeLoc.aSide);
          gl.vertexAttribPointer(res.edgeLoc.aSide, 1, gl.FLOAT, false, 0, 0);

          gl.drawArrays(gl.TRIANGLES, 0, outlineBuffers.vertexCount);

          gl.disableVertexAttribArray(res.edgeLoc.aPosA);
          gl.disableVertexAttribArray(res.edgeLoc.aPosB);
          gl.disableVertexAttribArray(res.edgeLoc.aSide);
          gl.disable(gl.POLYGON_OFFSET_FILL);
        } else {
          // Smooth-normal back-face hull outline for 3D solids
          const normalMatrix = computeNormalMat3FromMat4(modelMatrix);

          gl.useProgram(res.solidOutlineProgram);
          gl.enable(gl.CULL_FACE);
          gl.cullFace(gl.FRONT);

          gl.uniformMatrix4fv(res.solidLoc.uModel, false, modelMatrix);
          gl.uniformMatrix3fv(res.solidLoc.uNormalMatrix, false, normalMatrix);
          gl.uniformMatrix4fv(res.solidLoc.uView, false, view);
          gl.uniformMatrix4fv(res.solidLoc.uProjection, false, proj);
          gl.uniform2f(res.solidLoc.uViewport, width, height);
          gl.uniform1f(res.solidLoc.uOutlineWidth, 2.75 * dpr);
          gl.uniform4f(res.solidLoc.uOutlineColor, 0.961, 0.620, 0.043, 1.0);

          gl.bindBuffer(gl.ARRAY_BUFFER, outlineBuffers.posBuffer);
          gl.enableVertexAttribArray(res.solidLoc.aPosition);
          gl.vertexAttribPointer(res.solidLoc.aPosition, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, outlineBuffers.normalBuffer);
          gl.enableVertexAttribArray(res.solidLoc.aNormal);
          gl.vertexAttribPointer(res.solidLoc.aNormal, 3, gl.FLOAT, false, 0, 0);

          gl.drawArrays(gl.TRIANGLES, 0, outlineBuffers.vertexCount);

          gl.disableVertexAttribArray(res.solidLoc.aPosition);
          gl.disableVertexAttribArray(res.solidLoc.aNormal);
        }
      }
    }

    // Restore WebGL state
    prevPolyOffset ? gl.enable(gl.POLYGON_OFFSET_FILL) : gl.disable(gl.POLYGON_OFFSET_FILL);
    prevCull ? gl.enable(gl.CULL_FACE) : gl.disable(gl.CULL_FACE);
    gl.cullFace(prevCullMode);
    prevDepthTest ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST);
    gl.depthFunc(prevDepthFunc);
    gl.depthMask(prevDepthMask);
    prevBlend ? gl.enable(gl.BLEND) : gl.disable(gl.BLEND);
    gl.activeTexture(prevActiveTex);
    gl.bindTexture(gl.TEXTURE_2D, prevTex2D);
    gl.bindBuffer(gl.ARRAY_BUFFER, prevArrayBuf);
    gl.useProgram(prevProgram);
    if (res.hasVao) gl.bindVertexArray(prevVao);
  }

  _syncEditEngineScene() {
    const game = this.editGame;
    if (!game || !this.project) return;

    const is2D = this.project.engineType === "2d";
    const scene = this.project.getActiveScene();
    this._editObjectMap.clear();

    if (is2D) {
      if (Array.isArray(game.sprites)) game.sprites.length = 0;
      if (Array.isArray(game._sprites)) game._sprites.length = 0;
      if (Array.isArray(game._renderables)) game._renderables.length = 0;

      const bgHex = this.project.config.viewport?.backgroundColor || "#f8fafc";
      game.setClearColor?.(bgHex);

      const GL2D = globalThis.GameLib2D;
      if (!GL2D || !scene) return;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cx = (this.engineCanvas?.width || 800) / 2;
      const cy = (this.engineCanvas?.height || 600) / 2;
      const { x: camX, y: camY, zoom } = this.cam2D;
      const scaledZoom = zoom * dpr;

      for (const obj of scene.objects || []) {
        if (obj.visible === false || obj.type !== "sprite2d") continue;
        const rawW = (obj.appearance?.width || 64) * (obj.transform?.scale?.x ?? 1);
        const rawH = (obj.appearance?.height || 64) * (obj.transform?.scale?.y ?? 1);
        const worldX = obj.transform?.position?.x || 0;
        const worldY = obj.transform?.position?.y || 0;

        const screenW = rawW * scaledZoom;
        const screenH = rawH * scaledZoom;
        const screenX = cx + (worldX - camX) * scaledZoom - screenW / 2;
        const screenY = cy + (worldY - camY) * scaledZoom - screenH / 2;

        const isSelected = obj.id === this.selectedObjectId;
        const sprite = new GL2D.Sprite(
          new GL2D.Coord(screenX, screenY),
          new GL2D.Size(screenW, screenH),
          "init"
        );
        sprite.fillColor = obj.appearance?.color || "#2563eb";
        if (isSelected) {
          sprite.strokeColor = "#f59e0b";
          sprite.lineWidth = 3 * dpr;
        }
        if (sprite.transform && typeof obj.transform?.rotation === "number") {
          sprite.transform.rotation = (obj.transform.rotation * Math.PI) / 180;
        }
        this._editObjectMap.set(obj.id, sprite);
      }
      return;
    }

    // 3D Scene Edit Hydration (skips terrain & physics simulation)
    const existingObjects = typeof game.getObjects === "function" ? game.getObjects() : game._objects;
    if (Array.isArray(existingObjects)) {
      if (typeof game.removeObject === "function") {
        for (const oldObj of [...existingObjects]) {
          game.removeObject(oldObj);
        }
      }
      existingObjects.length = 0;
    }
    if (Array.isArray(game._terrains)) game._terrains.length = 0;
    if (Array.isArray(game.physics?.bodies)) game.physics.bodies.length = 0;

    const rawBg = this.project.config.viewport?.backgroundColor;
    const bgRgba = hexToRgba(!rawBg || rawBg === "#000000" ? "#1e293b" : rawBg);
    if (typeof game.setClearColor === "function") {
      if (game.setClearColor.length >= 3) {
        game.setClearColor(bgRgba[0], bgRgba[1], bgRgba[2], bgRgba[3]);
      } else {
        game.setClearColor(bgRgba);
      }
    }
    if (Array.isArray(game.clearColor)) {
      game.clearColor[0] = bgRgba[0];
      game.clearColor[1] = bgRgba[1];
      game.clearColor[2] = bgRgba[2];
      game.clearColor[3] = bgRgba[3];
    }
    const gl = game.webgl || game.gl;
    if (gl?.clearColor) {
      gl.clearColor(bgRgba[0], bgRgba[1], bgRgba[2], bgRgba[3]);
    }

    const GL3D = globalThis.GameLib3D;
    if (!GL3D || !scene) return;

    const sceneKey = "init";
    const deg2rad = Math.PI / 180;
    let hasLight = false;
    let ambientIntensityTotal = 0;

    for (const obj of scene.objects || []) {
      if (obj.visible === false) continue;

      if (obj.type === "light") {
        hasLight = true;
        const lt = obj.light || {};
        const rgba = hexToRgba(lt.color || "#ffffff");
        const intensity = Number(lt.intensity ?? 1);
        const pos = obj.transform?.position || { x: 0, y: 5, z: 0 };
        const makePos = (dy) =>
          GL3D.Position
            ? new GL3D.Position(pos.x ?? 0, pos.y ?? dy, pos.z ?? 0)
            : { x: pos.x ?? 0, y: pos.y ?? dy, z: pos.z ?? 0 };
        const opts = { color: rgba, intensity, range: Number(lt.range ?? 18) };

        let lightObj = null;
        if (lt.lightType === "ambient" && GL3D.Lighting?.AmbientLight) {
          ambientIntensityTotal += intensity;
          lightObj = new GL3D.Lighting.AmbientLight(game, sceneKey, makePos(0), opts);
        } else if (lt.lightType === "directional" && GL3D.Lighting?.DirectionalLight) {
          lightObj = new GL3D.Lighting.DirectionalLight(game, sceneKey, makePos(10), {
            ...opts,
            direction: { x: -0.5, y: -1, z: -0.3 }
          });
        } else if (GL3D.Lighting?.PointLight) {
          lightObj = new GL3D.Lighting.PointLight(game, sceneKey, makePos(3), opts);
        }
        if (lightObj) {
          game.addObject?.(lightObj);
          this._editObjectMap.set(obj.id, lightObj);
        }
        continue;
      }

      if (obj.type === "mesh3d" && GL3D.Geometry && GL3D.Material && GL3D.Mesh) {
        const prim = resolvePrimitive(obj);
        const G = GL3D.Geometry;
        let geom = null;
        if (prim === "sphere" && G.Sphere) geom = new G.Sphere(0.5, 24, 24);
        else if (prim === "cone" && G.Cone) geom = new G.Cone(0.5, 1, 24);
        else if (prim === "pyramid" && G.Pyramid) geom = new G.Pyramid(1, 1, 1, 4);
        else if (prim === "cylinder" && G.Cylinder) geom = new G.Cylinder(0.5, 1, 24);
        else if (prim === "torus" && G.Torus) geom = new G.Torus(0.35, 0.15, 16, 24);
        else if (prim === "capsule" && G.Capsule) geom = new G.Capsule(0.3, 1, 8, 24);
        else if (prim === "plane" && G.Plane) {
          geom = new G.Plane(1, 1);
          if (typeof geom.updateBuffers === "function" || typeof geom.upload === "function") {
            centerGeometryVertices(geom);
          }
        }
        else geom = new G.Box(1, 1, 1);

        const linkedMat = this.project.materials?.find((m) => m.id === obj.appearance?.materialId);
        const rgba = hexToRgba(linkedMat?.color || obj.appearance?.color || "#2563eb");
        const mat = new GL3D.Material(game).setColor(rgba);
        const mesh = new GL3D.Mesh(game, sceneKey, geom, mat);

        const pos = obj.transform?.position || { x: 0, y: 0, z: 0 };
        const rot = obj.transform?.rotation || { x: 0, y: 0, z: 0 };
        const scl = obj.transform?.scale || { x: 1, y: 1, z: 1 };

        mesh.transform?.position && Object.assign(mesh.transform.position, pos);
        mesh.transform?.rotation &&
          Object.assign(mesh.transform.rotation, {
            x: (rot.x || 0) * deg2rad,
            y: (rot.y || 0) * deg2rad,
            z: (rot.z || 0) * deg2rad
          });
        mesh.transform?.scale && Object.assign(mesh.transform.scale, scl);

        game.addObject?.(mesh);
        this._editObjectMap.set(obj.id, mesh);
      }
    }

    // Editor-only fill lighting so unlit sides of meshes remain readable while editing
    if (GL3D.Lighting) {
      if (!hasLight) {
        if (GL3D.Lighting.AmbientLight) {
          const p = GL3D.Position ? new GL3D.Position(0, 0, 0) : { x: 0, y: 0, z: 0 };
          game.addObject?.(new GL3D.Lighting.AmbientLight(game, sceneKey, p, { color: [0.85, 0.9, 1, 1], intensity: 0.55 }));
        }
        if (GL3D.Lighting.DirectionalLight) {
          const p = GL3D.Position ? new GL3D.Position(6, 12, 8) : { x: 6, y: 12, z: 8 };
          game.addObject?.(
            new GL3D.Lighting.DirectionalLight(game, sceneKey, p, {
              color: [1, 1, 1, 1],
              intensity: 0.85,
              direction: { x: -0.5, y: -1, z: -0.4 }
            })
          );
        }
      } else if (ambientIntensityTotal < 0.45 && GL3D.Lighting.AmbientLight) {
        const p = GL3D.Position ? new GL3D.Position(0, 0, 0) : { x: 0, y: 0, z: 0 };
        game.addObject?.(
          new GL3D.Lighting.AmbientLight(game, sceneKey, p, {
            color: [0.82, 0.88, 1, 1],
            intensity: 0.45 - ambientIntensityTotal
          })
        );
      }
    }
  }

  renderEditPreview() {
    if (!this.project || this._isPureProject()) return;
    if (this.project.engineType === "2d") {
      this._syncEditEngineScene();
    }
    const frameMethod = typeof this.editGame?.draw === "function" ? "draw" : "render";
    if (typeof this.editGame?.[frameMethod] === "function") {
      this.editGame[frameMethod]();
    } else {
      this._render3DShadersPass();
      this._renderEditorOverlay();
    }
  }

  _get3DCameraBasis() {
    const { yaw, pitch } = this.cam3D;
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);

    return {
      forward: { x: sinY * cosP, y: sinP, z: -cosY * cosP },
      right: { x: cosY, y: 0, z: sinY },
      up: { x: -sinY * sinP, y: cosP, z: cosY * sinP }
    };
  }

  _apply3DCamera() {
    const cam = this.editCamera;
    if (!cam?.transform) return;
    const { target, yaw, pitch, distance } = this.cam3D;
    const { forward } = this._get3DCameraBasis();

    cam.transform.position.x = target.x - forward.x * distance;
    cam.transform.position.y = target.y - forward.y * distance;
    cam.transform.position.z = target.z - forward.z * distance;
    cam.transform.rotation.x = pitch;
    cam.transform.rotation.y = yaw;
    cam.transform.rotation.z = 0;
  }

  _resetCamera() {
    if (this.project?.engineType === "2d") {
      const cfg2D = this.project.config?.engine?.mode2d || {};
      this.cam2D = {
        x: cfg2D.cameraPosition?.x ?? 0,
        y: cfg2D.cameraPosition?.y ?? 0,
        zoom: cfg2D.cameraZoom ?? 1
      };
    } else {
      const cfg3D = this.project?.config?.engine?.mode3d || {};
      const pos = cfg3D.cameraPosition || { x: 0, y: 5, z: 11 };
      const target = cfg3D.cameraTarget || { x: 0, y: 0, z: 0 };
      const dx = target.x - pos.x;
      const dy = target.y - pos.y;
      const dz = target.z - pos.z;
      const distance = Math.max(1, Math.hypot(dx, dy, dz));
      const yaw = Math.atan2(dx, -dz);
      const pitch = Math.asin(Math.max(-0.99, Math.min(0.99, dy / distance)));
      this.cam3D = {
        target: { ...target },
        yaw,
        pitch,
        distance
      };
      this._apply3DCamera();
    }
  }

  /* =========================================================================
   * Editor Overlay (2D Grid/Boxes, 3D Gizmo Arrows, Light Icons & Triad)
   * ========================================================================= */

  _renderEditorOverlay() {
    const ctx = this.overlayCtx;
    const canvas = this.overlayCanvas;
    if (!ctx || !canvas || !this.project) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    this._screenHitBoxes = [];
    this._gizmoHandles = [];

    const is2D = this.project.engineType === "2d";
    const scene = this.project.getActiveScene();
    if (scene) {
      if (is2D) {
        this._render2DOverlay(ctx, width, height, scene);
      } else {
        this._render3DOverlay(ctx, width, height, scene);
      }
    }

    ctx.restore();
  }

  _render2DOverlay(ctx, width, height, scene) {
    const { x: camX, y: camY, zoom } = this.cam2D;
    const cx = width / 2;
    const cy = height / 2;

    if (this.showGrid) {
      const step = (this.project.config.engine?.mode2d?.gridSize || 32) * zoom;
      if (step >= 6) {
        const offsetX = ((cx - camX * zoom) % step + step) % step;
        const offsetY = ((cy - camY * zoom) % step + step) % step;
        ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = offsetX; x <= width; x += step) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
        }
        for (let y = offsetY; y <= height; y += step) {
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.stroke();

        const ox = cx - camX * zoom;
        const oy = cy - camY * zoom;
        ctx.strokeStyle = "rgba(37, 99, 235, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ox, 0);
        ctx.lineTo(ox, height);
        ctx.moveTo(0, oy);
        ctx.lineTo(width, oy);
        ctx.stroke();
      }
    }

    for (const obj of scene.objects || []) {
      if (obj.visible === false) continue;
      const pos = obj.transform?.position || { x: 0, y: 0 };
      const scl = obj.transform?.scale || { x: 1, y: 1 };
      const sx = cx + (pos.x - camX) * zoom;
      const sy = cy + (pos.y - camY) * zoom;
      const isSelected = obj.id === this.selectedObjectId;

      if (obj.type === "light") {
        ctx.save();
        ctx.fillStyle = obj.light?.color || "#f59e0b";
        ctx.strokeStyle = isSelected ? "#f59e0b" : "#0f172a";
        ctx.lineWidth = isSelected ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        this._screenHitBoxes.push({
          id: obj.id,
          isGizmo: true,
          area: 100,
          minX: sx - 12,
          maxX: sx + 12,
          minY: sy - 12,
          maxY: sy + 12
        });
        continue;
      }

      const w = (obj.appearance?.width || 64) * (scl.x ?? 1) * zoom;
      const h = (obj.appearance?.height || 64) * (scl.y ?? 1) * zoom;
      const rotRad = ((obj.transform?.rotation || 0) * Math.PI) / 180;

      this._screenHitBoxes.push({
        id: obj.id,
        area: Math.max(1, w * h),
        cx: sx,
        cy: sy,
        halfW: w / 2,
        halfH: h / 2,
        rotRad
      });

      if (isSelected) {
        const hw = w / 2;
        const hh = h / 2;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(rotRad);
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2;
        ctx.strokeRect(-hw, -hh, w, h);
        ctx.fillStyle = "#ffffff";
        const r = 4;
        for (const [hx, hy] of [
          [-hw, -hh],
          [hw, -hh],
          [-hw, hh],
          [hw, hh]
        ]) {
          ctx.fillRect(hx - r, hy - r, r * 2, r * 2);
          ctx.strokeRect(hx - r, hy - r, r * 2, r * 2);
        }
        ctx.restore();
      }
    }
  }

  _render3DOverlay(ctx, width, height, scene) {
    const cam = this.editCamera;
    if (!cam) return;

    const proj = cam.getProjectionMatrix(this._getViewportAspect());
    const view = cam.getViewMatrix();
    const viewProj = multiplyMat4(new Float32Array(16), proj, view);

    let selectedObj = null;

    // 1. Positional / Directional Light Gizmos (Grid & Mesh Outlines are rendered in WebGL shaders)
    for (const obj of scene.objects || []) {
      if (obj.visible === false) continue;
      const isSelected = obj.id === this.selectedObjectId;
      if (isSelected) selectedObj = obj;

      if (obj.type !== "light") continue;
      const ltType = obj.light?.lightType || "point";
      if (ltType === "ambient") continue;

      const pos = obj.transform?.position || { x: 0, y: 0, z: 0 };
      const lx = pos.x || 0;
      const ly = pos.y || 0;
      const lz = pos.z || 0;
      const pt = projectPoint3D([lx, ly, lz], viewProj, width, height);
      const groundPt = projectPoint3D([lx, 0, lz], viewProj, width, height);
      const lightColor = obj.light?.color || "#fbbf24";

      if (Math.abs(ly) > 0.05) {
        const dropSeg = projectClippedSegment3D([lx, ly, lz], [lx, 0, lz], viewProj, width, height);
        if (dropSeg) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = isSelected ? "rgba(245, 158, 11, 0.78)" : "rgba(251, 191, 36, 0.45)";
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(dropSeg[0].x, dropSeg[0].y);
          ctx.lineTo(dropSeg[1].x, dropSeg[1].y);
          ctx.stroke();
          ctx.restore();
        }
        if (groundPt) {
          ctx.save();
          ctx.strokeStyle = isSelected ? "#f59e0b" : "rgba(251, 191, 36, 0.52)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(groundPt.x, groundPt.y, 3.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      if (!pt) continue;

      ctx.save();
      ctx.strokeStyle = isSelected ? "#f59e0b" : lightColor;
      ctx.lineWidth = isSelected ? 1.8 : 1.25;
      const rInner = 8.5;
      const rOuter = 13;
      ctx.beginPath();
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        ctx.moveTo(pt.x + Math.cos(ang) * rInner, pt.y + Math.sin(ang) * rInner);
        ctx.lineTo(pt.x + Math.cos(ang) * rOuter, pt.y + Math.sin(ang) * rOuter);
      }
      ctx.stroke();

      ctx.fillStyle = lightColor;
      ctx.strokeStyle = isSelected ? "#f59e0b" : "#0f172a";
      ctx.lineWidth = isSelected ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      this._screenHitBoxes.push({
        id: obj.id,
        isGizmo: true,
        area: 120,
        depth: pt.w,
        minX: pt.x - 13,
        maxX: pt.x + 13,
        minY: pt.y - 13,
        maxY: pt.y + 13
      });
    }

    // 2. Interactive 3D Gizmo (Translate / Rotate / Scale)
    if (selectedObj?.transform?.position) {
      const mesh = this._editObjectMap.get(selectedObj.id);
      const modelMatrix = getMeshModelMatrix(mesh, selectedObj);
      const [ox, oy, oz] = transformPointMat4(modelMatrix, 0, 0, 0);
      const originPt = projectPoint3D([ox, oy, oz], viewProj, width, height);

      if (originPt) {
        const camPos = cam.transform.position;
        const distToObj = Math.max(1.5, Math.hypot(ox - camPos.x, oy - camPos.y, oz - camPos.z));
        const gizmoLen = distToObj * 0.16;
        const activeMode =
          selectedObj.type === "mesh3d" ? this.transformMode : "translate";

        if (activeMode === "rotate") {
          this._renderRotateGizmo(ctx, width, height, viewProj, selectedObj, [ox, oy, oz], gizmoLen, camPos);
        } else if (activeMode === "scale") {
          this._renderScaleGizmo(ctx, width, height, viewProj, selectedObj, [ox, oy, oz], originPt, gizmoLen);
        } else {
          this._renderTranslateGizmo(ctx, width, height, viewProj, selectedObj, [ox, oy, oz], originPt, gizmoLen);
        }

        // Live readout pill while dragging rotate or scale
        const activeDrag = this.pointerState?.gizmoDrag;
        if (activeDrag && (activeDrag.type === "rotate" || activeDrag.type === "scale")) {
          const text =
            activeDrag.type === "rotate"
              ? `${activeDrag.axis.toUpperCase()}: ${selectedObj.transform.rotation[activeDrag.axis]}°`
              : activeDrag.axis === "all"
                ? `Scale: ${selectedObj.transform.scale.x}×`
                : `S${activeDrag.axis.toUpperCase()}: ${selectedObj.transform.scale[activeDrag.axis]}×`;
          ctx.save();
          ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
          const tw = ctx.measureText(text).width + 12;
          ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
          ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(originPt.x - tw / 2, originPt.y - 34, tw, 20, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#f8fafc";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(text, originPt.x, originPt.y - 24);
          ctx.restore();
        }
      }
    }

    // 3. Interactive Top-Right 3D ViewCube
    this._renderViewCube(ctx, width - 52, 92);
  }

  _renderTranslateGizmo(ctx, width, height, viewProj, selectedObj, origin, originPt, gizmoLen) {
    const [ox, oy, oz] = origin;
    const axes = [
      { axis: "x", dir: [1, 0, 0], color: "#ef4444", label: "X" },
      { axis: "y", dir: [0, 1, 0], color: "#22c55e", label: "Y" },
      { axis: "z", dir: [0, 0, 1], color: "#3b82f6", label: "Z" }
    ];
    const activeAxis = this.pointerState?.gizmoDrag?.axis || this._hoveredGizmoAxis;

    ctx.save();
    ctx.lineCap = "round";
    ctx.font = "700 10px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const item of axes) {
      const endWorld = [ox + item.dir[0] * gizmoLen, oy + item.dir[1] * gizmoLen, oz + item.dir[2] * gizmoLen];
      const endPt = projectPoint3D(endWorld, viewProj, width, height);
      if (!endPt) continue;

      const sdx = endPt.x - originPt.x;
      const sdy = endPt.y - originPt.y;
      const screenLen = Math.hypot(sdx, sdy);
      if (screenLen < 4) continue;

      const ux = sdx / screenLen;
      const uy = sdy / screenLen;
      const isActive = activeAxis === item.axis;
      const drawColor = isActive ? "#fbbf24" : item.color;

      ctx.globalAlpha = activeAxis && !isActive ? 0.35 : 1;
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = isActive ? 3.4 : 2.6;
      ctx.beginPath();
      ctx.moveTo(originPt.x, originPt.y);
      ctx.lineTo(endPt.x, endPt.y);
      ctx.stroke();

      // Arrowhead
      const tipLen = 10;
      const tipHalfW = 4.5;
      ctx.fillStyle = drawColor;
      ctx.beginPath();
      ctx.moveTo(endPt.x + ux * 4, endPt.y + uy * 4);
      ctx.lineTo(endPt.x - ux * tipLen - uy * tipHalfW, endPt.y - uy * tipLen + ux * tipHalfW);
      ctx.lineTo(endPt.x - ux * tipLen + uy * tipHalfW, endPt.y - uy * tipLen - ux * tipHalfW);
      ctx.closePath();
      ctx.fill();

      ctx.fillText(item.label, endPt.x + ux * 13, endPt.y + uy * 13);

      this._gizmoHandles.push({
        type: "translate",
        objectId: selectedObj.id,
        axis: item.axis,
        axisDirection: item.dir,
        origin,
        x1: originPt.x,
        y1: originPt.y,
        x2: endPt.x,
        y2: endPt.y,
        ux,
        uy,
        worldPerPixel: gizmoLen / screenLen
      });
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(originPt.x, originPt.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderScaleGizmo(ctx, width, height, viewProj, selectedObj, origin, originPt, gizmoLen) {
    const [ox, oy, oz] = origin;
    const deg2rad = Math.PI / 180;
    const rot = selectedObj.transform?.rotation || { x: 0, y: 0, z: 0 };
    const rotMat = buildTRSMat4(
      { x: 0, y: 0, z: 0 },
      { x: (rot.x || 0) * deg2rad, y: (rot.y || 0) * deg2rad, z: (rot.z || 0) * deg2rad },
      { x: 1, y: 1, z: 1 }
    );
    const axes = [
      { axis: "x", dir: vec3Normalize(transformDirMat4(rotMat, 1, 0, 0)), color: "#ef4444", label: "X" },
      { axis: "y", dir: vec3Normalize(transformDirMat4(rotMat, 0, 1, 0)), color: "#22c55e", label: "Y" },
      { axis: "z", dir: vec3Normalize(transformDirMat4(rotMat, 0, 0, 1)), color: "#3b82f6", label: "Z" }
    ];
    const activeAxis = this.pointerState?.gizmoDrag?.axis || this._hoveredGizmoAxis;

    ctx.save();
    ctx.lineCap = "round";
    ctx.font = "700 10px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const item of axes) {
      const endWorld = [ox + item.dir[0] * gizmoLen, oy + item.dir[1] * gizmoLen, oz + item.dir[2] * gizmoLen];
      const endPt = projectPoint3D(endWorld, viewProj, width, height);
      if (!endPt) continue;

      const sdx = endPt.x - originPt.x;
      const sdy = endPt.y - originPt.y;
      const screenLen = Math.hypot(sdx, sdy);
      if (screenLen < 4) continue;

      const ux = sdx / screenLen;
      const uy = sdy / screenLen;
      const isActive = activeAxis === item.axis || activeAxis === "all";
      const drawColor = isActive ? "#fbbf24" : item.color;

      ctx.globalAlpha = activeAxis && !isActive ? 0.35 : 1;
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = isActive ? 3.2 : 2.5;
      ctx.beginPath();
      ctx.moveTo(originPt.x, originPt.y);
      ctx.lineTo(endPt.x, endPt.y);
      ctx.stroke();

      // Square cube cap to distinguish Scale from Move
      const s = isActive ? 5.5 : 4.5;
      ctx.fillStyle = drawColor;
      ctx.fillRect(endPt.x - s, endPt.y - s, s * 2, s * 2);
      ctx.fillText(item.label, endPt.x + ux * 13, endPt.y + uy * 13);

      this._gizmoHandles.push({
        type: "scale",
        objectId: selectedObj.id,
        axis: item.axis,
        axisDirection: item.dir,
        origin,
        gizmoLen,
        x1: originPt.x,
        y1: originPt.y,
        x2: endPt.x,
        y2: endPt.y,
        ux,
        uy,
        worldPerPixel: gizmoLen / screenLen
      });
    }

    // Center uniform scale handle
    const centerActive = activeAxis === "all";
    ctx.globalAlpha = 1;
    ctx.fillStyle = centerActive ? "#fbbf24" : "#f8fafc";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.fillRect(originPt.x - 5.5, originPt.y - 5.5, 11, 11);
    ctx.strokeRect(originPt.x - 5.5, originPt.y - 5.5, 11, 11);

    this._gizmoHandles.push({
      type: "scale",
      objectId: selectedObj.id,
      axis: "all",
      origin,
      gizmoLen,
      cx: originPt.x,
      cy: originPt.y,
      radius: 10
    });
    ctx.restore();
  }

  _renderRotateGizmo(ctx, width, height, viewProj, selectedObj, origin, gizmoLen, camPos) {
    const [ox, oy, oz] = origin;
    const deg2rad = Math.PI / 180;
    const rot = selectedObj.transform?.rotation || { x: 0, y: 0, z: 0 };
    const axes = getEulerAxes({
      x: (rot.x || 0) * deg2rad,
      y: (rot.y || 0) * deg2rad,
      z: (rot.z || 0) * deg2rad
    });
    const toCam = vec3Normalize([camPos.x - ox, camPos.y - oy, camPos.z - oz]);
    const activeAxis = this.pointerState?.gizmoDrag?.axis || this._hoveredGizmoAxis;
    const segments = 48;

    ctx.save();
    ctx.lineCap = "round";

    for (const item of axes) {
      const n = vec3Normalize(item.dir);
      const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const u = vec3Normalize(vec3Cross(ref, n));
      const v = vec3Normalize(vec3Cross(n, u));
      const isActive = activeAxis === item.axis;
      const drawColor = isActive ? "#fbbf24" : item.color;
      const hitSegments = [];

      for (let i = 0; i < segments; i++) {
        const t0 = (i / segments) * Math.PI * 2;
        const t1 = ((i + 1) / segments) * Math.PI * 2;
        const c0 = Math.cos(t0), s0 = Math.sin(t0);
        const c1 = Math.cos(t1), s1 = Math.sin(t1);

        const p0 = [
          ox + (u[0] * c0 + v[0] * s0) * gizmoLen,
          oy + (u[1] * c0 + v[1] * s0) * gizmoLen,
          oz + (u[2] * c0 + v[2] * s0) * gizmoLen
        ];
        const p1 = [
          ox + (u[0] * c1 + v[0] * s1) * gizmoLen,
          oy + (u[1] * c1 + v[1] * s1) * gizmoLen,
          oz + (u[2] * c1 + v[2] * s1) * gizmoLen
        ];
        const seg = projectClippedSegment3D(p0, p1, viewProj, width, height);
        if (!seg) continue;

        const mid = [
          (p0[0] + p1[0]) * 0.5 - ox,
          (p0[1] + p1[1]) * 0.5 - oy,
          (p0[2] + p1[2]) * 0.5 - oz
        ];
        const front = vec3Dot(mid, toCam) >= -0.05 * gizmoLen;

        ctx.strokeStyle = drawColor;
        ctx.lineWidth = isActive ? 3.5 : 2.5;
        ctx.globalAlpha = activeAxis && !isActive ? (front ? 0.25 : 0.08) : (front ? 0.96 : 0.24);
        ctx.beginPath();
        ctx.moveTo(seg[0].x, seg[0].y);
        ctx.lineTo(seg[1].x, seg[1].y);
        ctx.stroke();

        hitSegments.push({
          x1: seg[0].x,
          y1: seg[0].y,
          x2: seg[1].x,
          y2: seg[1].y,
          front
        });
      }

      this._gizmoHandles.push({
        type: "rotate",
        objectId: selectedObj.id,
        axis: item.axis,
        axisNormal: n,
        u,
        v,
        origin,
        segments: hitSegments
      });
    }

    ctx.restore();
  }

  _renderViewCube(ctx, cx, cy) {
    const { right, up, forward } = this._get3DCameraBasisFromView();
    const cubeSize = 36;
    const half = 0.5;

    const project = (p) => ({
      x: cx + (p[0] * right.x + p[1] * right.y + p[2] * right.z) * cubeSize,
      y: cy - (p[0] * up.x + p[1] * up.y + p[2] * up.z) * cubeSize,
      depth: p[0] * forward.x + p[1] * forward.y + p[2] * forward.z
    });

    this._viewCubeBounds = { cx, cy, hitRadius: 40 };
    this._viewCubeFaces = [];

    ctx.save();
    // Subtle circular ring behind the cube (draggable area)
    ctx.fillStyle = "rgba(15, 23, 42, 0.58)";
    ctx.strokeStyle =
      this.pointerState?.viewCubeDrag
        ? "rgba(251, 191, 36, 0.85)"
        : "rgba(148, 163, 184, 0.30)";
    ctx.lineWidth = this.pointerState?.viewCubeDrag ? 1.8 : 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Small RGB reference axes anchored at the (-0.5, -0.5, -0.5) cube corner
    const drawCornerAxes = (frontPass) => {
      const origin = [-half, -half, -half];
      const axisLen = 1.25;
      const defs = [
        { end: [-half + axisLen, -half, -half], color: "#ef4444" },
        { end: [-half, -half + axisLen, -half], color: "#22c55e" },
        { end: [-half, -half, -half + axisLen], color: "#3b82f6" }
      ];
      for (const a of defs) {
        const p0 = project(origin);
        const p1 = project(a.end);
        const isFront = (p0.depth + p1.depth) * 0.5 <= 0;
        if (isFront !== frontPass) continue;
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    };

    drawCornerAxes(false);

    const visibleFaces = VIEW_CUBE_FACES.map((face) => {
      const facing = -(
        face.normal[0] * forward.x +
        face.normal[1] * forward.y +
        face.normal[2] * forward.z
      );
      return { face, facing };
    })
      .filter((item) => item.facing > 0.001)
      .sort((a, b) => a.facing - b.facing);

    ctx.font = "700 10px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const { face } of visibleFaces) {
      const n = face.normal;
      const u = face.u;
      const v = face.v;
      const center = [n[0] * half, n[1] * half, n[2] * half];
      const corners = [
        [-1, -1],
        [ 1, -1],
        [ 1,  1],
        [-1,  1]
      ].map(([su, sv]) =>
        project([
          center[0] + u[0] * su * half + v[0] * sv * half,
          center[1] + u[1] * su * half + v[1] * sv * half,
          center[2] + u[2] * su * half + v[2] * sv * half
        ])
      );

      const isHovered = this._hoveredViewCubeFace === face.id && !this.pointerState?.viewCubeDrag;

      ctx.beginPath();
      ctx.moveTo(corners[0].x, corners[0].y);
      ctx.lineTo(corners[1].x, corners[1].y);
      ctx.lineTo(corners[2].x, corners[2].y);
      ctx.lineTo(corners[3].x, corners[3].y);
      ctx.closePath();

      ctx.fillStyle = isHovered ? "#fbbf24" : face.color;
      ctx.globalAlpha = isHovered ? 0.96 : 0.86;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.72)";
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Affine-map label flat onto the projected cube face
      const cPt = project(center);
      const ux = (u[0] * right.x + u[1] * right.y + u[2] * right.z) * cubeSize;
      const uy = -(u[0] * up.x + u[1] * up.y + u[2] * up.z) * cubeSize;
      const vx = (v[0] * right.x + v[1] * right.y + v[2] * right.z) * cubeSize;
      const vy = -(v[0] * up.x + v[1] * up.y + v[2] * up.z) * cubeSize;

      ctx.save();
      ctx.translate(cPt.x, cPt.y);
      ctx.transform(ux / cubeSize, uy / cubeSize, -vx / cubeSize, -vy / cubeSize, 0, 0);
      ctx.fillStyle = isHovered ? "#0f172a" : "#ffffff";
      ctx.fillText(face.label, 0, 0.5);
      ctx.restore();

      this._viewCubeFaces.push({ face, corners });
    }

    drawCornerAxes(true);
    ctx.restore();
  }

  /* =========================================================================
   * Standalone Compiled Code Builder (Transparent Engine + Scene + Logic)
   * ========================================================================= */

  async compileProjectCode() {
    if (!this.project) return "";
    const project = this.project;
    const is2D = project.engineType === "2d";
    const scene = project.getActiveScene();
    const vp = project.config.viewport || {};
    const phys = project.config.physics || {};

    const defs = [
      ...BlockTypes.normalizeBlocks(BlockTypes.LogicBlocks),
      ...BlockTypes.normalizeBlocks(BlockTypes.GameLibCoreBlocks),
      ...BlockTypes.normalizeBlocks(is2D ? BlockTypes.GameLib2DBlocks : BlockTypes.GameLib3DBlocks),
      ...buildExtraLogicBlockDefs()
    ];
    const defMap = new Map(defs.map((d) => [d.typeId, d]));

    const lines = [];
    lines.push(`// ============================================================================`);
    lines.push(`// Generated Standalone Game Code — "${project.metadata?.name || "Untitled"}" (${project.engineType.toUpperCase()})`);
    lines.push(`// ============================================================================`);
    lines.push(`const canvas = document.getElementById("game-canvas");`);
    lines.push(`canvas.width = ${Number(vp.width || 1280)};`);
    lines.push(`canvas.height = ${Number(vp.height || 720)};`);
    if (!this._isPureProject()) {
      lines.push(`var game = null;`);
    }
    lines.push(``);

    const embeddedAssets = {};
    for (const asset of project.assets || []) {
      const blob = await project.getAssetBlob?.(asset.id);
      const dataUrl = await blobToDataUrl(blob);
      embeddedAssets[asset.id] = {
        id: asset.id,
        name: asset.name,
        category: asset.category || "other",
        mimeType: asset.mimeType || blob?.type || "application/octet-stream",
        meta: asset.meta || {},
        dataUrl
      };
    }

    lines.push(`// --- Embedded Project Assets ---`);
    lines.push(`const EMBEDDED_ASSETS = ${JSON.stringify(embeddedAssets, null, 2)};`);
    lines.push(requestOverrides);
    lines.push(``);

    if (this._isPureProject()) {
      const entryScript = project.scripts?.[0]?.source || "";
      const pureResources = is2D
        ? {}
        : {
            materials: project.materials || [],
            models: project.models || []
          };

      lines.push(`// --- Pure Project Resources & Embedded Asset Helpers ---`);
      lines.push(`const PROJECT_RESOURCES = ${JSON.stringify(pureResources, null, 2)};`);
      lines.push(`const ProjectAssets = (() => {`);
      lines.push(`  const _isExternalUrl = (v) => /^(?:https?:)?\\/\\//i.test(String(v || "").trim());`);
      lines.push(`  const resolveAssetId = (idOrName) => {`);
      lines.push(`    const key = String(idOrName || "").trim();`);
      lines.push(`    if (!key || _isExternalUrl(key)) return null;`);
      lines.push(`    if (EMBEDDED_ASSETS[key]) return key;`);
      lines.push(`    for (const [id, entry] of Object.entries(EMBEDDED_ASSETS)) {`);
      lines.push(`      if (entry?.name === key) return id;`);
      lines.push(`    }`);
      lines.push(`    return null;`);
      lines.push(`  };`);
      lines.push(`  const resolveEmbeddedAssetUrl = (idOrName) => {`);
      lines.push(`    if (_isExternalUrl(idOrName)) throw new Error("External URLs are disabled. Use a project asset ID or name.");`);
      lines.push(`    const id = resolveAssetId(idOrName);`);
      lines.push(`    const dataUrl = id ? EMBEDDED_ASSETS[id]?.dataUrl : null;`);
      lines.push(`    if (!dataUrl) throw new Error("Embedded asset not found: " + String(idOrName || ""));`);
      lines.push(`    return { id, dataUrl };`);
      lines.push(`  };`);
      lines.push(`  const getAssetDataUrl = (idOrName) => resolveEmbeddedAssetUrl(idOrName).dataUrl;`);
      lines.push(`  const getAssetBlob = (idOrName) => {`);
      lines.push(`    const { dataUrl } = resolveEmbeddedAssetUrl(idOrName);`);
      lines.push(`    const [header, b64] = dataUrl.split(",");`);
      lines.push(`    const mime = header.match(/:(.*?);/)?.[1] || "application/octet-stream";`);
      lines.push(`    const bin = atob(b64);`);
      lines.push(`    const bytes = new Uint8Array(bin.length);`);
      lines.push(`    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);`);
      lines.push(`    return new Blob([bytes], { type: mime });`);
      lines.push(`  };`);
      lines.push(`  const loadAssetImage = (idOrName) => {`);
      lines.push(`    const { dataUrl } = resolveEmbeddedAssetUrl(idOrName);`);
      lines.push(`    return new Promise((resolve, reject) => {`);
      lines.push(`      const img = new Image();`);
      lines.push(`      img.onload = () => resolve(img);`);
      lines.push(`      img.onerror = () => reject(new Error("Failed to decode image asset: " + String(idOrName || "")));`);
      lines.push(`      img.src = dataUrl;`);
      lines.push(`    });`);
      lines.push(`  };`);
      lines.push(`  const loadProjectAsset = async (type, idOrName) => {`);
      lines.push(`    const { id, dataUrl } = resolveEmbeddedAssetUrl(idOrName);`);
      lines.push(`    const mgr = globalThis.GameLibCore?.AssetManager?.shared;`);
      lines.push(`    if (typeof mgr?.load === "function") return mgr.load(type, dataUrl);`);
      lines.push(`    if (type === "image") return loadAssetImage(id);`);
      lines.push(`    const blob = getAssetBlob(id);`);
      lines.push(`    if (type === "json") return JSON.parse(await blob.text());`);
      lines.push(`    if (type === "text") return blob.text();`);
      lines.push(`    if (type === "arraybuffer") return blob.arrayBuffer();`);
      lines.push(`    return blob;`);
      lines.push(`  };`);
      lines.push(`  return { resolveAssetId, resolveEmbeddedAssetUrl, getAssetDataUrl, getAssetBlob, loadAssetImage, loadProjectAsset };`);
      lines.push(`})();`);
      lines.push(`globalThis.ProjectAssets = ProjectAssets;`);
      lines.push(``);
      lines.push(`// Pause / Resume bridge (works when the script assigns globalThis.game = game)`);
      lines.push(`window.addEventListener("message", (e) => {`);
      lines.push(`  const msg = e.data;`);
      lines.push(`  if (!msg || msg.source !== "gamelib-ide") return;`);
      lines.push(`  const g = globalThis.game;`);
      lines.push(`  if (!g) return;`);
      lines.push(`  if (msg.type === "pause") {`);
      lines.push(`    g.pause?.();`);
      lines.push(`    g.setActive?.(false);`);
      lines.push(`    g.setRendering?.(false);`);
      lines.push(`    g.inputManager?.setActive?.(false);`);
      lines.push(`  } else if (msg.type === "resume") {`);
      lines.push(`    g.resume?.();`);
      lines.push(`    g.setActive?.(true);`);
      lines.push(`    g.setRendering?.(true);`);
      lines.push(`    g.inputManager?.setActive?.(true);`);
      lines.push(`  }`);
      lines.push(`});`);
      lines.push(``);
      lines.push(`// --- Single Project Script ---`);
      lines.push(entryScript);

      const fullCode = lines.join("\n");
      this.onCompiledCode?.(fullCode);
      return fullCode;
    }

    if (is2D) {
      lines.push(`const renderCanvas = document.createElement("canvas");`);
      lines.push(`renderCanvas.width = canvas.width;`);
      lines.push(`renderCanvas.height = canvas.height;`);
      lines.push(`const renderCtx = GameLib2D.GameLib.getContext(renderCanvas);`);
      lines.push(`const viewportCtx = GameLib2D.GameLib.getContext(canvas);`);
      lines.push(`game = new GameLib2D.GameLib(renderCanvas, renderCtx, canvas, viewportCtx, {`);
      lines.push(`  canvas,`);
      lines.push(`  width: canvas.width,`);
      lines.push(`  height: canvas.height`);
      lines.push(`});`);
      lines.push(`const gl = null;`);
    } else {
      const preferWebGL2 = vp.webgl2 !== false;
      if (preferWebGL2) {
        lines.push(`let gl = GameLib3D.GameLib.getContext(canvas, true);`);
        lines.push(`let webGL2 = true;`);
        lines.push(`if (!gl) {`);
        lines.push(`  gl = GameLib3D.GameLib.getContext(canvas, false);`);
        lines.push(`  webGL2 = false;`);
        lines.push(`}`);
      } else {
        lines.push(`const gl = GameLib3D.GameLib.getContext(canvas, false);`);
        lines.push(`const webGL2 = false;`);
      }
      lines.push(`game = new GameLib3D.GameLib(canvas, gl, {`);
      lines.push(`  canvas,`);
      lines.push(`  width: canvas.width,`);
      lines.push(`  height: canvas.height,`);
      lines.push(`  webGL2`);
      lines.push(`});`);
    }

    lines.push(``);
    lines.push(`game.getAssetDataUrl = (assetId) => EMBEDDED_ASSETS[assetId]?.dataUrl || null;`);
    lines.push(`game.getAssetBlob = (assetId) => {`);
    lines.push(`  const dataUrl = EMBEDDED_ASSETS[assetId]?.dataUrl;`);
    lines.push(`  if (!dataUrl) return null;`);
    lines.push(`  const [header, b64] = dataUrl.split(",");`);
    lines.push(`  const mime = header.match(/:(.*?);/)?.[1] || "application/octet-stream";`);
    lines.push(`  const bin = atob(b64);`);
    lines.push(`  const bytes = new Uint8Array(bin.length);`);
    lines.push(`  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);`);
    lines.push(`  return new Blob([bytes], { type: mime });`);
    lines.push(`};`);
    lines.push(`game.loadAssetImage = (assetId) => new Promise((resolve) => {`);
    lines.push(`  const dataUrl = EMBEDDED_ASSETS[assetId]?.dataUrl;`);
    lines.push(`  if (!dataUrl) return resolve(null);`);
    lines.push(`  const img = new Image();`);
    lines.push(`  img.onload = () => resolve(img);`);
    lines.push(`  img.onerror = () => resolve(null);`);
    lines.push(`  img.src = dataUrl;`);
    lines.push(`});`);
    lines.push(``);

    lines.push(`globalThis.game = game;`);
    lines.push(``);

    const loadingScreenConfig = project.config?.loadingScreen || {};
    lines.push(`// --- Loading Screen Config & Embedded Asset Helpers ---`);
    lines.push(`const { logoAssetId: _lsLogoId, backgroundImageAssetId: _lsBgId, ..._lsConfig } = ${JSON.stringify(loadingScreenConfig)};`);
    lines.push(`if (Object.keys(_lsConfig).length) game.setLoadingConfig({ ..._lsConfig });`);
    lines.push(`const _isExternalUrl = (v) => /^(?:https?:)?\\/\\//i.test(String(v || "").trim());`);
    lines.push(`game.resolveAssetId = (idOrName) => {`);
    lines.push(`  const key = String(idOrName || "").trim();`);
    lines.push(`  if (!key || _isExternalUrl(key)) return null;`);
    lines.push(`  if (EMBEDDED_ASSETS[key]) return key;`);
    lines.push(`  for (const [id, entry] of Object.entries(EMBEDDED_ASSETS)) {`);
    lines.push(`    if (entry?.name === key) return id;`);
    lines.push(`  }`);
    lines.push(`  return null;`);
    lines.push(`};`);
    lines.push(`game.resolveEmbeddedAssetUrl = (idOrName) => {`);
    lines.push(`  if (_isExternalUrl(idOrName)) throw new Error("External URLs are disabled. Use a project asset ID or name.");`);
    lines.push(`  const id = game.resolveAssetId(idOrName);`);
    lines.push(`  const dataUrl = id ? EMBEDDED_ASSETS[id]?.dataUrl : null;`);
    lines.push(`  if (!dataUrl) throw new Error("Embedded asset not found: " + String(idOrName || ""));`);
    lines.push(`  return { id, dataUrl };`);
    lines.push(`};`);
    lines.push(`game.loadProjectAsset = async (type, idOrName) => {`);
    lines.push(`  const { id, dataUrl } = game.resolveEmbeddedAssetUrl(idOrName);`);
    lines.push(`  const mgr = globalThis.GameLibCore?.AssetManager?.shared;`);
    lines.push(`  if (typeof mgr?.load === "function") return mgr.load(type, dataUrl);`);
    lines.push(`  if (type === "image") {`);
    lines.push(`    const img = await game.loadAssetImage(id);`);
    lines.push(`    if (!img) throw new Error("Failed to decode image asset: " + id);`);
    lines.push(`    return img;`);
    lines.push(`  }`);
    lines.push(`  const blob = game.getAssetBlob(id);`);
    lines.push(`  if (!blob) throw new Error("Blob missing for asset: " + id);`);
    lines.push(`  if (type === "json") return JSON.parse(await blob.text());`);
    lines.push(`  if (type === "text") return blob.text();`);
    lines.push(`  if (type === "arraybuffer") return blob.arrayBuffer();`);
    lines.push(`  return blob;`);
    lines.push(`};`);
    lines.push(`if (_lsLogoId) {`);
    lines.push(`  const _logo = await game.loadAssetImage(_lsLogoId);`);
    lines.push(`  if (_logo) {`);
    lines.push(`    _lsConfig.logo = _logo;`);
    lines.push(`    game.setLoadingConfig({ ..._lsConfig });`);
    lines.push(`  }`);
    lines.push(`}`);
    lines.push(`if (_lsBgId) {`);
    lines.push(`  const _bg = await game.loadAssetImage(_lsBgId);`);
    lines.push(`  if (_bg) {`);
    lines.push(`    _lsConfig.backgroundImage = _bg;`);
    lines.push(`    game.setLoadingConfig({ ..._lsConfig });`);
    lines.push(`  }`);
    lines.push(`}`);
    lines.push(``);

    const bgHex = vp.backgroundColor || (is2D ? "#f8fafc" : "#0f172a");
    if (is2D) {
      lines.push(`game.setClearColor?.(${JSON.stringify(bgHex)});`);
    } else {
      const bgRgba = hexToRgba(bgHex);
      lines.push(`if (typeof game.setClearColor === "function") {`);
      lines.push(`  if (game.setClearColor.length >= 3) game.setClearColor(${bgRgba.join(", ")});`);
      lines.push(`  else game.setClearColor(${JSON.stringify(bgRgba)});`);
      lines.push(`}`);
    }
    lines.push(``);

    lines.push(`// --- Runtime Helpers & Event Hooks ---`);
    lines.push(`const sceneObjects = new Map();`);
    lines.push(`const sceneObjectsByName = new Map();`);
    lines.push(`const startHandlers = [];`);
    lines.push(`const tickHandlers = [];`);
    lines.push(`const keysDown = new Set();`);
    lines.push(`window.addEventListener("keydown", (e) => keysDown.add(e.code));`);
    lines.push(`window.addEventListener("keyup", (e) => keysDown.delete(e.code));`);
    lines.push(`game.vars = game.vars || {};`);
    lines.push(`game.onStart = (fn) => { if (typeof fn === "function") startHandlers.push(fn); };`);
    lines.push(`game.onTick = (fn) => { if (typeof fn === "function") tickHandlers.push(fn); };`);
    lines.push(`if (typeof game.onUpdate !== "function") game.onUpdate = game.onTick;`);
    lines.push(`if (typeof game.update === "function") {`);
    lines.push(`  const _origUpdate = game.update.bind(game);`);
    lines.push(`  game.update = (dt, ...rest) => {`);
    lines.push(`    for (const fn of tickHandlers) fn(dt ?? 0.016, performance.now() / 1000, game);`);
    lines.push(`    return _origUpdate(dt, ...rest);`);
    lines.push(`  };`);
    lines.push(`}`);
    lines.push(`game.onKeyDown = (code, fn) => {`);
    lines.push(`  if (typeof fn !== "function") return;`);
    lines.push(`  window.addEventListener("keydown", (e) => { if (!code || e.code === code || e.key === code) fn(e); });`);
    lines.push(`};`);
    lines.push(`game.isKeyDown = (code) => Boolean(game.inputManager?.isKeyDown?.(code) || keysDown.has(code));`);
    lines.push(`game.getObject = (idOrName) => sceneObjects.get(idOrName) || sceneObjectsByName.get(idOrName) || null;`);
    lines.push(`game.move = (t, dx = 0, dy = 0, dz = 0) => {`);
    lines.push(`  if (t?.transform?.position) {`);
    lines.push(`    t.transform.position.x += Number(dx) || 0;`);
    lines.push(`    t.transform.position.y += Number(dy) || 0;`);
    lines.push(`    if ("z" in t.transform.position) t.transform.position.z += Number(dz) || 0;`);
    lines.push(`  }`);
    lines.push(`};`);
    lines.push(`game.setPosition = (t, x = 0, y = 0, z = 0) => {`);
    lines.push(`  if (t?.transform?.position) {`);
    lines.push(`    t.transform.position.x = Number(x) || 0;`);
    lines.push(`    t.transform.position.y = Number(y) || 0;`);
    lines.push(`    if ("z" in t.transform.position) t.transform.position.z = Number(z) || 0;`);
    lines.push(`  }`);
    lines.push(`};`);
    lines.push(`game.rotate = (t, rx = 0, ry = 0, rz = 0) => {`);
    lines.push(`  const rad = Math.PI / 180;`);
    lines.push(`  if (typeof t?.transform?.rotation === "number") {`);
    lines.push(`    t.transform.rotation += (Number(rz || ry || rx) || 0) * rad;`);
    lines.push(`  } else if (t?.transform?.rotation) {`);
    lines.push(`    t.transform.rotation.x += (Number(rx) || 0) * rad;`);
    lines.push(`    t.transform.rotation.y += (Number(ry) || 0) * rad;`);
    lines.push(`    t.transform.rotation.z += (Number(rz) || 0) * rad;`);
    lines.push(`  }`);
    lines.push(`};`);
    lines.push(`game.setVelocity = (t, vx = 0, vy = 0, vz = 0) => {`);
    lines.push(`  if (t?.rigidBody?.velocity) {`);
    lines.push(`    t.rigidBody.velocity.x = Number(vx) || 0;`);
    lines.push(`    t.rigidBody.velocity.y = Number(vy) || 0;`);
    lines.push(`    if ("z" in t.rigidBody.velocity) t.rigidBody.velocity.z = Number(vz) || 0;`);
    lines.push(`  }`);
    lines.push(`};`);
    lines.push(`game.loadScene = (sceneId) => game.setScene?.(sceneId);`);
    lines.push(``);

    lines.push(`// --- Project Resources ---`);
    lines.push(`const PROJECT_RESOURCES = ${JSON.stringify(
      {
        materials: project.materials || [],
        shaders: project.shaders || [],
        terrains: project.terrains || [],
        models: project.models || []
      },
      null,
      2
    )};`);
    lines.push(``);

    if (!is2D) {
      const cfg3D = project.config.engine?.mode3d || {};
      const camPos = cfg3D.cameraPosition || { x: 0, y: 5, z: 11 };
      const camTarget = cfg3D.cameraTarget || { x: 0, y: 0, z: 0 };
      const dx = camTarget.x - camPos.x;
      const dy = camTarget.y - camPos.y;
      const dz = camTarget.z - camPos.z;
      const dist = Math.max(0.001, Math.hypot(dx, dy, dz));
      const yaw = Math.atan2(dx, -dz);
      const pitch = Math.asin(Math.max(-0.99, Math.min(0.99, dy / dist)));

      lines.push(`// --- Camera Setup ---`);
      lines.push(`const mainCamera = new GameLib3D.Camera(game, ${Number(cfg3D.fov ?? 60)}, ${Number(cfg3D.near ?? 0.1)}, ${Number(cfg3D.far ?? 1000)});`);
      lines.push(`mainCamera.transform.position.x = ${Number(camPos.x || 0)};`);
      lines.push(`mainCamera.transform.position.y = ${Number(camPos.y || 5)};`);
      lines.push(`mainCamera.transform.position.z = ${Number(camPos.z || 11)};`);
      lines.push(`mainCamera.transform.rotation.x = ${pitch.toFixed(6)};`);
      lines.push(`mainCamera.transform.rotation.y = ${yaw.toFixed(6)};`);
      lines.push(`game.setCamera?.(mainCamera);`);
      lines.push(``);
    }

    lines.push(`// --- Scene Objects (${scene?.name || "Main Scene"}) ---`);
    let hasLight = false;
    (scene?.objects || []).forEach((obj, idx) => {
      if (obj.visible === false) return;
      const varName = `${sanitizeIdent(obj.name, "obj")}_${idx}`;

      if (is2D && obj.type === "sprite2d") {
        const w = (obj.appearance?.width || 64) * (obj.transform?.scale?.x ?? 1);
        const h = (obj.appearance?.height || 64) * (obj.transform?.scale?.y ?? 1);
        const x = obj.transform?.position?.x || 0;
        const y = obj.transform?.position?.y || 0;
        lines.push(`const ${varName} = new GameLib2D.Sprite(new GameLib2D.Coord(${x}, ${y}), new GameLib2D.Size(${w}, ${h}), "init");`);
        lines.push(`${varName}.fillColor = ${JSON.stringify(obj.appearance?.color || "#2563eb")};`);
        if (typeof obj.transform?.rotation === "number" && obj.transform.rotation !== 0) {
          lines.push(`if (${varName}.transform) ${varName}.transform.rotation = ${((obj.transform.rotation * Math.PI) / 180).toFixed(6)};`);
        }
        lines.push(`if (Array.isArray(game.sprites) && !game.sprites.includes(${varName})) game.sprites.push(${varName});`);
        lines.push(`sceneObjects.set(${JSON.stringify(obj.id)}, ${varName});`);
        lines.push(`sceneObjectsByName.set(${JSON.stringify(obj.name)}, ${varName});`);
        lines.push(``);
        return;
      }

      if (!is2D && obj.type === "light") {
        hasLight = true;
        const lt = obj.light || {};
        const rgba = hexToRgba(lt.color || "#ffffff");
        const pos = obj.transform?.position || { x: 0, y: 5, z: 0 };
        const intensity = Number(lt.intensity ?? 1);
        const range = Number(lt.range ?? 18);
        const ctor =
          lt.lightType === "ambient"
            ? "AmbientLight"
            : lt.lightType === "directional"
              ? "DirectionalLight"
              : "PointLight";
        const extra =
          lt.lightType === "directional" ? `, direction: { x: -0.5, y: -1, z: -0.3 }` : "";

        lines.push(`const ${varName} = new GameLib3D.Lighting.${ctor}(`);
        lines.push(`  game,`);
        lines.push(`  "init",`);
        lines.push(`  new GameLib3D.Position(${pos.x ?? 0}, ${pos.y ?? 3}, ${pos.z ?? 0}),`);
        lines.push(`  { color: ${JSON.stringify(rgba)}, intensity: ${intensity}, range: ${range}${extra} }`);
        lines.push(`);`);
        lines.push(`game.addObject?.(${varName});`);
        lines.push(`sceneObjects.set(${JSON.stringify(obj.id)}, ${varName});`);
        lines.push(`sceneObjectsByName.set(${JSON.stringify(obj.name)}, ${varName});`);
        lines.push(``);
        return;
      }

      if (!is2D && obj.type === "mesh3d") {
        const prim = resolvePrimitive(obj);
        const geomExpr =
          prim === "sphere"
            ? "new GameLib3D.Geometry.Sphere(0.5, 24, 24)"
            : prim === "cone"
              ? "new GameLib3D.Geometry.Cone(0.5, 1, 24)"
              : prim === "pyramid"
                ? "new GameLib3D.Geometry.Pyramid(1, 1, 1, 4)"
                : prim === "cylinder"
                  ? "new GameLib3D.Geometry.Cylinder(0.5, 1, 24)"
                  : prim === "torus"
                    ? "new GameLib3D.Geometry.Torus(0.35, 0.15, 16, 24)"
                    : prim === "capsule"
                      ? "new GameLib3D.Geometry.Capsule(0.3, 1, 8, 24)"
                      : prim === "plane"
                        ? "new GameLib3D.Geometry.Plane(1, 1)"
                        : "new GameLib3D.Geometry.Box(1, 1, 1)";

        const linkedMat = project.materials?.find((m) => m.id === obj.appearance?.materialId);
        const rgba = hexToRgba(linkedMat?.color || obj.appearance?.color || "#2563eb");
        const pos = obj.transform?.position || { x: 0, y: 0, z: 0 };
        const rot = obj.transform?.rotation || { x: 0, y: 0, z: 0 };
        const scl = obj.transform?.scale || { x: 1, y: 1, z: 1 };
        const deg2rad = Math.PI / 180;

        lines.push(`const ${varName}_geom = ${geomExpr};`);
        lines.push(`const ${varName}_mat = new GameLib3D.Material(game).setColor(${JSON.stringify(rgba)});`);
        lines.push(`const ${varName} = new GameLib3D.Mesh(game, "init", ${varName}_geom, ${varName}_mat);`);
        lines.push(`Object.assign(${varName}.transform.position, ${JSON.stringify(pos)});`);
        lines.push(
          `Object.assign(${varName}.transform.rotation, ${JSON.stringify({
            x: (rot.x || 0) * deg2rad,
            y: (rot.y || 0) * deg2rad,
            z: (rot.z || 0) * deg2rad
          })});`
        );
        lines.push(`Object.assign(${varName}.transform.scale, ${JSON.stringify(scl)});`);

        if (phys.enabled !== false && obj.physics?.enabled && GL3DHasPhysics(project)) {
          lines.push(`const ${varName}_rb = new GameLib3D.Physics.RigidBody(${varName}, {`);
          lines.push(`  shape: ${JSON.stringify(prim === "sphere" ? "sphere" : "box")},`);
          lines.push(`  mass: ${Number(obj.physics.mass ?? 1)},`);
          lines.push(`  isStatic: ${obj.physics.bodyType === "static"},`);
          lines.push(`  restitution: ${Number(obj.physics.restitution ?? 0.3)},`);
          lines.push(`  friction: ${Number(obj.physics.friction ?? 0.5)}`);
          lines.push(`});`);
          lines.push(`${varName}.rigidBody = ${varName}_rb;`);
          lines.push(`game.physics?.addBody?.(${varName}_rb);`);
        }

        lines.push(`game.addObject?.(${varName});`);
        lines.push(`sceneObjects.set(${JSON.stringify(obj.id)}, ${varName});`);
        lines.push(`sceneObjectsByName.set(${JSON.stringify(obj.name)}, ${varName});`);
        lines.push(``);
      }
    });

    if (!is2D && !hasLight) {
      lines.push(`// Default Scene Lighting`);
      lines.push(`game.addObject?.(new GameLib3D.Lighting.AmbientLight(game, "init", new GameLib3D.Position(0, 0, 0), { color: [1, 1, 1, 1], intensity: 0.45 }));`);
      lines.push(`game.addObject?.(new GameLib3D.Lighting.DirectionalLight(game, "init", new GameLib3D.Position(6, 12, 8), { color: [1, 1, 1, 1], intensity: 0.9, direction: { x: -0.5, y: -1, z: -0.4 } }));`);
      lines.push(``);
    }

    lines.push(`// --- Compiled Logic Block Graphs ---`);
    for (const ws of project.codeBlocks || []) {
      const graph = migrateGraphLinks(ws.state?.graph || { nodes: ws.blocks || [], links: [] });
      try {
        const res = GraphCompiler.compileJS(graph, defMap, { instrumentTelemetry: true });
        const bodyCode = res.code && res.code.trim() ? res.code : "";
        if (!bodyCode) continue;

        const safeBodyCode = bodyCode.replace(/\b(?:const|let)\s+game\b/g, "var game");

        lines.push(`await (async () => {`);
        lines.push(`  // Block Graph: ${ws.name}`);
        lines.push(`  const self = ${ws.targetObjectId ? `sceneObjects.get(${JSON.stringify(ws.targetObjectId)}) || null` : "null"};`);
        lines.push(`  const __telemetry = (nodeId, pinId, val) => window.__glbTelemetry?.(${JSON.stringify(ws.id)}, nodeId, pinId, val);`);
        lines.push(
          safeBodyCode
            .split("\n")
            .map((l) => `  ${l}`)
            .join("\n")
        );
        lines.push(`})();`);
        lines.push(``);
      } catch (err) {
        this.onLog?.(`Compile error in "${ws.name}": ${err.message}`, "error");
      }
    }

    lines.push(`// --- User Scripts ---`);
    for (const sc of project.scripts || []) {
      if (!sc.source || !sc.source.trim()) continue;
      const safeScriptSource = sc.source.replace(/\b(?:const|let)\s+game\b/g, "var game");
      lines.push(`await (async () => {`);
      lines.push(`  // Script: ${sc.name}`);
      lines.push(`  const self = ${sc.targetObjectId ? `sceneObjects.get(${JSON.stringify(sc.targetObjectId)}) || null` : "null"};`);
      lines.push(
        safeScriptSource
          .split("\n")
          .map((l) => `  ${l}`)
          .join("\n")
      );
      lines.push(`  if (typeof onTick === "function") game.onTick(onTick);`);
      lines.push(`  else if (typeof onUpdate === "function") game.onTick(onUpdate);`);
      lines.push(`})();`);
      lines.push(``);
    }

    lines.push(`// --- Start Engine & Fire onStart Hooks ---`);
    lines.push(`game.setActive?.(true);`);
    lines.push(`game.setRendering?.(true);`);
    lines.push(`game.inputManager?.setActive?.(true);`);
    lines.push(`window.addEventListener("message", (e) => {`);
    lines.push(`  const msg = e.data;`);
    lines.push(`  if (!msg || msg.source !== "gamelib-ide") return;`);
    lines.push(`  if (msg.type === "pause") {`);
    lines.push(`    game.pause?.();`);
    lines.push(`    game.setActive?.(false);`);
    lines.push(`    game.setRendering?.(false);`);
    lines.push(`    game.inputManager?.setActive?.(false);`);
    lines.push(`  } else if (msg.type === "resume") {`);
    lines.push(`    game.resume?.();`);
    lines.push(`    game.setActive?.(true);`);
    lines.push(`    game.setRendering?.(true);`);
    lines.push(`    game.inputManager?.setActive?.(true);`);
    lines.push(`  }`);
    lines.push(`});`);
    lines.push(`for (const fn of startHandlers) {`);
    lines.push(`  await fn(game);`);
    lines.push(`}`);
    lines.push(``);

    lines.push(`let _idePaused = false;`);
    lines.push(`window.addEventListener("message", (e) => {`);
    lines.push(`  const msg = e.data;`);
    lines.push(`  if (!msg || msg.source !== "gamelib-ide") return;`);
    lines.push(`  if (msg.type === "pause") {`);
    lines.push(`    _idePaused = true;`);
    lines.push(`    game.pause?.();`);
    lines.push(`    game.setActive?.(false);`);
    lines.push(`    game.setRendering?.(false);`);
    lines.push(`    game.inputManager?.setActive?.(false);`);
    lines.push(`  } else if (msg.type === "resume") {`);
    lines.push(`    _idePaused = false;`);
    lines.push(`    game.resume?.();`);
    lines.push(`    game.setActive?.(true);`);
    lines.push(`    game.setRendering?.(true);`);
    lines.push(`    game.inputManager?.setActive?.(true);`);
    lines.push(`  }`);
    lines.push(`});`);
    if (vp.autoPauseOnBlur !== false) {
      lines.push(`window.addEventListener("blur", () => {`);
      lines.push(`  if (_idePaused) return;`);
      lines.push(`  game.pause?.();`);
      lines.push(`  game.setActive?.(false);`);
      lines.push(`  game.setRendering?.(false);`);
      lines.push(`  game.inputManager?.setActive?.(false);`);
      lines.push(`});`);
      lines.push(`window.addEventListener("focus", () => {`);
      lines.push(`  if (_idePaused) return;`);
      lines.push(`  game.resume?.();`);
      lines.push(`  game.setActive?.(true);`);
      lines.push(`  game.setRendering?.(true);`);
      lines.push(`  game.inputManager?.setActive?.(true);`);
      lines.push(`});`);
    }

    const fullCode = lines.join("\n");
    this.onCompiledCode?.(fullCode);
    return fullCode;
  }

  /* =========================================================================
   * Play / Pause / Stop via about:blank Popup Window
   * ========================================================================= */

  async play() {
    if (!this.project) return;

    if (this.isPlaying && this.isPaused && this._previewWindow && !this._previewWindow.closed) {
      this.isPaused = false;
      this._previewWindow.postMessage({ source: "gamelib-ide", type: "resume" }, "*");
      return;
    }

    this._closePopupWindow();

    const vp = this.project.config.viewport || {};
    const winW = Math.min(window.screen.availWidth - 40, Number(vp.width || 1280));
    const winH = Math.min(window.screen.availHeight - 60, Number(vp.height || 720));

    const popup = window.open(
      "about:blank",
      "gamelib_playtest_window",
      `width=${winW},height=${winH},resizable=yes,scrollbars=no`
    );

    if (!popup) {
      this.onLog?.("Popup window was blocked by your browser. Please allow popups for playtesting.", "error");
      this.onStop?.();
      return;
    }

    const compiledCode = await this.compileProjectCode();
    if (popup.closed) return;

    this._previewWindow = popup;
    this._popupInitialized = false;
    this.isPlaying = true;
    this.isPaused = false;

    const title = `${this.project.metadata?.name || "GameLib"} — Playtest`;
    const safeCodeJson = JSON.stringify(compiledCode);

    popup.document.open();
    popup.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title.replace(/</g, "&lt;")}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #090d16;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    #game-canvas {
      display: block;
      max-width: 100vw;
      max-height: 100vh;
      background: #000000;
      outline: none;
    }
  </style>
  <script id="engine">${document.getElementById("engine").textContent}<\/script>
</head>
<body>
  <canvas id="game-canvas" tabindex="0"></canvas>
  <script>
    window.__glbPreviewActive = true;
    (function () {
      let initialized = false;
      const sendToIde = (payload) => {
        try {
          if (window.opener && !window.opener.closed) {
            window.opener.postMessage({ source: "gamelib-preview", ...payload }, "*");
          }
        } catch (_) {}
      };

      const formatArg = (arg) => {
        if (arg instanceof Error) return arg.stack || arg.message;
        if (typeof arg === "object" && arg !== null) {
          try { return JSON.stringify(arg); } catch (_) { return String(arg); }
        }
        return String(arg);
      };

      for (const level of ["log", "info", "warn", "error"]) {
        const orig = console[level].bind(console);
        console[level] = (...args) => {
          orig(...args);
          sendToIde({
            type: "console",
            level: level === "log" ? "info" : level,
            message: args.map(formatArg).join(" ")
          });
        };
      }

      window.addEventListener("error", (e) => {
        sendToIde({
          type: "console",
          level: "error",
          message: e.message || "Uncaught runtime error"
        });
      });

      window.addEventListener("unhandledrejection", (e) => {
        const reason = e.reason instanceof Error ? e.reason.message : String(e.reason);
        sendToIde({
          type: "console",
          level: "error",
          message: "Unhandled promise rejection: " + reason
        });
      });

      const telemetrySent = new Map();
      window.__glbTelemetry = (workspaceId, nodeId, pinId, value) => {
        const key = workspaceId + ":" + nodeId + ":" + pinId;
        const now = performance.now();
        if (now - (telemetrySent.get(key) || 0) < 50) return;
        telemetrySent.set(key, now);
        sendToIde({ type: "telemetry", workspaceId, nodeId, pinId, value });
      };

      const notifyClosed = () => {
        if (!initialized) return;
        sendToIde({ type: "closed" });
      };
      window.addEventListener("pagehide", notifyClosed);
      window.addEventListener("beforeunload", notifyClosed);

      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      const compiledSource = ${safeCodeJson};

      window.addEventListener("load", async () => {
        initialized = true;
        sendToIde({ type: "ready" });
        const canvas = document.getElementById("game-canvas");
        canvas?.focus();
        try {
          const run = new AsyncFunction(compiledSource);
          await run();
        } catch (err) {
          sendToIde({
            type: "console",
            level: "error",
            message: "Runtime error: " + (err?.message || String(err))
          });
        }
      });
    })();
  <\/script>
</body>
</html>`);
    popup.document.close();
    popup.focus();

    this._startPopupWatcher();
  }

  pause() {
    if (!this.isPlaying || !this._previewWindow || this._previewWindow.closed) return;
    this.isPaused = true;
    this._previewWindow.postMessage({ source: "gamelib-ide", type: "pause" }, "*");
  }

  stop() {
    this._closePopupWindow();
    this.isPlaying = false;
    this.isPaused = false;
  }

  _closePopupWindow() {
    clearInterval(this._popupPollTimer);
    this._popupPollTimer = null;
    this._popupInitialized = false;

    if (this._previewWindow) {
      try {
        if (!this._previewWindow.closed) {
          this._previewWindow.close();
        }
      } catch {
        // Ignore cross-origin close errors
      }
      this._previewWindow = null;
    }
  }

  _startPopupWatcher() {
    clearInterval(this._popupPollTimer);
    this._popupPollTimer = setInterval(() => {
      const win = this._previewWindow;
      if (!win || win.closed) {
        this._handlePopupExited();
        return;
      }

      try {
        if (win.__glbPreviewActive !== true) {
          this._handlePopupExited();
        }
      } catch {
        this._handlePopupExited();
      }
    }, 250);
  }

  _handlePopupExited() {
    if (!this.isPlaying && !this._previewWindow) return;
    this._closePopupWindow();
    this.isPlaying = false;
    this.isPaused = false;
    this.onStop?.();
  }

  _onPopupMessage(event) {
    const data = event.data;
    if (!data || data.source !== "gamelib-preview") return;

    if (data.type === "ready") {
      this._popupInitialized = true;
    } else if (data.type === "console") {
      this.onLog?.(data.message, data.level || "info");
    } else if (data.type === "telemetry") {
      this.onTelemetry?.(data.workspaceId, data.nodeId, data.pinId, data.value);
    } else if (data.type === "closed") {
      if (!this._popupInitialized) return;
      setTimeout(() => {
        this._handlePopupExited();
      }, 60);
    }
  }

  /* =========================================================================
   * Editor Viewport Input, Gizmo Dragging, 3D Raycast Picking & Camera Controls
   * ========================================================================= */

  _pickViewCube(px, py) {
    if (!this._viewCubeBounds) return null;
    const { cx, cy, hitRadius } = this._viewCubeBounds;
    if (Math.hypot(px - cx, py - cy) > hitRadius) return null;

    // Reverse order so frontmost drawn face wins
    for (let i = this._viewCubeFaces.length - 1; i >= 0; i--) {
      const entry = this._viewCubeFaces[i];
      if (pointInQuad(px, py, entry.corners)) {
        return { face: entry.face, inRing: true };
      }
    }
    return { face: null, inRing: true };
  }

  _pick3DGizmo(px, py) {
    let best = null;
    let bestDistSq = 10 * 10;

    for (const h of this._gizmoHandles) {
      if (h.type === "rotate") {
        let segBest = Infinity;
        let segTangent = [1, 0];
        for (const s of h.segments) {
          const dSq = distToSegmentSq(px, py, s.x1, s.y1, s.x2, s.y2);
          // Slightly favor front-facing arc segments
          const score = s.front ? dSq : dSq + 25;
          if (score < segBest) {
            segBest = score;
            const tLen = Math.hypot(s.x2 - s.x1, s.y2 - s.y1) || 1;
            segTangent = [(s.x2 - s.x1) / tLen, (s.y2 - s.y1) / tLen];
          }
        }
        if (segBest <= 9 * 9 && segBest < bestDistSq) {
          bestDistSq = segBest;
          best = { ...h, fallbackTx: segTangent[0], fallbackTy: segTangent[1] };
        }
      } else if (h.axis === "all") {
        const dSq = (px - h.cx) * (px - h.cx) + (py - h.cy) * (py - h.cy);
        if (dSq <= h.radius * h.radius) {
          return h; // Center uniform scale handle gets priority
        }
      } else {
        const dSq = distToSegmentSq(px, py, h.x1, h.y1, h.x2, h.y2);
        if (dSq <= bestDistSq) {
          bestDistSq = dSq;
          best = h;
        }
      }
    }
    return best;
  }

   _get3DRay(px, py) {
    const cam = this.editCamera;
    const canvas = this.engineCanvas;
    if (!cam || !canvas) return null;
  
    const rect = canvas.getBoundingClientRect();
    const ndcX = (px / Math.max(1, rect.width)) * 2 - 1;
    const ndcY = 1 - (py / Math.max(1, rect.height)) * 2;
  
    const proj = cam.getProjectionMatrix(
      this._getViewportAspect()
    );
    const viewProj = multiplyMat4(
      new Float32Array(16),
      proj,
      cam.getViewMatrix()
    );
    const invViewProj = invertMat4(new Float32Array(16), viewProj);
    if (!invViewProj) return null;
  
    const nearWorld = transformPointMat4(invViewProj, ndcX, ndcY, -1);
    const farWorld = transformPointMat4(invViewProj, ndcX, ndcY, 1);
    const dx = farWorld[0] - nearWorld[0];
    const dy = farWorld[1] - nearWorld[1];
    const dz = farWorld[2] - nearWorld[2];
    const length = Math.hypot(dx, dy, dz);
    if (length <= 1e-8) return null;
  
    const cameraPosition = cam.transform?.position;
    return {
      origin: cameraPosition
        ? [cameraPosition.x, cameraPosition.y, cameraPosition.z]
        : nearWorld,
      direction: [dx / length, dy / length, dz / length]
    };
  }
  
  _pickSceneObject3DRaycast(px, py) {
    const scene = this.project?.getActiveScene();
    const ray = this._get3DRay(px, py);
    if (!ray || !scene) return null;
  
    let bestId = null;
    let bestDist = Infinity;
    const invModel = new Float32Array(16);
  
    for (const obj of scene.objects || []) {
      if (obj.visible === false || obj.type !== "mesh3d") continue;
  
      const mesh = this._editObjectMap.get(obj.id);
      const positions = extractGeometryPositions(mesh?.geometry);
      if (!positions || positions.length < 9) continue;
  
      const model = getMeshModelMatrix(mesh, obj);
      if (!invertMat4(invModel, model)) continue;
  
      const localOrigin = transformPointMat4(invModel, ...ray.origin);
      const localDir = transformDirMat4(invModel, ...ray.direction);
      const bounds = getGeometryLocalBounds(
        mesh.geometry,
        0.5,
        0.5,
        resolvePrimitive(obj) === "plane" ? 0.02 : 0.5
      );
  
      const boundsHit = intersectRayAABB(
        localOrigin,
        localDir,
        [bounds.minX, bounds.minY, bounds.minZ],
        [bounds.maxX, bounds.maxY, bounds.maxZ]
      );
      if (boundsHit === null) continue;
  
      const indices = mesh.geometry.indices;
      const triangleCount = indices?.length
        ? Math.floor(indices.length / 3)
        : Math.floor(positions.length / 9);
  
      for (let triangle = 0; triangle < triangleCount; triangle++) {
        const i0 = indices?.length ? indices[triangle * 3] : triangle * 3;
        const i1 = indices?.length ? indices[triangle * 3 + 1] : triangle * 3 + 1;
        const i2 = indices?.length ? indices[triangle * 3 + 2] : triangle * 3 + 2;
  
        const a = [positions[i0 * 3], positions[i0 * 3 + 1], positions[i0 * 3 + 2]];
        const b = [positions[i1 * 3], positions[i1 * 3 + 1], positions[i1 * 3 + 2]];
        const c = [positions[i2 * 3], positions[i2 * 3 + 1], positions[i2 * 3 + 2]];
  
        const t = intersectRayTriangle(localOrigin, localDir, a, b, c);
        if (t !== null && t < bestDist) {
          bestDist = t;
          bestId = obj.id;
        }
      }
    }
  
    return bestId;
  }

  _pickSceneObject(px, py) {
    // 1. Check 2D overlay hitboxes (positional light icons in 3D, or sprites/lights in 2D)
    let bestId = null;
    let bestScore = Infinity;

    for (let i = this._screenHitBoxes.length - 1; i >= 0; i--) {
      const b = this._screenHitBoxes[i];
      if ("halfW" in b) {
        const dx = px - b.cx;
        const dy = py - b.cy;
        const cos = Math.cos(-b.rotRad);
        const sin = Math.sin(-b.rotRad);
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        if (Math.abs(lx) <= b.halfW && Math.abs(ly) <= b.halfH) {
          if (b.area < bestScore) {
            bestScore = b.area;
            bestId = b.id;
          }
        }
      } else if (px >= b.minX && px <= b.maxX && py >= b.minY && py <= b.maxY) {
        const score = b.isGizmo ? -1000 : b.area;
        if (score < bestScore) {
          bestScore = score;
          bestId = b.id;
        }
      }
    }

    if (bestId) return bestId;

    // 2. In 3D mode, raycast against transformed mesh geometry bounds (ignores non-selectable grid plane)
    if (this.project?.engineType !== "2d") {
      return this._pickSceneObject3DRaycast(px, py);
    }

    return null;
  }

  _bindEvents() {
    window.addEventListener("resize", this._boundResize);
    window.addEventListener("mousemove", this._boundWindowMouseMove);
    window.addEventListener("mouseup", this._boundWindowMouseUp);
    window.addEventListener("blur", this._boundWindowBlur);
    window.addEventListener("keydown", this._boundEditorKeyDown);
    window.addEventListener("keyup", this._boundEditorKeyUp);
    window.addEventListener("message", this._boundPopupMessage);
    window.addEventListener("beforeunload", this._boundBeforeUnload);

    document.addEventListener("pointerlockchange", this._boundPointerLockChange);
    document.addEventListener("pointerlockerror", this._boundPointerLockError);

    this.dom.btnModeMove?.addEventListener("click", () => this._setTransformMode("translate"));
    this.dom.btnModeRotate?.addEventListener("click", () => this._setTransformMode("rotate"));
    this.dom.btnModeScale?.addEventListener("click", () => this._setTransformMode("scale"));

    this.dom.btnGrid.addEventListener("click", () => {
      this.showGrid = !this.showGrid;
      this.dom.btnGrid.classList.toggle("active", this.showGrid);
      this.renderEditPreview();
    });

    this.dom.btnResetCam.addEventListener("click", () => {
      this._resetCamera();
      this.renderEditPreview();
    });

    this._bindCanvasEvents(this.engineCanvas);
  }
  
  _bindCanvasEvents(canvas) {
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    canvas.addEventListener("mousedown", (e) => {
      const rect = this.engineCanvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const is2D = this.project?.engineType === "2d";

      const vcHit = !is2D && e.button === 0 ? this._pickViewCube(px, py) : null;
      if (vcHit) {
        this.pointerState = {
          button: e.button,
          shiftKey: e.shiftKey,
          altKey: e.altKey,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          totalMove: 0,
          moved: false,
          viewCubeDrag: true,
          viewCubeFace: vcHit.face
        };
        this.engineCanvas.style.cursor = "grabbing";
        if (typeof this.engineCanvas.requestPointerLock === "function") {
          try {
            const p = this.engineCanvas.requestPointerLock();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } catch {
            // Gracefully falls back to regular mouse delta drag
          }
        }
        return;
      }

      const gizmo = !is2D && e.button === 0 && !e.shiftKey && !e.altKey ? this._pick3DGizmo(px, py) : null;
      if (gizmo) {
        const scene = this.project?.getActiveScene();
        const obj = scene?.objects.find((item) => item.id === gizmo.objectId);
        const ray = this._get3DRay(px, py);

        let gizmoDrag = null;
        if (gizmo.type === "rotate" && obj?.transform?.rotation && typeof obj.transform.rotation === "object") {
          const hit = ray ? intersectRayPlane(ray.origin, ray.direction, gizmo.origin, gizmo.axisNormal) : null;
          const startAngle = hit
            ? Math.atan2(
                vec3Dot([hit[0] - gizmo.origin[0], hit[1] - gizmo.origin[1], hit[2] - gizmo.origin[2]], gizmo.v),
                vec3Dot([hit[0] - gizmo.origin[0], hit[1] - gizmo.origin[1], hit[2] - gizmo.origin[2]], gizmo.u)
              )
            : null;
          gizmoDrag = {
            ...gizmo,
            startRotation: { ...obj.transform.rotation },
            lastAngle: startAngle,
            accumAngleRad: 0
          };
        } else if (gizmo.type === "scale" && obj?.transform?.scale) {
          gizmoDrag = {
            ...gizmo,
            startAxisOffset:
              gizmo.axis !== "all" && ray
                ? getRayAxisParameter(ray, gizmo.origin, gizmo.axisDirection)
                : null,
            startScale: { ...obj.transform.scale }
          };
        } else if (obj?.transform?.position) {
          gizmoDrag = {
            ...gizmo,
            startAxisOffset: ray
              ? getRayAxisParameter(ray, gizmo.origin, gizmo.axisDirection)
              : null,
            startPosition: { ...obj.transform.position }
          };
        }

        if (gizmoDrag) {
          this.pointerState = {
            button: e.button,
            shiftKey: e.shiftKey,
            altKey: e.altKey,
            startX: e.clientX,
            startY: e.clientY,
            lastX: e.clientX,
            lastY: e.clientY,
            moved: false,
            hitId: gizmo.objectId,
            gizmoDrag
          };
          return;
        }
      }

      const hitId = this._pickSceneObject(px, py);

      this.pointerState = {
        button: e.button,
        shiftKey: e.shiftKey,
        altKey: e.altKey,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
        hitId,
        dragging2DObject: is2D && e.button === 0 && !e.altKey && Boolean(hitId)
      };

      if (this.pointerState.dragging2DObject && hitId !== this.selectedObjectId) {
        this.selectedObjectId = hitId;
        this.onSelectObject?.(hitId);
        this.renderEditPreview();
      }

      if (e.button === 2 && !is2D) {
        this._start3DFlyLoop();
      }
    });

    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const clamped = Math.max(-120, Math.min(120, e.deltaY));
        if (this.project?.engineType === "2d") {
          const factor = Math.pow(1.0018, -clamped);
          this.cam2D.zoom = Math.min(5, Math.max(0.2, this.cam2D.zoom * factor));
        } else {
          const factor = Math.pow(1.0018, clamped);
          this.cam3D.distance = Math.min(250, Math.max(0.6, this.cam3D.distance * factor));
          this._apply3DCamera();
        }
        this.renderEditPreview();
      },
      { passive: false }
    );
  }

  _start3DFlyLoop() {
    cancelAnimationFrame(this._editorFlyRaf);
    this._editorLastFlyTime = performance.now();

    const step = (now) => {
      if (!this.pointerState || this.pointerState.button !== 2 || this.project?.engineType !== "3d") return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this._editorLastFlyTime) / 1000));
      this._editorLastFlyTime = now;

      const cam = this.editCamera;
      if (cam && this._editorKeysDown.size > 0) {
        const speed = (this._editorKeysDown.has("ShiftLeft") ? 20 : 9) * dt;
        const { forward, right } = this._get3DCameraBasis();

        let dx = 0;
        let dy = 0;
        let dz = 0;
        if (this._editorKeysDown.has("KeyW")) { dx += forward.x * speed; dy += forward.y * speed; dz += forward.z * speed; }
        if (this._editorKeysDown.has("KeyS")) { dx -= forward.x * speed; dy -= forward.y * speed; dz -= forward.z * speed; }
        if (this._editorKeysDown.has("KeyD")) { dx += right.x * speed; dz += right.z * speed; }
        if (this._editorKeysDown.has("KeyA")) { dx -= right.x * speed; dz -= right.z * speed; }
        if (this._editorKeysDown.has("KeyE")) { dy += speed; }
        if (this._editorKeysDown.has("KeyQ")) { dy -= speed; }

        if (dx !== 0 || dy !== 0 || dz !== 0) {
          this.cam3D.target.x += dx;
          this.cam3D.target.y += dy;
          this.cam3D.target.z += dz;
          this._apply3DCamera();
          this.renderEditPreview();
        }
      }
      this._editorFlyRaf = requestAnimationFrame(step);
    };
    this._editorFlyRaf = requestAnimationFrame(step);
  }

  _onWindowMouseMove(e) {
    if (!this.pointerState) {
      if (this.engineCanvas && this.project?.engineType !== "2d") {
        const rect = this.engineCanvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const vcHit = this._pickViewCube(px, py);
        const nextVcFace = vcHit?.face?.id || null;
        const nextGizmo = vcHit ? null : this._pick3DGizmo(px, py);
        const nextAxis = nextGizmo?.axis || null;

        const changed =
          nextVcFace !== this._hoveredViewCubeFace ||
          nextAxis !== this._hoveredGizmoAxis;
        this._hoveredViewCubeFace = nextVcFace;
        this._hoveredGizmoAxis = nextAxis;
        this.engineCanvas.style.cursor = vcHit ? "grab" : nextGizmo ? "pointer" : "grab";
        if (changed) this.renderEditPreview();
      }
      return;
    }

    if (e.buttons === 0 && document.pointerLockElement !== this.engineCanvas) {
      this._onWindowMouseUp();
      return;
    }

    // ViewCube pointer-locked orbit (uses movementX/movementY because clientX/Y freeze during lock)
    if (this.pointerState.viewCubeDrag) {
      const locked = document.pointerLockElement === this.engineCanvas;
      const moveX = locked ? (e.movementX || 0) : (e.clientX - this.pointerState.lastX);
      const moveY = locked ? (e.movementY || 0) : (e.clientY - this.pointerState.lastY);
      this.pointerState.lastX = e.clientX;
      this.pointerState.lastY = e.clientY;

      // Ignore occasional first-frame pointer-lock delta spikes
      if (locked && (Math.abs(moveX) > 300 || Math.abs(moveY) > 300)) return;
      if (moveX === 0 && moveY === 0) return;

      this.pointerState.totalMove = (this.pointerState.totalMove || 0) + Math.hypot(moveX, moveY);
      if (this.pointerState.totalMove > 4) this.pointerState.moved = true;

      this.cam3D.yaw += moveX * 0.0065;
      this.cam3D.pitch = Math.max(-1.48, Math.min(1.48, this.cam3D.pitch - moveY * 0.0065));
      this._apply3DCamera();
      this.renderEditPreview();
      return;
    }

    const dx = e.clientX - this.pointerState.lastX;
    const dy = e.clientY - this.pointerState.lastY;
    if (Math.hypot(e.clientX - this.pointerState.startX, e.clientY - this.pointerState.startY) > 4) {
      this.pointerState.moved = true;
    }
    this.pointerState.lastX = e.clientX;
    this.pointerState.lastY = e.clientY;

    const is2D = this.project?.engineType === "2d";

    if (is2D) {
      if (this.pointerState.dragging2DObject && this.pointerState.hitId) {
        const scene = this.project.getActiveScene();
        const obj = scene?.objects.find((o) => o.id === this.pointerState.hitId);
        if (obj?.transform?.position) {
          obj.transform.position.x += dx / this.cam2D.zoom;
          obj.transform.position.y += dy / this.cam2D.zoom;
          this.renderEditPreview();
        }
      } else {
        this.cam2D.x -= dx / this.cam2D.zoom;
        this.cam2D.y -= dy / this.cam2D.zoom;
        this.renderEditPreview();
      }
      return;
    }

    if (this.pointerState.gizmoDrag) {
      const g = this.pointerState.gizmoDrag;
      const scene = this.project.getActiveScene();
      const obj = scene?.objects.find((o) => o.id === g.objectId);
      if (!obj) return;

      const rect = this.engineCanvas.getBoundingClientRect();
      const ray = this._get3DRay(e.clientX - rect.left, e.clientY - rect.top);

      if (g.type === "rotate" && obj.transform?.rotation) {
        const hit = ray ? intersectRayPlane(ray.origin, ray.direction, g.origin, g.axisNormal) : null;
        const edgeOn = !ray || Math.abs(vec3Dot(ray.direction, g.axisNormal)) < 0.12;
        let dAngle = 0;

        if (!edgeOn && hit && g.lastAngle !== null) {
          const rel = [hit[0] - g.origin[0], hit[1] - g.origin[1], hit[2] - g.origin[2]];
          const curAngle = Math.atan2(vec3Dot(rel, g.v), vec3Dot(rel, g.u));
          dAngle = shortestAngleDelta(curAngle - g.lastAngle);
          g.lastAngle = curAngle;
        } else {
          dAngle = (dx * g.fallbackTx + dy * g.fallbackTy) * 0.012;
          if (hit) {
            const rel = [hit[0] - g.origin[0], hit[1] - g.origin[1], hit[2] - g.origin[2]];
            g.lastAngle = Math.atan2(vec3Dot(rel, g.v), vec3Dot(rel, g.u));
          }
        }

        g.accumAngleRad += dAngle;
        let nextDeg = (g.startRotation[g.axis] || 0) + (g.accumAngleRad * 180) / Math.PI;
        if (e.shiftKey) nextDeg = Math.round(nextDeg / 15) * 15;
        obj.transform.rotation[g.axis] = Number(nextDeg.toFixed(2));
        this._applyObjectTransformToEditMesh(obj);
        this.renderEditPreview();
        return;
      }

      if (g.type === "scale" && obj.transform?.scale) {
        if (g.axis === "all" || e.shiftKey) {
          const totalDx = e.clientX - this.pointerState.startX;
          const factor = Math.max(0.01, 1 + totalDx * 0.008);
          for (const ax of ["x", "y", "z"]) {
            const raw = (g.startScale[ax] ?? 1) * factor;
            const safe = Math.abs(raw) < 0.01 ? (raw < 0 ? -0.01 : 0.01) : raw;
            obj.transform.scale[ax] = Number(safe.toFixed(3));
          }
        } else {
          const axisOffset = ray ? getRayAxisParameter(ray, g.origin, g.axisDirection) : null;
          const totalScreenDelta =
            (e.clientX - this.pointerState.startX) * g.ux +
            (e.clientY - this.pointerState.startY) * g.uy;
          const worldDelta =
            axisOffset !== null && g.startAxisOffset !== null
              ? axisOffset - g.startAxisOffset
              : totalScreenDelta * g.worldPerPixel;
          const startVal = g.startScale[g.axis] ?? 1;
          const raw =
            startVal + (worldDelta / Math.max(0.1, g.gizmoLen)) * Math.max(1, Math.abs(startVal));
          const safe = Math.abs(raw) < 0.01 ? (raw < 0 ? -0.01 : 0.01) : raw;
          obj.transform.scale[g.axis] = Number(safe.toFixed(3));
        }
        this._applyObjectTransformToEditMesh(obj);
        this.renderEditPreview();
        return;
      }

      if (obj.transform?.position) {
        const axisOffset = ray ? getRayAxisParameter(ray, g.origin, g.axisDirection) : null;
        const projectedDelta = (dx * g.ux + dy * g.uy) * g.worldPerPixel;
        const nextPosition =
          axisOffset !== null && g.startAxisOffset !== null
            ? g.startPosition[g.axis] + axisOffset - g.startAxisOffset
            : (obj.transform.position[g.axis] || 0) + projectedDelta;

        obj.transform.position[g.axis] = Number(nextPosition.toFixed(3));
        this._applyObjectTransformToEditMesh(obj);
        this.renderEditPreview();
      }
      return;
    }

    const isPan =
      this.pointerState.button === 1 ||
      (this.pointerState.button === 0 && this.pointerState.shiftKey);

    if (isPan) {
      const panScale = this.cam3D.distance * 0.0016;
      const { right, up } = this._get3DCameraBasis();
      this.cam3D.target.x += (-dx * right.x + dy * up.x) * panScale;
      this.cam3D.target.y += (dy * up.y) * panScale;
      this.cam3D.target.z += (-dx * right.z + dy * up.z) * panScale;
      this._apply3DCamera();
    } else if (this.pointerState.button === 2) {
      const cam = this.editCamera;
      const eye = cam?.transform?.position
        ? { x: cam.transform.position.x, y: cam.transform.position.y, z: cam.transform.position.z }
        : null;
      this.cam3D.yaw += dx * 0.0055;
      this.cam3D.pitch = Math.max(-1.48, Math.min(1.48, this.cam3D.pitch - dy * 0.0055));
      if (eye) {
        const { forward } = this._get3DCameraBasis();
        this.cam3D.target.x = eye.x + forward.x * this.cam3D.distance;
        this.cam3D.target.y = eye.y + forward.y * this.cam3D.distance;
        this.cam3D.target.z = eye.z + forward.z * this.cam3D.distance;
      }
      this._apply3DCamera();
    } else {
      this.cam3D.yaw += dx * 0.0065;
      this.cam3D.pitch = Math.max(-1.48, Math.min(1.48, this.cam3D.pitch - dy * 0.0065));
      this._apply3DCamera();
    }

    this.renderEditPreview();
  }

  _onWindowMouseUp(e) {
    const ps = this.pointerState;
    if (!ps) return;
    if (e && typeof e.button === "number" && e.button !== ps.button && e.buttons !== 0) {
      return;
    }

    this.pointerState = null;
    cancelAnimationFrame(this._editorFlyRaf);
    this._editorFlyRaf = null;
    if (this.engineCanvas) this.engineCanvas.style.cursor = "grab";

    if (ps.viewCubeDrag) {
      if (document.pointerLockElement === this.engineCanvas) {
        document.exitPointerLock?.();
      }
      if (!ps.moved && ps.viewCubeFace) {
        const face = ps.viewCubeFace;
        if (face.yaw !== null) this.cam3D.yaw = face.yaw;
        this.cam3D.pitch = face.pitch;
        this._apply3DCamera();
      }
      this.renderEditPreview();
      return;
    }

    if (ps.gizmoDrag && ps.moved) {
      const scene = this.project?.getActiveScene();
      const obj = scene?.objects.find((o) => o.id === ps.gizmoDrag.objectId);
      if (obj) {
        this.onObjectChanged?.(obj);
        void this.compileProjectCode();
      }
    } else if (ps.dragging2DObject && ps.moved) {
      const scene = this.project?.getActiveScene();
      const obj = scene?.objects.find((o) => o.id === ps.hitId);
      if (obj) {
        this.onObjectChanged?.(obj);
        void this.compileProjectCode();
      }
    } else if (!ps.moved && ps.button === 0 && !ps.gizmoDrag) {
      this.selectedObjectId = ps.hitId;
      this.renderEditPreview();
      this.onSelectObject?.(ps.hitId);
    }
  }
}

function GL3DHasPhysics(project) {
  return project?.engineType === "3d";
}

Viewport.STYLES = `
.glb-vp-root {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #1e293b;
}

.glb-vp-canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}

.glb-vp-canvas:active {
  cursor: grabbing;
}

.glb-vp-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.glb-vp-hud-top {
  position: absolute;
  top: 10px;
  left: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
  z-index: 2;
}

.glb-vp-hud-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  pointer-events: auto;
}

.glb-vp-pill {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #cbd5e1;
  font-size: 11px;
  font-weight: 700;
  color: #334155;
}

.glb-vp-hint {
  position: absolute;
  bottom: 10px;
  left: 12px;
  padding: 3px 9px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.25);
  color: #e2e8f0;
  font-size: 11px;
  pointer-events: none;
  z-index: 2;
}

.glb-vp-btn {
  height: 26px;
  padding: 0 9px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: rgba(255, 255, 255, 0.92);
  color: #334155;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}

.glb-vp-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.glb-vp-btn.active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #1d4ed8;
}

.glb-vp-mode-group {
  display: inline-flex;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #cbd5e1;
}

.glb-vp-mode-group .glb-vp-btn {
  border: none;
  border-radius: 0;
}

.glb-vp-mode-group .glb-vp-btn + .glb-vp-btn {
  border-left: 1px solid #cbd5e1;
}
`;

export { Viewport };
