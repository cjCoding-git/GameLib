import { Event } from "../Event.js"
class ConfigChanged extends Event {
  constructor() {
    // Deliberately do not include game name, custom endpoint or arbitrary config.
    super("ConfigChanged", { customAnalyticsConfigured: true });
  }
}
export { ConfigChanged }
