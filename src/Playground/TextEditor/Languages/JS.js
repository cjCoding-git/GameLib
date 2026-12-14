const JS_TOKEN_REGEX = new RegExp(
  [
    // 1. Comments (single-line and multi-line)
    "(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)",
    // 2. Strings (template literals, double-quoted, single-quoted)
    "(`(?:\\\\[\\s\\S]|[^\\\\`])*`|\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*')",
    // 3. Numbers (hex, binary, octal, bigint, float, scientific)
    "\\b(0x[0-9a-fA-F]+n?|0b[01]+n?|0o[0-7]+n?|\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?n?)\\b",
    // 4. JavaScript keywords & literals
    "\\b(async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|export|extends|false|finally|for|from|function|if|import|in|instanceof|let|new|null|of|return|static|super|switch|this|throw|true|try|typeof|undefined|var|void|while|with|yield)\\b",
    // 5. GameLib runtime & browser globals
    "\\b(game|self|GameLibCore|GameLib2D|GameLib3D|GameLibError|ScriptError|Math|console|window|document|requestAnimationFrame|cancelAnimationFrame|setTimeout|clearTimeout|setInterval|clearInterval|Set|Map|WeakMap|WeakSet|Promise|JSON|Object|Array|String|Number|Boolean|RegExp|Date|Error|Float32Array|Uint8Array|Int32Array)\\b",
    // 6. Member property access (.propName)
    "(\\.)([a-zA-Z_$][\\w$]*)",
    // 7. Function / method call identifier
    "\\b([a-zA-Z_$][\\w$]*)(?=\\s*\\()",
    // 8. Operators & punctuation
    "([+\\-*/%=&|^~<>!?:;,()\\[\\]{}]+)"
  ].join("|"),
  "g"
);

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function tokenizeJS(code) {
  const tokens = [];
  let lastIndex = 0;
  JS_TOKEN_REGEX.lastIndex = 0;

  let match;
  while ((match = JS_TOKEN_REGEX.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: null, text: code.slice(lastIndex, match.index) });
    }

    if (match[1] !== undefined) {
      tokens.push({ type: "comment", text: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: "string", text: match[2] });
    } else if (match[3] !== undefined) {
      tokens.push({ type: "number", text: match[3] });
    } else if (match[4] !== undefined) {
      tokens.push({ type: "keyword", text: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ type: "engine", text: match[5] });
    } else if (match[6] !== undefined && match[7] !== undefined) {
      tokens.push({ type: "operator", text: match[6] });
      tokens.push({ type: "property", text: match[7] });
    } else if (match[8] !== undefined) {
      tokens.push({ type: "function", text: match[8] });
    } else if (match[9] !== undefined) {
      tokens.push({ type: "operator", text: match[9] });
    }

    lastIndex = JS_TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < code.length) {
    tokens.push({ type: null, text: code.slice(lastIndex) });
  }

  return tokens;
}

function highlightJS(code) {
  return tokenizeJS(code)
    .map((tok) => {
      const escaped = escapeHtml(tok.text);
      return tok.type ? `<span class="glb-tok-${tok.type}">${escaped}</span>` : escaped;
    })
    .join("");
}

function scanDelimitersAndLiterals(code) {
  const diagnostics = [];
  const stack = [];
  const pairs = { "(": ")", "[": "]", "{": "}" };
  const closers = { ")": "(", "]": "[", "}": "{" };

  let line = 1;
  let col = 1;
  let i = 0;

  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];

    // Single-line comment
    if (ch === "/" && next === "/") {
      while (i < code.length && code[i] !== "\n") {
        i++;
        col++;
      }
      continue;
    }

    // Multi-line comment
    if (ch === "/" && next === "*") {
      const startLine = line;
      const startCol = col;
      i += 2;
      col += 2;
      let closed = false;
      while (i < code.length) {
        if (code[i] === "*" && code[i + 1] === "/") {
          i += 2;
          col += 2;
          closed = true;
          break;
        }
        if (code[i] === "\n") {
          line++;
          col = 1;
        } else {
          col++;
        }
        i++;
      }
      if (!closed) {
        diagnostics.push({
          line: startLine,
          column: startCol,
          endColumn: startCol + 2,
          severity: "error",
          message: "Unclosed block comment '/*'."
        });
        return diagnostics;
      }
      continue;
    }

    // Single or double quoted string
    if (ch === '"' || ch === "'") {
      const quote = ch;
      const startLine = line;
      const startCol = col;
      i++;
      col++;
      let closed = false;
      while (i < code.length) {
        const c = code[i];
        if (c === "\\") {
          i += 2;
          col += 2;
          continue;
        }
        if (c === "\n") {
          break;
        }
        if (c === quote) {
          i++;
          col++;
          closed = true;
          break;
        }
        i++;
        col++;
      }
      if (!closed) {
        diagnostics.push({
          line: startLine,
          column: startCol,
          endColumn: col,
          severity: "error",
          message: `Unterminated string literal (${quote}).`
        });
        return diagnostics;
      }
      continue;
    }

    // Template literal (tracks ${ ... } brace depth)
    if (ch === "`") {
      const startLine = line;
      const startCol = col;
      i++;
      col++;
      let closed = false;
      let interpDepth = 0;

      while (i < code.length) {
        const c = code[i];
        if (c === "\\") {
          if (code[i + 1] === "\n") {
            line++;
            col = 1;
          } else {
            col += 2;
          }
          i += 2;
          continue;
        }
        if (interpDepth === 0 && c === "$" && code[i + 1] === "{") {
          interpDepth = 1;
          i += 2;
          col += 2;
          continue;
        }
        if (interpDepth > 0) {
          if (c === "{") interpDepth++;
          else if (c === "}") interpDepth--;
          if (c === "\n") {
            line++;
            col = 1;
          } else {
            col++;
          }
          i++;
          continue;
        }
        if (c === "`") {
          i++;
          col++;
          closed = true;
          break;
        }
        if (c === "\n") {
          line++;
          col = 1;
        } else {
          col++;
        }
        i++;
      }

      if (!closed) {
        diagnostics.push({
          line: startLine,
          column: startCol,
          endColumn: startCol + 1,
          severity: "error",
          message: "Unterminated template literal."
        });
        return diagnostics;
      }
      continue;
    }

    // Regex literal heuristic after operator/keyword/line start
    if (ch === "/" && next !== "/" && next !== "*") {
      const prevSlice = code.slice(Math.max(0, i - 24), i).trimEnd();
      const prevChar = prevSlice.slice(-1);
      const canStartRegex =
        !prevChar ||
        "([{:;,=!?&|^~+-*%<>".includes(prevChar) ||
        /\b(?:return|throw|case|in|of|typeof|void|delete|yield|await)$/.test(prevSlice);

      if (canStartRegex) {
        const startLine = line;
        const startCol = col;
        i++;
        col++;
        let inClass = false;
        let closed = false;
        while (i < code.length) {
          const c = code[i];
          if (c === "\\") {
            i += 2;
            col += 2;
            continue;
          }
          if (c === "\n") break;
          if (c === "[") inClass = true;
          else if (c === "]" && inClass) inClass = false;
          else if (c === "/" && !inClass) {
            i++;
            col++;
            while (i < code.length && /[dgimsuvy]/.test(code[i])) {
              i++;
              col++;
            }
            closed = true;
            break;
          }
          i++;
          col++;
        }
        if (!closed) {
          diagnostics.push({
            line: startLine,
            column: startCol,
            endColumn: col,
            severity: "error",
            message: "Unterminated regular expression literal."
          });
          return diagnostics;
        }
        continue;
      }
    }

    // Track brackets, parens, braces
    if (pairs[ch]) {
      stack.push({ char: ch, expected: pairs[ch], line, column: col });
    } else if (closers[ch]) {
      if (stack.length === 0) {
        diagnostics.push({
          line,
          column: col,
          endColumn: col + 1,
          severity: "error",
          message: `Unexpected closing '${ch}'.`
        });
        return diagnostics;
      }
      const top = stack.pop();
      if (top.expected !== ch) {
        diagnostics.push({
          line,
          column: col,
          endColumn: col + 1,
          severity: "error",
          message: `Mismatched '${ch}': expected '${top.expected}' (opened at Ln ${top.line}, Col ${top.column}).`
        });
        return diagnostics;
      }
    }

    if (ch === "\n") {
      line++;
      col = 1;
    } else {
      col++;
    }
    i++;
  }

  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1];
    diagnostics.push({
      line: unclosed.line,
      column: unclosed.column,
      endColumn: unclosed.column + 1,
      severity: "error",
      message: `Unclosed '${unclosed.char}' (expected '${unclosed.expected}').`
    });
  }

  return diagnostics;
}

function parseSyntaxErrorLocation(err, code) {
  const stack = String(err?.stack || "");
  // V8 / Chromium format: <anonymous>:LINE:COL
  const v8Match = stack.match(/<anonymous>:(\d+):(\d+)/);
  if (v8Match) {
    // new Function wraps body with 2 header lines in V8
    const rawLine = Math.max(1, Number(v8Match[1]) - 2);
    const totalLines = code.split("\n").length;
    return {
      line: Math.min(rawLine, totalLines),
      column: Math.max(1, Number(v8Match[2]))
    };
  }

  // Firefox format: line X > Function:LINE:COL
  if (typeof err?.lineNumber === "number") {
    const totalLines = code.split("\n").length;
    return {
      line: Math.min(Math.max(1, err.lineNumber - 2), totalLines),
      column: Math.max(1, err.columnNumber || 1)
    };
  }

  // Fallback: locate the first line where prefix parsing fails
  const lines = code.split("\n");
  let low = 1;
  let high = lines.length;
  let badLine = lines.length;

  while (low <= high) {
    const mid = (low + high) >> 1;
    const slice = lines.slice(0, mid).join("\n");
    try {
      // eslint-disable-next-line no-new-func
      new Function(slice);
      low = mid + 1;
    } catch (subErr) {
      const msg = String(subErr?.message || "");
      if (/Unexpected end of input/i.test(msg)) {
        low = mid + 1;
      } else {
        badLine = mid;
        high = mid - 1;
      }
    }
  }

  return { line: badLine, column: 1 };
}

function checkJS(code) {
  if (!code || !code.trim()) return [];

  const lexicalDiagnostics = scanDelimitersAndLiterals(code);
  if (lexicalDiagnostics.length > 0) {
    return lexicalDiagnostics;
  }

  // Normalize top-level ES module syntax so `new Function` can validate syntax without false positives
  const sanitizedForParse = code
    .replace(/^\s*import\s+[^;\n]+;?/gm, "")
    .replace(/^\s*export\s+default\s+/gm, "")
    .replace(/^\s*export\s+(?=(?:const|let|var|function|async|class)\b)/gm, "");

  try {
    // eslint-disable-next-line no-new-func
    new Function(sanitizedForParse);
    return [];
  } catch (err) {
    const loc = parseSyntaxErrorLocation(err, sanitizedForParse);
    const lineText = code.split("\n")[loc.line - 1] || "";
    return [
      {
        line: loc.line,
        column: loc.column,
        endColumn: Math.max(loc.column + 1, lineText.length + 1),
        severity: "error",
        message: err?.message || "JavaScript SyntaxError"
      }
    ];
  }
}

const JSLanguage = {
  id: "js",
  label: "JavaScript",
  extensions: [".js", ".mjs", ".cjs"],
  comment: "//",
  tokenize: tokenizeJS,
  highlight: highlightJS,
  check: checkJS
};

export { JSLanguage };
