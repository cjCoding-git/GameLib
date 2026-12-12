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

  // --- Constants & Variables ---
  static CONST_NUMBER = {
    typeId: "logic.const.number",
    category: "Constants",
    title: "Number Constant",
    inputs: [{ id: "value", label: "Val", type: PinTypes.NUMBER, literal: 0, editable: true }],
    outputs: [{ id: "value", label: "Number", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `${Number(inp.value ?? 0)}`
  };

  static CONST_STRING = {
    typeId: "logic.const.string",
    category: "Constants",
    title: "String Constant",
    inputs: [{ id: "value", label: "Val", type: PinTypes.STRING, literal: "", editable: true }],
    outputs: [{ id: "value", label: "String", type: PinTypes.STRING }],
    expr: (_n, inp) => JSON.stringify(String(inp.value ?? ""))
  };

  static CONST_BOOLEAN = {
    typeId: "logic.const.boolean",
    category: "Constants",
    title: "Boolean Constant",
    inputs: [{ id: "value", label: "Val", type: PinTypes.BOOLEAN, literal: false, editable: true }],
    outputs: [{ id: "value", label: "Boolean", type: PinTypes.BOOLEAN }],
    expr: (_n, inp) => `${Boolean(inp.value)}`
  };

  static CONST_VEC2 = {
    typeId: "logic.const.vec2",
    category: "Constants",
    title: "Vec2 Constant",
    inputs: [
      { id: "x", label: "X", type: PinTypes.NUMBER, literal: 0, editable: true },
      { id: "y", label: "Y", type: PinTypes.NUMBER, literal: 0, editable: true }
    ],
    outputs: [{ id: "vec", label: "Vec2", type: PinTypes.VEC2 }],
    expr: (_n, inp) => `[${inp.x}, ${inp.y}]`
  };

  static CONST_VEC3 = {
    typeId: "logic.const.vec3",
    category: "Constants",
    title: "Vec3 Constant",
    inputs: [
      { id: "x", label: "X", type: PinTypes.NUMBER, literal: 0, editable: true },
      { id: "y", label: "Y", type: PinTypes.NUMBER, literal: 0, editable: true },
      { id: "z", label: "Z", type: PinTypes.NUMBER, literal: 0, editable: true }
    ],
    outputs: [{ id: "vec", label: "Vec3", type: PinTypes.VEC3 }],
    expr: (_n, inp) => `[${inp.x}, ${inp.y}, ${inp.z}]`
  };

  static CONST_NULL = {
    typeId: "logic.const.null",
    category: "Constants",
    title: "Null",
    inputs: [],
    outputs: [{ id: "value", label: "Null", type: PinTypes.ANY }],
    expr: () => `null`
  };

  static VAR_DECLARE = {
    typeId: "logic.var.declare",
    category: "Variables",
    title: "Declare Variable (let)",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "name", label: "Name", type: PinTypes.STRING, literal: "score", editable: true },
      { id: "value", label: "Init", type: PinTypes.ANY, literal: 0, editable: true }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "value", label: "Value", type: PinTypes.ANY }
    ],
    compile: (n, inp, { vars }) => {
      const varName = sanitizeIdent(n.getInput("name")?.literal ?? n.data.name, "myVar");
      return `let ${varName} = ${inp.value};\nconst ${vars.value} = ${varName};`;
    }
  };

  static VAR_SET = {
    typeId: "logic.var.set",
    category: "Variables",
    title: "Set Variable",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "name", label: "Name", type: PinTypes.STRING, literal: "score", editable: true },
      { id: "value", label: "Value", type: PinTypes.ANY }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "value", label: "Value", type: PinTypes.ANY }
    ],
    compile: (n, inp, { vars }) => {
      const varName = sanitizeIdent(n.getInput("name")?.literal ?? n.data.name, "myVar");
      return `${varName} = ${inp.value};\nconst ${vars.value} = ${varName};`;
    }
  };

  static VAR_GET = {
    typeId: "logic.var.get",
    category: "Variables",
    title: "Get Variable",
    inputs: [{ id: "name", label: "Name", type: PinTypes.STRING, literal: "score", editable: true }],
    outputs: [{ id: "value", label: "Value", type: PinTypes.ANY }],
    expr: (n) => sanitizeIdent(n.getInput("name")?.literal ?? n.data.name, "myVar")
  };

  // --- Control Flow ---
  static IF = {
    typeId: "logic.flow.if",
    category: "Control Flow",
    title: "If",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "condition", label: "Cond", type: PinTypes.BOOLEAN }
    ],
    outputs: [
      { id: "thenExec", label: "Then", type: PinTypes.EXEC },
      { id: "nextExec", label: "After", type: PinTypes.EXEC }
    ],
    compile: (_n, inp, { body }) => `if (${inp.condition}) {\n${body("thenExec")}\n}`
  };

  static IF_ELSE = {
    typeId: "logic.flow.ifElse",
    category: "Control Flow",
    title: "If / Else",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "condition", label: "Cond", type: PinTypes.BOOLEAN }
    ],
    outputs: [
      { id: "trueExec", label: "True", type: PinTypes.EXEC },
      { id: "falseExec", label: "Else", type: PinTypes.EXEC },
      { id: "nextExec", label: "After", type: PinTypes.EXEC }
    ],
    compile: (_n, inp, { body }) =>
      `if (${inp.condition}) {\n${body("trueExec")}\n} else {\n${body("falseExec")}\n}`
  };

  static SWITCH = {
    typeId: "logic.flow.switch",
    category: "Control Flow",
    title: "Switch",
    data: { cases: ["caseA", "caseB"] },
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "value", label: "Value", type: PinTypes.ANY }
    ],
    outputs: [
      { id: "case_0", label: "Case 0", type: PinTypes.EXEC },
      { id: "case_1", label: "Case 1", type: PinTypes.EXEC },
      { id: "defaultExec", label: "Default", type: PinTypes.EXEC },
      { id: "nextExec", label: "After", type: PinTypes.EXEC }
    ],
    compile: (n, inp, { body }) => {
      const cases = Array.isArray(n.data.cases) ? n.data.cases : ["caseA", "caseB"];
      const branches = cases.map((c, idx) =>
        `  case ${formatCaseLiteral(c)}: {\n${body(`case_${idx}`)}\n    break;\n  }`
      );
      branches.push(`  default: {\n${body("defaultExec")}\n    break;\n  }`);
      return `switch (${inp.value}) {\n${branches.join("\n")}\n}`;
    }
  };

  static FOR_LOOP = {
    typeId: "logic.flow.for",
    category: "Control Flow",
    title: "For Loop",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "start", label: "Start", type: PinTypes.NUMBER, literal: 0, editable: true },
      { id: "end", label: "End", type: PinTypes.NUMBER, literal: 10, editable: true },
      { id: "step", label: "Step", type: PinTypes.NUMBER, literal: 1, editable: true }
    ],
    outputs: [
      { id: "loopExec", label: "Loop", type: PinTypes.EXEC },
      { id: "index", label: "Index", type: PinTypes.NUMBER },
      { id: "completedExec", label: "Done", type: PinTypes.EXEC }
    ],
    compile: (_n, inp, { body, vars }) =>
      `for (let ${vars.index} = ${inp.start}; ${vars.index} < ${inp.end}; ${vars.index} += ${inp.step}) {\n${body("loopExec")}\n}`
  };

  static WHILE_LOOP = {
    typeId: "logic.flow.while",
    category: "Control Flow",
    title: "While Loop",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "condition", label: "Cond", type: PinTypes.BOOLEAN }
    ],
    outputs: [
      { id: "loopExec", label: "Loop", type: PinTypes.EXEC },
      { id: "completedExec", label: "Done", type: PinTypes.EXEC }
    ],
    compile: (_n, inp, { body }) => `while (${inp.condition}) {\n${body("loopExec")}\n}`
  };

  static SEQUENCE = {
    typeId: "logic.flow.sequence",
    category: "Control Flow",
    title: "Sequence",
    inputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    outputs: [
      { id: "then0", label: "Then 0", type: PinTypes.EXEC },
      { id: "then1", label: "Then 1", type: PinTypes.EXEC },
      { id: "then2", label: "Then 2", type: PinTypes.EXEC }
    ],
    compile: (_n, _inp, { body }) =>
      [body("then0"), body("then1"), body("then2")].filter(Boolean).join("\n")
  };

  // --- Math ---
  static ADD = {
    typeId: "logic.math.add",
    category: "Math",
    title: "Add (+)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, literal: 0, editable: true },
      { id: "b", label: "B", type: PinTypes.NUMBER, literal: 0, editable: true }
    ],
    outputs: [{ id: "result", label: "A + B", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} + ${inp.b})`
  };

  static SUBTRACT = {
    typeId: "logic.math.subtract",
    category: "Math",
    title: "Subtract (-)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, literal: 0, editable: true },
      { id: "b", label: "B", type: PinTypes.NUMBER, literal: 0, editable: true }
    ],
    outputs: [{ id: "result", label: "A - B", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} - ${inp.b})`
  };

  static MULTIPLY = {
    typeId: "logic.math.multiply",
    category: "Math",
    title: "Multiply (*)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, literal: 1, editable: true },
      { id: "b", label: "B", type: PinTypes.NUMBER, literal: 1, editable: true }
    ],
    outputs: [{ id: "result", label: "A * B", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} * ${inp.b})`
  };

  static DIVIDE = {
    typeId: "logic.math.divide",
    category: "Math",
    title: "Divide (/)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, literal: 1, editable: true },
      { id: "b", label: "B", type: PinTypes.NUMBER, literal: 1, editable: true }
    ],
    outputs: [{ id: "result", label: "A / B", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} / ${inp.b})`
  };

  static MODULO = {
    typeId: "logic.math.modulo",
    category: "Math",
    title: "Modulo (%)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, literal: 10, editable: true },
      { id: "b", label: "B", type: PinTypes.NUMBER, literal: 3, editable: true }
    ],
    outputs: [{ id: "result", label: "A % B", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} % ${inp.b})`
  };

  static CLAMP = {
    typeId: "logic.math.clamp",
    category: "Math",
    title: "Clamp",
    inputs: [
      { id: "value", label: "Val", type: PinTypes.NUMBER, literal: 0, editable: true },
      { id: "min", label: "Min", type: PinTypes.NUMBER, literal: 0, editable: true },
      { id: "max", label: "Max", type: PinTypes.NUMBER, literal: 1, editable: true }
    ],
    outputs: [{ id: "result", label: "Out", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `Math.min(Math.max(${inp.value}, ${inp.min}), ${inp.max})`
  };

  static LERP = {
    typeId: "logic.math.lerp",
    category: "Math",
    title: "Lerp",
    inputs: [
      { id: "a", label: "A", type: PinTypes.NUMBER, literal: 0, editable: true },
      { id: "b", label: "B", type: PinTypes.NUMBER, literal: 1, editable: true },
      { id: "t", label: "T", type: PinTypes.NUMBER, literal: 0.5, editable: true }
    ],
    outputs: [{ id: "result", label: "Out", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `(${inp.a} + (${inp.b} - ${inp.a}) * ${inp.t})`
  };

  // --- Comparison & Logic ---
  static COMPARE = {
    typeId: "logic.bool.compare",
    category: "Comparison & Logic",
    title: "Compare",
    inputs: [
      { id: "op", label: "Op", type: PinTypes.STRING, literal: "===", editable: true },
      { id: "a", label: "A", type: PinTypes.ANY, literal: 0, editable: true },
      { id: "b", label: "B", type: PinTypes.ANY, literal: 0, editable: true }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.BOOLEAN }],
    expr: (n, inp) => `(${inp.a} ${n.getInput("op")?.literal || "==="} ${inp.b})`
  };

  static AND = {
    typeId: "logic.bool.and",
    category: "Comparison & Logic",
    title: "AND (&&)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.BOOLEAN },
      { id: "b", label: "B", type: PinTypes.BOOLEAN }
    ],
    outputs: [{ id: "result", label: "Out", type: PinTypes.BOOLEAN }],
    expr: (_n, inp) => `(${inp.a} && ${inp.b})`
  };

  static OR = {
    typeId: "logic.bool.or",
    category: "Comparison & Logic",
    title: "OR (||)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.BOOLEAN },
      { id: "b", label: "B", type: PinTypes.BOOLEAN }
    ],
    outputs: [{ id: "result", label: "Out", type: PinTypes.BOOLEAN }],
    expr: (_n, inp) => `(${inp.a} || ${inp.b})`
  };

  static NOT = {
    typeId: "logic.bool.not",
    category: "Comparison & Logic",
    title: "NOT (!)",
    inputs: [{ id: "value", label: "In", type: PinTypes.BOOLEAN }],
    outputs: [{ id: "result", label: "Out", type: PinTypes.BOOLEAN }],
    expr: (_n, inp) => `(!${inp.value})`
  };

  static SELECT = {
    typeId: "logic.bool.select",
    category: "Comparison & Logic",
    title: "Select (? :)",
    inputs: [
      { id: "condition", label: "Cond", type: PinTypes.BOOLEAN },
      { id: "trueVal", label: "True", type: PinTypes.ANY },
      { id: "falseVal", label: "False", type: PinTypes.ANY }
    ],
    outputs: [{ id: "result", label: "Out", type: PinTypes.ANY }],
    expr: (_n, inp) => `(${inp.condition} ? ${inp.trueVal} : ${inp.falseVal})`
  };

  static CONSOLE_LOG = {
    typeId: "logic.debug.log",
    category: "Debug",
    title: "Console Log",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "label", label: "Tag", type: PinTypes.STRING, literal: "Debug:", editable: true },
      { id: "value", label: "Val", type: PinTypes.ANY }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `console.log(${inp.label}, ${inp.value});`
  };

  static getAll() {
    return Object.values(LogicBlocks).filter((v) => v && typeof v === "object" && v.typeId);
  }
}

export { LogicBlocks };
