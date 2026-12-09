import { GameLibError } from "./Error.js"
import { ScriptError } from "./ScriptError.js"
class TerrainFunctions {
  constructor() {
    throw new GameLibError("Class TerrainFunctions may not be constructed!");
  }
  static parse(terrain, script) {}
}
export {
  TerrainFunctions
}
