import { Event } from "../Event.js"
class FeatureUsed extends Event {
  constructor(feature) {
    super("FeatureUsed", { feature });
  }
}
export { FeatureUsed }
