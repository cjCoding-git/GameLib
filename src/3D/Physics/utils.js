var number = function(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback
}

var positionOf = function(body) {
  if(body && body.position) return body.position
  if(body && body.transform && body.transform.position) return body.transform.position
  return targetPositionOf(body && body.target)
}

var targetPositionOf = function(target) {
  if(target && target.transform && target.transform.position) return target.transform.position
  if(target && target.position) return target.position
  return { x: 0, y: 0, z: 0 }
}

var scaleOf = function(target) {
  var scale = target && target.transform && target.transform.scale
  return {
    x: scale ? number(scale.x, 1) : 1,
    y: scale ? number(scale.y, 1) : 1,
    z: scale ? number(scale.z, 1) : 1
  }
}

export {
  number,
  positionOf,
  targetPositionOf,
  scaleOf
}
