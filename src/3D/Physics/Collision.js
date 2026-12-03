import { BoxCollider } from "./BoxCollider.js"
import { SphereCollider } from "./SphereCollider.js"

var boxBox = function(a, b) {
  var ab = a.getBounds()
  var bb = b.getBounds()
  var overlapX = Math.min(ab.max.x - bb.min.x, bb.max.x - ab.min.x)
  var overlapY = Math.min(ab.max.y - bb.min.y, bb.max.y - ab.min.y)
  var overlapZ = Math.min(ab.max.z - bb.min.z, bb.max.z - ab.min.z)
  if(overlapX <= 0 || overlapY <= 0 || overlapZ <= 0) return null
  var point = {
    x: (Math.max(ab.min.x, bb.min.x) + Math.min(ab.max.x, bb.max.x)) / 2,
    y: (Math.max(ab.min.y, bb.min.y) + Math.min(ab.max.y, bb.max.y)) / 2,
    z: (Math.max(ab.min.z, bb.min.z) + Math.min(ab.max.z, bb.max.z)) / 2
  }
  if(overlapX <= overlapY && overlapX <= overlapZ) {
    var ac = a.getCenter()
    var bc = b.getCenter()
    return { normal: { x: ac.x < bc.x ? -1 : 1, y: 0, z: 0 }, penetration: overlapX, point: point }
  }
  if(overlapY <= overlapZ) {
    var ac = a.getCenter()
    var bc = b.getCenter()
    return { normal: { x: 0, y: ac.y < bc.y ? -1 : 1, z: 0 }, penetration: overlapY, point: point }
  }
  var ac = a.getCenter()
  var bc = b.getCenter()
  return { normal: { x: 0, y: 0, z: ac.z < bc.z ? -1 : 1 }, penetration: overlapZ, point: point }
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
  var center = sphere.getCenter()
  var inside = center.x >= bounds.min.x && center.x <= bounds.max.x &&
    center.y >= bounds.min.y && center.y <= bounds.max.y &&
    center.z >= bounds.min.z && center.z <= bounds.max.z
  if(inside) {
    var faces = [
      { distance: center.x - bounds.min.x, normal: { x: -1, y: 0, z: 0 } },
      { distance: bounds.max.x - center.x, normal: { x: 1, y: 0, z: 0 } },
      { distance: center.y - bounds.min.y, normal: { x: 0, y: -1, z: 0 } },
      { distance: bounds.max.y - center.y, normal: { x: 0, y: 1, z: 0 } },
      { distance: center.z - bounds.min.z, normal: { x: 0, y: 0, z: -1 } },
      { distance: bounds.max.z - center.z, normal: { x: 0, y: 0, z: 1 } }
    ]
    var face = faces[0]
    for(var i=1;i<faces.length;i++) if(faces[i].distance < face.distance) face = faces[i]
    return {
      normal: face.normal,
      penetration: sphere.getRadius() + face.distance,
      point: {
        x: face.normal.x < 0 ? bounds.min.x : face.normal.x > 0 ? bounds.max.x : center.x,
        y: face.normal.y < 0 ? bounds.min.y : face.normal.y > 0 ? bounds.max.y : center.y,
        z: face.normal.z < 0 ? bounds.min.z : face.normal.z > 0 ? bounds.max.z : center.z
      }
    }
  }
  var closest = {
    x: Math.max(bounds.min.x, Math.min(center.x, bounds.max.x)),
    y: Math.max(bounds.min.y, Math.min(center.y, bounds.max.y)),
    z: Math.max(bounds.min.z, Math.min(center.z, bounds.max.z))
  }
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
