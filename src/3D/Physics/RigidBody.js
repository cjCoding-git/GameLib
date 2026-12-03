import { BoxCollider } from "./BoxCollider.js"
import { SphereCollider } from "./SphereCollider.js"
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
    this.friction = Math.max(0, number(options.friction, 0))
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
  syncPositionFromTarget() {
    var target = this.target
    if(!target || !(target.transform && target.transform.position) && !target.position) return
    var position = targetPositionOf(target)
    this.position.x = number(position.x, this.position.x)
    this.position.y = number(position.y, this.position.y)
    this.position.z = number(position.z, this.position.z)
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

export { RigidBody }
