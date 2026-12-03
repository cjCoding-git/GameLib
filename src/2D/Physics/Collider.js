import { number, positionOf } from "./utils.js"

class Collider {
  constructor(target=null, options={}) {
    this.target = target
    this.offsetX = number(options.offsetX, 0)
    this.offsetY = number(options.offsetY, 0)
    this.isTrigger = options.isTrigger === true
  }
  getPosition() {
    var position = positionOf(this.target)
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

export { Collider }
