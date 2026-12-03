import { BoxCollider } from "./BoxCollider.js"
import { CircleCollider } from "./CircleCollider.js"

var boxBox = function(a, b) {
  var verticesA = a.getVertices()
  var verticesB = b.getVertices()
  var centerA = a.getCenter()
  var centerB = b.getCenter()
  var axes = []
  for(var collider of [a, b]) {
    var angle = collider.getRotation()
    axes.push({ x: Math.cos(angle), y: Math.sin(angle) })
    axes.push({ x: -Math.sin(angle), y: Math.cos(angle) })
  }
  var minimumOverlap = Infinity
  var normal = null
  for(var axis of axes) {
    var minA = Infinity, maxA = -Infinity, minB = Infinity, maxB = -Infinity
    for(var vertex of verticesA) {
      var projection = vertex.x * axis.x + vertex.y * axis.y
      minA = Math.min(minA, projection)
      maxA = Math.max(maxA, projection)
    }
    for(var vertex of verticesB) {
      var projection = vertex.x * axis.x + vertex.y * axis.y
      minB = Math.min(minB, projection)
      maxB = Math.max(maxB, projection)
    }
    var overlap = Math.min(maxA - minB, maxB - minA)
    if(overlap <= 0) return null
    if(overlap < minimumOverlap) {
      minimumOverlap = overlap
      var direction = (centerA.x - centerB.x) * axis.x + (centerA.y - centerB.y) * axis.y
      normal = direction < 0 ? { x: -axis.x, y: -axis.y } : { x: axis.x, y: axis.y }
    }
  }
  var support = function(vertices, direction) {
    var bestProjection = -Infinity
    for(var vertex of vertices) {
      var projection = vertex.x * direction.x + vertex.y * direction.y
      bestProjection = Math.max(bestProjection, projection)
    }
    var points = vertices.filter(vertex =>
      bestProjection - (vertex.x * direction.x + vertex.y * direction.y) < 1e-8
    )
    return points.reduce((point, vertex) => ({
      x: point.x + vertex.x / points.length,
      y: point.y + vertex.y / points.length
    }), { x: 0, y: 0 })
  }
  var pointA = support(verticesA, { x: -normal.x, y: -normal.y })
  var pointB = support(verticesB, normal)
  return {
    normal: normal,
    penetration: minimumOverlap,
    point: { x: (pointA.x + pointB.x) / 2, y: (pointA.y + pointB.y) / 2 }
  }
}

var circleCircle = function(a, b) {
  var ac = a.getCenter()
  var bc = b.getCenter()
  var dx = ac.x - bc.x
  var dy = ac.y - bc.y
  var radii = a.radius + b.radius
  var distanceSquared = dx * dx + dy * dy
  if(distanceSquared >= radii * radii) return null
  var distance = Math.sqrt(distanceSquared)
  var normal = distance === 0 ? { x: 1, y: 0 } : { x: dx / distance, y: dy / distance }
  return { normal: normal, penetration: radii - distance, point: { x: ac.x - normal.x * a.radius, y: ac.y - normal.y * a.radius } }
}

var boxCircle = function(box, circle) {
  var center = circle.getCenter()
  var boxCenter = box.getCenter()
  var bounds = box.getBounds()
  var angle = box.getRotation()
  var cos = Math.cos(angle)
  var sin = Math.sin(angle)
  var dx = center.x - boxCenter.x
  var dy = center.y - boxCenter.y
  var local = { x: dx * cos + dy * sin, y: -dx * sin + dy * cos }
  var halfWidth = bounds.width / 2
  var halfHeight = bounds.height / 2
  var inside = Math.abs(local.x) <= halfWidth && Math.abs(local.y) <= halfHeight
  var toWorld = function(vector) {
    return { x: vector.x * cos - vector.y * sin, y: vector.x * sin + vector.y * cos }
  }
  if(inside) {
    var faces = [
      { distance: local.x + halfWidth, normal: { x: -1, y: 0 } },
      { distance: halfWidth - local.x, normal: { x: 1, y: 0 } },
      { distance: local.y + halfHeight, normal: { x: 0, y: -1 } },
      { distance: halfHeight - local.y, normal: { x: 0, y: 1 } }
    ]
    var face = faces[0]
    for(var i=1;i<faces.length;i++) if(faces[i].distance < face.distance) face = faces[i]
    var faceOffset = toWorld({ x: face.normal.x * halfWidth, y: face.normal.y * halfHeight })
    return {
      normal: toWorld(face.normal),
      penetration: circle.radius + face.distance,
      point: { x: boxCenter.x + faceOffset.x, y: boxCenter.y + faceOffset.y }
    }
  }
  var closestLocal = {
    x: Math.max(-halfWidth, Math.min(local.x, halfWidth)),
    y: Math.max(-halfHeight, Math.min(local.y, halfHeight))
  }
  var closestOffset = toWorld(closestLocal)
  var closest = { x: boxCenter.x + closestOffset.x, y: boxCenter.y + closestOffset.y }
  dx = center.x - closest.x
  dy = center.y - closest.y
  var distanceSquared = dx * dx + dy * dy
  if(distanceSquared > circle.radius * circle.radius) return null
  var distance = Math.sqrt(distanceSquared)
  var normal = distance === 0 ? toWorld({ x: 0, y: -1 }) : { x: dx / distance, y: dy / distance }
  return { normal: normal, penetration: circle.radius - distance, point: closest }
}

var collidersCollide = function(a, b) {
  if(a instanceof BoxCollider && b instanceof BoxCollider) return boxBox(a, b)
  if(a instanceof CircleCollider && b instanceof CircleCollider) return circleCircle(a, b)
  if(a instanceof BoxCollider && b instanceof CircleCollider) {
    var result = boxCircle(a, b)
    if(result) result.normal = { x: -result.normal.x, y: -result.normal.y }
    return result
  }
  if(a instanceof CircleCollider && b instanceof BoxCollider) return boxCircle(b, a)
  if(typeof a.contains === "function" && typeof b.contains === "function") {
    var bounds = a.getBounds()
    var otherBounds = b.getBounds()
    if(a.contains(otherBounds.x, otherBounds.y) || b.contains(bounds.x, bounds.y)) return { normal: { x: 1, y: 0 }, penetration: 0 }
  }
  return null
}

export { collidersCollide }
