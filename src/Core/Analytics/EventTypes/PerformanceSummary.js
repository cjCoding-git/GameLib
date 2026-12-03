import { Event } from "../Event.js"
class PerformanceSummary extends Event {
  constructor(sample) {
    super("PerformanceSummary", sample);
  }
}
export { PerformanceSummary }
