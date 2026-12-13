import { PinTypes } from "./Types.js";

class GameLib2DBlocks {
  constructor() {
    throw new GameLibCore.Error("Class GameLib2DBlocks may not be constructed!");
  }

  // --- Lifecycle & Scenes ---
  static ON_START_2D = {
    id: "2d.lifecycle.onStart",
    category: "2D Lifecycle",
    label: "On 2D Game Start",
    isEvent: true,
    inputs: [],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, _inp, { body }) => `game.stopLoading();\n${body("exec")}`
  };

  static ON_HOOK_2D = {
    id: "2d.lifecycle.onHook",
    category: "2D Lifecycle",
    label: "On 2D Loop Hook",
    isEvent: true,
    inputs: [
      { id: "phase", label: "Phase", type: PinTypes.STRING, defaultValue: "pre-update", options: ["pre-update", "post-update", "pre-render", "post-render"] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp, { body }) => `game.addHook(${inp.phase}, () => {\n${body("exec")}\n});`
  };

  static SET_SCENE_2D = {
    id: "2d.scene.set",
    category: "2D Lifecycle",
    label: "Set 2D Scene",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.setScene(${inp.scene});`
  };

  static GET_SCENE_2D = {
    id: "2d.scene.get",
    category: "2D Lifecycle",
    label: "Get 2D Scene",
    inputs: [],
    outputs: [{ id: "scene", label: "Scene", type: PinTypes.STRING }],
    expr: () => `game.getScene()`
  };

  static SET_CLEAR_COLOR_2D = {
    id: "2d.world.setClearColor",
    category: "2D World",
    label: "Set 2D Clear Color",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "color", label: "CSS Color", type: PinTypes.COLOR_CSS, defaultValue: "#111111" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.setClearColor(${inp.color});`
  };

  static SET_BACKGROUND_2D = {
    id: "2d.world.setBackground",
    category: "2D World",
    label: "Set 2D Background",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "image", label: "Image", type: PinTypes.ANY },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" },
      { id: "repeat", label: "Repeat", type: PinTypes.STRING, defaultValue: "repeat", options: ["repeat", "repeat-x", "repeat-y", "no-repeat"] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.setBackground(${inp.image}, ${inp.scene}, ${inp.repeat});`
  };

  static NORMALIZE_SPEED_2D = {
    id: "2d.world.normalizeSpeed",
    category: "2D World",
    label: "Normalize Speed (2D)",
    inputs: [
      { id: "speed", label: "Speed", type: PinTypes.NUMBER, defaultValue: 5 },
      { id: "targetFps", label: "Target FPS", type: PinTypes.NUMBER, defaultValue: 60 }
    ],
    outputs: [{ id: "normalized", label: "Speed", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `game.normalizeSpeed(${inp.speed}, ${inp.targetFps})`
  };

  // --- Viewport ---
  static MOVE_VIEWPORT_2D = {
    id: "2d.viewport.move",
    category: "2D Viewport",
    label: "Move Viewport (Delta)",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "dx", label: "dX", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "dy", label: "dY", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.moveViewport(${inp.dx}, ${inp.dy});`
  };

  static MOVE_VIEWPORT_TO_2D = {
    id: "2d.viewport.moveTo",
    category: "2D Viewport",
    label: "Move Viewport To",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.moveViewportTo(${inp.x}, ${inp.y});`
  };

  static FOLLOW_SPRITE_2D = {
    id: "2d.viewport.followSprite",
    category: "2D Viewport",
    label: "Move Viewport To Sprite",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "sprite", label: "Sprite", type: PinTypes.SPRITE_2D }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.moveViewportToSprite(${inp.sprite});`
  };

  // --- 2D Primitives (Coord, Size, Box, Rotation) ---
  static MAKE_COORD_2D = {
    id: "2d.primitive.coord",
    category: "2D Primitives",
    label: "Make Coord",
    inputs: [
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "coord", label: "Coord", type: PinTypes.COORD_2D }],
    expr: (_n, inp) => `new GameLib2D.Coord(${inp.x}, ${inp.y})`
  };

  static MAKE_SIZE_2D = {
    id: "2d.primitive.size",
    category: "2D Primitives",
    label: "Make Size",
    inputs: [
      { id: "w", label: "Width", type: PinTypes.NUMBER, defaultValue: 32 },
      { id: "h", label: "Height", type: PinTypes.NUMBER, defaultValue: 32 }
    ],
    outputs: [{ id: "size", label: "Size", type: PinTypes.SIZE_2D }],
    expr: (_n, inp) => `new GameLib2D.Size(${inp.w}, ${inp.h})`
  };

  static MAKE_BOX_2D = {
    id: "2d.primitive.box",
    category: "2D Primitives",
    label: "Make Box",
    inputs: [
      { id: "coord", label: "Coord", type: PinTypes.COORD_2D },
      { id: "size", label: "Size", type: PinTypes.SIZE_2D }
    ],
    outputs: [{ id: "box", label: "Box", type: PinTypes.BOX_2D }],
    expr: (_n, inp) => `new GameLib2D.Box(${inp.coord}, ${inp.size})`
  };

  static MAKE_ROTATION_2D = {
    id: "2d.primitive.rotation",
    category: "2D Primitives",
    label: "Degrees to Rotation",
    inputs: [
      { id: "degrees", label: "Degrees", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "rotation", label: "Rotation", type: PinTypes.ROTATION_2D }],
    expr: (_n, inp) => `new GameLib2D.Rotation(${inp.degrees})`
  };

  // --- Sprites ---
  static CREATE_SPRITE = {
    id: "2d.sprite.create",
    category: "2D Sprites",
    label: "Create Sprite",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 100 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 100 },
      { id: "w", label: "Width", type: PinTypes.NUMBER, defaultValue: 32 },
      { id: "h", label: "Height", type: PinTypes.NUMBER, defaultValue: 32 },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "sprite", label: "Sprite", type: PinTypes.SPRITE_2D }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.sprite} = new GameLib2D.Sprite(new GameLib2D.Coord(${inp.x}, ${inp.y}), new GameLib2D.Size(${inp.w}, ${inp.h}), ${inp.scene});`
  };

  static SET_SPRITE_IMAGE = {
    id: "2d.sprite.setImage",
    category: "2D Sprites",
    label: "Set Sprite Image",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "sprite", label: "Sprite", type: PinTypes.SPRITE_2D },
      { id: "url", label: "Image URL", type: PinTypes.STRING, defaultValue: "" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `GameLib2D.GameLib.spriteImage(${inp.sprite}, ${inp.url});`
  };

  static SET_SPRITE_STYLE = {
    id: "2d.sprite.setStyle",
    category: "2D Sprites",
    label: "Set Sprite Color & Rotation",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "sprite", label: "Sprite", type: PinTypes.SPRITE_2D },
      { id: "fillColor", label: "Fill Color", type: PinTypes.COLOR_CSS, defaultValue: "#4fc3f7" },
      { id: "rotationRad", label: "Rotation (Rad)", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) =>
      `${inp.sprite}.fillColor = ${inp.fillColor};\n${inp.sprite}.rotation = ${inp.rotationRad};`
  };

  static MOVE_TOWARD_2D = {
    id: "2d.sprite.moveToward",
    category: "2D Sprites",
    label: "Move Sprite Toward",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "sprite", label: "Sprite", type: PinTypes.SPRITE_2D },
      { id: "target", label: "Target", type: PinTypes.COORD_2D },
      { id: "speed", label: "Speed", type: PinTypes.NUMBER, defaultValue: 3 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.sprite}.moveToward(${inp.target}, ${inp.speed});`
  };

  static MOVE_AWAY_2D = {
    id: "2d.sprite.moveAway",
    category: "2D Sprites",
    label: "Move Sprite Away",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "sprite", label: "Sprite", type: PinTypes.SPRITE_2D },
      { id: "target", label: "Target", type: PinTypes.COORD_2D },
      { id: "speed", label: "Speed", type: PinTypes.NUMBER, defaultValue: 3 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.sprite}.moveAway(${inp.target}, ${inp.speed});`
  };

  static CHECK_COLLISION_2D = {
    id: "2d.sprite.checkCollision",
    category: "2D Sprites",
    label: "Check Sprite Overlap",
    inputs: [
      { id: "spriteA", label: "Sprite A", type: PinTypes.SPRITE_2D },
      { id: "spriteB", label: "Sprite B", type: PinTypes.SPRITE_2D }
    ],
    outputs: [{ id: "hit", label: "Overlapping", type: PinTypes.BOOLEAN }],
    expr: (_n, inp) => `${inp.spriteA}.checkCollision(${inp.spriteB})`
  };

  static CHECK_BOUNDS_2D = {
    id: "2d.sprite.checkBounds",
    category: "2D Sprites",
    label: "Check Sprite Bounds",
    inputs: [{ id: "sprite", label: "Sprite", type: PinTypes.SPRITE_2D }],
    outputs: [{ id: "inBounds", label: "In Bounds", type: PinTypes.BOOLEAN }],
    expr: (_n, inp) => `${inp.sprite}.checkBounds()`
  };

  static ON_SPRITE_BOUNDS_2D = {
    id: "2d.sprite.onBounds",
    category: "2D Sprites",
    label: "On Sprite Bounds Trigger",
    isEvent: true,
    inputs: [{ id: "sprite", label: "Sprite", type: PinTypes.SPRITE_2D }],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp, { body }) =>
      `${inp.sprite}.addTrigger("bounds", () => {\n${body("exec")}\n});`
  };

  // --- 2D Physics ---
  static ADD_RIGID_BODY_2D = {
    id: "2d.physics.addRigidBody",
    category: "2D Physics",
    label: "Add 2D RigidBody",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "sprite", label: "Sprite", type: PinTypes.SPRITE_2D },
      { id: "shape", label: "Shape", type: PinTypes.STRING, defaultValue: "box", options: ["box", "circle"] },
      { id: "mass", label: "Mass", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "friction", label: "Friction", type: PinTypes.NUMBER, defaultValue: 0.2 },
      { id: "restitution", label: "Restitution", type: PinTypes.NUMBER, defaultValue: 0.5 },
      { id: "isStatic", label: "Static", type: PinTypes.BOOLEAN, defaultValue: false },
      { id: "isTrigger", label: "Trigger", type: PinTypes.BOOLEAN, defaultValue: false }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "body", label: "RigidBody", type: PinTypes.RIGID_BODY_2D }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.body} = game.physics.addBody(new GameLib2D.Physics.RigidBody(${inp.sprite}, { shape: ${inp.shape}, mass: ${inp.mass}, friction: ${inp.friction}, restitution: ${inp.restitution}, isStatic: ${inp.isStatic}, isTrigger: ${inp.isTrigger} }));`
  };

  static APPLY_FORCE_2D = {
    id: "2d.physics.applyForce",
    category: "2D Physics",
    label: "Apply Force (2D)",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "body", label: "RigidBody", type: PinTypes.RIGID_BODY_2D },
      { id: "fx", label: "Force X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "fy", label: "Force Y", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.body}.applyForce(${inp.fx}, ${inp.fy});`
  };

  static APPLY_IMPULSE_2D = {
    id: "2d.physics.applyImpulse",
    category: "2D Physics",
    label: "Apply Impulse (2D)",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "body", label: "RigidBody", type: PinTypes.RIGID_BODY_2D },
      { id: "ix", label: "Impulse X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "iy", label: "Impulse Y", type: PinTypes.NUMBER, defaultValue: -10 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.body}.applyImpulse(${inp.ix}, ${inp.iy});`
  };

  static SET_BODY_POS_2D = {
    id: "2d.physics.setPosition",
    category: "2D Physics",
    label: "Set Body Position (2D)",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "body", label: "RigidBody", type: PinTypes.RIGID_BODY_2D },
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.body}.setPosition(${inp.x}, ${inp.y});`
  };

  static ON_COLLISION_2D = {
    id: "2d.physics.onCollision",
    category: "2D Physics",
    label: "On 2D Physics Collision",
    isEvent: true,
    inputs: [
      { id: "phase", label: "Event", type: PinTypes.STRING, defaultValue: "collisionenter", options: ["collisionenter", "collisionstay", "collisionexit"] }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "bodyA", label: "Body A", type: PinTypes.RIGID_BODY_2D },
      { id: "bodyB", label: "Body B", type: PinTypes.RIGID_BODY_2D }
    ],
    compile: (_n, inp, { body, vars }) =>
      `game.physics.on(${inp.phase}, (event) => {\n  const ${vars.bodyA} = event.bodyA;\n  const ${vars.bodyB} = event.bodyB;\n${body("exec")}\n});`
  };

  static RAYCAST_2D = {
    id: "2d.physics.raycast",
    category: "2D Physics",
    label: "Raycast (2D)",
    inputs: [
      { id: "x1", label: "Start X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "y1", label: "Start Y", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "x2", label: "End X", type: PinTypes.NUMBER, defaultValue: 100 },
      { id: "y2", label: "End Y", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "hit", label: "Hit Result", type: PinTypes.OBJECT }],
    expr: (_n, inp) => `game.physics.raycast(${inp.x1}, ${inp.y1}, ${inp.x2}, ${inp.y2})`
  };

  // --- 2D Particles ---
  static CREATE_EMITTER_2D = {
    id: "2d.particles.create",
    category: "2D Particles",
    label: "Create 2D Particle Emitter",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "options", label: "Options", type: PinTypes.OBJECT, defaultValue: {} },
      { id: "scene", label: "Scene", type: PinTypes.STRING, defaultValue: "init" }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "emitter", label: "Emitter", type: PinTypes.EMITTER_2D }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.emitter} = new GameLib2D.Particles.Emitter(${inp.options}, ${inp.scene});`
  };

  static EMIT_PARTICLES_2D = {
    id: "2d.particles.emit",
    category: "2D Particles",
    label: "Emit 2D Particles",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "emitter", label: "Emitter", type: PinTypes.EMITTER_2D },
      { id: "count", label: "Count", type: PinTypes.NUMBER, defaultValue: 20 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.emitter}.emit(${inp.count});`
  };

  static EMITTER_CONTROL_2D = {
    id: "2d.particles.control",
    category: "2D Particles",
    label: "Control 2D Emitter",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "emitter", label: "Emitter", type: PinTypes.EMITTER_2D },
      { id: "action", label: "Action", type: PinTypes.STRING, defaultValue: "play", options: ["play", "pause", "stop"] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (n, inp) => `${inp.emitter}.${n.data.action || "play"}();`
  };

  // --- 2D Constants ---
  static CONST_COORD_2D = {
    id: "2d.const.coord",
    category: "2D Constants",
    label: "Coord (2D) Constant",
    inputs: [
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 0 }
    ],
    outputs: [{ id: "value", label: "Coord (2D)", type: PinTypes.COORD_2D }],
    expr: (_n, inp) => `new GameLib2D.Coord(${inp.x}, ${inp.y})`
  };

  static CONST_SIZE_2D = {
    id: "2d.const.size",
    category: "2D Constants",
    label: "Size (2D) Constant",
    inputs: [
      { id: "w", label: "W", type: PinTypes.NUMBER, defaultValue: 32 },
      { id: "h", label: "H", type: PinTypes.NUMBER, defaultValue: 32 }
    ],
    outputs: [{ id: "value", label: "Size (2D)", type: PinTypes.SIZE_2D }],
    expr: (_n, inp) => `new GameLib2D.Size(${inp.w}, ${inp.h})`
  };

  static CONST_BOX_2D = {
    id: "2d.const.box",
    category: "2D Constants",
    label: "Box (2D) Constant",
    inputs: [
      { id: "x", label: "X", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "y", label: "Y", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "w", label: "W", type: PinTypes.NUMBER, defaultValue: 32 },
      { id: "h", label: "H", type: PinTypes.NUMBER, defaultValue: 32 }
    ],
    outputs: [{ id: "value", label: "Box (2D)", type: PinTypes.BOX_2D }],
    expr: (_n, inp) =>
      `new GameLib2D.Box(new GameLib2D.Coord(${inp.x}, ${inp.y}), new GameLib2D.Size(${inp.w}, ${inp.h}))`
  };

  static CONST_ROTATION_2D = {
    id: "2d.const.rotation",
    category: "2D Constants",
    label: "Rotation (2D) Constant",
    inputs: [{ id: "degrees", label: "Degrees", type: PinTypes.NUMBER, defaultValue: 0 }],
    outputs: [{ id: "value", label: "Rotation (2D)", type: PinTypes.ROTATION_2D }],
    expr: (_n, inp) => `new GameLib2D.Rotation(${inp.degrees})`
  };

  static CONST_SPRITE_2D = {
    id: "2d.const.sprite",
    category: "2D Constants",
    label: "Null Sprite (2D)",
    inputs: [],
    outputs: [{ id: "value", label: "Sprite (2D)", type: PinTypes.SPRITE_2D }],
    expr: () => `null`
  };

  static CONST_RENDERABLE_2D = {
    id: "2d.const.renderable",
    category: "2D Constants",
    label: "Null Renderable (2D)",
    inputs: [],
    outputs: [{ id: "value", label: "Renderable (2D)", type: PinTypes.RENDERABLE_2D }],
    expr: () => `null`
  };

  static CONST_RIGID_BODY_2D = {
    id: "2d.const.rigidBody",
    category: "2D Constants",
    label: "Null RigidBody (2D)",
    inputs: [],
    outputs: [{ id: "value", label: "RigidBody (2D)", type: PinTypes.RIGID_BODY_2D }],
    expr: () => `null`
  };

  static CONST_EMITTER_2D = {
    id: "2d.const.emitter",
    category: "2D Constants",
    label: "Null Emitter (2D)",
    inputs: [],
    outputs: [{ id: "value", label: "Emitter (2D)", type: PinTypes.EMITTER_2D }],
    expr: () => `null`
  };

  static getAll() {
    return Object.values(GameLib2DBlocks).filter((v) => v && typeof v === "object" && v.id);
  }
}

export { GameLib2DBlocks };
