class Torus {
  constructor(radius = 0.35, tube = 0.15, radialSegments = 16, tubularSegments = 24) {
    var positions = [];
    var normals = [];
    var uv = [];
    var indices = [];

    for (var j = 0; j <= tubularSegments; j++) {
      var u = j / tubularSegments;
      var theta = u * 2 * Math.PI;
      var cosTheta = Math.cos(theta);
      var sinTheta = Math.sin(theta);

      for (var i = 0; i <= radialSegments; i++) {
        var v = i / radialSegments;
        var phi = v * 2 * Math.PI;
        var cosPhi = Math.cos(phi);
        var sinPhi = Math.sin(phi);

        var x = (radius + tube * cosPhi) * cosTheta;
        var y = (radius + tube * cosPhi) * sinTheta;
        var z = tube * sinPhi;

        positions.push(x, y, z);
        normals.push(cosPhi * cosTheta, cosPhi * sinTheta, sinPhi);
        uv.push(u, v);
      }
    }

    var row = radialSegments + 1;
    for (var j = 0; j < tubularSegments; j++) {
      for (var i = 0; i < radialSegments; i++) {
        var a = j * row + i;
        var b = (j + 1) * row + i;
        var c = (j + 1) * row + (i + 1);
        var d = j * row + (i + 1);

        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    this.positions = positions;
    this.normals = normals;
    this.uv = uv;
    this.indices = indices;
  }
}

export {
  Torus
};
