import { Collider } from "./Collider.js"
import { number } from "./utils.js"

class BoxCollider extends Collider {
  constructor(target=null, options={}) {
    super(target, options)
    this.width = options.width
    this.height = options.height
  }
  getBounds() {
    var position = this.getPosition()
    var target = this.target && this.target.target ? this.target.target : this.target
    var width = this.width != null ? this.width : (target && typeof target.width === "number" ? target.width : number(target && target.size && target.size.width, 1))
    var height = this.height != null ? this.height : (target && typeof target.height === "number" ? target.height : number(target && target.size && target.size.height, 1))
    return { x: position.x, y: position.y, width: width, height: height }
  }
  contains(x, y) {
    var bounds = this.getBounds()
    return x >= bounds.x && x <= bounds.x + bounds.width &&
      y >= bounds.y && y <= bounds.y + bounds.height
  }
}

export { BoxCollider }
