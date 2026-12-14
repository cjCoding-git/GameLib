import { PinTypes } from "./Types.js";

class GameLib3DBlocks {
  constructor() {
    throw new GameLibCore.Error("Class GameLib3DBlocks may not be constructed!");
  }

  static ON_START_3D = {
    id: "3d.lifecycle.onStart",
    category: "Lifecycle",
    label: "On Start",
    isEvent: true,
    inputs: [],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, _inp, { body }) => `${body("exec")}`
  };

  static STOP_LOADING_3D = {
    id: "3d.lifecycle.stopLoading",
    category: "Lifecycle",
    label: "Stop Loading",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, _inp, { body }) => `game.stopLoading();`
  };

  static ON_UPDATE_3D = {
    id: "3d.lifecycle.onUpdate",
    category: "Lifecycle",
    label: "On Update",
    isEvent: true,
    inputs: [
      { id: "phase", label: "Phase", type: PinTypes.STRING, defaultValue: "pre-update", options: ["pre-update", "post-update", "pre-render", "post-render"] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp, { body }) =>
      `game.addHook(${inp.phase}, () => {\n${body("exec")}\n});`
  };

  static SET_SCENE_3D = {
    id: "3d.scene.set",
    category: "Lifecycle",
    label: "Set Scene",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.setScene(${inp.scene});`
  };

  static GET_SCENE_3D = {
    id: "3d.scene.get",
    category: "Lifecycle",
    label: "Get Scene",
    inputs: [],
    outputs: [{ id: "scene", label: "Scene", type: PinTypes.STRING }],
    expr: () => `game.getScene()`
  };

  static ADD_OBJECT_3D = {
    id: "3d.scene.addObject",
    category: "Scene",
    label: "Add Object",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "obj", label: "Object", type: PinTypes.OBJECT_3D }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "id", label: "Object ID", type: PinTypes.STRING }
    ],
    compile: (_n, inp, { vars }) => `const ${vars.id} = game.addObject(${inp.obj});`
  };

  static REMOVE_OBJECT_3D = {
    id: "3d.scene.removeObject",
    category: "Scene",
    label: "Remove Object",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "obj", label: "Object / ID", type: PinTypes.ANY }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.removeObject(${inp.obj});`
  };

  static SET_CLEAR_COLOR_3D = {
    id: "3d.scene.setClearColor",
    category: "Scene",
    label: "Set Clear Color",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "color", label: "RGBA", type: PinTypes.COLOR_RGBA, defaultValue: [0.1, 0.1, 0.15, 1] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.setClearColor(${inp.color});`
  };

  // --- Materials & Textures (GameLib3D.Material & GameLib3D.TextureFactory) ---
  static CREATE_MATERIAL_3D = {
    id: "3d.material.create",
    category: "Materials & Textures",
    label: "Create Material",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "color", label: "Color (RGBA)", type: PinTypes.COLOR_RGBA, defaultValue: [1, 1, 1, 1] },
      { id: "roughness", label: "Roughness (0-1)", type: PinTypes.NUMBER, defaultValue: 0.5 },
      { id: "metallic", label: "Metallic (0-1)", type: PinTypes.NUMBER, defaultValue: 0.0 }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "material", label: "Material", type: PinTypes.MATERIAL_3D }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.material} = new GameLib3D.Material(game).setColor(${inp.color}).setRoughness(${inp.roughness}).setMetallic(${inp.metallic});`
  };

  static SET_MATERIAL_COLOR_3D = {
    id: "3d.material.setColor",
    category: "Materials & Textures",
    label: "Set Material Color",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "material", label: "Material", type: PinTypes.MATERIAL_3D },
      { id: "color", label: "Color (RGBA)", type: PinTypes.COLOR_RGBA, defaultValue: [1, 1, 1, 1] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.material}.setColor(${inp.color});`
  };

  static SET_MATERIAL_GRADIENT_3D = {
    id: "3d.material.setGradient",
    category: "Materials & Textures",
    label: "Set Material Gradient",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "material", label: "Material", type: PinTypes.MATERIAL_3D },
      { id: "stops", label: "Stops", type: PinTypes.ARRAY, defaultValue: [] },
      { id: "options", label: "Options", type: PinTypes.OBJECT, defaultValue: {} }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.material}.setGradient(${inp.stops}, ${inp.options});`
  };

  static SET_MATERIAL_PBR_3D = {
    id: "3d.material.setPBR",
    category: "Materials & Textures",
    label: "Set Material Roughness & Metallic",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "material", label: "Material", type: PinTypes.MATERIAL_3D },
      { id: "roughness", label: "Roughness (0-1)", type: PinTypes.NUMBER, defaultValue: 0.5 },
      { id: "metallic", label: "Metallic (0-1)", type: PinTypes.NUMBER, defaultValue: 0.0 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) =>
      `${inp.material}.setRoughness(${inp.roughness}).setMetallic(${inp.metallic});`
  };

  static SET_MATERIAL_EMISSIVE_3D = {
    id: "3d.material.setEmissive",
    category: "Materials & Textures",
    label: "Set Material Emissive",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "material", label: "Material", type: PinTypes.MATERIAL_3D },
      { id: "color", label: "Emissive (RGBA)", type: PinTypes.COLOR_RGBA, defaultValue: [0, 0, 0, 1] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.material}.setEmissive(${inp.color});`
  };

  static SET_MATERIAL_SPECULAR_3D = {
    id: "3d.material.setSpecular",
    category: "Materials & Textures",
    label: "Set Material Specular",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "material", label: "Material", type: PinTypes.MATERIAL_3D },
      { id: "color", label: "Specular (RGBA)", type: PinTypes.COLOR_RGBA, defaultValue: [1, 1, 1, 1] },
      { id: "shininess", label: "Shininess", type: PinTypes.NUMBER, defaultValue: 32 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.material}.setSpecular(${inp.color}, ${inp.shininess});`
  };

  static SET_MATERIAL_TEXTURE_3D = {
    id: "3d.material.setTexture",
    category: "Materials & Textures",
    label: "Set Material Texture",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "material", label: "Material", type: PinTypes.MATERIAL_3D },
      { id: "texture", label: "Texture", type: PinTypes.TEXTURE_3D }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.material}.setTexture(${inp.texture});`
  };

  static LOAD_TEXTURE_3D = {
    id: "3d.texture.load",
    category: "Materials & Textures",
    label: "Load 3D Texture (URL)",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "url", label: "URL", type: PinTypes.STRING, defaultValue: "" },
      { id: "options", label: "Options", type: PinTypes.OBJECT, defaultValue: {} }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "texture", label: "Texture", type: PinTypes.TEXTURE_3D }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.texture} = await GameLib3D.TextureFactory.load(gl, ${inp.url}, ${inp.options});`
  };

  static TEXTURE_FROM_IMAGE_3D = {
    id: "3d.texture.fromImage",
    category: "Materials & Textures",
    label: "Texture From Image",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "image", label: "Image", type: PinTypes.ANY },
      { id: "options", label: "Options", type: PinTypes.OBJECT, defaultValue: {} }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "texture", label: "Texture", type: PinTypes.TEXTURE_3D }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.texture} = GameLib3D.TextureFactory.fromImage(gl, ${inp.image}, ${inp.options});`
  };

  // --- Camera ---
  static CREATE_CAMERA_3D = {
    id: "3d.camera.create",
    category: "Camera",
    label: "Create Camera",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "fov", label: "FOV (Deg)", type: PinTypes.NUMBER, defaultValue: 45 },
      { id: "near", label: "Near", type: PinTypes.NUMBER, defaultValue: 0.1 },
      { id: "far", label: "Far", type: PinTypes.NUMBER, defaultValue: 100 }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "camera", label: "Camera", type: PinTypes.CAMERA_3D }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.camera} = new GameLib3D.Camera(game, ${inp.fov}, ${inp.near}, ${inp.far});`
  };

  static SET_ACTIVE_CAMERA_3D = {
    id: "3d.camera.setActive",
    category: "Camera",
    label: "Set Active Camera",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "camera", label: "Camera", type: PinTypes.CAMERA_3D }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.setCamera(${inp.camera});`
  };

  static MOVE_CAMERA_3D = {
    id: "3d.camera.move",
    category: "Camera",
    label: "Move Camera",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "camera", label: "Camera", type: PinTypes.CAMERA_3D },
      { id: "direction", label: "Direction", type: PinTypes.STRING, defaultValue: "forward", options: ["forward", "backward", "left", "right"] },
      { id: "speed", label: "Speed", type: PinTypes.NUMBER, defaultValue: 5 },
      { id: "dt", label: "Delta Time", type: PinTypes.NUMBER, defaultValue: 0.016 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.camera}.move(${inp.direction}, ${inp.speed}, ${inp.dt});`
  };

  static ENABLE_FPS_CAMERA = {
    id: "3d.camera.enableFPS",
    category: "Camera",
    label: "Enable First-Person Control",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "camera", label: "Camera", type: PinTypes.CAMERA_3D },
      { id: "moveSpeed", label: "Move Speed", type: PinTypes.NUMBER, defaultValue: 8 },
      { id: "requirePointerLock", label: "Pointer Lock", type: PinTypes.BOOLEAN, defaultValue: false },
      { id: "clickToLock", label: "Click to Lock", type: PinTypes.BOOLEAN, defaultValue: true }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp, { flags }) => {
      flags.usesInput = true;
      return [
        `${inp.camera}.enableFirstPersonControl({`,
        `  moveSpeed: ${inp.moveSpeed},`,
        `  requirePointerLock: ${inp.requirePointerLock},`,
        `  keybinds: {`,
        `    forward: [GameLibCore.InputManager.KEYS.W],`,
        `    backward: [GameLibCore.InputManager.KEYS.S],`,
        `    left: [GameLibCore.InputManager.KEYS.A],`,
        `    right: [GameLibCore.InputManager.KEYS.D],`,
        `    up: [GameLibCore.InputManager.KEYS.SPACE],`,
        `    down: [GameLibCore.InputManager.KEYS.SHIFT]`,
        `  },`,
        `  clickToLock: ${inp.clickToLock}`,
        `});`
      ].join("\n");
    }
  };

  static ENABLE_TPS_CAMERA = {
    id: "3d.camera.enableTPS",
    category: "Camera",
    label: "Enable Third-Person Control",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "camera", label: "Camera", type: PinTypes.CAMERA_3D },
      { id: "target", label: "Target", type: PinTypes.OBJECT_3D },
      { id: "distance", label: "Distance", type: PinTypes.NUMBER, defaultValue: 5 },
      { id: "height", label: "Height", type: PinTypes.NUMBER, defaultValue: 1.5 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) =>
      `${inp.camera}.enableThirdPersonControl(${inp.target}, { distance: ${inp.distance}, height: ${inp.height} });`
  };

  // --- Geometry & Models ---
  static GEOM_BOX = {
    id: "3d.geometry.box",
    category: "Geometry",
    label: "Box Geometry",
    inputs: [
      { id: "w", label: "Width", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "h", label: "Height", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "d", label: "Depth", type: PinTypes.NUMBER, defaultValue: 1 }
    ],
    outputs: [{ id: "geometry", label: "Geometry", type: PinTypes.GEOMETRY_3D }],
    expr: (_n, inp) => `new GameLib3D.Geometry.Box(${inp.w}, ${inp.h}, ${inp.d})`
  };

  static GEOM_SPHERE = {
    id: "3d.geometry.sphere",
    category: "Geometry",
    label: "Sphere Geometry",
    inputs: [
      { id: "radius", label: "Radius", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "latBands", label: "Lat Bands", type: PinTypes.NUMBER, defaultValue: 24 },
      { id: "lonBands", label: "Lon Bands", type: PinTypes.NUMBER, defaultValue: 24 }
    ],
    outputs: [{ id: "geometry", label: "Geometry", type: PinTypes.GEOMETRY_3D }],
    expr: (_n, inp) => `new GameLib3D.Geometry.Sphere(${inp.radius}, ${inp.latBands}, ${inp.lonBands})`
  };

  static GEOM_CONE = {
    id: "3d.geometry.cone",
    category: "Geometry",
    label: "Cone Geometry",
    inputs: [
      { id: "radius", label: "Radius", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "height", label: "Height", type: PinTypes.NUMBER, defaultValue: 2 },
      { id: "segments", label: "Segments", type: PinTypes.NUMBER, defaultValue: 24 }
    ],
    outputs: [{ id: "geometry", label: "Geometry", type: PinTypes.GEOMETRY_3D }],
    expr: (_n, inp) => `new GameLib3D.Geometry.Cone(${inp.radius}, ${inp.height}, ${inp.segments})`
  };

  static GEOM_PYRAMID = {
    id: "3d.geometry.pyramid",
    category: "Geometry",
    label: "Pyramid Geometry",
    inputs: [
      { id: "w", label: "Width", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "h", label: "Height", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "d", label: "Depth", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "sides", label: "Sides", type: PinTypes.NUMBER, defaultValue: 4 }
    ],
    outputs: [{ id: "geometry", label: "Geometry", type: PinTypes.GEOMETRY_3D }],
    expr: (_n, inp) => `new GameLib3D.Geometry.Pyramid(${inp.w}, ${inp.h}, ${inp.d}, ${inp.sides})`
  };

  static LOAD_GML_MODEL = {
    id: "3d.geometry.loadGML",
    category: "Geometry",
    label: "Load GML Model",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "url", label: "GML URL", type: PinTypes.STRING, defaultValue: "" },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "model", label: "Model", type: PinTypes.OBJECT_3D }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.model} = await GameLib3D.Geometry.ModelLoaders.GMLLoader.load(${inp.url}, { gameLib: game, scene: ${inp.scene} });`
  };

  // --- Meshes, Groups & Transforms ---
  static CREATE_MESH_3D = {
    id: "3d.mesh.create",
    category: "Meshes",
    label: "Spawn Mesh",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" },
      { id: "geometry", label: "Geometry", type: PinTypes.GEOMETRY_3D },
      { id: "material", label: "Material", type: PinTypes.MATERIAL_3D }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "mesh", label: "Mesh", type: PinTypes.MESH_3D },
      { id: "id", label: "Object ID", type: PinTypes.STRING }
    ],
    compile: (_n, inp, { vars }) => [
      `const ${vars.mesh} = new GameLib3D.Mesh(game, ${inp.scene}, ${inp.geometry}, ${inp.material});`,
      `const ${vars.id} = game.addObject(${vars.mesh});`
    ].join("\n")
  };

  static CREATE_GROUP_3D = {
    id: "3d.group.create",
    category: "Meshes",
    label: "Create Group",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "group", label: "Group", type: PinTypes.GROUP_3D }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.group} = new GameLib3D.Group(game, ${inp.scene});\ngame.addObject(${vars.group});`
  };

  static SET_TRANSFORM_3D = {
    id: "3d.transform.set",
    category: "Meshes",
    label: "Set Transform",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "obj", label: "Object", type: PinTypes.OBJECT_3D },
      { id: "pos", label: "Position", type: PinTypes.VEC3, defaultValue: [0, 0, 0] },
      { id: "rot", label: "Rotation (Rad)", type: PinTypes.VEC3, defaultValue: [0, 0, 0] },
      { id: "scale", label: "Scale", type: PinTypes.VEC3, defaultValue: [1, 1, 1] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => [
      `${inp.obj}.transform.position.x = ${inp.pos}[0];`,
      `${inp.obj}.transform.position.y = ${inp.pos}[1];`,
      `${inp.obj}.transform.position.z = ${inp.pos}[2];`,
      `${inp.obj}.transform.rotation.x = ${inp.rot}[0];`,
      `${inp.obj}.transform.rotation.y = ${inp.rot}[1];`,
      `${inp.obj}.transform.rotation.z = ${inp.rot}[2];`,
      `${inp.obj}.transform.scale.x = ${inp.scale}[0];`,
      `${inp.obj}.transform.scale.y = ${inp.scale}[1];`,
      `${inp.obj}.transform.scale.z = ${inp.scale}[2];`
    ].join("\n")
  };

  // --- Lighting, Sky & Fog ---
  static CREATE_AMBIENT_LIGHT = {
    id: "3d.lighting.ambient",
    category: "Lighting & Sky",
    label: "Add Ambient Light",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" },
      { id: "color", label: "Color", type: PinTypes.COLOR_RGBA, defaultValue: [1, 1, 1, 1] },
      { id: "intensity", label: "Intensity", type: PinTypes.NUMBER, defaultValue: 0.3 }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "light", label: "Light", type: PinTypes.LIGHT_3D }
    ],
    compile: (_n, inp, { vars }) => [
      `const ${vars.light} = new GameLib3D.Lighting.AmbientLight(game, ${inp.scene}, { color: ${inp.color}, intensity: ${inp.intensity} });`,
      `game.addObject(${vars.light});`
    ].join("\n")
  };

  static CREATE_DIRECTIONAL_LIGHT = {
    id: "3d.lighting.directional",
    category: "Lighting & Sky",
    label: "Add Directional Light",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" },
      { id: "pos", label: "Position", type: PinTypes.VEC3, defaultValue: [0, 10, 0] },
      { id: "dir", label: "Direction", type: PinTypes.VEC3, defaultValue: [-0.5, -1, -0.3] },
      { id: "color", label: "Color", type: PinTypes.COLOR_RGBA, defaultValue: [1, 1, 1, 1] },
      { id: "intensity", label: "Intensity", type: PinTypes.NUMBER, defaultValue: 1 }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "light", label: "Light", type: PinTypes.LIGHT_3D }
    ],
    compile: (_n, inp, { vars }) => [
      `const ${vars.light} = new GameLib3D.Lighting.DirectionalLight(game, ${inp.scene}, new GameLib3D.Position(...${inp.pos}), { color: ${inp.color}, intensity: ${inp.intensity}, direction: { x: ${inp.dir}[0], y: ${inp.dir}[1], z: ${inp.dir}[2] } });`,
      `game.addObject(${vars.light});`
    ].join("\n")
  };

  static CREATE_POINT_LIGHT = {
    id: "3d.lighting.point",
    category: "Lighting & Sky",
    label: "Add Point Light",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" },
      { id: "pos", label: "Position", type: PinTypes.VEC3, defaultValue: [0, 3, 0] },
      { id: "color", label: "Color", type: PinTypes.COLOR_RGBA, defaultValue: [1, 1, 1, 1] },
      { id: "intensity", label: "Intensity", type: PinTypes.NUMBER, defaultValue: 1 }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "light", label: "Light", type: PinTypes.LIGHT_3D }
    ],
    compile: (_n, inp, { vars }) => [
      `const ${vars.light} = new GameLib3D.Lighting.PointLight(game, ${inp.scene}, new GameLib3D.Position(...${inp.pos}), { color: ${inp.color}, intensity: ${inp.intensity} });`,
      `game.addObject(${vars.light});`
    ].join("\n")
  };

  static SET_SKY_GRADIENT = {
    id: "3d.sky.gradient",
    category: "Lighting & Sky",
    label: "Set Gradient Skybox",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "timeOfDay", label: "Time of Day (0-24)", type: PinTypes.NUMBER, defaultValue: 12 },
      { id: "timeScale", label: "Time Scale", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "sky", label: "Sky", type: PinTypes.SKY_3D }
    ],
    compile: (_n, inp, { vars }) => [
      `const ${vars.sky} = new GameLib3D.Sky.Gradient(game, { timeOfDay: ${inp.timeOfDay}, timeScale: ${inp.timeScale} });`,
      `game.setSkybox(${vars.sky});`
    ].join("\n")
  };

  static ENABLE_FOG_3D = {
    id: "3d.fog.enable",
    category: "Lighting & Sky",
    label: "Enable Fog",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "mode", label: "Mode", type: PinTypes.STRING, defaultValue: "objects", options: ["objects", "skybox"] },
      { id: "color", label: "Color", type: PinTypes.COLOR_RGBA, defaultValue: [0.7, 0.8, 0.9, 1] },
      { id: "start", label: "Start", type: PinTypes.NUMBER, defaultValue: 10 },
      { id: "end", label: "End", type: PinTypes.NUMBER, defaultValue: 50 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) =>
      `game.enableFog(${inp.mode}, { color: ${inp.color}, start: ${inp.start}, end: ${inp.end} });`
  };

  static DISABLE_FOG_3D = {
    id: "3d.fog.disable",
    category: "Lighting & Sky",
    label: "Disable Fog",
    inputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: () => `game.disableFog();`
  };

  // --- 3D Physics, Particles & HUD UI ---
  static CREATE_RIGID_BODY_3D = {
    id: "3d.physics.createRigidBody",
    category: "Physics",
    label: "Create RigidBody",
    inputs: [
      { id: "mesh", label: "Mesh", type: PinTypes.MESH_3D },
      { id: "shape", label: "Shape", type: PinTypes.STRING, defaultValue: "box", options: ["box", "sphere"] },
      { id: "mass", label: "Mass", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "isStatic", label: "Static", type: PinTypes.BOOLEAN, defaultValue: false },
      { id: "restitution", label: "Restitution", type: PinTypes.NUMBER, defaultValue: 0.3 },
      { id: "friction", label: "Friction", type: PinTypes.NUMBER, defaultValue: 0.5 }
    ],
    outputs: [{ id: "body", label: "RigidBody", type: PinTypes.RIGID_BODY_3D }],
    expr: (_n, inp) =>
      `new GameLib3D.Physics.RigidBody(${inp.mesh}, { shape: ${inp.shape}, mass: ${inp.mass}, isStatic: ${inp.isStatic}, restitution: ${inp.restitution}, friction: ${inp.friction} })`
  };

  static CREATE_EMITTER_3D = {
    id: "3d.particles.create",
    category: "Particles",
    label: "Spawn Particle Emitter",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" },
      { id: "transform", label: "Transform", type: PinTypes.ANY },
      { id: "options", label: "Options", type: PinTypes.OBJECT, defaultValue: {} }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "emitter", label: "Emitter", type: PinTypes.EMITTER_3D }
    ],
    compile: (_n, inp, { vars }) => [
      `const ${vars.emitter} = new GameLib3D.Particles.Emitter(game, ${inp.scene}, ${inp.transform}, ${inp.options});`,
      `game.addObject(${vars.emitter});`
    ].join("\n")
  };

  static ADD_UI_TEXT_3D = {
    id: "3d.ui.addText",
    category: "UI",
    label: "Add Text",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" },
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 16 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 16 },
      { id: "w", label: "Width", type: PinTypes.NUMBER, defaultValue: 200 },
      { id: "h", label: "Height", type: PinTypes.NUMBER, defaultValue: 32 },
      { id: "text", label: "Text", type: PinTypes.STRING, defaultValue: "Score: 0" }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "uiObj", label: "UI Text", type: PinTypes.UI_3D }
    ],
    compile: (_n, inp, { vars }) => [
      `const ${vars.uiObj} = new GameLib3D.UI.Text(game, ${inp.scene}, ${inp.x}, ${inp.y}, ${inp.w}, ${inp.h}, ${inp.text});`,
      `game.addUIObject(${vars.uiObj});`
    ].join("\n")
  };

  static ADD_UI_IMAGE_3D = {
    id: "3d.ui.addImage",
    category: "UI",
    label: "Add Image",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" },
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 16 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 16 },
      { id: "w", label: "Width", type: PinTypes.NUMBER, defaultValue: 64 },
      { id: "h", label: "Height", type: PinTypes.NUMBER, defaultValue: 64 },
      { id: "image", label: "Image / URL", type: PinTypes.ANY }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "uiObj", label: "UI Image", type: PinTypes.UI_3D }
    ],
    compile: (_n, inp, { vars }) => [
      `const ${vars.uiObj} = new GameLib3D.UI.Image(game, ${inp.scene}, ${inp.x}, ${inp.y}, ${inp.w}, ${inp.h}, ${inp.image});`,
      `game.addUIObject(${vars.uiObj});`
    ].join("\n")
  };

  static CONST_COLOR_RGBA = {
    id: "3d.const.colorRgba",
    category: "Constants",
    label: "Color",
    inputs: [
      { id: "r", label: "R (0-1)", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "g", label: "G (0-1)", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "b", label: "B (0-1)", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "a", label: "A (0-1)", type: PinTypes.NUMBER, defaultValue: 1 }
    ],
    outputs: [{ id: "value", label: "RGBA", type: PinTypes.COLOR_RGBA }],
    expr: (_n, inp) => `[${inp.r}, ${inp.g}, ${inp.b}, ${inp.a}]`
  };

  static CONST_POSITION_3D = {
    id: "3d.const.position",
    category: "Constants",
    label: "Position",
    inputs: [
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "z", label: "Z", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "value", label: "Position", type: PinTypes.POSITION_3D }],
    expr: (_n, inp) => `new GameLib3D.Position(${inp.x}, ${inp.y}, ${inp.z})`
  };

  static CONST_OBJECT_3D = {
    id: "3d.const.object",
    category: "Constants",
    label: "Null Object",
    inputs: [],
    outputs: [{ id: "value", label: "Object (3D)", type: PinTypes.OBJECT_3D }],
    expr: () => `null`
  };

  static CONST_MESH_3D = {
    id: "3d.const.mesh",
    category: "Constants",
    label: "Null Mesh",
    inputs: [],
    outputs: [{ id: "value", label: "Mesh (3D)", type: PinTypes.MESH_3D }],
    expr: () => `null`
  };

  static CONST_GROUP_3D = {
    id: "3d.const.group",
    category: "Constants",
    label: "Null Group",
    inputs: [],
    outputs: [{ id: "value", label: "Group (3D)", type: PinTypes.GROUP_3D }],
    expr: () => `null`
  };

  static CONST_MATERIAL_3D = {
    id: "3d.const.material",
    category: "Constants",
    label: "Null Material",
    inputs: [],
    outputs: [{ id: "value", label: "Material (3D)", type: PinTypes.MATERIAL_3D }],
    expr: () => `null`
  };

  static CONST_TEXTURE_3D = {
    id: "3d.const.texture",
    category: "Constants",
    label: "Null Texture",
    inputs: [],
    outputs: [{ id: "value", label: "Texture (3D)", type: PinTypes.TEXTURE_3D }],
    expr: () => `null`
  };

  static CONST_GEOMETRY_3D = {
    id: "3d.const.geometry",
    category: "Constants",
    label: "Null Geometry",
    inputs: [],
    outputs: [{ id: "value", label: "Geometry (3D)", type: PinTypes.GEOMETRY_3D }],
    expr: () => `null`
  };

  static CONST_CAMERA_3D = {
    id: "3d.const.camera",
    category: "Constants",
    label: "Null Camera",
    inputs: [],
    outputs: [{ id: "value", label: "Camera (3D)", type: PinTypes.CAMERA_3D }],
    expr: () => `null`
  };

  static CONST_LIGHT_3D = {
    id: "3d.const.light",
    category: "Constants",
    label: "Null Light",
    inputs: [],
    outputs: [{ id: "value", label: "Light (3D)", type: PinTypes.LIGHT_3D }],
    expr: () => `null`
  };

  static CONST_SKY_3D = {
    id: "3d.const.sky",
    category: "Constants",
    label: "Null Sky",
    inputs: [],
    outputs: [{ id: "value", label: "Sky (3D)", type: PinTypes.SKY_3D }],
    expr: () => `null`
  };

  static CONST_RIGID_BODY_3D = {
    id: "3d.const.rigidBody",
    category: "Constants",
    label: "Null RigidBody",
    inputs: [],
    outputs: [{ id: "value", label: "RigidBody (3D)", type: PinTypes.RIGID_BODY_3D }],
    expr: () => `null`
  };

  static CONST_EMITTER_3D = {
    id: "3d.const.emitter",
    category: "Constants",
    label: "Null Emitter",
    inputs: [],
    outputs: [{ id: "value", label: "Emitter (3D)", type: PinTypes.EMITTER_3D }],
    expr: () => `null`
  };

  static CONST_UI_3D = {
    id: "3d.const.ui",
    category: "Constants",
    label: "Null UI",
    inputs: [],
    outputs: [{ id: "value", label: "UI (3D)", type: PinTypes.UI_3D }],
    expr: () => `null`
  };

  static getAll() {
    return Object.values(GameLib3DBlocks).filter((v) => v && typeof v === "object" && v.id);
  }
}

export { GameLib3DBlocks };
