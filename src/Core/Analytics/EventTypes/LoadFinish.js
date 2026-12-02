import { Event } from "../Event.js"
class LoadFinish extends Event {
  constructor() {
    super("LoadFinish");
  }
}
export {
  LoadFinish
}
