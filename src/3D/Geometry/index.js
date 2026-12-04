import { GameLibCore } from "../../Core/index.js"
import { mat4 } from "../../Core/Matrix/mat4.js"
import { Box } from "./Box.js"
import { Sphere } from "./Sphere.js"
import { Cone } from "./Cone.js"
import { Pyramid } from "./Pyramid.js"
import { ModelLoaders } from "./ModelLoaders/index.js"
class Geometry {
  constructor() {
    throw new GameLibCore.Error("Class Geometry may not be constructed!");
  }
  static Box = Box;
  static Sphere = Sphere;
  static Cone = Cone;
  static Pyramid = Pyramid;
  static ModelLoaders = ModelLoaders;
  static merge(meshes) {
    if (!Array.isArray(meshes) || meshes.length === 0) {
      throw new GameLibCore.Error("GameLib3D.Geometry.merge(meshes) requires a non-empty array.");
    }
    var sources = meshes.map(mesh => {
      var geometry = mesh && mesh.geometry ? mesh.geometry : mesh;
      if (!geometry || !geometry.positions || !geometry.normals || !geometry.indices || geometry.positions.length % 3 !== 0 || geometry.normals.length !== geometry.positions.length) {
        throw new GameLibCore.Error("GameLib3D.Geometry.merge requires geometries with matching positions, normals, and indices.");
      }
      return { geometry, transform: mesh && mesh.geometry && mesh.transform ? mesh.transform : null };
    });
    var hasColors = sources.some(source => source.geometry.colors);
    var positions = [], normals = [], uv = [], colors = [], indices = [];
    for (var { geometry, transform } of sources) {
      var vertexOffset = positions.length / 3;
      var modelMatrix = transform ? transform.getModelMatrix() : null;
      var normalMatrix = null;
      if (modelMatrix) {
        normalMatrix = mat4.create();
        if (!mat4.invert(normalMatrix, modelMatrix)) throw new GameLibCore.Error("GameLib3D.Geometry.merge cannot merge a mesh with a singular transform.");
        mat4.transpose(normalMatrix, normalMatrix);
      }
      for (var i = 0; i < geometry.positions.length; i += 3) {
        var x = geometry.positions[i], y = geometry.positions[i + 1], z = geometry.positions[i + 2];
        if (modelMatrix) {
          positions.push(
            modelMatrix[0] * x + modelMatrix[4] * y + modelMatrix[8] * z + modelMatrix[12],
            modelMatrix[1] * x + modelMatrix[5] * y + modelMatrix[9] * z + modelMatrix[13],
            modelMatrix[2] * x + modelMatrix[6] * y + modelMatrix[10] * z + modelMatrix[14]
          );
          var nx = geometry.normals[i], ny = geometry.normals[i + 1], nz = geometry.normals[i + 2];
          var tx = normalMatrix[0] * nx + normalMatrix[4] * ny + normalMatrix[8] * nz;
          var ty = normalMatrix[1] * nx + normalMatrix[5] * ny + normalMatrix[9] * nz;
          var tz = normalMatrix[2] * nx + normalMatrix[6] * ny + normalMatrix[10] * nz;
          var length = Math.hypot(tx, ty, tz) || 1;
          normals.push(tx / length, ty / length, tz / length);
        } else {
          positions.push(x, y, z);
          normals.push(geometry.normals[i], geometry.normals[i + 1], geometry.normals[i + 2]);
        }
      }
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
export {
  Geometry
}
