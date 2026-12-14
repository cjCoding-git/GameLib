class Capsule {
  constructor(radius = 0.3, height = 1, capSegments = 8, radialSegments = 24) {
    var positions = [];
    var normals = [];
    var uv = [];
    var indices = [];

    var cylHeight = Math.max(0, height - 2 * radius);
    var halfCyl = cylHeight / 2;
    var totalHeight = cylHeight + 2 * radius;
    var totalRings = capSegments * 2 + 1;

    for (var ring = 0; ring <= totalRings; ring++) {
      var isTop = ring <= capSegments;
      var lat = isTop ? ring : ring - 1;
      var theta = (lat * Math.PI) / (capSegments * 2);
      var sinTheta = Math.sin(theta);
      var cosTheta = Math.cos(theta);
      var yOffset = isTop ? halfCyl : -halfCyl;
      var y = radius * cosTheta + yOffset;
      var v = 1 - (y + totalHeight / 2) / totalHeight;

      for (var lon = 0; lon <= radialSegments; lon++) {
        var phi = (lon * 2 * Math.PI) / radialSegments;
        var nx = Math.cos(phi) * sinTheta;
        var ny = cosTheta;
        var nz = Math.sin(phi) * sinTheta;

        normals.push(nx, ny, nz);
        uv.push(1 - lon / radialSegments, v);
        positions.push(radius * nx, y, radius * nz);
      }
    }

    var row = radialSegments + 1;
    for (var ring = 0; ring < totalRings; ring++) {
      for (var lon = 0; lon < radialSegments; lon++) {
        var first = ring * row + lon;
        var second = first + row;

        indices.push(first, first + 1, second);
        indices.push(second, first + 1, second + 1);
      }
    }

    this.positions = positions;
    this.normals = normals;
    this.uv = uv;
    this.indices = indices;
  }
}

export {
  Capsule
};
