import { GameLibCore } from "../../Core/index.js"
import { mat4 } from "../../Core/Matrix/mat4.js"
import { Box } from "./Box.js"
import { Sphere } from "./Sphere.js"
import { Cone } from "./Cone.js"
import { Pyramid } from "./Pyramid.js"
import { ModelLoaders } from "./ModelLoaders/index.js"
import { Mesh } from "../Mesh.js"

class Geometry {
  constructor() {
    throw new GameLibCore.Error("Class Geometry may not be constructed!");
  }
  static Box = Box;
  static Sphere = Sphere;
  static Cone = Cone;
  static Pyramid = Pyramid;
  static ModelLoaders = ModelLoaders;

  static createBatcher() {
    const buckets = new Map();
    return {
      add(geometry, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
        const geom = geometry && geometry.geometry ? geometry.geometry : geometry;
        const srcPos = geom?.positions || geom?.vertices;
        const srcNorm = geom?.normals;
        const srcUv = geom?.uv || geom?.uvs;
        const srcColors = geom?.colors;
        const srcIdx = geom?.indices;
        if (!srcPos || !srcIdx) return this;

        let bucket = buckets.get(material);
        if (!bucket) {
          bucket = { material, pos: [], norm: [], uv: [], colors: [], hasColors: false, idx: [], vertOffset: 0 };
          buckets.set(material, bucket);
        }

        const cx = Math.cos(rx), sxr = Math.sin(rx);
        const cy = Math.cos(ry), syr = Math.sin(ry);
        const cz = Math.cos(rz), szr = Math.sin(rz);

        const m00 = cy * cz + syr * sxr * szr;
        const m01 = cz * syr * sxr - cy * szr;
        const m02 = cx * syr;
        const m10 = cx * szr;
        const m11 = cx * cz;
        const m12 = -sxr;
        const m20 = cy * sxr * szr - syr * cz;
        const m21 = syr * szr + cy * cz * sxr;
        const m22 = cx * cy;

        const vCount = srcPos.length / 3;
        if (srcColors && !bucket.hasColors) {
          bucket.hasColors = true;
          for (let k = 0; k < bucket.vertOffset; k++) bucket.colors.push(1, 1, 1, 1);
        }

        for (let i = 0; i < vCount; i++) {
          const px = srcPos[i * 3] * sx;
          const py = srcPos[i * 3 + 1] * sy;
          const pz = srcPos[i * 3 + 2] * sz;

          bucket.pos.push(
            m00 * px + m01 * py + m02 * pz + x,
            m10 * px + m11 * py + m12 * pz + y,
            m20 * px + m21 * py + m22 * pz + z
          );

          if (srcNorm && srcNorm.length >= (i + 1) * 3) {
            const nx = srcNorm[i * 3];
            const ny = srcNorm[i * 3 + 1];
            const nz = srcNorm[i * 3 + 2];
            const rnx = m00 * nx + m01 * ny + m02 * nz;
            const rny = m10 * nx + m11 * ny + m12 * nz;
            const rnz = m20 * nx + m21 * ny + m22 * nz;
            const len = Math.hypot(rnx, rny, rnz) || 1;
            bucket.norm.push(rnx / len, rny / len, rnz / len);
          } else {
            bucket.norm.push(0, 1, 0);
          }

          if (srcUv && srcUv.length >= (i + 1) * 2) {
            bucket.uv.push(srcUv[i * 2], srcUv[i * 2 + 1]);
          } else {
            bucket.uv.push(0, 0);
          }

          if (bucket.hasColors) {
            if (srcColors && srcColors.length >= (i + 1) * 4) {
              bucket.colors.push(srcColors[i * 4], srcColors[i * 4 + 1], srcColors[i * 4 + 2], srcColors[i * 4 + 3]);
            } else {
              bucket.colors.push(1, 1, 1, 1);
            }
          }
        }

        const base = bucket.vertOffset;
        for (let i = 0; i < srcIdx.length; i++) {
          bucket.idx.push(base + srcIdx[i]);
        }
        bucket.vertOffset += vCount;
        return this;
      },
      build(gameLib, scene = "main", options = {}) {
        const meshes = [];
        for (const bucket of buckets.values()) {
          if (bucket.idx.length === 0) continue;
          const use32Bit = bucket.vertOffset > 65535;
          const geometry = {
            positions: new Float32Array(bucket.pos),
            normals: new Float32Array(bucket.norm),
            uv: new Float32Array(bucket.uv),
            indices: use32Bit ? new Uint32Array(bucket.idx) : new Uint16Array(bucket.idx)
          };
          if (bucket.hasColors) geometry.colors = new Float32Array(bucket.colors);
          const mesh = new Mesh(gameLib, scene, geometry, bucket.material);
          if (options.frustumCulled != null) mesh.frustumCulled = options.frustumCulled;
          gameLib.addObject(mesh);
          meshes.push(mesh);
        }
        return meshes;
      },
      clear() {
        buckets.clear();
        return this;
      }
    };
  }

  static merge(meshes) {
    if (geometry.uv) uv.push(...geometry.uv);
      else for (var i = 0; i < geometry.positions.length / 3; i++) uv.push(0, 0);
      if (geometry.colors) colors.push(...geometry.colors);
      else if (hasColors) for (var i = 0; i < geometry.positions.length / 3; i++) colors.push(1, 1, 1, 1);
      for (var index of geometry.indices) indices.push(index + vertexOffset);
    }
    if (positions.length / 3 > 65535) throw new GameLibCore.Error("GameLib3D.Geometry.merge exceeds the 16-bit mesh index limit.");
    var merged = { positions, normals, uv, indices };
    if (hasColors) merged.colors = colors;
    return merged;
  }
}
export { Geometry }
