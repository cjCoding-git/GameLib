import { JSLanguage } from "./JS.js";
import { JSONLanguage } from "./JSON.js";
import { GLSLLanguage } from "./GLSL.js";

const PLAIN_TEXT_LANGUAGE = {
  id: "text",
  label: "Plain Text",
  extensions: [".txt"],
  comment: null,
  tokenize(code) {
    return code ? [{ type: null, text: code }] : [];
  },
  highlight(code) {
    return String(code || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  },
  check() {
    return [];
  }
};

const LANGUAGE_REGISTRY = new Map();

function registerLanguage(lang) {
  if (!lang || !lang.id) return;
  LANGUAGE_REGISTRY.set(String(lang.id).toLowerCase(), lang);
}

registerLanguage(JSLanguage);
registerLanguage(JSONLanguage);
registerLanguage(GLSLLanguage);
registerLanguage(PLAIN_TEXT_LANGUAGE);

const LANGUAGES = [JSLanguage, JSONLanguage, GLSLLanguage, PLAIN_TEXT_LANGUAGE];

function detectLanguageFromFilename(filename) {
  const lower = String(filename || "").trim().toLowerCase();
  if (!lower) return JSLanguage;
  for (const lang of LANGUAGE_REGISTRY.values()) {
    if (Array.isArray(lang.extensions) && lang.extensions.some((ext) => lower.endsWith(ext))) {
      return lang;
    }
  }
  return JSLanguage;
}

function getLanguage(languageOrId) {
  if (!languageOrId) return JSLanguage;
  if (typeof languageOrId === "object" && typeof languageOrId.highlight === "function") {
    return languageOrId;
  }
  const key = String(languageOrId).trim().toLowerCase();
  if (LANGUAGE_REGISTRY.has(key)) {
    return LANGUAGE_REGISTRY.get(key);
  }
  if (key.includes(".")) {
    return detectLanguageFromFilename(key);
  }
  return JSLanguage;
}

export {
  JSLanguage,
  JSONLanguage,
  GLSLLanguage,
  PLAIN_TEXT_LANGUAGE,
  LANGUAGES,
  registerLanguage,
  getLanguage,
  detectLanguageFromFilename
};
