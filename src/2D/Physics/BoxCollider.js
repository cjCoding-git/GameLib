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
  getCenter() {
    var bounds = this.getBounds()
    return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
  }
  getRotation() {
    return number(this.target && this.target.rotation, 0)
  }
  getVertices() {
    var bounds = this.getBounds()
    var center = this.getCenter()
    var angle = this.getRotation()
    var cos = Math.cos(angle)
    var sin = Math.sin(angle)
    var corners = [
      { x: -bounds.width / 2, y: -bounds.height / 2 },
      { x: bounds.width / 2, y: -bounds.height / 2 },
      { x: bounds.width / 2, y: bounds.height / 2 },
      { x: -bounds.width / 2, y: bounds.height / 2 }
    ]
    return corners.map(corner => ({
      x: center.x + corner.x * cos - corner.y * sin,
      y: center.y + corner.x * sin + corner.y * cos
    }))
  }
  contains(x, y) {
    var center = this.getCenter()
    var angle = -this.getRotation()
    var dx = x - center.x
    var dy = y - center.y
    var localX = dx * Math.cos(angle) - dy * Math.sin(angle)
    var localY = dx * Math.sin(angle) + dy * Math.cos(angle)
    var bounds = this.getBounds()
    return Math.abs(localX) <= bounds.width / 2 && Math.abs(localY) <= bounds.height / 2
  }
}

export { BoxCollider }
