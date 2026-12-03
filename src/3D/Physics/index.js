import { GameLibCore } from "../../Core/index.js"
import { Collider } from "./Collider.js"
import { BoxCollider } from "./BoxCollider.js"
import { SphereCollider } from "./SphereCollider.js"
import { PhysicsMaterial } from "./PhysicsMaterial.js"
import { RigidBody } from "./RigidBody.js"
import { World } from "./World.js"

class Physics {
  constructor() {
    throw new GameLibCore.Error("Class Physics may not be constructed!")
  }
  static World = World
  static RigidBody = RigidBody
  static Collider = Collider
  static BoxCollider = BoxCollider
  static SphereCollider = SphereCollider
  static PhysicsMaterial = PhysicsMaterial
  static CircleCollider = SphereCollider
  static createWorld(options) { return new World(options) }
  static createRigidBody(targetOrOptions, options) { return new RigidBody(targetOrOptions, options) }
  static checkCollision(a, b) { return new World().checkCollision(a, b) }
}

export {
  Physics,
  World,
  RigidBody,
  Collider,
  BoxCollider,
  SphereCollider,
  PhysicsMaterial
}
