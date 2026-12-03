import { Utils } from "../Utils.js"

function getBrowserFamily(userAgent) {
  const ua = userAgent || "";
  if (/Edg\//.test(ua)) return "Edge";
  if (/Firefox\//.test(ua)) return "Firefox";
  if (/Chrome\//.test(ua) && !/Chromium\//.test(ua)) return "Chrome";
  if (/Chromium\//.test(ua)) return "Chromium";
  if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) return "Safari";
  return "Other";
}

function getOSFamily(userAgent) {
  const ua = userAgent || "";
  if (/Android/i.test(ua)) return "Android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
  if (/Windows/i.test(ua)) return "Windows";
  if (/Mac OS/i.test(ua)) return "macOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Other";
}

function getDeviceClass(userAgent) {
  const ua = userAgent || "";
  if (/iPad|Tablet/i.test(ua)) return "tablet";
  if (/Mobi|iPhone|Android/i.test(ua)) return "mobile";
  return "desktop";
}

class Event {
  constructor(name, properties = {}) {
    this.sessionId = null;
    this.id = Utils.UUID();
    this.name = name;
    this.timestamp = Date.now();
    const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
    this.runtime = {
      gameLibVersion: "1.2.2",
      browser: getBrowserFamily(ua),
      os: getOSFamily(ua),
      deviceClass: getDeviceClass(ua),
      graphicsSupport: Utils.getGraphicsSupport()
    };
    Object.assign(this, properties);
  }
}
export { Event }
