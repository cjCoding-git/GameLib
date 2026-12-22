import { GameLibError } from "./Error.js"
import { InputManager } from "./InputManager.js"
import { AudioManager } from "./AudioManager.js"
import { Utils } from "./Utils.js"
import { GameLibBase } from "./GameLibBase.js"
import { Storage } from "./Storage.js"
import { Store } from "./Store.js"
import { FullscreenManager } from "./FullscreenManager.js"
import { Multiplayer } from "./Multiplayer.js"
import { AssetManager } from "./AssetManager.js"
import { Matrix } from "./Matrix/index.js"
import { Analytics } from "./Analytics/index.js"
import { ProceduralNoise } from "./ProceduralNoise.js"
import { ScriptError } from "./ScriptError.js"
import { TerrainFunctions } from "./TerrainFunctions.js"
import { Loading } from "./Loading.js"
class GameLibCore {
  constructor() {
    throw new GameLibError("Class GameLibCore may not be constructed!");
  }
  static Error = GameLibError;
  static Utils = Utils;
  static InputManager = InputManager;
  static AudioManager = AudioManager;
  static GameLibBase = GameLibBase;
  static Storage = Storage;
  static Store = Store;
  static FullscreenManager = FullscreenManager;
  static Multiplayer = Multiplayer;
  static AssetManager = AssetManager;
  static Matrix = Matrix;
  static Analytics = Analytics;
  static ProceduralNoise = ProceduralNoise;
  static ScriptError = ScriptError;
  static TerrainFunctions = TerrainFunctions;
  static Loading = Loading;
}
export {
  GameLibCore
}
