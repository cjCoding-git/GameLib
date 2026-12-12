import { PinTypes } from "./BlockTypes/Types.js";

const formatLiteral = (val, pinType) => {
  if (val === undefined || val === null) {
    const meta = PinTypes.META[pinType];
    if (meta && meta.defaultValue !== null && meta.defaultValue !== undefined) {
      return formatLiteral(meta.defaultValue, pinType);
    }
    return "null";
  }
  if (typeof val === "number") return Number.isFinite(val) ? String(val) : "0";
  if (typeof val === "boolean") return val ? "true" : "false";
  if (typeof val === "string") {
    if (pinType && pinType.startsWith("glsl")) return val;
    return JSON.stringify(val);
  }
  if (Array.isArray(val)) return `[${val.map((v) => formatLiteral(v)).join(", ")}]`;
  if (typeof val === "object") return JSON.stringify(val);
  return String(val);
};

const formatGLSLLiteral = (val, pinType) => {
  if (typeof val === "number") {
    if (pinType === PinTypes.GLSL_INT) return `${Math.trunc(val)}`;
    return Number.isInteger(val) ? `${val}.0` : `${val}`;
  }
  if (typeof val === "boolean") return val ? "true" : "false";
  if (Array.isArray(val)) {
    const nums = val.map((v) => (Number.isInteger(v) ? `${v}.0` : `${Number(v) || 0}`));
    if (nums.length === 2) return `vec2(${nums.join(", ")})`;
    if (nums.length === 3) return `vec3(${nums.join(", ")})`;
    if (nums.length === 4) return `vec4(${nums.join(", ")})`;
  }
  return "0.0";
};

class GraphCompiler {
  constructor() {
    throw new GameLibCore.Error("Class GraphCompiler may not be constructed!");
  }

  /**
   * Flattens Swallow sub-graphs and bypasses Reroute waypoints into a single
   * executable DAG of standard blocks. Accepts a BlockManager rootGraph or exported JSON.
   */
  static flatten(graph) {
    const flatNodes = [];
    const rawLinks = [];

    const ingest = (g, prefix = "") => {
      const nodes = g?.nodes || [];
      const links = g?.links || [];

      for (const link of links) {
        rawLinks.push({
          fromNode: `${prefix}${link.fromNode}`,
          fromPin: link.fromPin,
          toNode: `${prefix}${link.toNode}`,
          toPin: link.toPin,
          type: link.type
        });
      }

      for (const node of nodes) {
        const scopedId = `${prefix}${node.id}`;
        if (node.kind === "swallow" && node.subGraph) {
          const subPrefix = `${scopedId}::`;
          ingest(node.subGraph, subPrefix);

          // Map outer Swallow inputs -> inner target pins
          for (const mIn of node.inputs || []) {
            if (!mIn.innerNodeId || !mIn.innerPinId) continue;
            const innerNodeScoped = `${subPrefix}${mIn.innerNodeId}`;
            const hasOuterWire = links.some((l) => l.toNode === node.id && l.toPin === mIn.id);

            if (hasOuterWire) {
              for (const l of rawLinks) {
                if (l.toNode === scopedId && l.toPin === mIn.id) {
                  l.toNode = innerNodeScoped;
                  l.toPin = mIn.innerPinId;
                }
              }
            } else if (mIn.literal !== undefined) {
              // Propagate inline literal edited on the collapsed Swallow card
              const targetInner = flatNodes.find((fn) => fn.id === innerNodeScoped);
              const targetPin = targetInner?.inputs.find((p) => p.id === mIn.innerPinId);
              if (targetPin) targetPin.literal = mIn.literal;
            }
          }

          // Map inner source pins -> outer Swallow outputs
          for (const mOut of node.outputs || []) {
            if (!mOut.innerNodeId || !mOut.innerPinId) continue;
            const innerNodeScoped = `${subPrefix}${mOut.innerNodeId}`;
            for (const l of rawLinks) {
              if (l.fromNode === scopedId && l.fromPin === mOut.id) {
                l.fromNode = innerNodeScoped;
                l.fromPin = mOut.innerPinId;
              }
            }
          }
        } else {
          flatNodes.push({
            id: scopedId,
            typeId: node.typeId,
            kind: node.kind || "standard",
            title: node.title,
            pinType: node.pinType,
            data: node.data ? structuredClone(node.data) : {},
            inputs: (node.inputs || []).map((p) => ({ ...p })),
            outputs: (node.outputs || []).map((p) => ({ ...p }))
          });
        }
      }
    };

    ingest(graph, "");

    const nodeMap = new Map(flatNodes.map((n) => [n.id, n]));
    const incomingByPin = new Map();
    for (const l of rawLinks) {
      incomingByPin.set(`${l.toNode}:${l.toPin}`, l);
    }

    // Trace backwards past any chain of Reroute waypoints
    const resolveSource = (link, visited = new Set()) => {
      if (!link) return null;
      const srcNode = nodeMap.get(link.fromNode);
      if (!srcNode) return null;
      if (srcNode.kind !== "reroute") {
        return { nodeId: srcNode.id, pinId: link.fromPin, type: link.type };
      }
      if (visited.has(srcNode.id)) return null;
      visited.add(srcNode.id);
      const upstream = incomingByPin.get(`${srcNode.id}:in`);
      return resolveSource(upstream, visited);
    };

    const resolvedLinks = [];
    for (const l of rawLinks) {
      const dstNode = nodeMap.get(l.toNode);
      if (!dstNode || dstNode.kind === "reroute") continue;
      const trueSrc = resolveSource(l);
      if (trueSrc) {
        resolvedLinks.push({
          fromNode: trueSrc.nodeId,
          fromPin: trueSrc.pinId,
          toNode: l.toNode,
          toPin: l.toPin,
          type: trueSrc.type || l.type
        });
      }
    }

    return {
      nodes: flatNodes.filter((n) => n.kind !== "reroute"),
      links: resolvedLinks
    };
  }

  /* =========================================================================
   * 1. JavaScript Compiler (2D & 3D Runtime Scripts)
   * ========================================================================= */

  static compileJS(graph, defMap, options = {}) {
    const flat = GraphCompiler.flatten(graph);
    const nodeMap = new Map(flat.nodes.map((n) => [n.id, n]));
    const inputWire = new Map();
    const execNext = new Map();
    const fanoutCount = new Map();

    for (const l of flat.links) {
      if (l.type === PinTypes.EXEC) {
        execNext.set(`${l.fromNode}:${l.fromPin}`, { nodeId: l.toNode, pinId: l.toPin });
      } else {
        inputWire.set(`${l.toNode}:${l.toPin}`, { nodeId: l.fromNode, pinId: l.fromPin });
        const outKey = `${l.fromNode}:${l.fromPin}`;
        fanoutCount.set(outKey, (fanoutCount.get(outKey) || 0) + 1);
      }
    }

    let uidCounter = 0;
    const nextVar = (hint = "v") => `_${hint.replace(/[^a-zA-Z0-9_]/g, "")}_${++uidCounter}`;
    const flags = { usesInput: false, usesAudio: false, usesMultiplayer: false };
    const cachedExprVars = new Map();
    const activeEvalStack = new Set();

    const indent = (code, spaces = 2) =>
      String(code || "")
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .map((line) => " ".repeat(spaces) + line)
        .join("\n");

    const buildInputsProxy = (node, def, hoistedLines) => {
      const proxy = {};
      for (const pin of node.inputs) {
        if (pin.type === PinTypes.EXEC) continue;
        const wire = inputWire.get(`${node.id}:${pin.id}`);
        if (wire) {
          proxy[pin.id] = evalOutputExpr(wire.nodeId, wire.pinId, hoistedLines);
        } else {
          const defPin = def?.inputs?.find((p) => p.id === pin.id);
          const rawVal = pin.literal !== undefined ? pin.literal : defPin?.literal ?? defPin?.defaultValue;
          proxy[pin.id] = formatLiteral(rawVal, pin.type);
        }
      }
      return proxy;
    };

    const evalOutputExpr = (nodeId, pinId, hoistedLines) => {
      const key = `${nodeId}:${pinId}`;
      if (cachedExprVars.has(key)) return cachedExprVars.get(key);
      if (activeEvalStack.has(key)) return "undefined /* cycle */";

      const node = nodeMap.get(nodeId);
      const def = node ? defMap.get(node.typeId) : null;
      if (!node || !def) return "undefined";

      // If this output comes from an exec node (e.g. a variable declared by `compile`),
      // return its bound output variable name directly.
      if (!def.expr) {
        return node._compiledOutVars?.[pinId] || "undefined";
      }

      activeEvalStack.add(key);
      const inp = buildInputsProxy(node, def, hoistedLines);
      const rawExpr = def.expr(node, inp, { flags }, pinId);
      activeEvalStack.delete(key);

      // Memoize if the pin feeds multiple inputs or telemetry is active
      if ((fanoutCount.get(key) || 0) > 1 || options.instrumentTelemetry) {
        const varName = nextVar(pinId);
        hoistedLines.push(`const ${varName} = ${rawExpr};`);
        if (options.instrumentTelemetry) {
          hoistedLines.push(`__telemetry(${JSON.stringify(nodeId)}, ${JSON.stringify(pinId)}, ${varName});`);
        }
        cachedExprVars.set(key, varName);
        return varName;
      }

      return rawExpr;
    };

    const compileChain = (startNodeId, visited = new Set()) => {
      const lines = [];
      let currId = startNodeId;

      while (currId && !visited.has(currId)) {
        visited.add(currId);
        const node = nodeMap.get(currId);
        const def = node ? defMap.get(node.typeId) : null;
        if (!node || !def || !def.compile) break;

        const hoisted = [];
        const inp = buildInputsProxy(node, def, hoisted);
        const vars = {};
        for (const outPin of node.outputs) {
          if (outPin.type !== PinTypes.EXEC) {
            vars[outPin.id] = nextVar(outPin.id);
          }
        }
        node._compiledOutVars = vars;

        const helpers = {
          vars,
          flags,
          body: (execPinId) => {
            const branchTarget = execNext.get(`${node.id}:${execPinId}`);
            return branchTarget ? indent(compileChain(branchTarget.nodeId, new Set(visited)), 2) : "";
          }
        };

        const stmt = def.compile(node, inp, helpers);
        if (hoisted.length) lines.push(...hoisted);
        if (stmt) lines.push(stmt);

        if (options.instrumentTelemetry) {
          for (const [pinId, varName] of Object.entries(vars)) {
            lines.push(`__telemetry(${JSON.stringify(node.id)}, ${JSON.stringify(pinId)}, ${varName});`);
          }
        }

        // Advance along the default continuation exec pin (`exec` or `nextExec` or `completedExec`)
        const contPin = node.outputs.find(
          (p) => p.type === PinTypes.EXEC && ["exec", "nextExec", "completedExec"].includes(p.id)
        );
        const nextLink = contPin ? execNext.get(`${node.id}:${contPin.id}`) : null;
        currId = nextLink ? nextLink.nodeId : null;
      }

      return lines.join("\n");
    };

    const eventBlocks = [];
    for (const node of flat.nodes) {
      const def = defMap.get(node.typeId);
      if (def?.isEvent) {
        const code = compileChain(node.id);
        if (code) eventBlocks.push(code);
      }
    }

    return {
      code: eventBlocks.join("\n\n"),
      flags
    };
  }

  /**
   * Creates a live evaluator function compatible with `new BlockManager({ evaluator })`
   * so pure math/logic wires display live values while the game is running.
   */
  static createLiveEvaluator(defMap) {
    return ({ graph, nodeId, pinId, context }) => {
      const flat = GraphCompiler.flatten(graph);
      const nodeMap = new Map(flat.nodes.map((n) => [n.id, n]));
      const inputWire = new Map();
      for (const l of flat.links) {
        if (l.type !== PinTypes.EXEC) {
          inputWire.set(`${l.toNode}:${l.toPin}`, { nodeId: l.fromNode, pinId: l.fromPin });
        }
      }

      const evalNode = (nId, pId, depth = 0) => {
        if (depth > 32) return null;
        const node = nodeMap.get(nId);
        const def = node ? defMap.get(node.typeId) : null;
        if (!node || !def || !def.expr) return null;

        const inp = {};
        for (const pin of node.inputs) {
          const wire = inputWire.get(`${node.id}:${pin.id}`);
          if (wire) {
            const upstreamVal = evalNode(wire.nodeId, wire.pinId, depth + 1);
            inp[pin.id] = upstreamVal !== null ? formatLiteral(upstreamVal, pin.type) : "0";
          } else {
            inp[pin.id] = formatLiteral(pin.literal, pin.type);
          }
        }

        const exprCode = def.expr(node, inp, { flags: {} }, pId);
        try {
          const scopeKeys = Object.keys(context || {});
          const scopeVals = Object.values(context || {});
          return new Function(...scopeKeys, `return (${exprCode});`)(...scopeVals);
        } catch {
          return null;
        }
      };

      return evalNode(nodeId, pinId);
    };
  }

  /* =========================================================================
   * 2. GLSL Compiler (3D WebGL Vertex & Fragment Shaders)
   * ========================================================================= */

  static compileGLSL(graph, defMap, options = {}) {
    const version = options.version === 300 ? 300 : 100;
    const flat = GraphCompiler.flatten(graph);
    const nodeMap = new Map(flat.nodes.map((n) => [n.id, n]));
    const inputWire = new Map();

    for (const l of flat.links) {
      inputWire.set(`${l.toNode}:${l.toPin}`, { nodeId: l.fromNode, pinId: l.fromPin });
    }

    const compileStage = (stageName, outputTypeId) => {
      const attributes = new Map();
      const uniforms = new Map();
      const varyings = new Map();
      const statements = [];
      const memo = new Map();

      const ctx = {
        version,
        stage: stageName,
        declareAttribute: (name, glslType, location = -1) => attributes.set(name, { glslType, location }),
        declareUniform: (name, glslType) => uniforms.set(name, glslType),
        declareVarying: (name, glslType, dir) => varyings.set(name, { glslType, dir }),
        emitStatement: (stmt) => statements.push(`  ${stmt}`)
      };

      const evalExpr = (nodeId, pinId, visited = new Set()) => {
        const key = `${nodeId}:${pinId}`;
        if (memo.has(key)) return memo.get(key);
        if (visited.has(key)) return "0.0";
        visited.add(key);

        const node = nodeMap.get(nodeId);
        const def = node ? defMap.get(node.typeId) : null;
        if (!node || !def || !def.exprGLSL) return "0.0";

        const inp = {};
        for (const pin of node.inputs) {
          const wire = inputWire.get(`${node.id}:${pin.id}`);
          if (wire) {
            inp[pin.id] = evalExpr(wire.nodeId, wire.pinId, new Set(visited));
          } else {
            const defPin = def.inputs?.find((p) => p.id === pin.id);
            const rawVal = pin.literal !== undefined ? pin.literal : defPin?.literal ?? defPin?.defaultValue;
            inp[pin.id] = formatGLSLLiteral(rawVal, pin.type);
          }
        }

        const result = def.exprGLSL(node, inp, ctx, pinId);
        memo.set(key, result);
        return result;
      };

      const stageOutputs = flat.nodes.filter((n) => {
        const def = defMap.get(n.typeId);
        return def?.isOutput && (n.typeId === outputTypeId || def.stage === stageName);
      });

      for (const outNode of stageOutputs) {
        const def = defMap.get(outNode.typeId);
        if (!def?.compileGLSL) continue;
        const inp = {};
        for (const pin of outNode.inputs) {
          const wire = inputWire.get(`${outNode.id}:${pin.id}`);
          if (wire) {
            inp[pin.id] = evalExpr(wire.nodeId, wire.pinId);
          } else {
            const defPin = def.inputs?.find((p) => p.id === pin.id);
            const rawVal = pin.literal !== undefined ? pin.literal : defPin?.literal ?? defPin?.defaultValue;
            inp[pin.id] = formatGLSLLiteral(rawVal, pin.type);
          }
        }
        def.compileGLSL(outNode, inp, ctx);
      }

      const header = [];
      if (version === 300) header.push("#version 300 es");
      if (stageName === "fragment") header.push("precision highp float;");

      for (const [name, info] of attributes) {
        if (version === 300) {
          const loc = info.location >= 0 ? `layout(location = ${info.location}) ` : "";
          header.push(`${loc}in ${info.glslType} ${name};`);
        } else {
          header.push(`attribute ${info.glslType} ${name};`);
        }
      }

      for (const [name, glslType] of uniforms) {
        header.push(`uniform ${glslType} ${name};`);
      }

      for (const [name, info] of varyings) {
        if (version === 300) {
          header.push(`${info.dir} ${info.glslType} ${name};`);
        } else {
          header.push(`varying ${info.glslType} ${name};`);
        }
      }

      if (version === 300 && stageName === "fragment") {
        header.push("out vec4 fragColor;");
      }

      const source = [
        ...header,
        "",
        "void main() {",
        ...statements,
        "}"
      ].join("\n");

      return { source, uniforms: Object.fromEntries(uniforms), attributes: Object.fromEntries(attributes) };
    };

    const vertex = compileStage("vertex", "glsl.output.vertex");
    const fragment = compileStage("fragment", "glsl.output.fragment");

    return {
      vertexSource: vertex.source,
      fragmentSource: fragment.source,
      uniforms: { ...vertex.uniforms, ...fragment.uniforms },
      attributes: vertex.attributes
    };
  }

  /* =========================================================================
   * 3. Terrain AST Compiler (Terrain Graph Editor)
   * ========================================================================= */

  static compileTerrainAST(graph, defMap) {
    const flat = GraphCompiler.flatten(graph);
    const nodeMap = new Map(flat.nodes.map((n) => [n.id, n]));
    const inputWire = new Map();

    for (const l of flat.links) {
      inputWire.set(`${l.toNode}:${l.toPin}`, { nodeId: l.fromNode, pinId: l.fromPin });
    }

    const evalAST = (nodeId, visited = new Set()) => {
      if (visited.has(nodeId)) return null;
      visited.add(nodeId);

      const node = nodeMap.get(nodeId);
      const def = node ? defMap.get(node.typeId) : null;
      if (!node || !def || !def.buildAST) return null;

      const inp = {};
      for (const pin of node.inputs) {
        const wire = inputWire.get(`${node.id}:${pin.id}`);
        if (wire) {
          inp[pin.id] = evalAST(wire.nodeId, new Set(visited));
        } else {
          const defPin = def.inputs?.find((p) => p.id === pin.id);
          inp[pin.id] = pin.literal !== undefined ? pin.literal : defPin?.literal ?? defPin?.defaultValue;
        }
      }

      return def.buildAST(node, inp);
    };

    const rootNode = flat.nodes.find((n) => defMap.get(n.typeId)?.isOutput);
    return rootNode ? evalAST(rootNode.id) : null;
  }
}

export { GraphCompiler };
