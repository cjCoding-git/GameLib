import { Event } from "../Event.js"
class EngineError extends Event {
  constructor(error, component = "engine") {
    const errorType = error && typeof error.name === "string" ? error.name.slice(0, 80) : "Error";
    const safeComponent = typeof component === "string" ? component.slice(0, 80) : "engine";
    // Avoid sending exception messages and stack traces, which can contain game data.
    super("EngineError", { component: safeComponent, errorType });
  }
}
export { EngineError }
