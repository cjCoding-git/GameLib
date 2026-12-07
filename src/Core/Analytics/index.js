import { Utils } from "../Utils.js"
import { GlobalCollector } from "./GlobalCollector.js"
import { Event } from "./Event.js"
import { EventTypes } from "./EventTypes/index.js"
import { Config } from "./Config.js"
import { CustomCollector } from "./CustomCollector.js"
import { GlobalHooks } from "./GlobalHooks.js"
const PERFORMANCE_REPORT_INTERVAL_MS = 30000;
const PERFORMANCE_SAMPLE_INTERVAL_MS = 1000;
class Analytics {
  constructor(enable, options = {}) {
    this._sessionId = Utils.getRandomString(40);
    this._config = null;
    this.customCollector = null;
    this._globalCollector = null;
    this._globalHooks = null;
    this._optedOut = false;
    this._reportedFeatures = new Set();
    this._frameRates = [];
    this._autoFrameRate = Boolean(options.autoFrameRate);
    this._frameRateFrameCount = 0;
    this._frameRateWindowStartedAt = 0;
    this._lastFrameRateSampleAt = 0;
    this._lastPerformanceReportAt = 0;
    this._frameRateRequest = null;
    if(!enable) this.setOptOut(true);
    this._createCollectors();
    if (this._autoFrameRate) this._startFrameRateMonitor();
  }
  _createCollectors() {
    if (this._optedOut) return;
    this._globalCollector = new GlobalCollector(this._sessionId);
    this._globalHooks = new GlobalHooks(this._globalCollector);
    if (this._config) {
      this._globalCollector._setConfig(this._config);
      this.customCollector = new CustomCollector(this._config, this._sessionId);
    }
  }
  setOptOut(optedOut = true) {
    const nextValue = Boolean(optedOut);
    if (nextValue === this._optedOut) return this;
    this._optedOut = nextValue;
    this._frameRates = [];
    this._frameRateFrameCount = 0;
    this._frameRateWindowStartedAt = 0;
    this._lastFrameRateSampleAt = 0;
    this._lastPerformanceReportAt = 0;
    if (this._optedOut) {
      this._stopFrameRateMonitor();
      if (this._globalCollector) this._globalCollector.close();
      if (this.customCollector) this.customCollector.close();
      this._globalCollector = null;
      this._globalHooks = null;
      this.customCollector = null;
    } else {
      this._createCollectors();
      if (this._autoFrameRate) this._startFrameRateMonitor();
    }
    return this;
  }
  get optedOut() {
    return this._optedOut;
  }
  setConfig(config) {
    const validatedConfig = config instanceof Config ? config : new Config(config);
    if (this.customCollector) this.customCollector.close();
    this._config = validatedConfig;
    if (!this._optedOut) {
      this._globalCollector._setConfig(validatedConfig);
      this.customCollector = new CustomCollector(validatedConfig, this._sessionId);
      this._reportGlobalEvent(new EventTypes.ConfigChanged());
    }
    return this;
  }
  reportCustomEvent(name, properties = {}) {
    if (this._optedOut) return false;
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
    if (this._optedOut || typeof feature !== "string" || !/^[a-zA-Z0-9_.-]{1,80}$/.test(feature) || this._reportedFeatures.has(feature)) return;
    this._reportedFeatures.add(feature);
    this._reportGlobalEvent(new EventTypes.FeatureUsed(feature));
  }
  setAutoFrameRate(enabled = true) {
    this._autoFrameRate = Boolean(enabled);
    this._frameRates = [];
    this._frameRateFrameCount = 0;
    this._frameRateWindowStartedAt = 0;
    this._lastFrameRateSampleAt = 0;
    this._lastPerformanceReportAt = 0;
    if (this._autoFrameRate && !this._optedOut) this._startFrameRateMonitor();
    else this._stopFrameRateMonitor();
    return this;
  }
  get autoFrameRate() {
    return this._autoFrameRate;
  }
  _startFrameRateMonitor() {
    if (this._frameRateRequest !== null || typeof requestAnimationFrame !== "function" || this._optedOut) return;
    this._frameRateWindowStartedAt = 0;
    const sampleFrame = timestamp => {
      this._frameRateRequest = null;
      if (!this._autoFrameRate || this._optedOut) return;
      if (!this._frameRateWindowStartedAt) {
        this._frameRateWindowStartedAt = timestamp;
        this._lastFrameRateSampleAt = timestamp;
      }
      this._frameRateFrameCount++;
      if (timestamp - this._lastFrameRateSampleAt >= PERFORMANCE_SAMPLE_INTERVAL_MS) {
        const elapsed = timestamp - this._frameRateWindowStartedAt;
        const fps = this._frameRateFrameCount * 1000 / elapsed;
        this._recordFrameRateSample(fps, Date.now());
        this._frameRateFrameCount = 0;
        this._frameRateWindowStartedAt = timestamp;
        this._lastFrameRateSampleAt = timestamp;
      }
      this._frameRateRequest = requestAnimationFrame(sampleFrame);
    };
    this._frameRateRequest = requestAnimationFrame(sampleFrame);
  }
  _stopFrameRateMonitor() {
    if (this._frameRateRequest !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this._frameRateRequest);
    }
    this._frameRateRequest = null;
  }
  recordFrameRate(fps) {
    if (this._optedOut || !Number.isFinite(fps) || fps <= 0) return;
    this._recordFrameRateSample(fps, Date.now());
  }
  _recordFrameRateSample(fps, now) {
    this._frameRates.push(fps);
    if (!this._lastPerformanceReportAt) this._lastPerformanceReportAt = now;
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
  _reportGlobalEvent(eventId) {
    if (!this._optedOut && this._globalHooks) this._globalHooks.report(eventId);
  }
  close() {
    this._stopFrameRateMonitor();
    if (this._globalCollector) this._globalCollector.close();
    if (this.customCollector) this.customCollector.close();
    this._globalCollector = null;
    this._globalHooks = null;
    this.customCollector = null;
  }
  static GlobalCollector = GlobalCollector;
  static Event = Event;
  static EventTypes = EventTypes;
  static Config = Config;
  static CustomCollector = CustomCollector;
  static GlobalHooks = GlobalHooks;
}
export { Analytics }
