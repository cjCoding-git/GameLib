import { GameLibError } from "./Error.js"
class ScriptError extends GameLibError {
  constructor(message, options) {
    super(message);
    this.name = "ScriptError";
  }
}
export {
  ScriptError
}
