import { GameLibCore } from "../../Core/index.js"

var _number = function(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback
}

var _positionOf = function(body) {
  if(body && body.position) return body.position
  var target = body && body.target
  if(target) {
    if(target.transform && target.transform.position) return target.transform.position
    if(target.position) return target.position
  }
  return { x: 0, y: 0, z: 0 }
}

var _scaleOf = function(target) {
  var scale = target && target.transform && target.transform.scale
  return {
    x: scale ? _number(scale.x, 1) : 1,
    y: scale ? _number(scale.y, 1) : 1,
    z: scale ? _number(scale.z, 1) : 1
  }
}

class Collider {
  constructor(target=null, options={}) {
    this.target = target
    this.offset = options.offset || {}
    this.offsetX = _number(this.offset.x, _number(options.offsetX, 0))
    this.offsetY = _number(this.offset.y, _number(options.offsetY, 0))
    this.offsetZ = _number(this.offset.z, _number(options.offsetZ, 0))
    this.isTrigger = options.isTrigger === true
  }
  getCenter() {
    var position = _positionOf(this.target)
    return { x: position.x + this.offsetX, y: position.y + this.offsetY, z: position.z + this.offsetZ }
  }
  getBounds() {
    var center = this.getCenter()
    return { min: { x: center.x, y: center.y, z: center.z }, max: { x: center.x, y: center.y, z: center.z } }
  }
  contains(x, y, z) {
    var bounds = this.getBounds()
    return x >= bounds.min.x && x <= bounds.max.x &&
      y >= bounds.min.y && y <= bounds.max.y &&
      z >= bounds.min.z && z <= bounds.max.z
  }
}

class BoxCollider extends Collider {
  constructor(target=null, options={}) {
    super(target, options)
    this.size = options.size || {}
    this.width = options.width != null ? options.width : this.size.x
    this.height = options.height != null ? options.height : this.size.y
    this.depth = options.depth != null ? options.depth : this.size.z
  }
  getBounds() {
    var center = this.getCenter()
    var scale = _scaleOf(this.target && this.target.target ? this.target.target : this.target)
    var width = this.width != null ? this.width : 1 * Math.abs(scale.x)
    var height = this.height != null ? this.height : 1 * Math.abs(scale.y)
    var depth = this.depth != null ? this.depth : 1 * Math.abs(scale.z)
    return {
      min: { x: center.x - width / 2, y: center.y - height / 2, z: center.z - depth / 2 },
      max: { x: center.x + width / 2, y: center.y + height / 2, z: center.z + depth / 2 }
    }
  }
  contains(x, y, z) {
    var bounds = this.getBounds()
    return x >= bounds.min.x && x <= bounds.max.x &&
      y >= bounds.min.y && y <= bounds.max.y &&
      z >= bounds.min.z && z <= bounds.max.z
  }
}

class SphereCollider extends Collider {
  constructor(target=null, options={}) {
    super(target, options)
    this.radius = _number(options.radius, 0)
  }
  getRadius() {
    if(this.radius > 0) return this.radius
    var scale = _scaleOf(this.target && this.target.target ? this.target.target : this.target)
    return Math.max(Math.abs(scale.x), Math.abs(scale.y), Math.abs(scale.z))
  }
  getBounds() {
    var center = this.getCenter()
    var radius = this.getRadius()
    return {
      min: { x: center.x - radius, y: center.y - radius, z: center.z - radius },
      max: { x: center.x + radius, y: center.y + radius, z: center.z + radius }
    }
  }
  contains(x, y, z) {
    var center = this.getCenter()
    var radius = this.getRadius()
    return Math.hypot(x - center.x, y - center.y, z - center.z) <= radius
  }
}

class RigidBody {
  constructor(targetOrOptions=null, maybeOptions={}) {
    var options = targetOrOptions && typeof targetOrOptions === "object" &&
      (targetOrOptions.position || targetOrOptions.velocity || targetOrOptions.collider ||
       targetOrOptions.target || targetOrOptions.mass != null || targetOrOptions.isStatic != null || targetOrOptions.isTrigger != null)
      ? targetOrOptions
      : maybeOptions
    this.target = options.target || (targetOrOptions && typeof targetOrOptions === "object" &&
      targetOrOptions.transform ? targetOrOptions : null)
    var initial = _positionOf(this.target)
    var suppliedPosition = options.position
    this.position = {
      x: _number(suppliedPosition && suppliedPosition.x, initial.x),
      y: _number(suppliedPosition && suppliedPosition.y, initial.y),
      z: _number(suppliedPosition && suppliedPosition.z, initial.z)
    }
    var velocity = options.velocity || {}
    var acceleration = options.acceleration || {}
    this.velocity = { x: _number(velocity.x, 0), y: _number(velocity.y, 0), z: _number(velocity.z, 0) }
    this.acceleration = { x: _number(acceleration.x, 0), y: _number(acceleration.y, 0), z: _number(acceleration.z, 0) }
    this.mass = _number(options.mass, 1)
    if(this.mass <= 0) this.mass = 1
    this.isStatic = options.isStatic === true
    this.isTrigger = options.isTrigger === true
    this.inverseMass = this.isStatic ? 0 : 1 / this.mass
    this.restitution = Math.max(0, Math.min(1, _number(options.restitution, 0)))
    this.friction = Math.max(0, _number(options.friction, 0))
    this.colliders = []
    this.onCollision = options.onCollision
    if(options.collider) this.addCollider(options.collider)
    else {
      var colliderOptions = { isTrigger: this.isTrigger }
      if(options.offset != null) colliderOptions.offset = options.offset
      if(options.offsetX != null) colliderOptions.offsetX = options.offsetX
      if(options.offsetY != null) colliderOptions.offsetY = options.offsetY
      if(options.offsetZ != null) colliderOptions.offsetZ = options.offsetZ
      if(options.shape === "sphere") {
        if(options.radius != null) colliderOptions.radius = options.radius
        this.addCollider(new SphereCollider(this, colliderOptions))
      } else {
        if(options.size != null) colliderOptions.size = options.size
        if(options.width != null) colliderOptions.width = options.width
        if(options.height != null) colliderOptions.height = options.height
        if(options.depth != null) colliderOptions.depth = options.depth
        this.addCollider(new BoxCollider(this, colliderOptions))
      }
    }
  }
  addCollider(collider) {
    collider.target = this
    this.colliders.push(collider)
    return collider
  }
  setPosition(x, y, z) {
    this.position.x = x
    this.position.y = y
    this.position.z = z
    this.syncTarget()
  }
  applyForce(fx, fy, fz) {
    if(this.isStatic) return
    this.velocity.x += fx * this.inverseMass
    this.velocity.y += fy * this.inverseMass
    this.velocity.z += fz * this.inverseMass
  }
  applyImpulse(ix, iy, iz) {
    if(this.isStatic) return
    this.velocity.x += ix * this.inverseMass
    this.velocity.y += iy * this.inverseMass
    this.velocity.z += iz * this.inverseMass
  }
  syncTarget() {
    var target = this.target
    if(!target) return
    if(target.transform && target.transform.position) {
      target.transform.position.x = this.position.x
      target.transform.position.y = this.position.y
      target.transform.position.z = this.position.z
    } else if(target.position) {
      target.position.x = this.position.x
      target.position.y = this.position.y
      target.position.z = this.position.z
    }
  }
}

var _boxBox = function(a, b) {
  var ab = a.getBounds()
  var bb = b.getBounds()
  var overlapX = Math.min(ab.max.x - bb.min.x, bb.max.x - ab.min.x)
  var overlapY = Math.min(ab.max.y - bb.min.y, bb.max.y - ab.min.y)
  var overlapZ = Math.min(ab.max.z - bb.min.z, bb.max.z - ab.min.z)
  if(overlapX <= 0 || overlapY <= 0 || overlapZ <= 0) return null
  if(overlapX <= overlapY && overlapX <= overlapZ) {
    var ac = a.getCenter()
    var bc = b.getCenter()
    return { normal: { x: ac.x < bc.x ? -1 : 1, y: 0, z: 0 }, penetration: overlapX }
  }
  if(overlapY <= overlapZ) {
    var ac = a.getCenter()
    var bc = b.getCenter()
    return { normal: { x: 0, y: ac.y < bc.y ? -1 : 1, z: 0 }, penetration: overlapY }
  }
  var ac = a.getCenter()
  var bc = b.getCenter()
  return { normal: { x: 0, y: 0, z: ac.z < bc.z ? -1 : 1 }, penetration: overlapZ }
}

var _sphereSphere = function(a, b) {
  var ac = a.getCenter()
  var bc = b.getCenter()
  var dx = bc.x - ac.x
  var dy = bc.y - ac.y
  var dz = bc.z - ac.z
  var distance = Math.sqrt(dx * dx + dy * dy + dz * dz)
  var radius = a.getRadius() + b.getRadius()
  if(distance >= radius) return null
  var normal = distance === 0 ? { x: 1, y: 0, z: 0 } : { x: dx / distance, y: dy / distance, z: dz / distance }
  return { normal: normal, penetration: radius - distance }
}

var _boxSphere = function(box, sphere) {
  var bounds = box.getBounds()
  var center = sphere.getCenter()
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
  var normal = distance === 0 ? { x: 0, y: -1, z: 0 } : { x: dx / distance, y: dy / distance, z: dz / distance }
  return { normal: normal, penetration: sphere.getRadius() - distance }
}

var _collidersCollide = function(a, b) {
  if(a instanceof BoxCollider && b instanceof BoxCollider) return _boxBox(a, b)
  if(a.constructor.name === "SphereCollider" && b.constructor.name === "SphereCollider") return _sphereSphere(a, b)
  if(a instanceof BoxCollider && b.constructor.name === "SphereCollider") {
    var result = _boxSphere(a, b)
    if(result) result.normal = { x: -result.normal.x, y: -result.normal.y, z: -result.normal.z }
    return result
  }
  if(a.constructor.name === "SphereCollider" && b instanceof BoxCollider) return _boxSphere(b, a)
  var ab = a.getBounds()
  var bb = b.getBounds()
  return ab.max.x >= bb.min.x && ab.min.x <= bb.max.x &&
    ab.max.y >= bb.min.y && ab.min.y <= bb.max.y &&
    ab.max.z >= bb.min.z && ab.min.z <= bb.max.z
    ? { normal: { x: 1, y: 0, z: 0 }, penetration: 0 }
    : null
}

class World {
  constructor(options={}) {
    var gravity = options.gravity || {}
    this.gravity = { x: _number(gravity.x, 0), y: _number(gravity.y, 0), z: _number(gravity.z, 0) }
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
    var dt = _number(deltaTime, 1 / 60)
    if(dt > 1) dt = 1
    if(dt <= 0) dt = 1 / 60
    for(var body of this.bodies) {
      if(body.isStatic) continue
      body.velocity.x += (this.gravity.x + body.acceleration.x) * dt
      body.velocity.y += (this.gravity.y + body.acceleration.y) * dt
      body.velocity.z += (this.gravity.z + body.acceleration.z) * dt
      body.position.x += body.velocity.x * dt
      body.position.y += body.velocity.y * dt
      body.position.z += body.velocity.z * dt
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
          var result = _collidersCollide(colliderA, colliderB)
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
    var rvx = bodyB.velocity.x - bodyA.velocity.x
    var rvy = bodyB.velocity.y - bodyA.velocity.y
    var rvz = bodyB.velocity.z - bodyA.velocity.z
    var velocityAlongNormal = rvx * result.normal.x + rvy * result.normal.y + rvz * result.normal.z
    if(velocityAlongNormal > 0) return
    var restitution = Math.min(bodyA.restitution, bodyB.restitution)
    var impulseMagnitude = -(1 + restitution) * velocityAlongNormal / inverseSum
    bodyA.velocity.x -= impulseMagnitude * result.normal.x * invA
    bodyA.velocity.y -= impulseMagnitude * result.normal.y * invA
    bodyA.velocity.z -= impulseMagnitude * result.normal.z * invA
    bodyB.velocity.x += impulseMagnitude * result.normal.x * invB
    bodyB.velocity.y += impulseMagnitude * result.normal.y * invB
    bodyB.velocity.z += impulseMagnitude * result.normal.z * invB
  }
  overlap(colliderOrPoint, y, z) {
    if(typeof colliderOrPoint === "number") {
      return this.bodies.filter(body => body.colliders.some(collider => collider.contains(colliderOrPoint, y, z)))
    }
    var queryCollider = colliderOrPoint
    return this.bodies.filter(body => body.colliders.some(collider => _collidersCollide(collider, queryCollider)))
  }
  queryPoint(x, y, z) { return this.overlap(x, y, z) }
  checkCollision(a, b) {
    var colliderA = a instanceof RigidBody ? a.colliders[0] : a
    var colliderB = b instanceof RigidBody ? b.colliders[0] : b
    return colliderA && colliderB ? _collidersCollide(colliderA, colliderB) != null : false
  }
  raycast(origin, direction, maxDistance=Infinity) {
    var start = origin || {}
    var dir = direction || {}
    var ox = _number(start.x, 0), oy = _number(start.y, 0), oz = _number(start.z, 0)
    var dx = _number(dir.x, 0), dy = _number(dir.y, 0), dz = _number(dir.z, 0)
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

class Physics {
  constructor() {
    throw new GameLibCore.Error("Class Physics may not be constructed!")
  }
  static World = World
  static RigidBody = RigidBody
  static Collider = Collider
  static BoxCollider = BoxCollider
  static SphereCollider = SphereCollider
  static CircleCollider = SphereCollider
  static createWorld(options) { return new World(options) }
  static createRigidBody(targetOrOptions, options) { return new RigidBody(targetOrOptions, options) }
  static checkCollision(a, b) { return new World().checkCollision(a, b) }
}

export {
  Physics,
  World,
  RigidBody,
  Collider,
  BoxCollider,
  SphereCollider
}
