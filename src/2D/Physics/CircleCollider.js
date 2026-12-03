import { Collider } from "./Collider.js"
import { number } from "./utils.js"

class CircleCollider extends Collider {
  constructor(target=null, options={}) {
    super(target, options)
    this.radius = number(options.radius, number(target && target.radius, 1))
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

export { CircleCollider }
