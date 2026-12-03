import { Utils } from "../Utils.js"
import { GlobalCollector } from "./GlobalCollector.js"
import { Event } from "./Event.js"
import { EventTypes } from "./EventTypes/index.js"
import { Config } from "./Config.js"
import { CustomCollector } from "./CustomCollector.js"
import { GlobalHooks } from "./GlobalHooks.js"
const PERFORMANCE_REPORT_INTERVAL_MS = 30000;
class Analytics {
  constructor() {
    this._sessionId = Utils.getRandomString(40);
    this._globalCollector = new GlobalCollector(this._sessionId);
    this._globalHooks = new GlobalHooks(this._globalCollector);
    this._config = null;
    this.customCollector = null;
    this._reportedFeatures = new Set();
    this._frameRates = [];
    this._lastPerformanceReportAt = Date.now();
  }
  setConfig(config) {
    const validatedConfig = config instanceof Config ? config : new Config(config);
    if (this.customCollector) this.customCollector.close();
    this._config = validatedConfig;
    this._globalCollector._setConfig(validatedConfig);
    this.customCollector = new CustomCollector(validatedConfig, this._sessionId);
    this._reportGlobalEvent(new EventTypes.ConfigChanged());
    return this;
  }
  reportCustomEvent(name, properties = {}) {
    if (!this._config || !this.customCollector) throw new Error("Custom analytics requires setConfig({ gameName, customServer }) first.");
    if (typeof name !== "string" || !/^[a-zA-Z0-9_.-]{1,100}$/.test(name)) throw new TypeError("Invalid custom event name.");
    if (!properties || typeof properties !== "object" || Array.isArray(properties)) throw new TypeError("Custom event properties must be an object.");
    const event = new EventTypes.CustomEvent(name, properties);
    event.sessionId = this._sessionId;
    return this.customCollector.send(event);
  }
  reportEngineError(error, component = "engine") {
    this._reportGlobalEvent(new EventTypes.EngineError(error, component));
  }
  reportFeatureUsed(feature) {
    if (typeof feature !== "string" || !/^[a-zA-Z0-9_.-]{1,80}$/.test(feature) || this._reportedFeatures.has(feature)) return;
    this._reportedFeatures.add(feature);
    this._reportGlobalEvent(new EventTypes.FeatureUsed(feature));
  }
  recordFrameRate(fps) {
    if (!Number.isFinite(fps) || fps <= 0) return;
    this._frameRates.push(fps);
    if (this._frameRates.length > 120) this._frameRates.shift();
    const now = Date.now();
    if (now - this._lastPerformanceReportAt < PERFORMANCE_REPORT_INTERVAL_MS) return;
    const samples = this._frameRates;
    if (!samples.length) return;
    const sorted = samples.slice().sort((a, b) => a - b);
    const average = samples.reduce((sum, value) => sum + value, 0) / samples.length;
    this._reportGlobalEvent(new EventTypes.PerformanceSummary({
      sampleCount: samples.length,
      averageFps: Math.round(average),
      medianFps: Math.round(sorted[Math.floor(sorted.length / 2)]),
      minFps: Math.round(sorted[0]),
      maxFps: Math.round(sorted[sorted.length - 1])
    }));
    this._frameRates = [];
    this._lastPerformanceReportAt = now;
  }
  _reportGlobalEvent(eventId) { this._globalHooks.report(eventId); }
  close() {
    this._globalCollector.close();
    if (this.customCollector) this.customCollector.close();
  }
  static GlobalCollector = GlobalCollector;
  static Event = Event;
  static EventTypes = EventTypes;
  static Config = Config;
  static CustomCollector = CustomCollector;
  static GlobalHooks = GlobalHooks;
}
export { Analytics }
