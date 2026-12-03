import { BoxCollider } from "./BoxCollider.js"
import { CircleCollider } from "./CircleCollider.js"
import { PhysicsMaterial } from "./PhysicsMaterial.js"
import { number, positionOf } from "./utils.js"

class RigidBody {
  constructor(targetOrOptions=null, maybeOptions={}) {
    var options = targetOrOptions && typeof targetOrOptions === "object" &&
      (targetOrOptions.position || targetOrOptions.velocity || targetOrOptions.collider ||
       targetOrOptions.target || targetOrOptions.mass != null || targetOrOptions.isStatic != null || targetOrOptions.isTrigger != null)
      ? targetOrOptions
      : maybeOptions
    this.target = options.target || (targetOrOptions && typeof targetOrOptions !== "object" ? null : (targetOrOptions && typeof targetOrOptions.moveTo === "function" ? targetOrOptions : null))
    if(options === targetOrOptions && targetOrOptions && typeof targetOrOptions.moveTo === "function") this.target = targetOrOptions
    var initial = positionOf(this.target)
    var suppliedPosition = options.position
    this.position = {
      x: number(suppliedPosition && suppliedPosition.x, initial.x),
      y: number(suppliedPosition && suppliedPosition.y, initial.y)
    }
    var velocity = options.velocity || {}
    this.velocity = { x: number(velocity.x, 0), y: number(velocity.y, 0) }
    var acceleration = options.acceleration || {}
    this.acceleration = { x: number(acceleration.x, 0), y: number(acceleration.y, 0) }
    this.mass = number(options.mass, 1)
    if(this.mass <= 0) this.mass = 1
    this.inverseMass = options.isStatic ? 0 : 1 / this.mass
    this.isStatic = options.isStatic === true
    this.isTrigger = options.isTrigger === true
    this.restitution = Math.max(0, Math.min(1, number(options.restitution, 0)))
    this.material = options.material instanceof PhysicsMaterial
      ? options.material
      : new PhysicsMaterial(options.material || { friction: options.friction })
    this.rotation = number(options.rotation, number(this.target && this.target.rotation, 0))
    this.angularVelocity = number(options.angularVelocity, 0)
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
    this.inertia = this.isStatic ? Infinity : number(options.inertia, this._calculateInertia())
    if(this.inertia <= 0) this.inertia = this._calculateInertia()
    this.inverseInertia = this.isStatic ? 0 : 1 / this.inertia
  }
  addCollider(collider) {
    collider.target = this
    this.colliders.push(collider)
    return collider
  }
  setPosition(x, y) {
    this.position.x = x
    this.position.y = y
    this.syncTarget()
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
  applyAngularImpulse(impulse) {
    if(this.isStatic) return
    this.angularVelocity += impulse * this.inverseInertia
  }
  get friction() { return this.material.friction }
  set friction(value) { this.material.friction = Math.max(0, number(value, 0)) }
  getCenter() {
    var collider = this.colliders[0]
    if(collider instanceof CircleCollider) return collider.getCenter()
    if(collider instanceof BoxCollider) {
      var bounds = collider.getBounds()
      return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
    }
    return this.position
  }
  _calculateInertia() {
    var collider = this.colliders[0]
    if(collider instanceof CircleCollider) return 0.5 * this.mass * collider.radius * collider.radius
    if(collider instanceof BoxCollider) {
      var bounds = collider.getBounds()
      return this.mass * (bounds.width * bounds.width + bounds.height * bounds.height) / 12
    }
    return this.mass
  }
  syncPositionFromTarget() {
    var target = this.target
    if(!target || !(target.position || typeof target.x === "number" && typeof target.y === "number")) return
    var position = positionOf(target)
    this.position.x = number(position.x, this.position.x)
    this.position.y = number(position.y, this.position.y)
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
    if(typeof this.target.rotation === "number") this.target.rotation = this.rotation
  }
}

export { RigidBody }
