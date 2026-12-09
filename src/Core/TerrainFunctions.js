import { GameLibError } from "./Error.js"
import { ScriptError } from "./ScriptError.js"
class TerrainFunctions {
  constructor() {
    throw new GameLibError("Class TerrainFunctions may not be constructed!");
  }
  static parse(terrain, script) {
    if(!terrain || !terrain.type || !script) throw new GameLibError("Invalid parameters for TerrainFunctions.parse!");
    if(terrain.type === "2d") {
      return TerrainFunctions._parse2D(terrain, script);
    } else if(terrain.type === "3d") {
      return TerrainFunctions._parse3D(terrain, script);
    } else {
      throw new GameLibError("Invalid terrain type!");
    }
  }
  static NODE_TYPES = [
    "add",
    "subtract",
    "multiply",
    "divide",
    "random",
    "floor",
    "fbm",
    "mod",
    "left_shift",
    "right_shift"
  ];
  static _parseNode(terrain, type, node) {
    if(!node || !node.type) throw new Error("Missing node or node type");
    if(TerrainFunctions.NODE_TYPES.indexOf(node.type) === -1) throw new Error(`Invalid node type: ${node.type}`);
  }
  static _parse2D(terrain, script) {
    try {
      // ???
    } catch(err) {
      throw new ScriptError(err);
    }
  }
  static _parse3D(terrain, script) {
    try {
      // ???
    } catch(err) {
      throw new ScriptError(err);
    }
  }
}
export {
  TerrainFunctions
}
