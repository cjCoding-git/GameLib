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

  // Math & Color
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
  static TERRAIN_2D = "terrain2D";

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
  static TERRAIN_3D = "terrain3D";
  static UI_3D = "ui3D";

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
    terrain2D: { label: "Terrain (2D)", color: "#8d6e63" },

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
    terrain3D: { label: "Terrain (3D)", color: "#a1887f" },
    ui3D: { label: "UI Element (3D)", color: "#b39ddb" }
  });

  // Subtype / structural compatibility rules (outputType -> accepted inputTypes)
  static COMPATIBILITY = Object.freeze({
    mesh3D: ["object3D"],
    group3D: ["object3D"],
    light3D: ["object3D"],
    emitter3D: ["object3D"],
    coord2D: ["vec2"],
    size2D: ["vec2"],
    position3D: ["vec3"]
  });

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
