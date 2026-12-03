import { BoxCollider } from "./BoxCollider.js"
import { SphereCollider } from "./SphereCollider.js"
import { PhysicsMaterial } from "./PhysicsMaterial.js"
import { number, positionOf, targetPositionOf } from "./utils.js"

class RigidBody {
  constructor(targetOrOptions=null, maybeOptions={}) {
    var options = targetOrOptions && typeof targetOrOptions === "object" &&
      (targetOrOptions.position || targetOrOptions.velocity || targetOrOptions.collider ||
       targetOrOptions.target || targetOrOptions.mass != null || targetOrOptions.isStatic != null || targetOrOptions.isTrigger != null)
      ? targetOrOptions
      : maybeOptions
    this.target = options.target || (targetOrOptions && typeof targetOrOptions === "object" &&
      targetOrOptions.transform ? targetOrOptions : null)
    var initial = positionOf(this.target)
    var suppliedPosition = options.position
    this.position = {
      x: number(suppliedPosition && suppliedPosition.x, initial.x),
      y: number(suppliedPosition && suppliedPosition.y, initial.y),
      z: number(suppliedPosition && suppliedPosition.z, initial.z)
    }
    var velocity = options.velocity || {}
    var acceleration = options.acceleration || {}
    this.velocity = { x: number(velocity.x, 0), y: number(velocity.y, 0), z: number(velocity.z, 0) }
    this.acceleration = { x: number(acceleration.x, 0), y: number(acceleration.y, 0), z: number(acceleration.z, 0) }
    this.mass = number(options.mass, 1)
    if(this.mass <= 0) this.mass = 1
    this.isStatic = options.isStatic === true
    this.isTrigger = options.isTrigger === true
    this.inverseMass = this.isStatic ? 0 : 1 / this.mass
    this.restitution = Math.max(0, Math.min(1, number(options.restitution, 0)))
    this.material = options.material instanceof PhysicsMaterial
      ? options.material
      : new PhysicsMaterial(options.material || { friction: options.friction })
    var targetRotation = this.target && this.target.transform && this.target.transform.rotation
    this.rotation = {
      x: number(options.rotation && options.rotation.x, number(targetRotation && targetRotation.x, 0)),
      y: number(options.rotation && options.rotation.y, number(targetRotation && targetRotation.y, 0)),
      z: number(options.rotation && options.rotation.z, number(targetRotation && targetRotation.z, 0))
    }
    var angularVelocity = options.angularVelocity || {}
    this.angularVelocity = {
      x: number(angularVelocity.x, 0),
      y: number(angularVelocity.y, 0),
      z: number(angularVelocity.z, 0)
    }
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
    var defaultInertia = this._calculateInertia()
    var inertia = options.inertia
    if(typeof inertia === "number") inertia = { x: inertia, y: inertia, z: inertia }
    inertia = inertia || defaultInertia
    this.inertia = {
      x: this.isStatic ? Infinity : Math.max(number(inertia.x, defaultInertia.x), 1e-8),
      y: this.isStatic ? Infinity : Math.max(number(inertia.y, defaultInertia.y), 1e-8),
      z: this.isStatic ? Infinity : Math.max(number(inertia.z, defaultInertia.z), 1e-8)
    }
    this.inverseInertia = {
      x: this.isStatic ? 0 : 1 / this.inertia.x,
      y: this.isStatic ? 0 : 1 / this.inertia.y,
      z: this.isStatic ? 0 : 1 / this.inertia.z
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
  applyAngularImpulse(ix, iy, iz) {
    if(this.isStatic) return
    this.angularVelocity.x += ix * this.inverseInertia.x
    this.angularVelocity.y += iy * this.inverseInertia.y
    this.angularVelocity.z += iz * this.inverseInertia.z
  }
  get friction() { return this.material.friction }
  set friction(value) { this.material.friction = Math.max(0, number(value, 0)) }
  getCenter() {
    var collider = this.colliders[0]
    return collider ? collider.getCenter() : this.position
  }
  _calculateInertia() {
    var collider = this.colliders[0]
    if(collider instanceof SphereCollider) {
      var sphereInertia = 0.4 * this.mass * collider.getRadius() * collider.getRadius()
      return { x: sphereInertia, y: sphereInertia, z: sphereInertia }
    }
    if(collider instanceof BoxCollider) {
      var bounds = collider.getBounds()
      var width = bounds.max.x - bounds.min.x
      var height = bounds.max.y - bounds.min.y
      var depth = bounds.max.z - bounds.min.z
      return {
        x: this.mass * (height * height + depth * depth) / 12,
        y: this.mass * (width * width + depth * depth) / 12,
        z: this.mass * (width * width + height * height) / 12
      }
    }
    return { x: this.mass, y: this.mass, z: this.mass }
  }
  syncPositionFromTarget() {
    var target = this.target
    if(!target || !(target.transform && target.transform.position) && !target.position) return
    var position = targetPositionOf(target)
    this.position.x = number(position.x, this.position.x)
    this.position.y = number(position.y, this.position.y)
    this.position.z = number(position.z, this.position.z)
  }
  syncRotationFromTarget() {
    var targetRotation = this.target && this.target.transform && this.target.transform.rotation
    if(!targetRotation) return
    this.rotation.x = number(targetRotation.x, this.rotation.x)
    this.rotation.y = number(targetRotation.y, this.rotation.y)
    this.rotation.z = number(targetRotation.z, this.rotation.z)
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
    if(target.transform && target.transform.rotation) {
      target.transform.rotation.x = this.rotation.x
      target.transform.rotation.y = this.rotation.y
      target.transform.rotation.z = this.rotation.z
    }
  }
}

export { RigidBody }
