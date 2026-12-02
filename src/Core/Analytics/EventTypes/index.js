import { GameLibError } from "../../Error.js"
import { CreateEngine } from "./CreateEngine.js"
import { LoadFinish } from "./LoadFinish.js"
class EventTypes {
  constructor() {
    throw new GameLibError("Class EventTypes may not be constructed!");
  }
  static CreateEngine = CreateEngine;
  static LoadFinish = LoadFinish;
}
export {
  EventTypes
}
