var number = function(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback
}

var positionOf = function(body) {
  if(body && body.position) return body.position
  if(body && typeof body.x === "number" && typeof body.y === "number") return { x: body.x, y: body.y }
  var target = body && body.target
  if(target) {
    if(target.position) return target.position
    if(typeof target.x === "number" && typeof target.y === "number") return { x: target.x, y: target.y }
  }
  return { x: 0, y: 0 }
}

export { number, positionOf }
