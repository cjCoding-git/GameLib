class Cylinder {
  constructor(radius = 0.5, height = 1, segments = 24) {
    var positions = [];
    var normals = [];
    var uv = [];
    var indices = [];
    var halfH = height / 2;

    // Side wall
    for (var i = 0; i <= segments; i++) {
      var angle = (i * 2 * Math.PI) / segments;
      var x = Math.sin(angle);
      var z = Math.cos(angle);
      var u = i / segments;

      positions.push(radius * x, halfH, radius * z);
      normals.push(x, 0, z);
      uv.push(u, 1.0);

      positions.push(radius * x, -halfH, radius * z);
      normals.push(x, 0, z);
      uv.push(u, 0.0);
    }

    for (var i = 0; i < segments; i++) {
      var t0 = i * 2;
      var b0 = t0 + 1;
      var t1 = t0 + 2;
      var b1 = t0 + 3;
      indices.push(t0, b0, t1, t1, b0, b1);
    }

    // Top cap (+Y)
    var topCenterIdx = positions.length / 3;
    positions.push(0, halfH, 0);
    normals.push(0, 1, 0);
    uv.push(0.5, 0.5);

    var topStartIdx = positions.length / 3;
    for (var i = 0; i <= segments; i++) {
      var angle = (i * 2 * Math.PI) / segments;
      var cos = Math.cos(angle);
      var sin = Math.sin(angle);
      positions.push(radius * cos, halfH, radius * sin);
      normals.push(0, 1, 0);
      uv.push(0.5 + 0.5 * cos, 0.5 + 0.5 * sin);
    }

    for (var i = 0; i < segments; i++) {
      indices.push(topCenterIdx, topStartIdx + i + 1, topStartIdx + i);
    }

    // Bottom cap (-Y)
    var baseCenterIdx = positions.length / 3;
    positions.push(0, -halfH, 0);
    normals.push(0, -1, 0);
    uv.push(0.5, 0.5);

    var baseStartIdx = positions.length / 3;
    for (var i = 0; i <= segments; i++) {
      var angle = (i * 2 * Math.PI) / segments;
      var cos = Math.cos(angle);
      var sin = Math.sin(angle);
      positions.push(radius * cos, -halfH, radius * sin);
      normals.push(0, -1, 0);
      uv.push(0.5 + 0.5 * cos, 0.5 + 0.5 * sin);
    }

    for (var i = 0; i < segments; i++) {
      indices.push(baseCenterIdx, baseStartIdx + i, baseStartIdx + i + 1);
    }

    this.positions = positions;
    this.normals = normals;
    this.uv = uv;
    this.indices = indices;
  }
}

export {
  Cylinder
};
