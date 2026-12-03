import { number } from "./utils.js"

class PhysicsMaterial {
  constructor(options={}) {
    this.friction = options.friction
  }
  get friction() { return this._friction }
  set friction(value) { this._friction = Math.max(0, number(value, 0)) }
}

export { PhysicsMaterial }
