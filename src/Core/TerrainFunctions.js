import { GameLibError } from "./Error.js"
import { ScriptError } from "./ScriptError.js"
class TerrainFunctions {
  constructor(terrain) {
    this.terrain = terrain;
    this.state = {
      variables: new Object()
    };
  }
  static execute(terrain, script, params) {
    if(!terrain || !terrain.type || !script || !script.params || !script.body) throw new GameLibError("Invalid parameters for TerrainFunctions.parse!");
    if(terrain.type === "2d" || terrain.type === "3d") {
      var instance = new TerrainFunctions(terrain);
      return instance._parseCode(script, params);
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
    "return": "return",
    "get": function(ref, node) {
      return ref.state.variables[node["name"]];
    },
    "set": function(ref, node) {
      ref.state.variables[node["name"]] = ref._getValue(node["value"]);
    },
    "if": function(ref, node) {
      if(ref._getValue(node["condition"])) {
        return ref._runFunction(node["body"]);
      } else {
        return ref._runFunction(node["else"]);
      }
    },
    "random": function(ref, node) {
      return Math.random();
    },
    "floor": function(ref, node) {
      return Math.floor(ref._getValue(node["value"]));
    },
    "left_shift": function(ref, node) {
      return ref._getValue(node["value_1"]) << ref._getValue(node["value_2"]);
    },
    "right_shift": function(ref, node) {
      return ref._getValue(node["value_1"]) >> ref._getValue(node["value_2"]);
    },
    "remainder": function(ref, node) {
      return ref._getValue(node["value_1"]) % ref._getValue(node["value_2"]);
    },
    "equals": function(ref, node) {
      return ref._getValue(node["value_1"]) === ref._getValue(node["value_2"]);
    },
    "fbm": function(ref, node) {
      return ref.terrain.noise.fbm(ref._getValue(node["value_1"]), ref._getValue(node["value_2"));
    },
    "noise_hash": function(ref, node) {
      return ref.terrain.noise.hash(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));
    },
    "and": function(ref, node) {
      return ref._getValue(node["value_1"]) && ref._getValue(node["value_2"]);
    },
    "or": function(ref, node) {
      return ref._getValue(node["value_1"]) || ref._getValue(node["value_2"]);
    },
    "not": function(ref, node) {
      return !ref._getValue(node["value"]);
    },
    "biome_weights": function(ref, node) {
      return ref.terrain.getBiomeWeights(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));
    },
    "height": function(ref, node) {
      return ref.terrain.getHeight(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));
    },
    "for": function(ref, node) {},
    "iterate": function(ref, node) {
      var list = ref.state.variables[node["list"]];
      var varName = node["variable"];
      for(var item of list) {
        ref.state.variables[varName] = item;
        ref._runFunction(node["body"]);
      }
    },
    "while": function(ref, node) {},
    "try": function(ref, node) {},
    "slope_angle": function(ref, node) {},
    "pow": function(ref, node) {},
    "abs": function(ref, node) {},
    "round": function(ref, node) {},
    "sin": function(ref, node) {},
    "cos": function(ref, node) {},
    "tan": function(ref, node) {},
    "hypot": function(ref, node) {},
    "atan2": function(ref, node) {},
    "exp": function(ref, node) {},
    "tanh": function(ref, node) {}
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
  _parseCode(script, params) {
    var paramNames = script.params;
    for(var i=0;i<paramNames.length;i++) {
      this.state.variables[paramNames[i]] = params[i] || undefined;
    }
    try {
      return this._runFunction(script.body);
    } catch(err) {
      throw new ScriptError(err);
    }
  }
}
export {
  TerrainFunctions
}
