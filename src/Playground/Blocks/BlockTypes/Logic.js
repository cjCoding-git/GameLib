import { PinTypes } from "./Types.js";

const sanitizeIdent = (raw, fallback = "myVar") => {
  const cleaned = String(raw || fallback).replace(/[^a-zA-Z0-9_$]/g, "");
  if (!cleaned || /^[0-9]/.test(cleaned)) return fallback;
  return cleaned;
};

const formatCaseLiteral = (val) => {
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  const str = String(val ?? "");
  if (str !== "" && !Number.isNaN(Number(str))) return String(Number(str));
  if (str === "true" || str === "false") return str;
  return JSON.stringify(str);
};

class LogicBlocks {
  constructor() {
    throw new GameLibCore.Error("Class LogicBlocks may not be constructed!");
  }

  // =========================================================================
  // CONSTANTS & VARIABLES
  // =========================================================================
  static CONST_NUMBER = {
    id: "logic.const.number",
    category: "Constants",
    label: "Number Constant",
    inputs: [
      { id: "value", label: "Value", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "value", label: "Number", type: PinTypes.NUMBER }],
    expr: (n) => `${Number(n.data.value ?? 0)}`
  };

  static CONST_STRING = {
    id: "logic.const.string",
    category: "Constants",
    label: "String Constant",
    inputs: [
      { id: "value", label: "Value", type: PinTypes.STRING, defaultValue: "" }
    ],
    outputs: [{ id: "value", label: "String", type: PinTypes.STRING }],
    expr: (n) => JSON.stringify(String(n.data.value ?? ""))
  };

  static CONST_BOOLEAN = {
    id: "logic.const.boolean",
    category: "Constants",
    label: "Boolean Constant",
    inputs: [
      { id: "value", label: "Value", type: PinTypes.BOOLEAN, defaultValue: false }
    ],
    outputs: [{ id: "value", label: "Boolean", type: PinTypes.BOOLEAN }],
    expr: (n) => `${Boolean(n.data.value)}`
  };

  static CONST_VEC2 = {
    id: "logic.const.vec2",
    category: "Constants",
    label: "Vec2 Constant",
    inputs: [
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "vec", label: "Vec2", type: PinTypes.VEC2 }],
    expr: (_n, inp) => `[${inp.x}, ${inp.y}]`
  };

  static CONST_VEC3 = {
    id: "logic.const.vec3",
    category: "Constants",
    label: "Vec3 Constant",
    inputs: [
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "z", label: "Z", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "vec", label: "Vec3", type: PinTypes.VEC3 }],
    expr: (_n, inp) => `[${inp.x}, ${inp.y}, ${inp.z}]`
  };

  static CONST_NULL = {
    id: "logic.const.null",
    category: "Constants",
    label: "Null",
    inputs: [],
    outputs: [{ id: "value", label: "Null", type: PinTypes.ANY }],
    expr: () => `null`
  };

  static VAR_DECLARE = {
    id: "logic.var.declare",
    category: "Variables",
    label: "Declare Variable (let)",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "score" },
      { id: "value", label: "Initial Value", type: PinTypes.ANY, defaultValue: 0 }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "value", label: "Value", type: PinTypes.ANY }
    ],
    compile: (n, inp, { vars }) => {
      const varName = sanitizeIdent(n.data.name, "myVar");
      return `let ${varName} = ${inp.value};\nconst ${vars.value} = ${varName};`;
    }
  };

  static VAR_SET = {
    id: "logic.var.set",
    category: "Variables",
    label: "Set Variable",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "score" },
      { id: "value", label: "Value", type: PinTypes.ANY }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "value", label: "Value", type: PinTypes.ANY }
    ],
    compile: (n, inp, { vars }) => {
      const varName = sanitizeIdent(n.data.name, "myVar");
      return `${varName} = ${inp.value};\nconst ${vars.value} = ${varName};`;
    }
  };

  static VAR_GET = {
    id: "logic.var.get",
    category: "Variables",
    label: "Get Variable",
    inputs: [
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "score" }
    ],
    outputs: [{ id: "value", label: "Value", type: PinTypes.ANY }],
    expr: (n) => sanitizeIdent(n.data.name, "myVar")
  };

  // =========================================================================
  // CONTROL FLOW (if, else, switch, loops, sequence)
  // =========================================================================
  static IF = {
    id: "logic.flow.if",
    category: "Control Flow",
    label: "If",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "condition", label: "Condition", type: PinTypes.BOOLEAN, defaultValue: true }
    ],
    outputs: [
      { id: "thenExec", label: "Then", type: PinTypes.EXEC },
      { id: "nextExec", label: "After", type: PinTypes.EXEC }
    ],
    compile: (_n, inp, { body }) =>
      `if (${inp.condition}) {\n${body("thenExec")}\n}`
  };

  static IF_ELSE = {
    id: "logic.flow.ifElse",
    category: "Control Flow",
    label: "If / Else",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "condition", label: "Condition", type: PinTypes.BOOLEAN, defaultValue: true }
    ],
    outputs: [
      { id: "trueExec", label: "If True", type: PinTypes.EXEC },
      { id: "falseExec", label: "Else", type: PinTypes.EXEC },
      { id: "nextExec", label: "After", type: PinTypes.EXEC }
    ],
    compile: (_n, inp, { body }) =>
      `if (${inp.condition}) {\n${body("trueExec")}\n} else {\n${body("falseExec")}\n}`
  };

  static SWITCH = {
    id: "logic.flow.switch",
    category: "Control Flow",
    label: "Switch",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "value", label: "Value", type: PinTypes.ANY },
      { id: "cases", label: "Cases", type: PinTypes.ARRAY, defaultValue: ["caseA", "caseB"] }
    ],
    outputs: [
      { id: "case_0", label: "Case 0", type: PinTypes.EXEC },
      { id: "case_1", label: "Case 1", type: PinTypes.EXEC },
      { id: "defaultExec", label: "Default", type: PinTypes.EXEC },
      { id: "nextExec", label: "After", type: PinTypes.EXEC }
    ],
    compile: (n, inp, { body }) => {
      const cases = Array.isArray(n.data.cases) ? n.data.cases : ["caseA", "caseB"];
      const branches = cases.map((c, idx) => {
        const lit = formatCaseLiteral(c);
        const branchCode = body(`case_${idx}`);
        return `  case ${lit}: {\n${branchCode}\n    break;\n  }`;
      });
      const defaultCode = body("defaultExec");
      branches.push(`  default: {\n${defaultCode}\n    break;\n  }`);
      return `switch (${inp.value}) {\n${branches.join("\n")}\n}`;
    }
  };

  static FOR_LOOP = {
    id: "logic.flow.for",
    category: "Control Flow",
    label: "For Loop",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "start", label: "Start", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "end", label: "End (Exclusive)", type: PinTypes.NUMBER, defaultValue: 10 },
      { id: "step", label: "Step", type: PinTypes.NUMBER, defaultValue: 1 }
    ],
    outputs: [
      { id: "loopExec", label: "Loop Body", type: PinTypes.EXEC },
      { id: "index", label: "Index", type: PinTypes.NUMBER },
      { id: "completedExec", label: "Completed", type: PinTypes.EXEC }
    ],
    compile: (_n, inp, { body, vars }) => {
      const idx = vars.index;
      return `for (let ${idx} = ${inp.start}; ${idx} < ${inp.end}; ${idx} += ${inp.step}) {\n${body("loopExec")}\n}`;
    }
  };

  static WHILE_LOOP = {
    id: "logic.flow.while",
    category: "Control Flow",
    label: "While Loop",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "condition", label: "Condition", type: PinTypes.BOOLEAN, defaultValue: false }
    ],
    outputs: [
      { id: "loopExec", label: "Loop Body", type: PinTypes.EXEC },
      { id: "completedExec", label: "Completed", type: PinTypes.EXEC }
    ],
    compile: (_n, inp, { body }) =>
      `while (${inp.condition}) {\n${body("loopExec")}\n}`
  };

  static SEQUENCE = {
    id: "logic.flow.sequence",
    category: "Control Flow",
    label: "Sequence",
    inputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    outputs: [
      { id: "then0", label: "Then 0", type: PinTypes.EXEC },
      { id: "then1", label: "Then 1", type: PinTypes.EXEC },
      { id: "then2", label: "Then 2", type: PinTypes.EXEC }
    ],
    compile: (_n, _inp, { body }) =>
      [body("then0"), body("then1"), body("then2")].filter(Boolean).join("\n")
  };

  // =========================================================================
  // ARITHMETIC (add, subtract, multiply, divide, modulo, math)
  // =========================================================================
  static ADD = {
    id: "logic.math.add",
    category: "Math",
    label: "Add (+)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.ANY, defaultValue: 0 },
      { id: "b", label: "B", type: PinTypes.ANY, defaultValue: 0 }
    ],
    outputs: [{ id: "result", label: "A + B", type: PinTypes.ANY }],
    expr: (_n, inp) => `(${inp.a} + ${inp.b})`
  };

  static SUBTRACT = {
    id: "logic.math.subtract",
    category: "Math",
    label: "Subtract (-)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "b", label: "B", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "result", label: "A - B", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} - ${inp.b})`
  };

  static MULTIPLY = {
    id: "logic.math.multiply",
    category: "Math",
    label: "Multiply (*)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "b", label: "B", type: PinTypes.NUMBER, defaultValue: 1 }
    ],
    outputs: [{ id: "result", label: "A * B", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} * ${inp.b})`
  };

  static DIVIDE = {
    id: "logic.math.divide",
    category: "Math",
    label: "Divide (/)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "b", label: "B", type: PinTypes.NUMBER, defaultValue: 1 }
    ],
    outputs: [{ id: "result", label: "A / B", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} / ${inp.b})`
  };

  static MODULO = {
    id: "logic.math.modulo",
    category: "Math",
    label: "Modulo (%)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, defaultValue: 10 },
      { id: "b", label: "B", type: PinTypes.NUMBER, defaultValue: 3 }
    ],
    outputs: [{ id: "result", label: "A % B", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} % ${inp.b})`
  };

  static NEGATE = {
    id: "logic.math.negate",
    category: "Math",
    label: "Negate (-X)",
    inputs: [
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "result", label: "-X", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(-(${inp.x}))`
  };

  static MATH_UNARY = {
    id: "logic.math.unary",
    category: "Math",
    label: "Math Function",
    inputs: [
      { id: "fn", label: "Function", type: PinTypes.STRING, defaultValue: "abs", options: ["abs", "floor", "ceil", "round", "sqrt", "sin", "cos", "tan", "sign"] },
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.NUMBER }],
    expr: (n, inp) => `Math.${n.data.fn || "abs"}(${inp.x})`
  };

  static CLAMP = {
    id: "logic.math.clamp",
    category: "Math",
    label: "Clamp",
    inputs: [
      { id: "value", label: "Value", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "min", label: "Min", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "max", label: "Max", type: PinTypes.NUMBER, defaultValue: 1 }
    ],
    outputs: [{ id: "result", label: "Clamped", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `Math.min(Math.max(${inp.value}, ${inp.min}), ${inp.max})`
  };

  static LERP = {
    id: "logic.math.lerp",
    category: "Math",
    label: "Lerp (Linear Interpolate)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "b", label: "B", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "t", label: "Alpha (t)", type: PinTypes.NUMBER, defaultValue: 0.5 }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} + (${inp.b} - ${inp.a}) * ${inp.t})`
  };

  // =========================================================================
  // COMPARISON & BOOLEAN LOGIC
  // =========================================================================
  static COMPARE = {
    id: "logic.bool.compare",
    category: "Comparison & Logic",
    label: "Compare (===, <, >...)",
    inputs: [
      { id: "op", label: "Operator", type: PinTypes.STRING, defaultValue: "===", options: ["===", "!==", "<", "<=", ">", ">="] },
      { id: "a", label: "A", type: PinTypes.ANY, defaultValue: 0 },
      { id: "b", label: "B", type: PinTypes.ANY, defaultValue: 0 }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.BOOLEAN }],
    expr: (n, inp) => `(${inp.a} ${n.data.op || "==="} ${inp.b})`
  };

  static AND = {
    id: "logic.bool.and",
    category: "Comparison & Logic",
    label: "AND (&&)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.BOOLEAN, defaultValue: false },
      { id: "b", label: "B", type: PinTypes.BOOLEAN, defaultValue: false }
    ],
    outputs: [{ id: "result", label: "A && B", type: PinTypes.BOOLEAN }],
    expr: (_n, inp) => `(${inp.a} && ${inp.b})`
  };

  static OR = {
    id: "logic.bool.or",
    category: "Comparison & Logic",
    label: "OR (||)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.BOOLEAN, defaultValue: false },
      { id: "b", label: "B", type: PinTypes.BOOLEAN, defaultValue: false }
    ],
    outputs: [{ id: "result", label: "A || B", type: PinTypes.BOOLEAN }],
    expr: (_n, inp) => `(${inp.a} || ${inp.b})`
  };

  static NOT = {
    id: "logic.bool.not",
    category: "Comparison & Logic",
    label: "NOT (!)",
    inputs: [
      { id: "value", label: "Value", type: PinTypes.BOOLEAN, defaultValue: false }
    ],
    outputs: [{ id: "result", label: "!Value", type: PinTypes.BOOLEAN }],
    expr: (_n, inp) => `(!${inp.value})`
  };

  static SELECT = {
    id: "logic.bool.select",
    category: "Comparison & Logic",
    label: "Select / Ternary (? :)",
    inputs: [
      { id: "condition", label: "Condition", type: PinTypes.BOOLEAN, defaultValue: true },
      { id: "trueVal", label: "If True", type: PinTypes.ANY },
      { id: "falseVal", label: "If False", type: PinTypes.ANY }
    ],
    outputs: [{ id: "result", label: "Selected", type: PinTypes.ANY }],
    expr: (_n, inp) => `(${inp.condition} ? ${inp.trueVal} : ${inp.falseVal})`
  };

  // =========================================================================
  // DEBUG
  // =========================================================================
  static CONSOLE_LOG = {
    id: "logic.debug.log",
    category: "Debug",
    label: "Console Log",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "label", label: "Label", type: PinTypes.STRING, defaultValue: "Debug:" },
      { id: "value", label: "Value", type: PinTypes.ANY, defaultValue: "" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `console.log(${inp.label}, ${inp.value});`
  };

  static getAll() {
    return Object.values(LogicBlocks).filter((v) => v && typeof v === "object" && v.id);
  }
}

export { LogicBlocks };
