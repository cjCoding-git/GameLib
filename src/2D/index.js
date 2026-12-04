import { Coord } from "./Coord.js"
import { Size } from "./Size.js"
import { Box } from "./Box.js"
import { Rotation } from "./Rotation.js"
import { Renderable } from "./Renderable.js"
import { Sprite } from "./Sprite.js"
import { GameLib } from "./GameLib.js"
import { UI } from "./UI/index.js"
import { Physics, World, RigidBody, Collider, BoxCollider, CircleCollider, PhysicsMaterial } from "./Physics/index.js"
import { Particles } from "./Particles/index.js"
import { ProceduralTerrain, LandscapeGenerator } from "./Terrain/ProceduralTerrain.js"
import { Terrain } from "./Terrain/index.js"
class GameLib2D {
  constructor() {
    throw new GameLibCore.Error("Wrapper class GameLib2D may not be constructed!");
  }
  static Coord = Coord;
  static Size = Size;
  static Box = Box;
  static Rotation = Rotation;
  static Renderable = Renderable;
  static Sprite = Sprite;
  static GameLib = GameLib;
  static UI = UI;
  static Physics = Physics;
  static World = World;
  static RigidBody = RigidBody;
  static Collider = Collider;
  static BoxCollider = BoxCollider;
  static CircleCollider = CircleCollider;
  static PhysicsMaterial = PhysicsMaterial;
  static Particles = Particles;
  static ProceduralTerrain = ProceduralTerrain;
  static LandscapeGenerator = LandscapeGenerator;
  static Terrain = Terrain;
}
export {
  GameLib2D
}
