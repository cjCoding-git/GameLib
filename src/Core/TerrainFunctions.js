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
  static _NODES = {
    "add": function(terrain, node) {
      return TerrainFunctions._getValue(terrain, node["value_1"]) + TerrainFunctions._getValue(terrain, node["value_2"]);
    },
    "subtract": function(terrain, node) {
      return TerrainFunctions._getValue(terrain, node["value_1"]) - TerrainFunctions._getValue(terrain, node["value_2"]);
    },
    "multiply": function(terrain, node) {
      return TerrainFunctions._getValue(terrain, node["value_1"]) * TerrainFunctions._getValue(terrain, node["value_2"]);
    },
    "divide": function(terrain, node) {
      return TerrainFunctions._getValue(terrain, node["value_1"]) / TerrainFunctions._getValue(terrain, node["value_2"]);
    }
  };
  static _getValue(terrain, node) {
    if(typeof node === "object" && node?.type !== "undefined") {
      return TerrainFunctions._parseNode(terrain, node);
    } else {
      return node;
    }
  }
  static _parseNode(terrain, node) {
    if(!node || !node?.type) throw new Error("Missing node or node type");
    if(Object.keys(TerrainFunctions._NODES).indexOf(node.type) === -1) throw new Error(`Invalid node type: ${node.type}`);
    var result = TerrainFunctions._NODES[node.type](terrain, node);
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
