class Plane {
  constructor(width = 1, height = 1, widthSegments = 1, heightSegments = 1) {
    var positions = [];
    var normals = [];
    var uv = [];
    var indices = [];

    var segX = Math.max(1, Math.floor(widthSegments));
    var segY = Math.max(1, Math.floor(heightSegments));
    var halfW = width / 2;
    var halfH = height / 2;

    for (var iy = 0; iy <= segY; iy++) {
      var v = iy / segY;
      var y = v * height - halfH;
      for (var ix = 0; ix <= segX; ix++) {
        var u = ix / segX;
        var x = u * width - halfW;
        positions.push(x, y, 0);
        normals.push(0, 0, 1);
        uv.push(u, v);
      }
    }

    var row = segX + 1;
    for (var iy = 0; iy < segY; iy++) {
      for (var ix = 0; ix < segX; ix++) {
        var a = iy * row + ix;
        var b = a + 1;
        var c = a + row + 1;
        var d = a + row;
        indices.push(a, b, c, a, c, d);
      }
    }

    this.positions = positions;
    this.normals = normals;
    this.uv = uv;
    this.indices = indices;
  }
}

export {
  Plane
};
