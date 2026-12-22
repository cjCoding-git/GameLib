import { GameLibCore } from "./index.js"
class Loading {
  constructor() {
    throw new GameLibCore.Error("Class Loading may not be constructed!");
  }
  static DEFAULT_CONFIG = {
    background: "#10131c",
    logo: null,
    status: "Loading…",
    progress: null,
    textColor: "#ffffff",
    mutedTextColor: "#aab3c5",
    progressTrackColor: "#343b4d",
    progressColor: "#78e0a3",
    accentColor: "#78e0a3",
    font: "16px sans-serif",
    title: "LOADING",
    titleFont: "bold 36px sans-serif",
    progressWidth: 280,
    progressHeight: 12,
    logoWidth: 96,
    logoHeight: 96,
    padding: 24
  };
  static render(canvas, ctx, config = {}) {
    if (!canvas || !ctx || typeof ctx.save !== "function") {
      return;
    }

    const isDrawable = (img) =>
      Boolean(img && img.complete !== false && (img.naturalWidth || img.width || 0) > 0);

    const traceRoundRect = (x, y, w, h, r) => {
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(x, y, w, h, r);
        return;
      }
      const rad = Math.max(0, Math.min(r, w / 2, h / 2));
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    };

    const options = { ...Loading.DEFAULT_CONFIG, ...(config || {}) };
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const progressHeight = Math.max(1, Number(options.progressHeight) || Loading.DEFAULT_CONFIG.progressHeight);
    const percentageWidth = Number.isFinite(options.progress) ? 42 : 0;
    const percentageGap = percentageWidth > 0 ? 12 : 0;
    const maxBarWidth = Math.max(0, width - options.padding * 2 - percentageWidth - percentageGap);
    const progressWidth = Math.min(Math.max(0, options.progressWidth), maxBarWidth);
    const barX = centerX - progressWidth / 2;
    const progressY = centerY + 36;
    const radius = progressHeight / 2;

    ctx.save();
    try {
      ctx.fillStyle = options.background || Loading.DEFAULT_CONFIG.background;
      ctx.fillRect(0, 0, width, height);

      if (isDrawable(options.backgroundImage)) {
        const rawOpacity = options.backgroundImageOpacity;
        const opacity = rawOpacity == null ? 1 : Number(rawOpacity);
        ctx.save();
        try {
          ctx.globalAlpha = Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : 1;
          ctx.drawImage(options.backgroundImage, 0, 0, width, height);
        } finally {
          ctx.restore();
        }
      }

      let titleY = centerY - 30;
      if (isDrawable(options.logo)) {
        const logoWidth = Math.min(options.logoWidth, Math.max(0, width - options.padding * 2));
        const logoHeight = Math.min(options.logoHeight, Math.max(0, height - options.padding * 2));
        ctx.drawImage(options.logo, centerX - logoWidth / 2, centerY - 112, logoWidth, logoHeight);
        titleY = centerY + 10;
      }

      if (options.title) {
        ctx.fillStyle = options.textColor;
        ctx.font = options.titleFont;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(options.title, centerX, titleY);
      }

      ctx.fillStyle = options.progressTrackColor;
      ctx.beginPath();
      traceRoundRect(barX, progressY, progressWidth, progressHeight, radius);
      ctx.fill();

      if (Number.isFinite(options.progress)) {
        const progress = Math.min(1, Math.max(0, options.progress));
        const fillWidth = progressWidth * progress;
        if (fillWidth > 0) {
          ctx.fillStyle = options.progressColor;
          ctx.beginPath();
          traceRoundRect(barX, progressY, fillWidth, progressHeight, Math.min(radius, fillWidth / 2));
          ctx.fill();
        }
        ctx.fillStyle = options.mutedTextColor;
        ctx.font = "12px sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(`${Math.round(progress * 100)}%`, barX + progressWidth + percentageGap, progressY + progressHeight / 2);
      } else {
        const segmentWidth = Math.max(24, progressWidth * 0.28);
        const travel = progressWidth + segmentWidth;
        const offset = (Date.now() / 8) % travel;
        const segmentX = barX + offset - segmentWidth;
        ctx.save();
        try {
          ctx.beginPath();
          traceRoundRect(barX, progressY, progressWidth, progressHeight, radius);
          ctx.clip();
          ctx.fillStyle = options.progressColor;
          ctx.beginPath();
          traceRoundRect(segmentX, progressY, segmentWidth, progressHeight, radius);
          ctx.fill();
        } finally {
          ctx.restore();
        }
      }

      if (options.status) {
        ctx.fillStyle = options.mutedTextColor;
        ctx.font = options.font;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(options.status, centerX, progressY + progressHeight + 14);
      }
    } finally {
      ctx.restore();
    }
  }
}
export {
  Loading
}
