class PinTypes {
  constructor() {
    throw new GameLibCore.Error("Class PinTypes may not be constructed!");
  }

  // Execution & Generic
  static EXEC = "exec";
  static ANY = "any";
  static NUMBER = "number";
  static STRING = "string";
  static BOOLEAN = "boolean";
  static ARRAY = "array";
  static OBJECT = "object";

  // Math & Color (JS Runtime)
  static VEC2 = "vec2";
  static VEC3 = "vec3";
  static MAT4 = "mat4";
  static COLOR_CSS = "colorCss";
  static COLOR_RGBA = "colorRgba";

  // GameLibCore
  static AUDIO_MANAGER = "audioManager";
  static STORAGE = "storage";
  static MULTIPLAYER = "multiplayer";
  static NOISE = "noise";

  // GameLib2D
  static COORD_2D = "coord2D";
  static SIZE_2D = "size2D";
  static BOX_2D = "box2D";
  static ROTATION_2D = "rotation2D";
  static SPRITE_2D = "sprite2D";
  static RENDERABLE_2D = "renderable2D";
  static RIGID_BODY_2D = "rigidBody2D";
  static EMITTER_2D = "emitter2D";

  // GameLib3D
  static POSITION_3D = "position3D";
  static OBJECT_3D = "object3D";
  static MESH_3D = "mesh3D";
  static GROUP_3D = "group3D";
  static CAMERA_3D = "camera3D";
  static GEOMETRY_3D = "geometry3D";
  static MATERIAL_3D = "material3D";
  static TEXTURE_3D = "texture3D";
  static LIGHT_3D = "light3D";
  static SKY_3D = "sky3D";
  static FOG_3D = "fog3D";
  static RIGID_BODY_3D = "rigidBody3D";
  static EMITTER_3D = "emitter3D";
  static UI_3D = "ui3D";

  // Terrain AST Graph Types
  static TERRAIN_AST_SCALAR = "terrainAstScalar";   // AST expression evaluating to float (height, mask, moisture, temp)
  static TERRAIN_AST_COORD = "terrainAstCoord";     // AST expression evaluating to [x, z] / [x, y]
  static TERRAIN_AST_BIOME = "terrainAstBiome";     // AST biome rule definition
  static TERRAIN_AST_FEATURE = "terrainAstFeature"; // AST scatter/prop rule definition
  static TERRAIN_AST_SCRIPT = "terrainAstScript";   // Root Terrain AST output

  // Raw GLSL Shader Graph Types
  static GLSL_FLOAT = "glslFloat";
  static GLSL_INT = "glslInt";
  static GLSL_BOOL = "glslBool";
  static GLSL_VEC2 = "glslVec2";
  static GLSL_VEC3 = "glslVec3";
  static GLSL_VEC4 = "glslVec4";
  static GLSL_MAT2 = "glslMat2";
  static GLSL_MAT3 = "glslMat3";
  static GLSL_MAT4 = "glslMat4";
  static GLSL_SAMPLER2D = "glslSampler2D";
  static GLSL_ANY_GEN = "glslGenType";

  static META = Object.freeze({
    exec: { label: "Exec", color: "#ffffff" },
    any: { label: "Any", color: "#b0bec5" },
    number: { label: "Number", color: "#4fc3f7", defaultValue: 0 },
    string: { label: "String", color: "#ffb74d", defaultValue: "" },
    boolean: { label: "Boolean", color: "#e57373", defaultValue: false },
    array: { label: "Array", color: "#90a4ae", defaultValue: [] },
    object: { label: "Object", color: "#78909c", defaultValue: {} },

    vec2: { label: "Vec2", color: "#81c784", defaultValue: [0, 0] },
    vec3: { label: "Vec3", color: "#64b5f6", defaultValue: [0, 0, 0] },
    mat4: { label: "Mat4", color: "#4db6ac" },
    colorCss: { label: "CSS Color", color: "#f06292", defaultValue: "#ffffff" },
    colorRgba: { label: "RGBA Color", color: "#ba68c8", defaultValue: [1, 1, 1, 1] },

    audioManager: { label: "AudioManager", color: "#ffd54f" },
    storage: { label: "Storage", color: "#a1887f" },
    multiplayer: { label: "Multiplayer", color: "#4dd0e1" },
    noise: { label: "ProceduralNoise", color: "#aed581" },

    coord2D: { label: "Coord (2D)", color: "#81c784" },
    size2D: { label: "Size (2D)", color: "#a5d6a7" },
    box2D: { label: "Box (2D)", color: "#66bb6a" },
    rotation2D: { label: "Rotation (2D)", color: "#dce775" },
    sprite2D: { label: "Sprite (2D)", color: "#aed581" },
    renderable2D: { label: "Renderable (2D)", color: "#9ccc65" },
    rigidBody2D: { label: "RigidBody (2D)", color: "#ffd54f" },
    emitter2D: { label: "Emitter (2D)", color: "#ff8a65" },

    position3D: { label: "Position (3D)", color: "#64b5f6" },
    object3D: { label: "Object3D", color: "#4dd0e1" },
    mesh3D: { label: "Mesh (3D)", color: "#26c6da" },
    group3D: { label: "Group (3D)", color: "#80deea" },
    camera3D: { label: "Camera (3D)", color: "#a1887f" },
    geometry3D: { label: "Geometry (3D)", color: "#90caf9" },
    material3D: { label: "Material (3D)", color: "#ce93d8" },
    texture3D: { label: "Texture (3D)", color: "#f48fb1" },
    light3D: { label: "Light (3D)", color: "#fff176" },
    sky3D: { label: "Sky (3D)", color: "#80cbc4" },
    fog3D: { label: "Fog (3D)", color: "#cfd8dc" },
    rigidBody3D: { label: "RigidBody (3D)", color: "#ff8a65" },
    emitter3D: { label: "Emitter (3D)", color: "#ffab91" },
    ui3D: { label: "UI Element (3D)", color: "#b39ddb" },

    terrainAstScalar: { label: "AST Scalar", color: "#81c784", defaultValue: 0 },
    terrainAstCoord: { label: "AST Sample Pos", color: "#4dd0e1" },
    terrainAstBiome: { label: "AST Biome", color: "#aed581" },
    terrainAstFeature: { label: "AST Feature", color: "#ffb74d" },
    terrainAstScript: { label: "Terrain AST", color: "#ffd54f" },

    glslFloat: { label: "float", glslType: "float", color: "#4fc3f7", defaultValue: 0.0 },
    glslInt: { label: "int", glslType: "int", color: "#29b6f6", defaultValue: 0 },
    glslBool: { label: "bool", glslType: "bool", color: "#e57373", defaultValue: false },
    glslVec2: { label: "vec2", glslType: "vec2", color: "#81c784", defaultValue: [0.0, 0.0] },
    glslVec3: { label: "vec3", glslType: "vec3", color: "#fff176", defaultValue: [0.0, 0.0, 0.0] },
    glslVec4: { label: "vec4", glslType: "vec4", color: "#ba68c8", defaultValue: [0.0, 0.0, 0.0, 1.0] },
    glslMat2: { label: "mat2", glslType: "mat2", color: "#80cbc4" },
    glslMat3: { label: "mat3", glslType: "mat3", color: "#4db6ac" },
    glslMat4: { label: "mat4", glslType: "mat4", color: "#26a69a" },
    glslSampler2D: { label: "sampler2D", glslType: "sampler2D", color: "#f06292" },
    glslGenType: { label: "genType", glslType: "genType", color: "#b0bec5" }
  });

  static COMPATIBILITY = Object.freeze({
    mesh3D: ["object3D"],
    group3D: ["object3D"],
    light3D: ["object3D"],
    emitter3D: ["object3D"],
    coord2D: ["vec2"],
    size2D: ["vec2"],
    position3D: ["vec3"],

    // Terrain AST scalar accepts literal numbers
    number: ["terrainAstScalar"],

    // GLSL scalar broadcast & genType polymorphism
    glslFloat: ["glslGenType", "glslVec2", "glslVec3", "glslVec4"],
    glslVec2: ["glslGenType"],
    glslVec3: ["glslGenType"],
    glslVec4: ["glslGenType"]
  });

  static isGlslType(type) {
    return typeof type === "string" && type.startsWith("glsl");
  }

  static isTerrainAstType(type) {
    return typeof type === "string" && type.startsWith("terrainAst");
  }

  static toGlslType(type, fallback = "float") {
    return PinTypes.META[type]?.glslType || fallback;
  }

  static formatGlslLiteral(type, val) {
    const f = (n) => {
      const num = Number(n) || 0;
      return Number.isInteger(num) ? `${num}.0` : `${num}`;
    };
    switch (type) {
      case PinTypes.GLSL_FLOAT: return f(val);
      case PinTypes.GLSL_INT: return `${Math.trunc(Number(val) || 0)}`;
      case PinTypes.GLSL_BOOL: return val ? "true" : "false";
      case PinTypes.GLSL_VEC2: {
        const a = Array.isArray(val) ? val : [0, 0];
        return `vec2(${f(a[0])}, ${f(a[1])})`;
      }
      case PinTypes.GLSL_VEC3: {
        const a = Array.isArray(val) ? val : [0, 0, 0];
        return `vec3(${f(a[0])}, ${f(a[1])}, ${f(a[2])})`;
      }
      case PinTypes.GLSL_VEC4: {
        const a = Array.isArray(val) ? val : [0, 0, 0, 1];
        return `vec4(${f(a[0])}, ${f(a[1])}, ${f(a[2])}, ${f(a[3])})`;
      }
      default: return f(val);
    }
  }

  static canConnect(outputType, inputType) {
    if (outputType === PinTypes.EXEC || inputType === PinTypes.EXEC) {
      return outputType === PinTypes.EXEC && inputType === PinTypes.EXEC;
    }
    if (outputType === inputType) return true;
    if (outputType === PinTypes.ANY || inputType === PinTypes.ANY) return true;
    return (PinTypes.COMPATIBILITY[outputType] || []).includes(inputType);
  }
}

export { PinTypes };
