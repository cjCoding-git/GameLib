import { Collider } from "./Collider.js"
import { scaleOf } from "./utils.js"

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
    var target = this.target && this.target.target ? this.target.target : this.target
    var scale = scaleOf(target)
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

export { BoxCollider }
