const GML1_MAGIC = "GML1";
const GML1_VERSION = 1;

function computeBounds(positions) {
  if (!positions || positions.length < 3) {
    return {
      min: [0, 0, 0],
      max: [0, 0, 0],
      center: [0, 0, 0],
      size: [0, 0, 0],
      radius: 0.5
    };
  }

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const sx = maxX - minX;
  const sy = maxY - minY;
  const sz = maxZ - minZ;

  let maxDistSq = 0;
  for (let i = 0; i < positions.length; i += 3) {
    const dx = positions[i] - cx;
    const dy = positions[i + 1] - cy;
    const dz = positions[i + 2] - cz;
    const dSq = dx * dx + dy * dy + dz * dz;
    if (dSq > maxDistSq) maxDistSq = dSq;
  }

  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
    center: [cx, cy, cz],
    size: [sx, sy, sz],
    radius: Math.max(0.05, Math.sqrt(maxDistSq))
  };
}

function recomputeNormals(positions, indices, flat = false) {
  const vertCount = Math.floor(positions.length / 3);
  const normals = new Float32Array(vertCount * 3);

  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i] * 3;
    const i1 = indices[i + 1] * 3;
    const i2 = indices[i + 2] * 3;

    const ax = positions[i0], ay = positions[i0 + 1], az = positions[i0 + 2];
    const bx = positions[i1], by = positions[i1 + 1], bz = positions[i1 + 2];
    const cx = positions[i2], cy = positions[i2 + 1], cz = positions[i2 + 2];

    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;

    let nx = e1y * e2z - e1z * e2y;
    let ny = e1z * e2x - e1x * e2z;
    let nz = e1x * e2y - e1y * e2x;

    if (flat) {
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      normals[i0] = nx; normals[i0 + 1] = ny; normals[i0 + 2] = nz;
      normals[i1] = nx; normals[i1 + 1] = ny; normals[i1 + 2] = nz;
      normals[i2] = nx; normals[i2 + 1] = ny; normals[i2 + 2] = nz;
    } else {
      normals[i0] += nx; normals[i0 + 1] += ny; normals[i0 + 2] += nz;
      normals[i1] += nx; normals[i1 + 1] += ny; normals[i1 + 2] += nz;
      normals[i2] += nx; normals[i2 + 1] += ny; normals[i2 + 2] += nz;
    }
  }

  if (!flat) {
    for (let i = 0; i < normals.length; i += 3) {
      const nx = normals[i], ny = normals[i + 1], nz = normals[i + 2];
      const len = Math.hypot(nx, ny, nz);
      if (len > 1e-8) {
        normals[i] = nx / len;
        normals[i + 1] = ny / len;
        normals[i + 2] = nz / len;
      } else {
        normals[i] = 0;
        normals[i + 1] = 1;
        normals[i + 2] = 0;
      }
    }
  }

  return normals;
}

function buildAdjacency(vertCount, indices) {
  const sets = Array.from({ length: vertCount }, () => new Set());
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i];
    const b = indices[i + 1];
    const c = indices[i + 2];
    if (a < vertCount && b < vertCount && c < vertCount) {
      sets[a].add(b); sets[a].add(c);
      sets[b].add(a); sets[b].add(c);
      sets[c].add(a); sets[c].add(b);
    }
  }
  return sets.map((s) => Uint32Array.from(s));
}

function normalizeMeshData(raw = {}) {
  const srcPos = raw.positions || [];
  const positions = srcPos instanceof Float32Array ? new Float32Array(srcPos) : Float32Array.from(srcPos);
  const vertCount = Math.floor(positions.length / 3);

  const srcIdx = raw.indices || [];
  const indices =
    srcIdx && srcIdx.length > 0
      ? srcIdx instanceof Uint32Array
        ? new Uint32Array(srcIdx)
        : Uint32Array.from(srcIdx)
      : Uint32Array.from({ length: vertCount }, (_, i) => i);

  const srcUv = raw.uvs || raw.uv || [];
  let uvs;
  if (srcUv && srcUv.length >= vertCount * 2) {
    uvs = srcUv instanceof Float32Array ? new Float32Array(srcUv) : Float32Array.from(srcUv);
  } else {
    uvs = new Float32Array(vertCount * 2);
    for (let i = 0; i < vertCount; i++) {
      uvs[i * 2] = positions[i * 3] + 0.5;
      uvs[i * 2 + 1] = positions[i * 3 + 1] + 0.5;
    }
  }

  const srcNorm = raw.normals || [];
  const normals =
    srcNorm && srcNorm.length >= vertCount * 3
      ? srcNorm instanceof Float32Array
        ? new Float32Array(srcNorm)
        : Float32Array.from(srcNorm)
      : recomputeNormals(positions, indices, false);

  const color = Array.isArray(raw.color) && raw.color.length === 4 ? [...raw.color] : [1, 1, 1, 1];

  return {
    name: raw.name || "mesh",
    color,
    positions,
    normals,
    uvs,
    indices,
    bounds: computeBounds(positions)
  };
}

/**
 * Parses a native GameLib3D GML1 binary Blob / ArrayBuffer into an array of meshes.
 */
async function parseGML1(input) {
  const buffer =
    input instanceof Blob
      ? await input.arrayBuffer()
      : input instanceof ArrayBuffer
        ? input
        : ArrayBuffer.isView(input)
          ? input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength)
          : null;

  if (!buffer || buffer.byteLength < 8) {
    throw new Error("Invalid or empty GML1 data.");
  }

  const bytes = new Uint8Array(buffer);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== GML1_MAGIC) {
    throw new Error(`Expected GML1 header, got "${magic}".`);
  }

  const view = new DataView(buffer);
  const version = view.getUint16(4, true);
  if (version !== GML1_VERSION) {
    throw new Error(`Unsupported GML1 version: ${version}.`);
  }

  const meshCount = view.getUint16(6, true);
  const decoder = new TextDecoder();
  const meshes = [];
  let offset = 8;

  for (let m = 0; m < meshCount; m++) {
    if (offset + 2 > buffer.byteLength) throw new Error("Truncated GML1 mesh header.");
    const nameLen = view.getUint16(offset, true);
    offset += 2;

    if (offset + nameLen + 24 > buffer.byteLength) throw new Error("Truncated GML1 mesh metadata.");
    const name = decoder.decode(bytes.subarray(offset, offset + nameLen)) || `mesh_${m}`;
    offset += nameLen;

    const vertCount = view.getUint32(offset, true);
    offset += 4;
    const indexCount = view.getUint32(offset, true);
    offset += 4;

    const color = [
      view.getFloat32(offset, true),
      view.getFloat32(offset + 4, true),
      view.getFloat32(offset + 8, true),
      view.getFloat32(offset + 12, true)
    ];
    offset += 16;

    const expectedBytes = (vertCount * 8 + indexCount) * 4;
    if (offset + expectedBytes > buffer.byteLength) {
      throw new Error(`GML1 mesh "${name}" data extends beyond file bounds.`);
    }

    const positions = new Float32Array(vertCount * 3);
    for (let i = 0; i < positions.length; i++) {
      positions[i] = view.getFloat32(offset, true);
      offset += 4;
    }

    const normals = new Float32Array(vertCount * 3);
    for (let i = 0; i < normals.length; i++) {
      normals[i] = view.getFloat32(offset, true);
      offset += 4;
    }

    const uvs = new Float32Array(vertCount * 2);
    for (let i = 0; i < uvs.length; i++) {
      uvs[i] = view.getFloat32(offset, true);
      offset += 4;
    }

    const indices = new Uint32Array(indexCount);
    for (let i = 0; i < indexCount; i++) {
      indices[i] = view.getUint32(offset, true);
      offset += 4;
    }

    meshes.push({
      name,
      color,
      positions,
      normals,
      uvs,
      indices,
      bounds: computeBounds(positions)
    });
  }

  return meshes;
}

/**
 * Encodes one or more meshes into GameLib3D's exact GML1 binary Blob format.
 */
function encodeGML1(meshOrList) {
  const list = (Array.isArray(meshOrList) ? meshOrList : [meshOrList]).map((m) => normalizeMeshData(m));
  const encoder = new TextEncoder();

  const encoded = list.map((mesh) => ({
    mesh,
    nameBytes: encoder.encode(mesh.name || "mesh"),
    vertices: Math.floor(mesh.positions.length / 3),
    indices: mesh.indices.length
  }));

  const totalBytes =
    8 +
    encoded.reduce(
      (sum, item) => sum + 2 + item.nameBytes.length + 8 + 16 + (item.vertices * 8 + item.indices) * 4,
      0
    );

  const output = new ArrayBuffer(totalBytes);
  const view = new DataView(output);
  const bytes = new Uint8Array(output);

  bytes.set(encoder.encode(GML1_MAGIC), 0);
  view.setUint16(4, GML1_VERSION, true);
  view.setUint16(6, encoded.length, true);

  let offset = 8;
  for (const { mesh, nameBytes, vertices, indices } of encoded) {
    view.setUint16(offset, nameBytes.length, true);
    offset += 2;
    bytes.set(nameBytes, offset);
    offset += nameBytes.length;

    view.setUint32(offset, vertices, true);
    offset += 4;
    view.setUint32(offset, indices, true);
    offset += 4;

    const c = mesh.color?.length === 4 ? mesh.color : [1, 1, 1, 1];
    for (let i = 0; i < 4; i++) {
      view.setFloat32(offset, c[i], true);
      offset += 4;
    }

    for (let i = 0; i < mesh.positions.length; i++) {
      view.setFloat32(offset, mesh.positions[i], true);
      offset += 4;
    }
    for (let i = 0; i < mesh.normals.length; i++) {
      view.setFloat32(offset, mesh.normals[i], true);
      offset += 4;
    }
    for (let i = 0; i < mesh.uvs.length; i++) {
      view.setFloat32(offset, mesh.uvs[i], true);
      offset += 4;
    }
    for (let i = 0; i < mesh.indices.length; i++) {
      view.setUint32(offset, mesh.indices[i], true);
      offset += 4;
    }
  }

  return new Blob([output], { type: "application/octet-stream" });
}

/**
 * Runs GameLib3D.Utils.ModelConverters.gltf2gml(blobs) directly and parses the GML1 Blob.
 */
async function convertGltfBlobsToMeshes(blobs, options = {}) {
  const gltf2gml = globalThis.GameLib3D?.Utils?.ModelConverters?.gltf2gml;
  if (typeof gltf2gml !== "function") {
    throw new Error("GameLib3D.Utils.ModelConverters.gltf2gml(blobs) is not loaded.");
  }

  const gmlBlob = await gltf2gml(blobs);
  const meshes = await parseGML1(gmlBlob);

  return meshes.map((mesh) => {
    if (options.zUpToYUp) {
      for (let i = 0; i < mesh.positions.length; i += 3) {
        const y = mesh.positions[i + 1];
        const z = mesh.positions[i + 2];
        mesh.positions[i + 1] = z;
        mesh.positions[i + 2] = -y;

        const ny = mesh.normals[i + 1];
        const nz = mesh.normals[i + 2];
        mesh.normals[i + 1] = nz;
        mesh.normals[i + 2] = -ny;
      }
    }
    if (options.flipUvY) {
      for (let i = 1; i < mesh.uvs.length; i += 2) {
        mesh.uvs[i] = 1 - mesh.uvs[i];
      }
    }
    if (options.centerAndUnitize) {
      centerOrigin(mesh);
      normalizeUnitScale(mesh);
    }
    mesh.bounds = computeBounds(mesh.positions);
    return {
      name: mesh.name,
      mesh,
      gmlBlob: encodeGML1(mesh)
    };
  });
}

function toGeometryData(meshData) {
  const mesh = normalizeMeshData(meshData);
  return {
    version: GML1_VERSION,
    color: mesh.color,
    bounds: computeBounds(mesh.positions),
    positions: Array.from(mesh.positions),
    normals: Array.from(mesh.normals),
    uvs: Array.from(mesh.uvs),
    indices: Array.from(mesh.indices)
  };
}

function centerOrigin(mesh) {
  const b = computeBounds(mesh.positions);
  for (let i = 0; i < mesh.positions.length; i += 3) {
    mesh.positions[i] -= b.center[0];
    mesh.positions[i + 1] -= b.center[1];
    mesh.positions[i + 2] -= b.center[2];
  }
  mesh.bounds = computeBounds(mesh.positions);
  return mesh;
}

function floorSnap(mesh) {
  const b = computeBounds(mesh.positions);
  for (let i = 0; i < mesh.positions.length; i += 3) {
    mesh.positions[i] -= b.center[0];
    mesh.positions[i + 1] -= b.min[1];
    mesh.positions[i + 2] -= b.center[2];
  }
  mesh.bounds = computeBounds(mesh.positions);
  return mesh;
}

function normalizeUnitScale(mesh) {
  const b = computeBounds(mesh.positions);
  const maxDim = Math.max(b.size[0], b.size[1], b.size[2], 1e-6);
  const inv = 1 / maxDim;
  for (let i = 0; i < mesh.positions.length; i++) {
    mesh.positions[i] *= inv;
  }
  mesh.bounds = computeBounds(mesh.positions);
  return mesh;
}

function subdivideMesh(mesh) {
  const pos = mesh.positions;
  const norm = mesh.normals;
  const uv = mesh.uvs;
  const oldIdx = mesh.indices;

  const spatialMap = new Map();
  const remap = new Uint32Array(Math.floor(pos.length / 3));
  const weldedPos = [];
  const weldedNorm = [];
  const weldedUv = [];

  for (let v = 0; v < remap.length; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    const key = `${Math.round(x * 10000)}_${Math.round(y * 10000)}_${Math.round(z * 10000)}`;
    let idx = spatialMap.get(key);
    if (idx === undefined) {
      idx = Math.floor(weldedPos.length / 3);
      spatialMap.set(key, idx);
      weldedPos.push(x, y, z);
      weldedNorm.push(norm[v * 3] || 0, norm[v * 3 + 1] || 1, norm[v * 3 + 2] || 0);
      weldedUv.push(uv[v * 2] || 0, uv[v * 2 + 1] || 0);
    }
    remap[v] = idx;
  }

  const midpointCache = new Map();
  const getMidpoint = (a, b) => {
    const lo = a < b ? a : b;
    const hi = a < b ? b : a;
    const key = `${lo}_${hi}`;
    let mid = midpointCache.get(key);
    if (mid !== undefined) return mid;

    mid = Math.floor(weldedPos.length / 3);
    midpointCache.set(key, mid);

    weldedPos.push(
      (weldedPos[a * 3] + weldedPos[b * 3]) * 0.5,
      (weldedPos[a * 3 + 1] + weldedPos[b * 3 + 1]) * 0.5,
      (weldedPos[a * 3 + 2] + weldedPos[b * 3 + 2]) * 0.5
    );

    const nx = weldedNorm[a * 3] + weldedNorm[b * 3];
    const ny = weldedNorm[a * 3 + 1] + weldedNorm[b * 3 + 1];
    const nz = weldedNorm[a * 3 + 2] + weldedNorm[b * 3 + 2];
    const len = Math.hypot(nx, ny, nz) || 1;
    weldedNorm.push(nx / len, ny / len, nz / len);

    weldedUv.push(
      (weldedUv[a * 2] + weldedUv[b * 2]) * 0.5,
      (weldedUv[a * 2 + 1] + weldedUv[b * 2 + 1]) * 0.5
    );
    return mid;
  };

  const nextIdx = [];
  for (let i = 0; i < oldIdx.length; i += 3) {
    const a = remap[oldIdx[i]];
    const b = remap[oldIdx[i + 1]];
    const c = remap[oldIdx[i + 2]];
    if (a === b || b === c || a === c) continue;

    const ab = getMidpoint(a, b);
    const bc = getMidpoint(b, c);
    const ca = getMidpoint(c, a);

    nextIdx.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca);
  }

  const nextPositions = Float32Array.from(weldedPos);
  const nextIndices = Uint32Array.from(nextIdx);
  return {
    name: mesh.name,
    color: mesh.color || [1, 1, 1, 1],
    positions: nextPositions,
    normals: recomputeNormals(nextPositions, nextIndices, false),
    uvs: Float32Array.from(weldedUv),
    indices: nextIndices,
    bounds: computeBounds(nextPositions)
  };
}

function createPrimitive(type = "icosphere", params = {}) {
  switch (type) {
    case "uvSphere": {
      const seg = params.segments || 32;
      const rng = params.rings || 20;
      const radius = params.radius || 0.65;
      const positions = [], normals = [], uvs = [], indices = [];
      for (let y = 0; y <= rng; y++) {
        const v = y / rng;
        const phi = v * Math.PI;
        for (let x = 0; x <= seg; x++) {
          const u = x / seg;
          const theta = u * Math.PI * 2;
          const nx = -Math.cos(theta) * Math.sin(phi);
          const ny = Math.cos(phi);
          const nz = Math.sin(theta) * Math.sin(phi);
          positions.push(nx * radius, ny * radius, nz * radius);
          normals.push(nx, ny, nz);
          uvs.push(u, 1 - v);
        }
      }
      const row = seg + 1;
      for (let y = 0; y < rng; y++) {
        for (let x = 0; x < seg; x++) {
          const a = y * row + x, b = a + 1, c = a + row, d = c + 1;
          if (y !== 0) indices.push(a, c, b);
          if (y !== rng - 1) indices.push(b, c, d);
        }
      }
      return normalizeMeshData({ name: "UVSphere", positions, normals, uvs, indices });
    }

    case "box": {
      const seg = params.segments || 8;
      const size = params.size || 1.0;
      const half = size * 0.5;
      const positions = [], normals = [], uvs = [], indices = [];
      const faces = [
        { dir: [0, 0, 1], up: [0, 1, 0], right: [1, 0, 0] },
        { dir: [0, 0, -1], up: [0, 1, 0], right: [-1, 0, 0] },
        { dir: [1, 0, 0], up: [0, 1, 0], right: [0, 0, -1] },
        { dir: [-1, 0, 0], up: [0, 1, 0], right: [0, 0, 1] },
        { dir: [0, 1, 0], up: [0, 0, -1], right: [1, 0, 0] },
        { dir: [0, -1, 0], up: [0, 0, 1], right: [1, 0, 0] }
      ];
      for (const face of faces) {
        const base = Math.floor(positions.length / 3);
        for (let iy = 0; iy <= seg; iy++) {
          const v = iy / seg, py = (v - 0.5) * size;
          for (let ix = 0; ix <= seg; ix++) {
            const u = ix / seg, px = (u - 0.5) * size;
            positions.push(
              face.dir[0] * half + face.right[0] * px + face.up[0] * py,
              face.dir[1] * half + face.right[1] * px + face.up[1] * py,
              face.dir[2] * half + face.right[2] * px + face.up[2] * py
            );
            normals.push(...face.dir);
            uvs.push(u, v);
          }
        }
        const row = seg + 1;
        for (let iy = 0; iy < seg; iy++) {
          for (let ix = 0; ix < seg; ix++) {
            const a = base + iy * row + ix, b = a + 1, c = a + row, d = c + 1;
            indices.push(a, b, d, a, d, c);
          }
        }
      }
      return normalizeMeshData({ name: "Box", positions, normals, uvs, indices });
    }

    case "cylinder": {
      const seg = params.segments || 28;
      const hSeg = params.heightSegments || 8;
      const radius = params.radius || 0.5;
      const height = params.height || 1.2;
      const halfH = height * 0.5;
      const positions = [], normals = [], uvs = [], indices = [];
      for (let y = 0; y <= hSeg; y++) {
        const v = y / hSeg, py = (v - 0.5) * height;
        for (let x = 0; x <= seg; x++) {
          const u = x / seg, theta = u * Math.PI * 2;
          const nx = Math.cos(theta), nz = Math.sin(theta);
          positions.push(nx * radius, py, nz * radius);
          normals.push(nx, 0, nz);
          uvs.push(u, v);
        }
      }
      const row = seg + 1;
      for (let y = 0; y < hSeg; y++) {
        for (let x = 0; x < seg; x++) {
          const a = y * row + x, b = a + 1, c = a + row, d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }
      for (const dir of [1, -1]) {
        const centerIdx = Math.floor(positions.length / 3);
        positions.push(0, dir * halfH, 0);
        normals.push(0, dir, 0);
        uvs.push(0.5, 0.5);
        for (let x = 0; x <= seg; x++) {
          const theta = (x / seg) * Math.PI * 2;
          const cx = Math.cos(theta), cz = Math.sin(theta);
          positions.push(cx * radius, dir * halfH, cz * radius);
          normals.push(0, dir, 0);
          uvs.push(cx * 0.5 + 0.5, cz * 0.5 + 0.5);
        }
        for (let x = 0; x < seg; x++) {
          const a = centerIdx + 1 + x, b = a + 1;
          if (dir > 0) indices.push(centerIdx, b, a);
          else indices.push(centerIdx, a, b);
        }
      }
      return normalizeMeshData({ name: "Cylinder", positions, normals, uvs, indices });
    }

    case "cone": {
      const seg = params.segments || 28;
      const hSeg = params.heightSegments || 8;
      const radius = params.radius || 0.55;
      const height = params.height || 1.2;
      const halfH = height * 0.5;
      const positions = [], normals = [], uvs = [], indices = [];
      for (let y = 0; y <= hSeg; y++) {
        const v = y / hSeg, py = (v - 0.5) * height, r = radius * (1 - v);
        for (let x = 0; x <= seg; x++) {
          const u = x / seg, theta = u * Math.PI * 2;
          const nx = Math.cos(theta), nz = Math.sin(theta);
          positions.push(nx * r, py, nz * r);
          normals.push(nx, 0.4, nz);
          uvs.push(u, v);
        }
      }
      const row = seg + 1;
      for (let y = 0; y < hSeg; y++) {
        for (let x = 0; x < seg; x++) {
          const a = y * row + x, b = a + 1, c = a + row, d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }
      const centerIdx = Math.floor(positions.length / 3);
      positions.push(0, -halfH, 0);
      normals.push(0, -1, 0);
      uvs.push(0.5, 0.5);
      for (let x = 0; x <= seg; x++) {
        const theta = (x / seg) * Math.PI * 2;
        const cx = Math.cos(theta), cz = Math.sin(theta);
        positions.push(cx * radius, -halfH, cz * radius);
        normals.push(0, -1, 0);
        uvs.push(cx * 0.5 + 0.5, cz * 0.5 + 0.5);
      }
      for (let x = 0; x < seg; x++) {
        indices.push(centerIdx, centerIdx + 1 + x, centerIdx + 2 + x);
      }
      const mesh = normalizeMeshData({ name: "Cone", positions, normals, uvs, indices });
      mesh.normals = recomputeNormals(mesh.positions, mesh.indices, false);
      return mesh;
    }

    case "torus": {
      const rSeg = params.radialSegments || 32;
      const tSeg = params.tubularSegments || 18;
      const radius = params.radius || 0.55;
      const tube = params.tube || 0.2;
      const positions = [], normals = [], uvs = [], indices = [];
      for (let j = 0; j <= tSeg; j++) {
        const v = j / tSeg, phi = v * Math.PI * 2;
        for (let i = 0; i <= rSeg; i++) {
          const u = i / rSeg, theta = u * Math.PI * 2;
          const x = (radius + tube * Math.cos(phi)) * Math.cos(theta);
          const y = tube * Math.sin(phi);
          const z = (radius + tube * Math.cos(phi)) * Math.sin(theta);
          positions.push(x, y, z);
          normals.push(Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta));
          uvs.push(u, v);
        }
      }
      const row = rSeg + 1;
      for (let j = 0; j < tSeg; j++) {
        for (let i = 0; i < rSeg; i++) {
          const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
          indices.push(a, b, d, a, d, c);
        }
      }
      return normalizeMeshData({ name: "Torus", positions, normals, uvs, indices });
    }

    case "plane": {
      const seg = params.segments || 24;
      const size = params.size || 1.6;
      const positions = [], normals = [], uvs = [], indices = [];
      for (let z = 0; z <= seg; z++) {
        const v = z / seg, pz = (v - 0.5) * size;
        for (let x = 0; x <= seg; x++) {
          const u = x / seg, px = (u - 0.5) * size;
          positions.push(px, 0, pz);
          normals.push(0, 1, 0);
          uvs.push(u, 1 - v);
        }
      }
      const row = seg + 1;
      for (let z = 0; z < seg; z++) {
        for (let x = 0; x < seg; x++) {
          const a = z * row + x, b = a + 1, c = a + row, d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }
      return normalizeMeshData({ name: "Plane", positions, normals, uvs, indices });
    }

    case "wedge": {
      const size = params.size || 1.0;
      const half = size * 0.5;
      const mesh = createPrimitive("box", { segments: params.segments || 6, size });
      mesh.name = "Wedge";
      for (let i = 0; i < mesh.positions.length; i += 3) {
        const y = mesh.positions[i + 1];
        const z = mesh.positions[i + 2];
        if (y > -half) {
          const t = Math.max(0, Math.min(1, (z + half) / size));
          const maxH = -half + t * size;
          if (y > maxH) mesh.positions[i + 1] = maxH;
        }
      }
      mesh.normals = recomputeNormals(mesh.positions, mesh.indices, false);
      mesh.bounds = computeBounds(mesh.positions);
      return mesh;
    }

    case "icosphere":
    default: {
      const radius = params.radius || 0.65;
      const t = (1 + Math.sqrt(5)) * 0.5;
      const rawVerts = [
        [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
        [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
        [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
      ];
      const positions = [], uvs = [];
      for (const [x, y, z] of rawVerts) {
        const len = Math.hypot(x, y, z) || 1;
        const nx = x / len, ny = y / len, nz = z / len;
        positions.push(nx * radius, ny * radius, nz * radius);
        uvs.push(Math.atan2(nz, nx) / (Math.PI * 2) + 0.5, Math.asin(Math.max(-1, Math.min(1, ny))) / Math.PI + 0.5);
      }
      const indices = [
        0, 11, 5,  0, 5, 1,   0, 1, 7,   0, 7, 10,  0, 10, 11,
        1, 5, 9,   5, 11, 4,  11, 10, 2, 10, 7, 6,  7, 1, 8,
        3, 9, 4,   3, 4, 2,   3, 2, 6,   3, 6, 8,   3, 8, 9,
        4, 9, 5,   2, 4, 11,  6, 2, 10,  8, 6, 7,   9, 8, 1
      ];
      let mesh = normalizeMeshData({ name: "Icosphere", positions, uvs, indices });
      const levels = params.subdivisions ?? 3;
      for (let s = 0; s < levels; s++) {
        mesh = subdivideMesh(mesh);
        for (let i = 0; i < mesh.positions.length; i += 3) {
          const x = mesh.positions[i], y = mesh.positions[i + 1], z = mesh.positions[i + 2];
          const len = Math.hypot(x, y, z) || 1;
          mesh.positions[i] = (x / len) * radius;
          mesh.positions[i + 1] = (y / len) * radius;
          mesh.positions[i + 2] = (z / len) * radius;
        }
        mesh.normals = recomputeNormals(mesh.positions, mesh.indices, false);
      }
      mesh.bounds = computeBounds(mesh.positions);
      return mesh;
    }
  }
}

export {
  parseGML1,
  encodeGML1,
  convertGltfBlobsToMeshes,
  toGeometryData,
  normalizeMeshData,
  computeBounds,
  recomputeNormals,
  buildAdjacency,
  centerOrigin,
  floorSnap,
  normalizeUnitScale,
  subdivideMesh,
  createPrimitive
};
