import { BoxCollider } from "./BoxCollider.js"
import { SphereCollider } from "./SphereCollider.js"

var boxBox = function(a, b) {
  var verticesA = a.getVertices()
  var verticesB = b.getVertices()
  var centerA = a.getCenter()
  var centerB = b.getCenter()
  var axesA = a.getAxes()
  var axesB = b.getAxes()
  var axes = axesA.concat(axesB)
  var cross = function(left, right) {
    return {
      x: left.y * right.z - left.z * right.y,
      y: left.z * right.x - left.x * right.z,
      z: left.x * right.y - left.y * right.x
    }
  }
  for(var axisA of axesA) for(var axisB of axesB) {
    var crossAxis = cross(axisA, axisB)
    var length = Math.hypot(crossAxis.x, crossAxis.y, crossAxis.z)
    if(length > 1e-8) axes.push({ x: crossAxis.x / length, y: crossAxis.y / length, z: crossAxis.z / length })
  }
  var minimumOverlap = Infinity
  var normal = null
  for(var axis of axes) {
    var minA = Infinity, maxA = -Infinity, minB = Infinity, maxB = -Infinity
    for(var vertex of verticesA) {
      var projection = vertex.x * axis.x + vertex.y * axis.y + vertex.z * axis.z
      minA = Math.min(minA, projection)
      maxA = Math.max(maxA, projection)
    }
    for(var vertex of verticesB) {
      var projection = vertex.x * axis.x + vertex.y * axis.y + vertex.z * axis.z
      minB = Math.min(minB, projection)
      maxB = Math.max(maxB, projection)
    }
    var overlap = Math.min(maxA - minB, maxB - minA)
    if(overlap <= 0) return null
    if(overlap < minimumOverlap) {
      minimumOverlap = overlap
      var direction = (centerA.x - centerB.x) * axis.x +
        (centerA.y - centerB.y) * axis.y +
        (centerA.z - centerB.z) * axis.z
      normal = direction < 0
        ? { x: -axis.x, y: -axis.y, z: -axis.z }
        : { x: axis.x, y: axis.y, z: axis.z }
    }
  }
  var support = function(vertices, direction) {
    var bestProjection = -Infinity
    for(var vertex of vertices) {
      var projection = vertex.x * direction.x + vertex.y * direction.y + vertex.z * direction.z
      bestProjection = Math.max(bestProjection, projection)
    }
    var points = vertices.filter(vertex =>
      bestProjection - (vertex.x * direction.x + vertex.y * direction.y + vertex.z * direction.z) < 1e-8
    )
    return points.reduce((point, vertex) => ({
      x: point.x + vertex.x / points.length,
      y: point.y + vertex.y / points.length,
      z: point.z + vertex.z / points.length
    }), { x: 0, y: 0, z: 0 })
  }
  var pointA = support(verticesA, { x: -normal.x, y: -normal.y, z: -normal.z })
  var pointB = support(verticesB, normal)
  return {
    normal: normal,
    penetration: minimumOverlap,
    point: { x: (pointA.x + pointB.x) / 2, y: (pointA.y + pointB.y) / 2, z: (pointA.z + pointB.z) / 2 }
  }
}

var sphereSphere = function(a, b) {
  var ac = a.getCenter()
  var bc = b.getCenter()
  var dx = ac.x - bc.x
  var dy = ac.y - bc.y
  var dz = ac.z - bc.z
  var distance = Math.sqrt(dx * dx + dy * dy + dz * dz)
  var radius = a.getRadius() + b.getRadius()
  if(distance >= radius) return null
  var normal = distance === 0 ? { x: 1, y: 0, z: 0 } : { x: dx / distance, y: dy / distance, z: dz / distance }
  return { normal: normal, penetration: radius - distance, point: { x: ac.x - normal.x * a.getRadius(), y: ac.y - normal.y * a.getRadius(), z: ac.z - normal.z * a.getRadius() } }
}

var boxSphere = function(box, sphere) {
  var bounds = box.getBounds()
  var boxCenter = box.getCenter()
  var axes = box.getAxes()
  var center = sphere.getCenter()
  var half = {
    x: (bounds.max.x - bounds.min.x) / 2,
    y: (bounds.max.y - bounds.min.y) / 2,
    z: (bounds.max.z - bounds.min.z) / 2
  }
  var delta = { x: center.x - boxCenter.x, y: center.y - boxCenter.y, z: center.z - boxCenter.z }
  var local = {
    x: delta.x * axes[0].x + delta.y * axes[0].y + delta.z * axes[0].z,
    y: delta.x * axes[1].x + delta.y * axes[1].y + delta.z * axes[1].z,
    z: delta.x * axes[2].x + delta.y * axes[2].y + delta.z * axes[2].z
  }
  var inside = Math.abs(local.x) <= half.x && Math.abs(local.y) <= half.y && Math.abs(local.z) <= half.z
  var toWorld = function(point) {
    return {
      x: boxCenter.x + axes[0].x * point.x + axes[1].x * point.y + axes[2].x * point.z,
      y: boxCenter.y + axes[0].y * point.x + axes[1].y * point.y + axes[2].y * point.z,
      z: boxCenter.z + axes[0].z * point.x + axes[1].z * point.y + axes[2].z * point.z
    }
  }
  if(inside) {
    var faces = [
      { distance: local.x + half.x, normal: { x: -1, y: 0, z: 0 } },
      { distance: half.x - local.x, normal: { x: 1, y: 0, z: 0 } },
      { distance: local.y + half.y, normal: { x: 0, y: -1, z: 0 } },
      { distance: half.y - local.y, normal: { x: 0, y: 1, z: 0 } },
      { distance: local.z + half.z, normal: { x: 0, y: 0, z: -1 } },
      { distance: half.z - local.z, normal: { x: 0, y: 0, z: 1 } }
    ]
    var face = faces[0]
    for(var i=1;i<faces.length;i++) if(faces[i].distance < face.distance) face = faces[i]
    var faceIndex = Math.abs(face.normal.x) ? 0 : Math.abs(face.normal.y) ? 1 : 2
    var worldNormal = axes[faceIndex]
    if((face.normal.x + face.normal.y + face.normal.z) < 0) {
      worldNormal = { x: -worldNormal.x, y: -worldNormal.y, z: -worldNormal.z }
    }
    var localPoint = { x: 0, y: 0, z: 0 }
    localPoint[faceIndex === 0 ? "x" : faceIndex === 1 ? "y" : "z"] =
      face.normal.x + face.normal.y + face.normal.z < 0 ? -half[faceIndex === 0 ? "x" : faceIndex === 1 ? "y" : "z"] : half[faceIndex === 0 ? "x" : faceIndex === 1 ? "y" : "z"]
    return {
      normal: worldNormal,
      penetration: sphere.getRadius() + face.distance,
      point: toWorld(localPoint)
    }
  }
  var closestLocal = {
    x: Math.max(-half.x, Math.min(local.x, half.x)),
    y: Math.max(-half.y, Math.min(local.y, half.y)),
    z: Math.max(-half.z, Math.min(local.z, half.z))
  }
  var closest = toWorld(closestLocal)
  var dx = center.x - closest.x
  var dy = center.y - closest.y
  var dz = center.z - closest.z
  var distance = Math.sqrt(dx * dx + dy * dy + dz * dz)
  if(distance > sphere.getRadius()) return null
  var normal = distance === 0 ? { x: 0, y: 1, z: 0 } : { x: dx / distance, y: dy / distance, z: dz / distance }
  return { normal: normal, penetration: sphere.getRadius() - distance, point: closest }
}

var collidersCollide = function(a, b) {
  if(a instanceof BoxCollider && b instanceof BoxCollider) return boxBox(a, b)
  if(a instanceof SphereCollider && b instanceof SphereCollider) return sphereSphere(a, b)
  if(a instanceof BoxCollider && b instanceof SphereCollider) {
    var result = boxSphere(a, b)
    if(result) result.normal = { x: -result.normal.x, y: -result.normal.y, z: -result.normal.z }
    return result
  }
  if(a instanceof SphereCollider && b instanceof BoxCollider) return boxSphere(b, a)
  var ab = a.getBounds()
  var bb = b.getBounds()
  return ab.max.x >= bb.min.x && ab.min.x <= bb.max.x &&
    ab.max.y >= bb.min.y && ab.min.y <= bb.max.y &&
    ab.max.z >= bb.min.z && ab.min.z <= bb.max.z
    ? { normal: { x: 1, y: 0, z: 0 }, penetration: 0 }
    : null
}

export { collidersCollide }
