import { UIObject } from "./UIObject.js"
class UIText extends UIObject {
  constructor(gameLib, scene, x, y, width, height, text, options={}) {
    super(gameLib, scene, x, y, width, height, options.color);
    this.isTexturedUI = true;
    this.source = document.createElement('canvas');
    this.source.width = Math.max(1, Math.ceil(width));
    this.source.height = Math.max(1, Math.ceil(height));
    this.text = text;
    this.font = options.font || "24px sans-serif";
    this.fillStyle = options.fillStyle || "#ffffff";
    this.textAlign = options.textAlign || "left";
    this.textBaseline = options.textBaseline || "top";
    this.textureDirty = true;
    this._drawText();
  }
  setText(text) {
    this.text = text;
    this._drawText();
    return this;
  }
  _drawText() {
    var ctx = this.source.getContext('2d');
    ctx.clearRect(0, 0, this.source.width, this.source.height);
    ctx.font = this.font;
    ctx.fillStyle = this.fillStyle;
    ctx.textAlign = this.textAlign;
    ctx.textBaseline = this.textBaseline;

    var x = this.source.width / 2;
    if(this.textAlign === "left" || this.textAlign === "start") x = 0;
    if(this.textAlign === "right" || this.textAlign === "end") x = this.source.width;

    var y = 0;
    if(this.textBaseline === "middle") {
      y = this.source.height / 2;
    } else if(this.textBaseline === "alphabetic") {
      var metrics = ctx.measureText(this.text);
      var ascent = metrics.actualBoundingBoxAscent || metrics.fontBoundingBoxAscent || 0;
      var descent = metrics.actualBoundingBoxDescent || metrics.fontBoundingBoxDescent || 0;
      y = (this.source.height + ascent - descent) / 2;
    } else if(this.textBaseline === "ideographic" || this.textBaseline === "bottom") {
      y = this.source.height;
    }

    ctx.fillText(this.text, x, y, this.source.width);
    this.textureDirty = true;
  }
}
export {
  UIText
}
