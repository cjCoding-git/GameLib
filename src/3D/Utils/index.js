import { GameLibError } from "../../Core/Error.js"
import { ModelConverters } from "./ModelConverters.js"
class Utils {
  constructor() {
    throw new GameLibError("Class GameLib3D.Utils may not be constructed!");
  }
  static ModelConverters = ModelConverters;
}
export {
  Utils
}
