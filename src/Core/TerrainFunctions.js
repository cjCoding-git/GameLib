import { GameLibError } from "./Error.js"
import { ScriptError } from "./ScriptError.js"
class TerrainFunctions {
  constructor(terrain) {
    this.terrain = terrain;
    this.state = {
      variables: new Object()
    };
  }
  static parse(terrain, script) {
    if(!terrain || !terrain.type || !script) throw new GameLibError("Invalid parameters for TerrainFunctions.parse!");
    if(terrain.type === "2d" || terrain.type === "3d") {
      var instance = new TerrainFunctions(terrain);
      intstance._parseCode(script);
    } else {
      throw new GameLibError("Invalid terrain type!");
    }
  }
  static _NODES = {
    "add": function(ref, node) {
      return ref._getValue(node["value_1"]) + ref._getValue(node["value_2"]);
    },
    "subtract": function(ref, node) {
      return ref._getValue(node["value_1"]) - ref._getValue(node["value_2"]);
    },
    "multiply": function(ref, node) {
      return ref._getValue(node["value_1"]) * ref._getValue(terrain, node["value_2"]);
    },
    "divide": function(ref, node) {
      return ref._getValue(node["value_1"]) / ref._getValue(node["value_2"]);
    },
    "return": "return"
  };
  _getValue(node) {
    if(typeof node === "object" && node?.type !== "undefined") {
      return this._parseNode(node);
    } else {
      return node;
    }
  }
  _parseNode(node, func=false) {
    if(!node || !node?.type) throw new Error("Missing node or node type");
    if(Object.keys(TerrainFunctions._NODES).indexOf(node.type) === -1) throw new Error(`Invalid node type: ${node.type}`);
    var nodeFunction = TerrainFunctions._NODES[node.type];
    if(nodeFunction === "return") {
      var result = this._getValue(node["value"]);
      if(func) {
        return { returned: true, value: result };
      } else {
        return result;
      }
    }
    var result = nodeFunction(this, node);
    if(func) {
      return { returned: false, value: result };
    } else {
      return result;
    }
  }
  _runFunction(func) {
    for(var i=0;i<func.length;i++) {
      var result = this._parseNode(func[i], true);
      if(result.returned === true) return result.value;
    }
    return null;
  }
  _parseCode(script) {
    try {
      return this._runFunction(script);
    } catch(err) {
      throw new ScriptError(err);
    }
  }
}
export {
  TerrainFunctions
}
