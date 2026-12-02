class Config {
  constructor(options = {}) {
    if (typeof options === "string") options = { gameName: options };
    const gameName = typeof options.gameName === "string" ? options.gameName.trim() : "";
    const customServer = typeof options.customServer === "string" ? options.customServer.trim() : "";
    if (!gameName) throw new TypeError("Analytics.Config requires a non-empty gameName.");
    if (!customServer) throw new TypeError("Analytics.Config requires a customServer URL.");
    let parsed;
    try { parsed = new URL(customServer); } catch (error) {
      throw new TypeError("Analytics.Config customServer must be a valid URL.");
    }
    if (parsed.protocol !== "ws:" && parsed.protocol !== "wss:") {
      throw new TypeError("Analytics.Config customServer must use ws:// or wss://.");
    }
    if (parsed.username || parsed.password) throw new TypeError("Do not put credentials in customServer.");
    this.gameName = gameName;
    this.customServer = parsed.toString();
  }
}
export { Config }
