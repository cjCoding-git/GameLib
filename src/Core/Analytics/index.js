import { Utils } from "../Utils.js"
// Protocol for reporting game analytics to global server
import { GlobalCollector } from "./GlobalCollector.js"
// Base event type class
import { Event } from "./Event.js"
// All event type definitions and structures (both global and built-in custom events)
import { EventTypes } from "./EventTypes/index.js"
// Game-specific analytics configuration structure
import { Config } from "./Config.js"
// Protocol for reporting game analytics to a custom server
import { CustomCollector } from "./CustomCollector.js"
// Hooks for the game engine to call to report global analytics events
import { GlobalHooks } from "./GlobalHooks.js"
class Analytics {
  constructor() {
    this._sessionId = Utils.getRandomValues(256);
    this._globalCollector = new GlobalCollector(this._sessionId);
    this._globalHooks = new GlobalHooks(this._globalCollector);
    this._config = null;
    this.customCollector = null;
  }
  setConfig(config) {
    this._globalCollector._setConfig(config);
    this._config = config;
    this._reportGlobalEvent(new EventTypes.ConfigChanged(config));
  }
  _reportGlobalEvent(eventId) {
    this._globalHooks.report(eventId);
  }
  static GlobalCollector = GlobalCollector;
  static Event = Event;
  static EventTypes = EventTypes;
  static Config = Config;
  static CustomCollector = CustomCollector;
  static GlobalHooks = GlobalHooks;
}
export {
  Analytics
}
