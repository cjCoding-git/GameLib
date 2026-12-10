import { GameLibError } from "./Error.js";
import { ScriptError } from "./ScriptError.js";

class TerrainFunctions {
  constructor(terrain) {
    this.terrain = terrain;
    this.state = {
      variables: new Object()
    };
  }

  static execute(terrain, script, params) {
    if (!terrain || !terrain.type || !script || !script.params || !script.body) {
      throw new GameLibError("Invalid parameters for TerrainFunctions.parse!");
    }
    if (terrain.type === "2d" || terrain.type === "3d") {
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
    "if": "if",
    "get": function(ref, node) {
      return ref.state.variables[node["name"]];
    },
    "set": function(ref, node) {
      ref.state.variables[node["name"]] = ref._getValue(node["value"]);
    },
    "object": function(ref, node) {
      var obj = {};
      for (var key in node) {
        if (key !== "type") {
          obj[key] = ref._getValue(node[key]);
        }
      }
      return obj;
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
      return ref.terrain.noise.fbm(
        ref._getValue(node["value_1"]),
        ref._getValue(node["value_2"]),
        ref._getValue(node["value_3"])
      );
    },
    "noise_hash": function(ref, node) {
      return ref.terrain.noise.hash(
        ref._getValue(node["value_1"]),
        ref._getValue(node["value_2"])
      );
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
      return ref.terrain.getBiomeWeights(
        ref._getValue(node["value_1"]),
        ref._getValue(node["value_2"])
      );
    },
    "height": function(ref, node) {
      return ref.terrain.getHeight(
        ref._getValue(node["value_1"]),
        ref._getValue(node["value_2"])
      );
    },
    "for": function(ref, node) {
      var varName = node["variable"];
      var start = ref._getValue(node["start"]);
      var end = ref._getValue(node["end"]);
      var step = node["step"] !== undefined ? ref._getValue(node["step"]) : 1;
      if (step > 0) {
        for (var i = start; i < end; i += step) {
          ref.state.variables[varName] = i;
          var res = ref._runBlock(node["body"]);
          if (res.returned) return res;
        }
      } else if (step < 0) {
        for (var i = start; i > end; i += step) {
          ref.state.variables[varName] = i;
          var res = ref._runBlock(node["body"]);
          if (res.returned) return res;
        }
      }
    },
    "iterate": function(ref, node) {
      var list = ref.state.variables[node["list"]];
      var varName = node["variable"];
      for (var item of list) {
        ref.state.variables[varName] = item;
        var res = ref._runBlock(node["body"]);
        if (res.returned) return res;
      }
    },
    "while": function(ref, node) {
      while (ref._getValue(node["condition"])) {
        var res = ref._runBlock(node["body"]);
        if (res.returned) return res;
      }
    },
    "try": function(ref, node) {
      try {
        return ref._runBlock(node["body"]);
      } catch (err) {
        ref.state.variables[node["error"]] = err;
        return ref._runBlock(node["catch"]);
      }
    },
    "slope_angle": function(ref, node) {
      return ref.terrain.getSlopeAngle(
        ref._getValue(node["value_1"]),
        ref._getValue(node["value_2"])
      );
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
    },
    "prop": function(ref, node) {
      var obj = ref._getValue(node["object"]);
      return obj != null ? obj[node["name"]] : undefined;
    },
    "coalesce": function(ref, node) {
      var val = ref._getValue(node["value_1"]);
      return val !== null && val !== undefined ? val : ref._getValue(node["value_2"]);
    },
    "object": function(ref, node) {
      var obj = {};
      var source = node["props"] || node;
      for (var key in source) {
        if (node["props"] || (key !== "type" && key !== "props")) {
          obj[key] = ref._getValue(source[key]);
        }
      }
      return obj;
    }
  };

  _getValue(node) {
    if (node !== null && typeof node === "object" && typeof node.type === "string") {
      return this._parseNode(node, false);
    }
    return node;
  }

  _parseNode(node, asStatement = false) {
    if (!node || typeof node.type !== "string") {
      throw new Error("Missing node or node type");
    }
    var nodeFunction = TerrainFunctions._NODES[node.type];
    if (!nodeFunction) {
      throw new Error(`Invalid node type: ${node.type}`);
    }

    if (nodeFunction === "return") {
      var retVal = this._getValue(node["value"]);
      return asStatement ? { returned: true, value: retVal } : retVal;
    }

    if (nodeFunction === "if") {
      var branch = this._getValue(node["condition"]) ? node["body"] : node["else"];
      if (branch === undefined) {
        return asStatement ? { returned: false, value: undefined } : undefined;
      }
      if (Array.isArray(branch)) {
        var blockRes = this._runBlock(branch);
        return asStatement ? blockRes : blockRes.value;
      }
      var exprVal = this._getValue(branch);
      return asStatement ? { returned: false, value: exprVal } : exprVal;
    }

    var result = nodeFunction(this, node);
    if (result && typeof result === "object" && typeof result.returned === "boolean") {
      return asStatement ? result : result.value;
    }
    return asStatement ? { returned: false, value: result } : result;
  }

  _runBlock(nodes) {
    if (!nodes) return { returned: false, value: undefined };
    for (var i = 0; i < nodes.length; i++) {
      var result = this._parseNode(nodes[i], true);
      if (result.returned === true) return result;
    }
    return { returned: false, value: null };
  }

  _parseCode(script, params) {
    var paramNames = script.params;
    for (var i = 0; i < paramNames.length; i++) {
      this.state.variables[paramNames[i]] = params[i];
    }
    try {
      return this._runBlock(script.body).value;
    } catch (err) {
      throw new ScriptError(err);
    }
  }
}

export { TerrainFunctions };
