import { GameLibCore } from "./index.js"
class Utils {
  constructor() {
    throw new GameLibCore.Error("Class Utils may not be constructed!");
  }
  static getPreciseTimestamp() {
    try {
      return performance.now() || Date.now();
    } catch(err) {
      return Date.now();
    }
  }
  static createCanvas(width, height) {
    var element = document.createElement('canvas');
    element.width = width;
    element.height = height;
    return element;
  }
  static getRandomListItem(list) {
    var index = Math.floor(Math.random() * list.length);
    return list[index];
  }
  static getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
  }
  static getRandomDigits(numberOfDigits) {
    var digits = "0123456789";
    var resultString = "";
    for (var i = 0; i < numberOfDigits; i++) {
      var randomNumber = Utils.getRandomInt(0, digits.length);
      var newDigit = digits.substring(randomNumber, randomNumber + 1);
      resultString += newDigit;
    }
    return resultString;
  }
  static UUID() {
    return crypto.randomUUID();
  }
  static getGraphicsSupport() {
    const canvas = document.createElement('canvas');
    var hasContext = (type) => {
      try {
        return !!(canvas.getContext && canvas.getContext(type));
      } catch (e) {
        return false;
      }
    };
    return {
      canvas2d: hasContext('2d'),
      webgl1: !!window.WebGLRenderingContext && (hasContext('webgl') || hasContext('experimental-webgl')),
      webgl2: !!window.WebGL2RenderingContext && hasContext('webgl2'),
      offscreenCanvas: typeof OffscreenCanvas !== 'undefined',
      webgpu: 'gpu' in navigator,
      htmlInCanvas: 'content' in canvas && typeof canvas.drawElementImage === 'function'
    };
  }
  static getRandomValues(length) {
    var values = new Uint32Array(length);
    crypto.getRandomValues(values);
    return Array.from(values);
  }
  static getRandomString(length) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    const charLen = chars.length;
    const maxValidByte = 256 - (256 % charLen);
    let result = '';
    const buffer = new Uint8Array(length);
    while (result.length < length) {
      crypto.getRandomValues(buffer);
      for (let i = 0; i < buffer.length && result.length < length; i++) {
        if (buffer[i] < maxValidByte) {
          result += chars[buffer[i] % charLen];
        }
      }
    }
    return result;
  }
}
export {
  Utils
}
