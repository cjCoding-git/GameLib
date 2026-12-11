import { BlockManager } from "./BlockManager.js"
import { Block } from "./Block.js"
class Blocks {
  constructor() {
    throw new GameLibCore.Error("Class Blocks may not be constructed!");
  }
  static BlockManager = BlockManager;
  static Block = Block;
}
export { Blocks }
