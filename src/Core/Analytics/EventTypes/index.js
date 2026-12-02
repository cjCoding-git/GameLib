import { GameLibError } from "../../Error.js"
import { CreateEngine } from "./CreateEngine.js"
import { LoadFinish } from "./LoadFinish.js"
import { LoadStart } from "./LoadStart.js"
import { ConfigChanged } from "./ConfigChanged.js"
import { CustomEvent } from "./CustomEvent.js"
import { EngineError } from "./EngineError.js"
class EventTypes {
  constructor() {
    throw new GameLibError("Class EventTypes may not be constructed!");
  }
  static CreateEngine = CreateEngine;
  static LoadFinish = LoadFinish;
  static LoadStart = LoadStart;
  static ConfigChanged = ConfigChanged;
  static CustomEvent = CustomEvent;
  static EngineError = EngineError;
}
export { EventTypes }
