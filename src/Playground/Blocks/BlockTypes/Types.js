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
  static TERRAIN_AST_SCALAR = "terrainAstScalar";
  static TERRAIN_AST_COORD = "terrainAstCoord";
  static TERRAIN_AST_BIOME = "terrainAstBiome";
  static TERRAIN_AST_FEATURE = "terrainAstFeature";
  static TERRAIN_AST_SCRIPT = "terrainAstScript";

  // Raw GLSL Shader Graph Types (3D WebGL)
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

  static COMPATIBILITY = Object.freeze({
    mesh3D: ["object3D"],
    group3D: ["object3D"],
    light3D: ["object3D"],
    emitter3D: ["object3D"],
    coord2D: ["vec2"],
    size2D: ["vec2"],
    position3D: ["vec3"],
    number: ["terrainAstScalar"],
    glslFloat: ["glslGenType", "glslVec2", "glslVec3", "glslVec4"],
    glslVec2: ["glslGenType"],
    glslVec3: ["glslGenType"],
    glslVec4: ["glslGenType"]
  });

  static META = Object.freeze({
    exec: { label: "Exec", color: "#0f172a", shape: "diamond", defaultValue: null },
    any: { label: "Any", color: "#64748b", shape: "circle", defaultValue: null },
    number: { label: "Number", color: "#0284c7", shape: "circle", defaultValue: 0 },
    string: { label: "String", color: "#d97706", shape: "circle", defaultValue: "" },
    boolean: { label: "Boolean", color: "#dc2626", shape: "diamond", defaultValue: false },
    array: { label: "Array", color: "#475569", shape: "square", defaultValue: [] },
    object: { label: "Object", color: "#334155", shape: "rounded", defaultValue: {} },

    vec2: { label: "Vec2", color: "#16a34a", shape: "square", defaultValue: [0, 0] },
    vec3: { label: "Vec3", color: "#2563eb", shape: "square", defaultValue: [0, 0, 0] },
    mat4: { label: "Mat4", color: "#0d9488", shape: "square", defaultValue: null },
    colorCss: { label: "CSS Color", color: "#db2777", shape: "rounded", defaultValue: "#ffffff" },
    colorRgba: { label: "RGBA Color", color: "#9333ea", shape: "rounded", defaultValue: [1, 1, 1, 1] },

    audioManager: { label: "AudioManager", color: "#ca8a04", shape: "rounded", defaultValue: null },
    storage: { label: "Storage", color: "#78716c", shape: "rounded", defaultValue: null },
    multiplayer: { label: "Multiplayer", color: "#0891b2", shape: "rounded", defaultValue: null },
    noise: { label: "ProceduralNoise", color: "#65a30d", shape: "rounded", defaultValue: null },

    coord2D: { label: "Coord (2D)", color: "#16a34a", shape: "square", defaultValue: null },
    size2D: { label: "Size (2D)", color: "#15803d", shape: "square", defaultValue: null },
    box2D: { label: "Box (2D)", color: "#166534", shape: "rounded", defaultValue: null },
    rotation2D: { label: "Rotation (2D)", color: "#84cc16", shape: "circle", defaultValue: null },
    sprite2D: { label: "Sprite (2D)", color: "#65a30d", shape: "rounded", defaultValue: null },
    renderable2D: { label: "Renderable (2D)", color: "#4d7c0f", shape: "rounded", defaultValue: null },
    rigidBody2D: { label: "RigidBody (2D)", color: "#eab308", shape: "rounded", defaultValue: null },
    emitter2D: { label: "Emitter (2D)", color: "#ea580c", shape: "rounded", defaultValue: null },

    position3D: { label: "Position (3D)", color: "#2563eb", shape: "square", defaultValue: null },
    object3D: { label: "Object3D", color: "#0891b2", shape: "rounded", defaultValue: null },
    mesh3D: { label: "Mesh (3D)", color: "#0284c7", shape: "rounded", defaultValue: null },
    group3D: { label: "Group (3D)", color: "#0369a1", shape: "rounded", defaultValue: null },
    camera3D: { label: "Camera (3D)", color: "#57534e", shape: "rounded", defaultValue: null },
    geometry3D: { label: "Geometry (3D)", color: "#3b82f6", shape: "rounded", defaultValue: null },
    material3D: { label: "Material (3D)", color: "#9333ea", shape: "rounded", defaultValue: null },
    texture3D: { label: "Texture (3D)", color: "#db2777", shape: "rounded", defaultValue: null },
    light3D: { label: "Light (3D)", color: "#eab308", shape: "rounded", defaultValue: null },
    sky3D: { label: "Sky (3D)", color: "#0d9488", shape: "rounded", defaultValue: null },
    fog3D: { label: "Fog (3D)", color: "#64748b", shape: "rounded", defaultValue: null },
    rigidBody3D: { label: "RigidBody (3D)", color: "#ea580c", shape: "rounded", defaultValue: null },
    emitter3D: { label: "Emitter (3D)", color: "#f97316", shape: "rounded", defaultValue: null },
    ui3D: { label: "UI Element (3D)", color: "#7c3aed", shape: "rounded", defaultValue: null },

    terrainAstScalar: { label: "AST Scalar", color: "#16a34a", shape: "circle", defaultValue: 0 },
    terrainAstCoord: { label: "AST Coord", color: "#0891b2", shape: "square", defaultValue: null },
    terrainAstBiome: { label: "AST Biome", color: "#65a30d", shape: "rounded", defaultValue: null },
    terrainAstFeature: { label: "AST Feature", color: "#d97706", shape: "rounded", defaultValue: null },
    terrainAstScript: { label: "Terrain AST", color: "#ca8a04", shape: "rounded", defaultValue: null },

    glslFloat: { label: "float", glslType: "float", color: "#0284c7", shape: "circle", defaultValue: 0.0 },
    glslInt: { label: "int", glslType: "int", color: "#0369a1", shape: "circle", defaultValue: 0 },
    glslBool: { label: "bool", glslType: "bool", color: "#dc2626", shape: "diamond", defaultValue: false },
    glslVec2: { label: "vec2", glslType: "vec2", color: "#16a34a", shape: "square", defaultValue: [0.0, 0.0] },
    glslVec3: { label: "vec3", glslType: "vec3", color: "#eab308", shape: "square", defaultValue: [0.0, 0.0, 0.0] },
    glslVec4: { label: "vec4", glslType: "vec4", color: "#9333ea", shape: "square", defaultValue: [0.0, 0.0, 0.0, 1.0] },
    glslMat2: { label: "mat2", glslType: "mat2", color: "#14b8a6", shape: "square", defaultValue: null },
    glslMat3: { label: "mat3", glslType: "mat3", color: "#0d9488", shape: "square", defaultValue: null },
    glslMat4: { label: "mat4", glslType: "mat4", color: "#0f766e", shape: "square", defaultValue: null },
    glslSampler2D: { label: "sampler2D", glslType: "sampler2D", color: "#db2777", shape: "rounded", defaultValue: null },
    glslGenType: { label: "genType", glslType: "genType", color: "#64748b", shape: "circle", defaultValue: null }
  });

  static canConnect(outputType, inputType) {
    if (outputType === PinTypes.EXEC || inputType === PinTypes.EXEC) {
      return outputType === PinTypes.EXEC && inputType === PinTypes.EXEC;
    }
    if (outputType === inputType) return true;
    if (outputType === PinTypes.ANY || inputType === PinTypes.ANY) return true;
    return (PinTypes.COMPATIBILITY[outputType] || []).includes(inputType);
  }

  /**
   * Returns an array formatted directly for `blockManager.registerTypes(PinTypes.getAll())`.
   */
  static getAll() {
    return Object.entries(PinTypes.META).map(([id, meta]) => ({
      id,
      label: meta.label,
      color: meta.color,
      shape: meta.shape,
      defaultValue: meta.defaultValue,
      isCompatibleWith: (targetTypeId) => PinTypes.canConnect(id, targetTypeId)
    }));
  }
}

export { PinTypes };
