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
  getAxes() {
    var rotation = this.target && this.target.rotation || { x: 0, y: 0, z: 0 }
    var rotate = function(vector) {
      var cosX = Math.cos(rotation.x), sinX = Math.sin(rotation.x)
      var cosY = Math.cos(rotation.y), sinY = Math.sin(rotation.y)
      var cosZ = Math.cos(rotation.z), sinZ = Math.sin(rotation.z)
      var zRotated = {
        x: vector.x * cosZ - vector.y * sinZ,
        y: vector.x * sinZ + vector.y * cosZ,
        z: vector.z
      }
      var yRotated = {
        x: zRotated.x * cosY + zRotated.z * sinY,
        y: zRotated.y,
        z: -zRotated.x * sinY + zRotated.z * cosY
      }
      return {
        x: yRotated.x,
        y: yRotated.y * cosX - yRotated.z * sinX,
        z: yRotated.y * sinX + yRotated.z * cosX
      }
    }
    return [
      rotate({ x: 1, y: 0, z: 0 }),
      rotate({ x: 0, y: 1, z: 0 }),
      rotate({ x: 0, y: 0, z: 1 })
    ]
  }
  getVertices() {
    var bounds = this.getBounds()
    var center = this.getCenter()
    var axes = this.getAxes()
    var half = {
      x: (bounds.max.x - bounds.min.x) / 2,
      y: (bounds.max.y - bounds.min.y) / 2,
      z: (bounds.max.z - bounds.min.z) / 2
    }
    var vertices = []
    for(var x of [-1, 1]) for(var y of [-1, 1]) for(var z of [-1, 1]) {
      vertices.push({
        x: center.x + axes[0].x * half.x * x + axes[1].x * half.y * y + axes[2].x * half.z * z,
        y: center.y + axes[0].y * half.x * x + axes[1].y * half.y * y + axes[2].y * half.z * z,
        z: center.z + axes[0].z * half.x * x + axes[1].z * half.y * y + axes[2].z * half.z * z
      })
    }
    return vertices
  }
  contains(x, y, z) {
    var center = this.getCenter()
    var axes = this.getAxes()
    var bounds = this.getBounds()
    var dx = x - center.x, dy = y - center.y, dz = z - center.z
    return Math.abs(dx * axes[0].x + dy * axes[0].y + dz * axes[0].z) <= (bounds.max.x - bounds.min.x) / 2 &&
      Math.abs(dx * axes[1].x + dy * axes[1].y + dz * axes[1].z) <= (bounds.max.y - bounds.min.y) / 2 &&
      Math.abs(dx * axes[2].x + dy * axes[2].y + dz * axes[2].z) <= (bounds.max.z - bounds.min.z) / 2
  }
}

export { BoxCollider }
