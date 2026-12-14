const JSON_TOKEN_REGEX = new RegExp(
  [
    // 1. Invalid comments (captured so highlighter still styles them cleanly)
    "(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)",
    // 2. Object property key ("key":)
    "(\"(?:\\\\.|[^\"\\\\\\n])*\")(?=\\s*:)",
    // 3. String value
    "(\"(?:\\\\.|[^\"\\\\\\n])*\")",
    // 4. Number
    "(-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)\\b",
    // 5. Boolean & null literals
    "\\b(true|false|null)\\b",
    // 6. Structural punctuation
    "([{}\\[\\]:,]+)"
  ].join("|"),
  "g"
);

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function offsetToLineCol(code, offset) {
  const safeOffset = Math.max(0, Math.min(offset, code.length));
  let line = 1;
  let col = 1;
  for (let i = 0; i < safeOffset; i++) {
    if (code[i] === "\n") {
      line++;
      col = 1;
    } else {
      col++;
    }
  }
  return { line, column: col };
}

function tokenizeJSON(code) {
  const tokens = [];
  let lastIndex = 0;
  JSON_TOKEN_REGEX.lastIndex = 0;

  let match;
  while ((match = JSON_TOKEN_REGEX.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: null, text: code.slice(lastIndex, match.index) });
    }

    if (match[1] !== undefined) {
      tokens.push({ type: "comment", text: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: "property", text: match[2] });
    } else if (match[3] !== undefined) {
      tokens.push({ type: "string", text: match[3] });
    } else if (match[4] !== undefined) {
      tokens.push({ type: "number", text: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ type: "keyword", text: match[5] });
    } else if (match[6] !== undefined) {
      tokens.push({ type: "operator", text: match[6] });
    }

    lastIndex = JSON_TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < code.length) {
    tokens.push({ type: null, text: code.slice(lastIndex) });
  }

  return tokens;
}

function highlightJSON(code) {
  return tokenizeJSON(code)
    .map((tok) => {
      const escaped = escapeHtml(tok.text);
      return tok.type ? `<span class="glb-tok-${tok.type}">${escaped}</span>` : escaped;
    })
    .join("");
}

function locateJsonSyntaxFallback(code) {
  let i = 0;
  const len = code.length;

  const skipWs = () => {
    while (i < len && /\s/.test(code[i])) i++;
  };

  const fail = (msg, at = i) => {
    const loc = offsetToLineCol(code, at);
    return {
      line: loc.line,
      column: loc.column,
      endColumn: loc.column + 1,
      severity: "error",
      message: msg
    };
  };

  const parseString = () => {
    const start = i;
    i++; // opening "
    while (i < len) {
      const ch = code[i];
      if (ch === "\\") {
        const esc = code[i + 1];
        if (!esc || !'"\\/bfnrtu'.includes(esc)) {
          return fail(`Invalid escape sequence '\\${esc || ""}' in JSON string.`, i);
        }
        i += esc === "u" ? 6 : 2;
        continue;
      }
      if (ch === "\n" || ch === "\r") {
        return fail("Unterminated string literal in JSON.", start);
      }
      if (ch === '"') {
        i++;
        return null;
      }
      i++;
    }
    return fail("Unterminated string literal in JSON.", start);
  };

  const parseValue = () => {
    skipWs();
    if (i >= len) return fail("Unexpected end of JSON input.", i);

    const ch = code[i];
    if (ch === "{") return parseObject();
    if (ch === "[") return parseArray();
    if (ch === '"') return parseString();
    if (ch === "-" || (ch >= "0" && ch <= "9")) {
      const numMatch = code.slice(i).match(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/);
      if (!numMatch) return fail("Invalid number in JSON.", i);
      i += numMatch[0].length;
      return null;
    }
    if (code.startsWith("true", i)) {
      i += 4;
      return null;
    }
    if (code.startsWith("false", i)) {
      i += 5;
      return null;
    }
    if (code.startsWith("null", i)) {
      i += 4;
      return null;
    }
    if (ch === "'") {
      return fail("JSON strings must use double quotes (\"), not single quotes.", i);
    }
    if (ch === "/" && (code[i + 1] === "/" || code[i + 1] === "*")) {
      return fail("Comments are not valid in standard JSON.", i);
    }
    return fail(`Unexpected token '${ch}' in JSON.`, i);
  };

  const parseObject = () => {
    const openAt = i;
    i++; // {
    skipWs();
    if (i < len && code[i] === "}") {
      i++;
      return null;
    }

    while (i < len) {
      skipWs();
      if (code[i] === "}") {
        return fail("Trailing comma is not allowed in JSON object.", i);
      }
      if (code[i] !== '"') {
        return fail("Expected double-quoted property name in JSON object.", i);
      }
      const keyErr = parseString();
      if (keyErr) return keyErr;

      skipWs();
      if (code[i] !== ":") {
        return fail("Expected ':' after property name in JSON object.", i);
      }
      i++; // :

      const valErr = parseValue();
      if (valErr) return valErr;

      skipWs();
      if (code[i] === "}") {
        i++;
        return null;
      }
      if (code[i] !== ",") {
        return fail("Expected ',' or '}' in JSON object.", i);
      }
      i++; // ,
    }

    return fail("Unclosed '{' in JSON object.", openAt);
  };

  const parseArray = () => {
    const openAt = i;
    i++; // [
    skipWs();
    if (i < len && code[i] === "]") {
      i++;
      return null;
    }

    while (i < len) {
      skipWs();
      if (code[i] === "]") {
        return fail("Trailing comma is not allowed in JSON array.", i);
      }
      const valErr = parseValue();
      if (valErr) return valErr;

      skipWs();
      if (code[i] === "]") {
        i++;
        return null;
      }
      if (code[i] !== ",") {
        return fail("Expected ',' or ']' in JSON array.", i);
      }
      i++; // ,
    }

    return fail("Unclosed '[' in JSON array.", openAt);
  };

  const rootErr = parseValue();
  if (rootErr) return rootErr;

  skipWs();
  if (i < len) {
    return fail(`Unexpected trailing character '${code[i]}' after JSON root value.`, i);
  }
  return null;
}

function checkJSON(code) {
  if (!code || !code.trim()) {
    return [
      {
        line: 1,
        column: 1,
        endColumn: 2,
        severity: "error",
        message: "JSON document cannot be empty."
      }
    ];
  }

  try {
    JSON.parse(code);
    return [];
  } catch (err) {
    const detailed = locateJsonSyntaxFallback(code);
    if (detailed) return [detailed];

    const msg = String(err?.message || "Invalid JSON");
    const lineColMatch = msg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    if (lineColMatch) {
      const line = Number(lineColMatch[1]);
      const column = Number(lineColMatch[2]);
      return [{ line, column, endColumn: column + 1, severity: "error", message: msg }];
    }

    const posMatch = msg.match(/position\s+(\d+)/i);
    const loc = offsetToLineCol(code, posMatch ? Number(posMatch[1]) : 0);
    return [
      {
        line: loc.line,
        column: loc.column,
        endColumn: loc.column + 1,
        severity: "error",
        message: msg
      }
    ];
  }
}

const JSONLanguage = {
  id: "json",
  label: "JSON",
  extensions: [".json"],
  comment: null,
  tokenize: tokenizeJSON,
  highlight: highlightJSON,
  check: checkJSON
};

export { JSONLanguage };
