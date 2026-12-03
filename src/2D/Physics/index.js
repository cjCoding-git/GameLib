import { GameLibCore } from "../../Core/index.js"

var _number = function(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback
}

var _positionOf = function(body) {
  if(body && body.position) return body.position
  var target = body && body.target
  if(target) {
    if(target.position) return target.position
    if(typeof target.x === "number" && typeof target.y === "number") return { x: target.x, y: target.y }
  }
  return { x: 0, y: 0 }
}

class Collider {
  constructor(target=null, options={}) {
    this.target = target
    this.offsetX = _number(options.offsetX, 0)
    this.offsetY = _number(options.offsetY, 0)
    this.isTrigger = options.isTrigger === true
  }
  getPosition() {
    var position = _positionOf(this.target)
    return { x: position.x + this.offsetX, y: position.y + this.offsetY }
  }
  getBounds() {
    var position = this.getPosition()
    return { x: position.x, y: position.y, width: 0, height: 0 }
  }
  contains(x, y) {
    var bounds = this.getBounds()
    return x >= bounds.x && x <= bounds.x + bounds.width &&
      y >= bounds.y && y <= bounds.y + bounds.height
  }
}

class BoxCollider extends Collider {
  constructor(target=null, options={}) {
    super(target, options)
    this.width = options.width
    this.height = options.height
  }
  getBounds() {
    var position = this.getPosition()
    var width = this.width != null ? this.width : (this.target && typeof this.target.width === "number" ? this.target.width : _number(this.target && this.target.size && this.target.size.width, 1))
    var height = this.height != null ? this.height : (this.target && typeof this.target.height === "number" ? this.target.height : _number(this.target && this.target.size && this.target.size.height, 1))
    return { x: position.x, y: position.y, width: width, height: height }
  }
  contains(x, y) {
    var bounds = this.getBounds()
    return x >= bounds.x && x <= bounds.x + bounds.width &&
      y >= bounds.y && y <= bounds.y + bounds.height
  }
}

class CircleCollider extends Collider {
  constructor(target=null, options={}) {
    super(target, options)
    this.radius = _number(options.radius, _number(target && target.radius, 1))
  }
  getCenter() {
    var position = this.getPosition()
    return { x: position.x, y: position.y }
  }
  getBounds() {
    var center = this.getCenter()
    return { x: center.x - this.radius, y: center.y - this.radius, width: this.radius * 2, height: this.radius * 2 }
  }
  contains(x, y) {
    var center = this.getCenter()
    return Math.hypot(x - center.x, y - center.y) <= this.radius
  }
}

class RigidBody {
  constructor(targetOrOptions=null, maybeOptions={}) {
    var options = targetOrOptions && typeof targetOrOptions === "object" &&
      (targetOrOptions.position || targetOrOptions.velocity || targetOrOptions.collider ||
       targetOrOptions.target || targetOrOptions.mass != null || targetOrOptions.isStatic != null || targetOrOptions.isTrigger != null)
      ? targetOrOptions
      : maybeOptions
    this.target = options.target || (targetOrOptions && typeof targetOrOptions !== "object" ? null : (targetOrOptions && typeof targetOrOptions.moveTo === "function" ? targetOrOptions : null))
    if(options === targetOrOptions && targetOrOptions && typeof targetOrOptions.moveTo === "function") this.target = targetOrOptions
    var initial = _positionOf(this.target)
    var suppliedPosition = options.position
    this.position = {
      x: _number(suppliedPosition && suppliedPosition.x, initial.x),
      y: _number(suppliedPosition && suppliedPosition.y, initial.y)
    }
    var velocity = options.velocity || {}
    this.velocity = { x: _number(velocity.x, 0), y: _number(velocity.y, 0) }
    var acceleration = options.acceleration || {}
    this.acceleration = { x: _number(acceleration.x, 0), y: _number(acceleration.y, 0) }
    this.mass = _number(options.mass, 1)
    if(this.mass <= 0) this.mass = 1
    this.inverseMass = options.isStatic ? 0 : 1 / this.mass
    this.isStatic = options.isStatic === true
    this.isTrigger = options.isTrigger === true
    this.restitution = Math.max(0, Math.min(1, _number(options.restitution, 0)))
    this.friction = Math.max(0, _number(options.friction, 0))
    this.colliders = []
    this.onCollision = options.onCollision
    if(options.collider) {
      this.addCollider(options.collider)
    } else {
      var shape = options.shape === "circle" ? "circle" : "box"
      var colliderOptions = { isTrigger: this.isTrigger }
      if(options.radius != null) colliderOptions.radius = options.radius
      if(options.width != null) colliderOptions.width = options.width
      if(options.height != null) colliderOptions.height = options.height
      if(options.offsetX != null) colliderOptions.offsetX = options.offsetX
      if(options.offsetY != null) colliderOptions.offsetY = options.offsetY
      this.addCollider(shape === "circle" ? new CircleCollider(this, colliderOptions) : new BoxCollider(this, colliderOptions))
    }
  }
  addCollider(collider) {
    collider.target = this
    this.colliders.push(collider)
    return collider
  }
  setPosition(x, y) {
    this.position.x = x
    this.position.y = y
    if(this.target && typeof this.target.moveTo === "function") {
      this.target.moveTo(x, y)
    } else if(this.target) {
      if(typeof this.target.x === "number" && "x" in this.target) this.target.x = x
      if(typeof this.target.y === "number" && "y" in this.target) this.target.y = y
    }
  }
  applyForce(fx, fy) {
    if(this.isStatic) return
    this.velocity.x += fx * this.inverseMass
    this.velocity.y += fy * this.inverseMass
  }
  applyImpulse(ix, iy) {
    if(this.isStatic) return
    this.velocity.x += ix * this.inverseMass
    this.velocity.y += iy * this.inverseMass
  }
  syncTarget() {
    if(!this.target) return
    if(typeof this.target.moveTo === "function") {
      var tx = typeof this.target.x === "number" ? this.target.x : this.position.x
      var ty = typeof this.target.y === "number" ? this.target.y : this.position.y
      if(tx !== this.position.x || ty !== this.position.y) this.target.moveTo(this.position.x, this.position.y)
    } else {
      if(typeof this.target.x === "number") this.target.x = this.position.x
      if(typeof this.target.y === "number") this.target.y = this.position.y
    }
  }
}

var _boxBox = function(a, b) {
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
  if(xOverlap < yOverlap) return { normal: { x: overlapLeft < overlapRight ? -1 : 1, y: 0 }, penetration: xOverlap }
  return { normal: { x: 0, y: overlapTop < overlapBottom ? -1 : 1 }, penetration: yOverlap }
}

var _circleCircle = function(a, b) {
  var ac = a.getCenter()
  var bc = b.getCenter()
  var dx = bc.x - ac.x
  var dy = bc.y - ac.y
  var radii = a.radius + b.radius
  var distanceSquared = dx * dx + dy * dy
  if(distanceSquared >= radii * radii) return null
  var distance = Math.sqrt(distanceSquared)
  var normal = distance === 0 ? { x: 1, y: 0 } : { x: dx / distance, y: dy / distance }
  return { normal: normal, penetration: radii - distance }
}

var _boxCircle = function(box, circle) {
  var bounds = box.getBounds()
  var center = circle.getCenter()
  var closestX = Math.max(bounds.x, Math.min(center.x, bounds.x + bounds.width))
  var closestY = Math.max(bounds.y, Math.min(center.y, bounds.y + bounds.height))
  var dx = center.x - closestX
  var dy = center.y - closestY
  var distanceSquared = dx * dx + dy * dy
  if(distanceSquared > circle.radius * circle.radius) return null
  var distance = Math.sqrt(distanceSquared)
  var normal = distance === 0 ? { x: 0, y: -1 } : { x: dx / distance, y: dy / distance }
  return { normal: normal, penetration: circle.radius - distance }
}

var _collidersCollide = function(a, b) {
  if(a instanceof BoxCollider && b instanceof BoxCollider) return _boxBox(a, b)
  if(a instanceof CircleCollider && b instanceof CircleCollider) return _circleCircle(a, b)
  if(a instanceof BoxCollider && b instanceof CircleCollider) {
    var result = _boxCircle(a, b)
    if(result) result.normal = { x: -result.normal.x, y: -result.normal.y }
    return result
  }
  if(a instanceof CircleCollider && b instanceof BoxCollider) return _boxCircle(b, a)
  if(typeof a.contains === "function" && typeof b.contains === "function") {
    var bounds = a.getBounds()
    var otherBounds = b.getBounds()
    if(a.contains(otherBounds.x, otherBounds.y) || b.contains(bounds.x, bounds.y)) return { normal: { x: 1, y: 0 }, penetration: 0 }
  }
  return null
}

class World {
  constructor(options={}) {
    var gravity = options.gravity || {}
    this.gravity = { x: _number(gravity.x, 0), y: _number(gravity.y, 0) }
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
  removeBody(body) {
    this.bodies = this.bodies.filter(existing => existing !== body)
  }
  add(body) { return this.addBody(body) }
  remove(body) { return this.removeBody(body) }
  on(type, callback) {
    var key = String(type).toLowerCase()
    if(key === "collisionenter") key = "collisionenter"
    if(this.listeners[key]) this.listeners[key].push(callback)
    return this
  }
  onCollision(callback) { this.listeners.collision.push(callback); return this }
  onCollisionEnter(callback) { this.listeners.collisionenter.push(callback); return this }
  onCollisionStay(callback) { this.listeners.collisionstay.push(callback); return this }
  onCollisionExit(callback) { this.listeners.collisionexit.push(callback); return this }
  _emit(type, event) {
    var names = type === "enter" ? ["collisionenter", "collision"] : type === "stay" ? ["collisionstay", "collision"] : type === "exit" ? ["collisionexit"] : ["collision"]
    for(var i=0;i<names.length;i++) {
      for(var j=0;j<this.listeners[names[i]].length;j++) this.listeners[names[i]][j](event)
    }
  }
  step(deltaTime) {
    var dt = _number(deltaTime, 1 / 60)
    if(dt > 1) dt = 1
    if(dt <= 0) dt = 1 / 60
    for(var i=0;i<this.bodies.length;i++) {
      var body = this.bodies[i]
      if(body.isStatic) continue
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
    }
    this.collisions = currentCollisions
    for(var [key,event] of contacts) {
      if(typeof event.bodyA.onCollision === "function") event.bodyA.onCollision(event)
      if(typeof event.bodyB.onCollision === "function") event.bodyB.onCollision(event)
      if(this._previousContacts.has(key)) this._emit("stay", event)
      else this._emit("enter", event)
    }
    for(var [key,event] of this._previousContacts) {
      if(!contacts.has(key)) this._emit("exit", event)
    }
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
    if(velocityAlongNormal > 0) return
    var restitution = Math.min(bodyA.restitution, bodyB.restitution)
    var impulseMagnitude = -(1 + restitution) * velocityAlongNormal / inverseSum
    var ix = impulseMagnitude * result.normal.x
    var iy = impulseMagnitude * result.normal.y
    bodyA.velocity.x -= ix * invA
    bodyA.velocity.y -= iy * invA
    bodyB.velocity.x += ix * invB
    bodyB.velocity.y += iy * invB
  }
  overlap(colliderOrPoint, y) {
    if(typeof colliderOrPoint === "number") {
      return this.bodies.filter(body => body.colliders.some(collider => collider.contains(colliderOrPoint, y))).map(body => body)
    }
    return this.bodies.filter(body => body.colliders.some(a => this._collidersOverlap(a, colliderOrPoint)))
  }
  _collidersOverlap(a, b) { return _collidersCollide(a, b) != null }
  queryPoint(x, y) { return this.overlap(x, y) }
  checkCollision(a, b) {
    var colliderA = a instanceof RigidBody ? a.colliders[0] : a
    var colliderB = b instanceof RigidBody ? b.colliders[0] : b
    return colliderA && colliderB ? _collidersCollide(colliderA, colliderB) != null : false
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
        if(tMin !== Infinity && (!closest || tMin < closest.distance)) closest = { body: body, collider: collider, distance: tMin, point: { x: startX + nx * tMin, y: startY + ny * tMin } }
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
  static CircleCollider = CircleCollider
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
  CircleCollider
}
