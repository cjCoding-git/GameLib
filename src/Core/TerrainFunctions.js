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
      return ref._getValue(node["value_1"]) * ref._getValue(node["value_2"]);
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
      return ref.terrain.noise.fbm(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]), ref._getValue(node["value_3"]));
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
    "for": function(ref, node) {
      var varName = node["variable"];
      var start = ref._getValue(node["start"]);
      var end = ref._getValue(node["end"]);
      var step = node["step"] !== undefined ? ref._getValue(node["step"]) : 1;
      if (step > 0) {
        for (var i=start;i<end;i+=step) {
          ref.state.variables[varName] = i;
          ref._runFunction(node["body"]);
        }
      } else if (step < 0) {
        for (var i=start;i>end;i+=step) {
          ref.state.variables[varName] = i;
          ref._runFunction(node["body"]);
        }
      }
    },
    "iterate": function(ref, node) {
      var list = ref.state.variables[node["list"]];
      var varName = node["variable"];
      for(var item of list) {
        ref.state.variables[varName] = item;
        ref._runFunction(node["body"]);
      }
    },
    "while": function(ref, node) {
      while(ref._getValue(node["condition"])) {
        ref._runFunction(node["body"]);
      }
    },
    "try": function(ref, node) {
      try {
        return ref._runFunction(node["body"]);
      } catch(err) {
        ref.state.variables[node["error"]] = err;
        return ref._runFunction(node["catch"]);
      }
    },
    "slope_angle": function(ref, node) {
      return ref.terrain.getSlopeAngle(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));
    },
    "pow": function(ref, node) {
      return Math.pow(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));
    },
    "abs": function(ref, node) {
      return Math.abs(ref._getValue(node["value"]));
    },
    "round": function(ref, node) {
      return Math.round(ref._getValue(node["value"]));
    },
    "sin": function(ref, node) {
      return Math.sin(ref._getValue(node["value"]));
    },
    "cos": function(ref, node) {
      return Math.cos(ref._getValue(node["value"]));
    },
    "tan": function(ref, node) {
      return Math.tan(ref._getValue(node["value"]));
    },
    "hypot": function(ref, node) {
      return Math.hypot(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));
    },
    "atan2": function(ref, node) {
      return Math.atan2(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));
    },
    "exp": function(ref, node) {
      return Math.exp(ref._getValue(node["value"]));
    },
    "tanh": function(ref, node) {
      return Math.tanh(ref._getValue(node["value"]));
    },
    "less": function(ref, node) {
      return ref._getValue(node["value_1"]) < ref._getValue(node["value_2"]);
    },
    "greater": function(ref, node) {
      return ref._getValue(node["value_1"]) > ref._getValue(node["value_2"]);
    },
    "less_equal": function(ref, node) {
      return ref._getValue(node["value_1"]) <= ref._getValue(node["value_2"]);
    },
    "greater_equal": function(ref, node) {
      return ref._getValue(node["value_1"]) >= ref._getValue(node["value_2"]);
    }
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
      this.state.variables[paramNames[i]] = params[i];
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
