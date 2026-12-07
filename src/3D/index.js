
import { GameLibCore } from "../Core/index.js"
import { Utils } from "./Utils/index.js"
import { Object } from "./Object.js"
import { ShaderFactory } from "./ShaderFactory/index.js"
import { GameLib } from "./GameLib.js"
import { Transform } from "./Transform.js"
import { Position } from "./Position.js"
import { Rotation } from "./Rotation.js"
import { Scale } from "./Scale.js"
import { Camera, FirstPersonCameraControl, ThirdPersonCameraControl } from "./Camera/index.js"
import { Geometry } from "./Geometry/index.js"
import { Mesh } from "./Mesh.js"
import { Material } from "./Material.js"
import { Texture } from "./Texture.js"
import { TextureFactory } from "./TextureFactory.js"
import { UI } from "./UI/index.js"
import { Lighting } from "./Lighting/index.js"
import { Group } from "./Group.js"
import { Sky } from "./Sky/index.js"
import { Physics, World, RigidBody, Collider, BoxCollider, SphereCollider, PhysicsMaterial } from "./Physics/index.js"
import { Particles } from "./Particles/index.js"
import { Fog } from "./Fog.js"
import { ProceduralTerrain, LandscapeGenerator } from "./Terrain/ProceduralTerrain.js"
import { Terrain } from "./Terrain/index.js"
class GameLib3D {
  constructor() {
    throw new GameLibCore.Error("Wrapper class GameLib3D may not be constructed!");
  }
  static Utils = Utils;
  static Object = Object;
  static ShaderFactory = ShaderFactory;
  static GameLib = GameLib;
  static Transform = Transform;
  static Position = Position;
  static Rotation = Rotation;
  static Scale = Scale;
  static Geometry = Geometry;
  static Camera = Camera;
  static Mesh = Mesh;
  static Material = Material;
  static Texture = Texture;
  static TextureFactory = TextureFactory;
  static UI = UI;
  static Lighting = Lighting;
  static Group = Group;
  static Sky = Sky;
  static Physics = Physics;
  static World = World;
  static RigidBody = RigidBody;
  static Collider = Collider;
  static BoxCollider = BoxCollider;
  static SphereCollider = SphereCollider;
  static PhysicsMaterial = PhysicsMaterial;
  static Particles = Particles;
  static Fog = Fog;
  static FirstPersonCameraControl = FirstPersonCameraControl;
  static ThirdPersonCameraControl = ThirdPersonCameraControl;
  static ProceduralTerrain = ProceduralTerrain;
  static LandscapeGenerator = LandscapeGenerator;
  static Terrain = Terrain;
}
export {
  GameLib3D
}
