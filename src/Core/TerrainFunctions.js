import { GameLibError } from "./Error.js"
import { ScriptError } from "./ScriptError.js"
class TerrainFunctions {
  constructor() {
    throw new GameLibError("Class TerrainFunctions may not be constructed!");
  }
  static parse(terrain, script) {
    if(!terrain || !terrain.type || !script) throw new GameLibError("Invalid parameters for TerrainFunctions.parse!");
    if(terrain.type === "2d" || terrain.type === "3d") {
      return TerrainFunctions._parseCode(terrain, script);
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
    },
    "return": "return"
  };
  static _getValue(terrain, node) {
    if(typeof node === "object" && node?.type !== "undefined") {
      return TerrainFunctions._parseNode(terrain, node);
    } else {
      return node;
    }
  }
  static _parseNode(terrain, node, func=false) {
    if(!node || !node?.type) throw new Error("Missing node or node type");
    if(Object.keys(TerrainFunctions._NODES).indexOf(node.type) === -1) throw new Error(`Invalid node type: ${node.type}`);
    var nodeFunction = TerrainFunctions._NODES[node.type];
    if(nodeFunction === "return") {
      var result = TerrainFunctions._getValue(terrain, node["value"]);
      if(func) {
        return { returned: true, value: result };
      } else {
        return result;
      }
    }
    var result = nodeFunction(terrain, node);
    if(func) {
      return { returned: false, value: result };
    } else {
      return result;
    }
  }
  static _runFunction(terrain, func) {
    for(var i=0;i<func.length;i++) {
      var result = TerrainFunctions._parseNode(terrain, func[i], true);
      if(result.returned === true) return result.value;
    }
    return null;
  }
  static _parseCode(terrain, script) {
    try {
      return TerrainFunctions._runFunction(terrain, script);
    } catch(err) {
      throw new ScriptError(err);
    }
  }
}
export {
  TerrainFunctions
}
