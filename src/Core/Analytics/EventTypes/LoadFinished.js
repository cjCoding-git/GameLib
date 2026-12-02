import { Event } from "../Event.js"
class LoadFinished extends Event {
  constructor() {
    super("LoadFinished");
  }
}
export {
  LoadFinished
}
