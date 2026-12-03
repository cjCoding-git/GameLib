import { Collider } from "./Collider.js"
import { number, scaleOf } from "./utils.js"

class SphereCollider extends Collider {
  constructor(target=null, options={}) {
    super(target, options)
    this.radius = number(options.radius, 0)
  }
  getRadius() {
    if(this.radius > 0) return this.radius
    var target = this.target && this.target.target ? this.target.target : this.target
    var scale = scaleOf(target)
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

export { SphereCollider }
