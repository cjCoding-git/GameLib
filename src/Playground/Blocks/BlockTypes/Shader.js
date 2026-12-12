import { PinTypes } from "./Types.js";

class ShaderBlocks {
  constructor() {
    throw new GameLibCore.Error("Class ShaderBlocks may not be constructed!");
  }

  // --- Stage Master Outputs ---
  static VERTEX_OUTPUT = {
    id: "glsl.output.vertex",
    category: "GLSL Outputs",
    stage: "vertex",
    label: "Vertex Output (gl_Position)",
    isOutput: true,
    inputs: [
      { id: "position", label: "Clip Position (vec4)", type: PinTypes.GLSL_VEC4, defaultValue: [0, 0, 0, 1] },
      { id: "pointSize", label: "Point Size (float)", type: PinTypes.GLSL_FLOAT, defaultValue: 1.0 }
    ],
    outputs: [],
    compileGLSL: (_n, inp, ctx) => {
      ctx.emitStatement(`gl_Position = ${inp.position};`);
      if (inp.pointSize !== "1.0") {
        ctx.emitStatement(`gl_PointSize = ${inp.pointSize};`);
      }
    }
  };

  static FRAGMENT_OUTPUT = {
    id: "glsl.output.fragment",
    category: "GLSL Outputs",
    stage: "fragment",
    label: "Fragment Output (FragColor)",
    isOutput: true,
    inputs: [
      { id: "color", label: "Color (vec4)", type: PinTypes.GLSL_VEC4, defaultValue: [1, 1, 1, 1] },
      { id: "alphaCutoff", label: "Alpha Cutoff (0 = off)", type: PinTypes.GLSL_FLOAT, defaultValue: 0.0 }
    ],
    outputs: [],
    compileGLSL: (_n, inp, ctx) => {
      ctx.emitStatement(`vec4 _outColor = ${inp.color};`);
      if (inp.alphaCutoff !== "0.0") {
        ctx.emitStatement(`if (_outColor.a < ${inp.alphaCutoff}) discard;`);
      }
      ctx.emitStatement(
        ctx.version === 300 ? `fragColor = _outColor;` : `gl_FragColor = _outColor;`
      );
    }
  };

  // --- Declarations: Attributes, Uniforms, Varyings ---
  static ATTRIBUTE = {
    id: "glsl.decl.attribute",
    category: "GLSL Inputs & Uniforms",
    stage: "vertex",
    label: "Vertex Attribute",
    inputs: [
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "a_position" },
      { id: "glslType", label: "GLSL Type", type: PinTypes.STRING, defaultValue: "vec3", options: ["float", "vec2", "vec3", "vec4"] },
      { id: "location", label: "Location", type: PinTypes.NUMBER, defaultValue: -1 }
    ],
    outputs: [{ id: "value", label: "Value", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (n, _inp, ctx) => {
      const name = n.data.name || "a_position";
      const glslType = n.data.glslType || "vec3";
      ctx.declareAttribute(name, glslType, n.data.location);
      return name;
    }
  };

  static UNIFORM = {
    id: "glsl.decl.uniform",
    category: "GLSL Inputs & Uniforms",
    stage: "both",
    label: "Uniform",
    inputs: [
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "u_time" },
      { id: "glslType", label: "GLSL Type", type: PinTypes.STRING, defaultValue: "float", options: ["float", "int", "bool", "vec2", "vec3", "vec4", "mat3", "mat4", "sampler2D"] }
    ],
    outputs: [{ id: "value", label: "Value", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (n, _inp, ctx) => {
      const name = n.data.name || "u_time";
      const glslType = n.data.glslType || "float";
      ctx.declareUniform(name, glslType);
      return name;
    }
  };

  static VARYING_OUT = {
    id: "glsl.decl.varyingOut",
    category: "GLSL Inputs & Uniforms",
    stage: "vertex",
    label: "Varying Out (Vertex -> Frag)",
    isOutput: true,
    inputs: [
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "v_uv" },
      { id: "glslType", label: "GLSL Type", type: PinTypes.STRING, defaultValue: "vec2", options: ["float", "vec2", "vec3", "vec4"] },
      { id: "value", label: "Value", type: PinTypes.GLSL_ANY_GEN }
    ],
    outputs: [],
    compileGLSL: (n, inp, ctx) => {
      const name = n.data.name || "v_uv";
      const glslType = n.data.glslType || "vec2";
      ctx.declareVarying(name, glslType, "out");
      ctx.emitStatement(`${name} = ${inp.value};`);
    }
  };

  static VARYING_IN = {
    id: "glsl.decl.varyingIn",
    category: "GLSL Inputs & Uniforms",
    stage: "fragment",
    label: "Varying In (From Vertex)",
    inputs: [
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "v_uv" },
      { id: "glslType", label: "GLSL Type", type: PinTypes.STRING, defaultValue: "vec2", options: ["float", "vec2", "vec3", "vec4"] }
    ],
    outputs: [{ id: "value", label: "Value", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (n, _inp, ctx) => {
      const name = n.data.name || "v_uv";
      const glslType = n.data.glslType || "vec2";
      ctx.declareVarying(name, glslType, "in");
      return name;
    }
  };

  // --- Built-in Variables ---
  static GL_FRAG_COORD = {
    id: "glsl.builtin.fragCoord",
    category: "GLSL Built-ins",
    stage: "fragment",
    label: "gl_FragCoord",
    inputs: [],
    outputs: [{ id: "coord", label: "vec4", type: PinTypes.GLSL_VEC4 }],
    exprGLSL: () => `gl_FragCoord`
  };

  static GL_FRONT_FACING = {
    id: "glsl.builtin.frontFacing",
    category: "GLSL Built-ins",
    stage: "fragment",
    label: "gl_FrontFacing",
    inputs: [],
    outputs: [{ id: "front", label: "bool", type: PinTypes.GLSL_BOOL }],
    exprGLSL: () => `gl_FrontFacing`
  };

  static GL_POINT_COORD = {
    id: "glsl.builtin.pointCoord",
    category: "GLSL Built-ins",
    stage: "fragment",
    label: "gl_PointCoord",
    inputs: [],
    outputs: [{ id: "uv", label: "vec2", type: PinTypes.GLSL_VEC2 }],
    exprGLSL: () => `gl_PointCoord`
  };

  // --- Vector Constructors, Swizzles & Splitting ---
  static MAKE_VEC2 = {
    id: "glsl.vec.make2",
    category: "GLSL Vectors",
    stage: "both",
    label: "vec2(x, y)",
    inputs: [
      { id: "x", label: "X", type: PinTypes.GLSL_FLOAT, defaultValue: 0.0 },
      { id: "y", label: "Y", type: PinTypes.GLSL_FLOAT, defaultValue: 0.0 }
    ],
    outputs: [{ id: "vec", label: "vec2", type: PinTypes.GLSL_VEC2 }],
    exprGLSL: (_n, inp) => `vec2(${inp.x}, ${inp.y})`
  };

  static MAKE_VEC3 = {
    id: "glsl.vec.make3",
    category: "GLSL Vectors",
    stage: "both",
    label: "vec3(x, y, z)",
    inputs: [
      { id: "x", label: "X", type: PinTypes.GLSL_FLOAT, defaultValue: 0.0 },
      { id: "y", label: "Y", type: PinTypes.GLSL_FLOAT, defaultValue: 0.0 },
      { id: "z", label: "Z", type: PinTypes.GLSL_FLOAT, defaultValue: 0.0 }
    ],
    outputs: [{ id: "vec", label: "vec3", type: PinTypes.GLSL_VEC3 }],
    exprGLSL: (_n, inp) => `vec3(${inp.x}, ${inp.y}, ${inp.z})`
  };

  static MAKE_VEC4 = {
    id: "glsl.vec.make4",
    category: "GLSL Vectors",
    stage: "both",
    label: "vec4(xyz, w)",
    inputs: [
      { id: "xyz", label: "XYZ (vec3)", type: PinTypes.GLSL_VEC3, defaultValue: [0.0, 0.0, 0.0] },
      { id: "w", label: "W (float)", type: PinTypes.GLSL_FLOAT, defaultValue: 1.0 }
    ],
    outputs: [{ id: "vec", label: "vec4", type: PinTypes.GLSL_VEC4 }],
    exprGLSL: (_n, inp) => `vec4(${inp.xyz}, ${inp.w})`
  };

  static SPLIT_VEC4 = {
    id: "glsl.vec.split4",
    category: "GLSL Vectors",
    stage: "both",
    label: "Split vec4",
    inputs: [{ id: "vec", label: "vec4", type: PinTypes.GLSL_VEC4, defaultValue: [0, 0, 0, 1] }],
    outputs: [
      { id: "xyz", label: "xyz", type: PinTypes.GLSL_VEC3 },
      { id: "xy", label: "xy", type: PinTypes.GLSL_VEC2 },
      { id: "x", label: "x / r", type: PinTypes.GLSL_FLOAT },
      { id: "y", label: "y / g", type: PinTypes.GLSL_FLOAT },
      { id: "z", label: "z / b", type: PinTypes.GLSL_FLOAT },
      { id: "w", label: "w / a", type: PinTypes.GLSL_FLOAT }
    ],
    exprGLSL: (_n, inp, _ctx, pinId) => `(${inp.vec}).${pinId}`
  };

  static SWIZZLE = {
    id: "glsl.vec.swizzle",
    category: "GLSL Vectors",
    stage: "both",
    label: "Swizzle (.xyz / .rg)",
    inputs: [
      { id: "vec", label: "Vector", type: PinTypes.GLSL_ANY_GEN },
      { id: "mask", label: "Components", type: PinTypes.STRING, defaultValue: "xyz" }
    ],
    outputs: [{ id: "out", label: "Swizzled", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (n, inp) => {
      const mask = String(n.data.mask || "xyz").replace(/[^xyzwrgba]/g, "") || "x";
      return `(${inp.vec}).${mask}`;
    }
  };

  // --- Matrix Multiplication ---
  static MAT4_MUL_VEC4 = {
    id: "glsl.mat.mulVec4",
    category: "GLSL Math",
    stage: "both",
    label: "mat4 * vec4",
    inputs: [
      { id: "mat", label: "Matrix (mat4)", type: PinTypes.GLSL_MAT4 },
      { id: "vec", label: "Vector (vec4)", type: PinTypes.GLSL_VEC4, defaultValue: [0, 0, 0, 1] }
    ],
    outputs: [{ id: "out", label: "vec4", type: PinTypes.GLSL_VEC4 }],
    exprGLSL: (_n, inp) => `(${inp.mat} * ${inp.vec})`
  };

  // --- GLSL Arithmetic & Built-in Functions ---
  static ARITHMETIC = {
    id: "glsl.math.op",
    category: "GLSL Math",
    stage: "both",
    label: "Math (+, -, *, /)",
    inputs: [
      { id: "op", label: "Op", type: PinTypes.STRING, defaultValue: "*", options: ["+", "-", "*", "/"] },
      { id: "a", label: "A", type: PinTypes.GLSL_ANY_GEN, defaultValue: 1.0 },
      { id: "b", label: "B", type: PinTypes.GLSL_ANY_GEN, defaultValue: 1.0 }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (n, inp) => `(${inp.a} ${n.data.op || "*"} ${inp.b})`
  };

  static UNARY_FUNC = {
    id: "glsl.math.unary",
    category: "GLSL Math",
    stage: "both",
    label: "GLSL Function (sin, cos, fract...)",
    inputs: [
      { id: "fn", label: "Function", type: PinTypes.STRING, defaultValue: "sin", options: ["sin", "cos", "tan", "abs", "floor", "ceil", "fract", "sqrt", "exp", "log", "normalize", "length"] },
      { id: "x", label: "X", type: PinTypes.GLSL_ANY_GEN, defaultValue: 0.0 }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (n, inp) => `${n.data.fn || "sin"}(${inp.x})`
  };

  static BINARY_FUNC = {
    id: "glsl.math.binary",
    category: "GLSL Math",
    stage: "both",
    label: "GLSL 2-Arg (dot, cross, pow, step...)",
    inputs: [
      { id: "fn", label: "Function", type: PinTypes.STRING, defaultValue: "dot", options: ["dot", "cross", "distance", "reflect", "pow", "min", "max", "mod", "step"] },
      { id: "a", label: "A", type: PinTypes.GLSL_ANY_GEN, defaultValue: 0.0 },
      { id: "b", label: "B", type: PinTypes.GLSL_ANY_GEN, defaultValue: 1.0 }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (n, inp) => `${n.data.fn || "dot"}(${inp.a}, ${inp.b})`
  };

  static MIX = {
    id: "glsl.math.mix",
    category: "GLSL Math",
    stage: "both",
    label: "mix(a, b, t)",
    inputs: [
      { id: "a", label: "A", type: PinTypes.GLSL_ANY_GEN, defaultValue: 0.0 },
      { id: "b", label: "B", type: PinTypes.GLSL_ANY_GEN, defaultValue: 1.0 },
      { id: "t", label: "Alpha (t)", type: PinTypes.GLSL_ANY_GEN, defaultValue: 0.5 }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (_n, inp) => `mix(${inp.a}, ${inp.b}, ${inp.t})`
  };

  static SMOOTHSTEP = {
    id: "glsl.math.smoothstep",
    category: "GLSL Math",
    stage: "both",
    label: "smoothstep(edge0, edge1, x)",
    inputs: [
      { id: "edge0", label: "Edge 0", type: PinTypes.GLSL_ANY_GEN, defaultValue: 0.0 },
      { id: "edge1", label: "Edge 1", type: PinTypes.GLSL_ANY_GEN, defaultValue: 1.0 },
      { id: "x", label: "X", type: PinTypes.GLSL_ANY_GEN, defaultValue: 0.5 }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (_n, inp) => `smoothstep(${inp.edge0}, ${inp.edge1}, ${inp.x})`
  };

  static CLAMP = {
    id: "glsl.math.clamp",
    category: "GLSL Math",
    stage: "both",
    label: "clamp(x, minVal, maxVal)",
    inputs: [
      { id: "x", label: "X", type: PinTypes.GLSL_ANY_GEN, defaultValue: 0.5 },
      { id: "minVal", label: "Min", type: PinTypes.GLSL_ANY_GEN, defaultValue: 0.0 },
      { id: "maxVal", label: "Max", type: PinTypes.GLSL_ANY_GEN, defaultValue: 1.0 }
    ],
    outputs: [{ id: "result", label: "Result", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (_n, inp) => `clamp(${inp.x}, ${inp.minVal}, ${inp.maxVal})`
  };

  // --- Texture Sampling ---
  static SAMPLE_TEXTURE_2D = {
    id: "glsl.texture.sample2D",
    category: "GLSL Textures",
    stage: "both",
    label: "texture2D / texture(sampler, uv)",
    inputs: [
      { id: "sampler", label: "Sampler2D", type: PinTypes.GLSL_SAMPLER2D },
      { id: "uv", label: "UV (vec2)", type: PinTypes.GLSL_VEC2, defaultValue: [0.0, 0.0] }
    ],
    outputs: [
      { id: "rgba", label: "RGBA (vec4)", type: PinTypes.GLSL_VEC4 },
      { id: "rgb", label: "RGB (vec3)", type: PinTypes.GLSL_VEC3 },
      { id: "a", label: "Alpha (float)", type: PinTypes.GLSL_FLOAT }
    ],
    exprGLSL: (_n, inp, ctx, pinId) => {
      const fn = ctx.version === 300 ? "texture" : "texture2D";
      const call = `${fn}(${inp.sampler}, ${inp.uv})`;
      if (pinId === "rgb") return `${call}.rgb`;
      if (pinId === "a") return `${call}.a`;
      return call;
    }
  };

  // --- Inline Raw GLSL Snippet ---
  static RAW_GLSL_EXPR = {
    id: "glsl.custom.expr",
    category: "GLSL Custom",
    stage: "both",
    label: "Raw GLSL Expression",
    inputs: [
      { id: "code", label: "GLSL Code", type: PinTypes.STRING, defaultValue: "vec3(1.0)" },
      { id: "a", label: "a", type: PinTypes.GLSL_ANY_GEN },
      { id: "b", label: "b", type: PinTypes.GLSL_ANY_GEN },
      { id: "c", label: "c", type: PinTypes.GLSL_ANY_GEN }
    ],
    outputs: [{ id: "out", label: "Out", type: PinTypes.GLSL_ANY_GEN }],
    exprGLSL: (n, inp) => {
      const raw = String(n.data.code || "0.0")
        .replace(/\$\{a\}/g, inp.a)
        .replace(/\$\{b\}/g, inp.b)
        .replace(/\$\{c\}/g, inp.c);
      return `(${raw})`;
    }
  };

  static getAll() {
    return Object.values(ShaderBlocks).filter((v) => v && typeof v === "object" && v.id);
  }
}

export { ShaderBlocks };
