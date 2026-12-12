import { PinTypes } from "./Types.js";
import { LogicBlocks } from "./Logic.js";
import { GameLibCoreBlocks } from "./Core.js";
import { GameLib2DBlocks } from "./2D.js";
import { GameLib3DBlocks } from "./3D.js";
import { ShaderBlocks } from "./Shader.js";
import { TerrainBlocks } from "./Terrain.js";

class BlockTypes {
  constructor() {
    throw new GameLibCore.Error("Class BlockTypes may not be constructed!");
  }

  static PinTypes = PinTypes;
  static LogicBlocks = LogicBlocks;
  static GameLibCoreBlocks = GameLibCoreBlocks;
  static GameLib2DBlocks = GameLib2DBlocks;
  static GameLib3DBlocks = GameLib3DBlocks;
  static ShaderBlocks = ShaderBlocks;
  static TerrainBlocks = TerrainBlocks;

  static normalizeBlocks(BlockClass) {
    return BlockClass.getAll().map((def) => ({
      ...def,
      typeId: def.typeId || def.id,
      title: def.title || def.label,
      undeletable: Boolean(def.undeletable || def.isEvent || def.isOutput),
      inputs: (def.inputs || []).map((pin) => ({
        ...pin,
        literal: pin.literal !== undefined ? pin.literal : pin.defaultValue,
        editable: pin.editable !== undefined ? pin.editable : true
      }))
    }));
  }
}

export { BlockTypes };
