import { BoxCollider } from "./BoxCollider.js"
import { CircleCollider } from "./CircleCollider.js"

var boxBox = function(a, b) {
  var ab = a.getBounds()
  var bb = b.getBounds()
  if(ab.x >= bb.x + bb.width || bb.x >= ab.x + ab.width ||
     ab.y >= bb.y + bb.height || bb.y >= ab.y + ab.height) return null
  var overlapLeft = ab.x + ab.width - bb.x
  var overlapRight = bb.x + bb.width - ab.x
  var overlapTop = ab.y + ab.height - bb.y
  var overlapBottom = bb.y + bb.height - ab.y
  var xOverlap = Math.min(overlapLeft, overlapRight)
  var yOverlap = Math.min(overlapTop, overlapBottom)
  var point = {
    x: (Math.max(ab.x, bb.x) + Math.min(ab.x + ab.width, bb.x + bb.width)) / 2,
    y: (Math.max(ab.y, bb.y) + Math.min(ab.y + ab.height, bb.y + bb.height)) / 2
  }
  if(xOverlap < yOverlap) return { normal: { x: overlapLeft < overlapRight ? -1 : 1, y: 0 }, penetration: xOverlap, point: point }
  return { normal: { x: 0, y: overlapTop < overlapBottom ? -1 : 1 }, penetration: yOverlap, point: point }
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
  var bounds = box.getBounds()
  var center = circle.getCenter()
  var inside = center.x >= bounds.x && center.x <= bounds.x + bounds.width &&
    center.y >= bounds.y && center.y <= bounds.y + bounds.height
  if(inside) {
    var faces = [
      { distance: center.x - bounds.x, normal: { x: -1, y: 0 } },
      { distance: bounds.x + bounds.width - center.x, normal: { x: 1, y: 0 } },
      { distance: center.y - bounds.y, normal: { x: 0, y: -1 } },
      { distance: bounds.y + bounds.height - center.y, normal: { x: 0, y: 1 } }
    ]
    var face = faces[0]
    for(var i=1;i<faces.length;i++) if(faces[i].distance < face.distance) face = faces[i]
    return {
      normal: face.normal,
      penetration: circle.radius + face.distance,
      point: {
        x: face.normal.x < 0 ? bounds.x : face.normal.x > 0 ? bounds.x + bounds.width : center.x,
        y: face.normal.y < 0 ? bounds.y : face.normal.y > 0 ? bounds.y + bounds.height : center.y
      }
    }
  }
  var closestX = Math.max(bounds.x, Math.min(center.x, bounds.x + bounds.width))
  var closestY = Math.max(bounds.y, Math.min(center.y, bounds.y + bounds.height))
  var dx = center.x - closestX
  var dy = center.y - closestY
  var distanceSquared = dx * dx + dy * dy
  if(distanceSquared > circle.radius * circle.radius) return null
  var distance = Math.sqrt(distanceSquared)
  var normal = distance === 0 ? { x: 0, y: -1 } : { x: dx / distance, y: dy / distance }
  return { normal: normal, penetration: circle.radius - distance, point: { x: closestX, y: closestY } }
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
