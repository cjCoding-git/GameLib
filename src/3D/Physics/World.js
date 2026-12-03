import { RigidBody } from "./RigidBody.js"
import { collidersCollide } from "./Collision.js"
import { number } from "./utils.js"

class World {
  constructor(options={}) {
    var gravity = options.gravity || {}
    this.gravity = { x: number(gravity.x, 0), y: number(gravity.y, 0), z: number(gravity.z, 0) }
    this.bodies = []
    this.collisions = []
    this._previousContacts = new Map()
    this.listeners = { collision: [], collisionenter: [], collisionstay: [], collisionexit: [] }
  }
  addBody(body) {
    if(!(body instanceof RigidBody)) body = new RigidBody(body)
    if(!this.bodies.includes(body)) {
      body._worldId = this.bodies.length
      this.bodies.push(body)
    }
    return body
  }
  removeBody(body) { this.bodies = this.bodies.filter(existing => existing !== body) }
  add(body) { return this.addBody(body) }
  remove(body) { return this.removeBody(body) }
  on(type, callback) {
    var key = String(type).toLowerCase()
    if(this.listeners[key]) this.listeners[key].push(callback)
    return this
  }
  onCollision(callback) { this.listeners.collision.push(callback); return this }
  onCollisionEnter(callback) { this.listeners.collisionenter.push(callback); return this }
  onCollisionStay(callback) { this.listeners.collisionstay.push(callback); return this }
  onCollisionExit(callback) { this.listeners.collisionexit.push(callback); return this }
  _emit(type, event) {
    var names = type === "enter" ? ["collisionenter", "collision"] : type === "stay" ? ["collisionstay", "collision"] : ["collisionexit"]
    for(var name of names) for(var callback of this.listeners[name]) callback(event)
  }
  step(deltaTime) {
    var dt = number(deltaTime, 1 / 60)
    if(dt > 1) dt = 1
    if(dt <= 0) dt = 1 / 60
    for(var body of this.bodies) {
      if(body.isStatic) {
        body.syncPositionFromTarget()
        body.syncRotationFromTarget()
        continue
      }
      body.velocity.x += (this.gravity.x + body.acceleration.x) * dt
      body.velocity.y += (this.gravity.y + body.acceleration.y) * dt
      body.velocity.z += (this.gravity.z + body.acceleration.z) * dt
      body.position.x += body.velocity.x * dt
      body.position.y += body.velocity.y * dt
      body.position.z += body.velocity.z * dt
      body.rotation.x += body.angularVelocity.x * dt
      body.rotation.y += body.angularVelocity.y * dt
      body.rotation.z += body.angularVelocity.z * dt
      body.syncTarget()
    }
    var contacts = new Map()
    var currentCollisions = []
    for(var i=0;i<this.bodies.length;i++) {
      for(var j=i+1;j<this.bodies.length;j++) {
        var bodyA = this.bodies[i]
        var bodyB = this.bodies[j]
        for(var a=0;a<bodyA.colliders.length;a++) for(var b=0;b<bodyB.colliders.length;b++) {
          var colliderA = bodyA.colliders[a]
          var colliderB = bodyB.colliders[b]
          var result = collidersCollide(colliderA, colliderB)
          if(!result) continue
          var event = { bodyA: bodyA, bodyB: bodyB, colliderA: colliderA, colliderB: colliderB, normal: result.normal, penetration: result.penetration }
          currentCollisions.push(event)
          var key = bodyA._worldId + ":" + bodyB._worldId + ":" + a + ":" + b
          contacts.set(key, event)
          if(!colliderA.isTrigger && !colliderB.isTrigger && !bodyA.isTrigger && !bodyB.isTrigger) this._resolve(bodyA, bodyB, result)
        }
      }
    }
    this.collisions = currentCollisions
    for(var [key,event] of contacts) {
      if(typeof event.bodyA.onCollision === "function") event.bodyA.onCollision(event)
      if(typeof event.bodyB.onCollision === "function") event.bodyB.onCollision(event)
      if(this._previousContacts.has(key)) this._emit("stay", event)
      else this._emit("enter", event)
    }
    for(var [key,event] of this._previousContacts) if(!contacts.has(key)) this._emit("exit", event)
    this._previousContacts = contacts
    return currentCollisions
  }
  _resolve(bodyA, bodyB, result) {
    var invA = bodyA.inverseMass
    var invB = bodyB.inverseMass
    var inverseSum = invA + invB
    if(inverseSum === 0) return
    var correctionA = invA / inverseSum * (result.penetration + 0.001)
    var correctionB = invB / inverseSum * (result.penetration + 0.001)
    bodyA.position.x += result.normal.x * correctionA
    bodyA.position.y += result.normal.y * correctionA
    bodyA.position.z += result.normal.z * correctionA
    bodyB.position.x -= result.normal.x * correctionB
    bodyB.position.y -= result.normal.y * correctionB
    bodyB.position.z -= result.normal.z * correctionB
    bodyA.syncTarget()
    bodyB.syncTarget()
    var centerA = bodyA.getCenter()
    var centerB = bodyB.getCenter()
    var point = result.point || {
      x: (centerA.x + centerB.x) / 2,
      y: (centerA.y + centerB.y) / 2,
      z: (centerA.z + centerB.z) / 2
    }
    var rA = { x: point.x - centerA.x, y: point.y - centerA.y, z: point.z - centerA.z }
    var rB = { x: point.x - centerB.x, y: point.y - centerB.y, z: point.z - centerB.z }
    var cross = function(a, b) {
      return {
        x: a.y * b.z - a.z * b.y,
        y: a.z * b.x - a.x * b.z,
        z: a.x * b.y - a.y * b.x
      }
    }
    var angularTerm = function(radius, direction, inverseInertia) {
      var arm = cross(radius, direction)
      return arm.x * arm.x * inverseInertia.x +
        arm.y * arm.y * inverseInertia.y +
        arm.z * arm.z * inverseInertia.z
    }
    var contactVelocity = function(body, radius) {
      var angular = cross(body.angularVelocity, radius)
      return { x: body.velocity.x + angular.x, y: body.velocity.y + angular.y, z: body.velocity.z + angular.z }
    }
    var velocityA = contactVelocity(bodyA, rA)
    var velocityB = contactVelocity(bodyB, rB)
    var rvx = velocityB.x - velocityA.x
    var rvy = velocityB.y - velocityA.y
    var rvz = velocityB.z - velocityA.z
    var velocityAlongNormal = rvx * result.normal.x + rvy * result.normal.y + rvz * result.normal.z
    if(velocityAlongNormal < 0) return
    var restitution = Math.min(bodyA.restitution, bodyB.restitution)
    var normalDenominator = inverseSum + angularTerm(rA, result.normal, bodyA.inverseInertia) +
      angularTerm(rB, result.normal, bodyB.inverseInertia)
    var normalImpulse = (1 + restitution) * velocityAlongNormal / normalDenominator
    var impulse = {
      x: normalImpulse * result.normal.x,
      y: normalImpulse * result.normal.y,
      z: normalImpulse * result.normal.z
    }
    var torqueA = cross(rA, impulse)
    var torqueB = cross(rB, impulse)
    bodyA.velocity.x += impulse.x * invA
    bodyA.velocity.y += impulse.y * invA
    bodyA.velocity.z += impulse.z * invA
    bodyA.angularVelocity.x += torqueA.x * bodyA.inverseInertia.x
    bodyA.angularVelocity.y += torqueA.y * bodyA.inverseInertia.y
    bodyA.angularVelocity.z += torqueA.z * bodyA.inverseInertia.z
    bodyB.velocity.x -= impulse.x * invB
    bodyB.velocity.y -= impulse.y * invB
    bodyB.velocity.z -= impulse.z * invB
    bodyB.angularVelocity.x -= torqueB.x * bodyB.inverseInertia.x
    bodyB.angularVelocity.y -= torqueB.y * bodyB.inverseInertia.y
    bodyB.angularVelocity.z -= torqueB.z * bodyB.inverseInertia.z

    velocityA = contactVelocity(bodyA, rA)
    velocityB = contactVelocity(bodyB, rB)
    rvx = velocityB.x - velocityA.x
    rvy = velocityB.y - velocityA.y
    rvz = velocityB.z - velocityA.z
    var tangent = {
      x: rvx - (rvx * result.normal.x + rvy * result.normal.y + rvz * result.normal.z) * result.normal.x,
      y: rvy - (rvx * result.normal.x + rvy * result.normal.y + rvz * result.normal.z) * result.normal.y,
      z: rvz - (rvx * result.normal.x + rvy * result.normal.y + rvz * result.normal.z) * result.normal.z
    }
    var tangentLength = Math.sqrt(tangent.x * tangent.x + tangent.y * tangent.y + tangent.z * tangent.z)
    if(tangentLength === 0 || normalImpulse === 0) return
    tangent.x /= tangentLength
    tangent.y /= tangentLength
    tangent.z /= tangentLength
    var tangentDenominator = inverseSum + angularTerm(rA, tangent, bodyA.inverseInertia) +
      angularTerm(rB, tangent, bodyB.inverseInertia)
    var frictionImpulse = (rvx * tangent.x + rvy * tangent.y + rvz * tangent.z) / tangentDenominator
    var friction = Math.sqrt(bodyA.friction * bodyB.friction)
    frictionImpulse = Math.max(-normalImpulse * friction, Math.min(normalImpulse * friction, frictionImpulse))
    var frictionVector = {
      x: frictionImpulse * tangent.x,
      y: frictionImpulse * tangent.y,
      z: frictionImpulse * tangent.z
    }
    torqueA = cross(rA, frictionVector)
    torqueB = cross(rB, frictionVector)
    bodyA.velocity.x += frictionVector.x * invA
    bodyA.velocity.y += frictionVector.y * invA
    bodyA.velocity.z += frictionVector.z * invA
    bodyA.angularVelocity.x += torqueA.x * bodyA.inverseInertia.x
    bodyA.angularVelocity.y += torqueA.y * bodyA.inverseInertia.y
    bodyA.angularVelocity.z += torqueA.z * bodyA.inverseInertia.z
    bodyB.velocity.x -= frictionVector.x * invB
    bodyB.velocity.y -= frictionVector.y * invB
    bodyB.velocity.z -= frictionVector.z * invB
    bodyB.angularVelocity.x -= torqueB.x * bodyB.inverseInertia.x
    bodyB.angularVelocity.y -= torqueB.y * bodyB.inverseInertia.y
    bodyB.angularVelocity.z -= torqueB.z * bodyB.inverseInertia.z
  }
  overlap(colliderOrPoint, y, z) {
    if(typeof colliderOrPoint === "number") {
      return this.bodies.filter(body => body.colliders.some(collider => collider.contains(colliderOrPoint, y, z)))
    }
    var queryCollider = colliderOrPoint
    return this.bodies.filter(body => body.colliders.some(collider => collidersCollide(collider, queryCollider)))
  }
  queryPoint(x, y, z) { return this.overlap(x, y, z) }
  checkCollision(a, b) {
    var colliderA = a instanceof RigidBody ? a.colliders[0] : a
    var colliderB = b instanceof RigidBody ? b.colliders[0] : b
    return colliderA && colliderB ? collidersCollide(colliderA, colliderB) != null : false
  }
  raycast(origin, direction, maxDistance=Infinity) {
    var start = origin || {}
    var dir = direction || {}
    var ox = number(start.x, 0), oy = number(start.y, 0), oz = number(start.z, 0)
    var dx = number(dir.x, 0), dy = number(dir.y, 0), dz = number(dir.z, 0)
    var length = Math.sqrt(dx * dx + dy * dy + dz * dz)
    if(length === 0) return null
    dx /= length; dy /= length; dz /= length
    var closest = null
    for(var body of this.bodies) for(var collider of body.colliders) {
      var bounds = collider.getBounds()
      var tMin = 0
      var tMax = maxDistance
      var axes = [
        { origin: ox, direction: dx, min: bounds.min.x, max: bounds.max.x },
        { origin: oy, direction: dy, min: bounds.min.y, max: bounds.max.y },
        { origin: oz, direction: dz, min: bounds.min.z, max: bounds.max.z }
      ]
      for(var axis of axes) {
        if(Math.abs(axis.direction) < 1e-8) {
          if(axis.origin < axis.min || axis.origin > axis.max) { tMin = Infinity; break }
        } else {
          var inv = 1 / axis.direction
          var a = (axis.min - axis.origin) * inv
          var b = (axis.max - axis.origin) * inv
          if(a > b) { var temp = a; a = b; b = temp }
          tMin = Math.max(tMin, a)
          tMax = Math.min(tMax, b)
          if(tMin > tMax) { tMin = Infinity; break }
        }
      }
      if(tMin !== Infinity && (!closest || tMin < closest.distance)) {
        closest = { body: body, collider: collider, distance: tMin, point: { x: ox + dx * tMin, y: oy + dy * tMin, z: oz + dz * tMin } }
      }
    }
    return closest
  }
}

export { World }
