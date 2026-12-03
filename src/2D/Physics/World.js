import { RigidBody } from "./RigidBody.js"
import { collidersCollide } from "./Collision.js"
import { number } from "./utils.js"

class World {
  constructor(options={}) {
    var gravity = options.gravity || {}
    this.gravity = { x: number(gravity.x, 0), y: number(gravity.y, 0) }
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
        continue
      }
      body.velocity.x += (this.gravity.x + body.acceleration.x) * dt
      body.velocity.y += (this.gravity.y + body.acceleration.y) * dt
      body.position.x += body.velocity.x * dt
      body.position.y += body.velocity.y * dt
      body.syncTarget()
    }
    var contacts = new Map()
    var currentCollisions = []
    for(var i=0;i<this.bodies.length;i++) {
      for(var j=i+1;j<this.bodies.length;j++) {
        var bodyA = this.bodies[i]
        var bodyB = this.bodies[j]
        for(var a=0;a<bodyA.colliders.length;a++) {
          for(var b=0;b<bodyB.colliders.length;b++) {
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
    var totalPenetration = result.penetration + 0.001
    var correctionA = invA / inverseSum * totalPenetration
    var correctionB = invB / inverseSum * totalPenetration
    bodyA.position.x += result.normal.x * correctionA
    bodyA.position.y += result.normal.y * correctionA
    bodyB.position.x -= result.normal.x * correctionB
    bodyB.position.y -= result.normal.y * correctionB
    bodyA.syncTarget()
    bodyB.syncTarget()
    var rvx = bodyB.velocity.x - bodyA.velocity.x
    var rvy = bodyB.velocity.y - bodyA.velocity.y
    var velocityAlongNormal = rvx * result.normal.x + rvy * result.normal.y
    if(velocityAlongNormal < 0) return
    var restitution = Math.min(bodyA.restitution, bodyB.restitution)
    var impulseMagnitude = (1 + restitution) * velocityAlongNormal / inverseSum
    var ix = impulseMagnitude * result.normal.x
    var iy = impulseMagnitude * result.normal.y
    bodyA.velocity.x += ix * invA
    bodyA.velocity.y += iy * invA
    bodyB.velocity.x -= ix * invB
    bodyB.velocity.y -= iy * invB
  }
  overlap(colliderOrPoint, y) {
    if(typeof colliderOrPoint === "number") {
      return this.bodies.filter(body => body.colliders.some(collider => collider.contains(colliderOrPoint, y)))
    }
    return this.bodies.filter(body => body.colliders.some(collider => collidersCollide(collider, colliderOrPoint)))
  }
  queryPoint(x, y) { return this.overlap(x, y) }
  checkCollision(a, b) {
    var colliderA = a instanceof RigidBody ? a.colliders[0] : a
    var colliderB = b instanceof RigidBody ? b.colliders[0] : b
    return colliderA && colliderB ? collidersCollide(colliderA, colliderB) != null : false
  }
  raycast(startX, startY, endX, endY) {
    var dx = endX - startX
    var dy = endY - startY
    var length = Math.hypot(dx, dy)
    if(length === 0) return null
    var nx = dx / length
    var ny = dy / length
    var closest = null
    for(var body of this.bodies) {
      for(var collider of body.colliders) {
        var bounds = collider.getBounds()
        var tMin = 0
        var tMax = length
        var axes = [{ origin: startX, direction: dx, min: bounds.x, max: bounds.x + bounds.width }, { origin: startY, direction: dy, min: bounds.y, max: bounds.y + bounds.height }]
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
          closest = { body: body, collider: collider, distance: tMin, point: { x: startX + nx * tMin, y: startY + ny * tMin } }
        }
      }
    }
    return closest
  }
}

export { World }
