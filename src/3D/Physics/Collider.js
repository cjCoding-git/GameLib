import { number, positionOf } from "./utils.js"

class Collider {
  constructor(target=null, options={}) {
    this.target = target
    this.offset = options.offset || {}
    this.offsetX = number(this.offset.x, number(options.offsetX, 0))
    this.offsetY = number(this.offset.y, number(options.offsetY, 0))
    this.offsetZ = number(this.offset.z, number(options.offsetZ, 0))
    this.isTrigger = options.isTrigger === true
  }
  getCenter() {
    var position = positionOf(this.target)
    return { x: position.x + this.offsetX, y: position.y + this.offsetY, z: position.z + this.offsetZ }
  }
  getBounds() {
    var center = this.getCenter()
    return { min: { x: center.x, y: center.y, z: center.z }, max: { x: center.x, y: center.y, z: center.z } }
  }
  contains(x, y, z) {
    var bounds = this.getBounds()
    return x >= bounds.min.x && x <= bounds.max.x &&
      y >= bounds.min.y && y <= bounds.max.y &&
      z >= bounds.min.z && z <= bounds.max.z
  }
}

export { Collider }
