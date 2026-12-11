import { JS } from "./JS.js"
import { JSON } from "./JSON.js"
import { GLSL } from "./GLSL.js"
class Languages {
  constructor() {
    throw new GameLibCore.Error("Class Languages may not be constructed!");
  }
  static JS = JS;
  static JSON = JSON;
  static GLSL = GLSL;
}
