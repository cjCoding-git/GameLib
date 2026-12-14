const GLSL_TOKEN_REGEX = new RegExp(
  [
    // 1. Comments (single-line & multi-line)
    "(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)",
    // 2. Preprocessor directives (#version, #define, #ifdef, etc.)
    "(^\\s*#[a-zA-Z_][\\w]*[^\\n]*)",
    // 3. String literals
    "(\"(?:\\\\.|[^\"\\\\\\n])*\")",
    // 4. Numbers (float with suffix, scientific, hex, octal, integer)
    "\\b(0x[0-9a-fA-F]+[uU]?|(?:\\d+\\.\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?[fF]?|\\d+(?:[eE][+-]?\\d+)[fF]?|\\d+[uUfF]?)\\b",
    // 5. GLSL types, storage qualifiers & control keywords
    "\\b(attribute|uniform|varying|const|in|out|inout|layout|centroid|flat|smooth|invariant|highp|mediump|lowp|precision|void|bool|int|uint|float|double|vec2|vec3|vec4|bvec2|bvec3|bvec4|ivec2|ivec3|ivec4|uvec2|uvec3|uvec4|mat2|mat3|mat4|mat2x2|mat2x3|mat2x4|mat3x2|mat3x3|mat3x4|mat4x2|mat4x3|mat4x4|sampler2D|sampler3D|samplerCube|sampler2DShadow|samplerCubeShadow|struct|if|else|for|while|do|switch|case|default|break|continue|return|discard|true|false)\\b",
    // 6. Built-in GLSL uniforms/outputs & standard shader functions
    "\\b(gl_Position|gl_PointSize|gl_FragColor|gl_FragData|gl_FragCoord|gl_FrontFacing|gl_PointCoord|gl_FragDepth|gl_VertexID|gl_InstanceID|radians|degrees|sin|cos|tan|asin|acos|atan|pow|exp|log|exp2|log2|sqrt|inversesqrt|abs|sign|floor|ceil|fract|mod|min|max|clamp|mix|step|smoothstep|length|distance|dot|cross|normalize|faceforward|reflect|refract|matrixCompMult|lessThan|lessThanEqual|greaterThan|greaterThanEqual|equal|notEqual|any|all|not|texture2D|texture2DProj|textureCube|texture|textureProj|textureLod|dFdx|dFdy|fwidth)\\b",
    // 7. Swizzle / struct field access (.xyzw, .rgba, .stpq, .field)
    "(\\.)([a-zA-Z_][\\w]*)",
    // 8. User function call identifier
    "\\b([a-zA-Z_][\\w]*)(?=\\s*\\()",
    // 9. Operators & punctuation
    "([+\\-*/%=&|^~<>!?:;,()\\[\\]{}]+)"
  ].join("|"),
  "gm"
);

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function tokenizeGLSL(code) {
  const tokens = [];
  let lastIndex = 0;
  GLSL_TOKEN_REGEX.lastIndex = 0;

  let match;
  while ((match = GLSL_TOKEN_REGEX.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: null, text: code.slice(lastIndex, match.index) });
    }

    if (match[1] !== undefined) {
      tokens.push({ type: "comment", text: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: "preprocessor", text: match[2] });
    } else if (match[3] !== undefined) {
      tokens.push({ type: "string", text: match[3] });
    } else if (match[4] !== undefined) {
      tokens.push({ type: "number", text: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ type: "keyword", text: match[5] });
    } else if (match[6] !== undefined) {
      tokens.push({ type: "engine", text: match[6] });
    } else if (match[7] !== undefined && match[8] !== undefined) {
      tokens.push({ type: "operator", text: match[7] });
      tokens.push({ type: "property", text: match[8] });
    } else if (match[9] !== undefined) {
      tokens.push({ type: "function", text: match[9] });
    } else if (match[10] !== undefined) {
      tokens.push({ type: "operator", text: match[10] });
    }

    lastIndex = GLSL_TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < code.length) {
    tokens.push({ type: null, text: code.slice(lastIndex) });
  }

  return tokens;
}

function highlightGLSL(code) {
  return tokenizeGLSL(code)
    .map((tok) => {
      const escaped = escapeHtml(tok.text);
      return tok.type ? `<span class="glb-tok-${tok.type}">${escaped}</span>` : escaped;
    })
    .join("");
}

function checkGLSL(code) {
  if (!code || !code.trim()) return [];

  const diagnostics = [];
  const bracketStack = [];
  const ifdefStack = [];
  const pairs = { "(": ")", "[": "]", "{": "}" };
  const closers = { ")": "(", "]": "[", "}": "{" };

  // Strip block comments into whitespace while tracking unclosed comments
  let cleaned = "";
  let line = 1;
  let col = 1;
  let i = 0;

  while (i < code.length) {
    if (code[i] === "/" && code[i + 1] === "*") {
      const startLine = line;
      const startCol = col;
      cleaned += "  ";
      i += 2;
      col += 2;
      let closed = false;
      while (i < code.length) {
        if (code[i] === "*" && code[i + 1] === "/") {
          cleaned += "  ";
          i += 2;
          col += 2;
          closed = true;
          break;
        }
        if (code[i] === "\n") {
          cleaned += "\n";
          line++;
          col = 1;
        } else {
          cleaned += " ";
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

    if (code[i] === "\n") {
      line++;
      col = 1;
    } else {
      col++;
    }
    cleaned += code[i];
    i++;
  }

  const lines = cleaned.split("\n");

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const lineNum = lineIdx + 1;
    const rawLine = lines[lineIdx];
    const noLineComment = rawLine.replace(/\/\/.*$/, "");
    const trimmed = noLineComment.trim();

    if (!trimmed) continue;

    // Preprocessor checks
    if (trimmed.startsWith("#")) {
      const dirMatch = trimmed.match(/^#\s*([a-zA-Z_]\w*)/);
      const dir = dirMatch ? dirMatch[1] : "";
      if (dir === "if" || dir === "ifdef" || dir === "ifndef") {
        ifdefStack.push({ dir, line: lineNum });
      } else if (dir === "elif" || dir === "else") {
        if (ifdefStack.length === 0) {
          diagnostics.push({
            line: lineNum,
            column: 1,
            endColumn: rawLine.length + 1,
            severity: "error",
            message: `Unmatched '#${dir}' without preceding '#if' / '#ifdef'.`
          });
        }
      } else if (dir === "endif") {
        if (ifdefStack.length === 0) {
          diagnostics.push({
            line: lineNum,
            column: 1,
            endColumn: rawLine.length + 1,
            severity: "error",
            message: "Unmatched '#endif' without preceding '#if' / '#ifdef'."
          });
        } else {
          ifdefStack.pop();
        }
      }
      continue;
    }

    // Track brackets & braces
    for (let c = 0; c < noLineComment.length; c++) {
      const ch = noLineComment[c];
      if (pairs[ch]) {
        bracketStack.push({ char: ch, expected: pairs[ch], line: lineNum, column: c + 1 });
      } else if (closers[ch]) {
        if (bracketStack.length === 0) {
          diagnostics.push({
            line: lineNum,
            column: c + 1,
            endColumn: c + 2,
            severity: "error",
            message: `Unexpected closing '${ch}' in GLSL.`
          });
          return diagnostics;
        }
        const top = bracketStack.pop();
        if (top.expected !== ch) {
          diagnostics.push({
            line: lineNum,
            column: c + 1,
            endColumn: c + 2,
            severity: "error",
            message: `Mismatched '${ch}': expected '${top.expected}' (opened at Ln ${top.line}).`
          });
          return diagnostics;
        }
      }
    }

    // Check missing semicolons on standalone declaration / return / discard lines
    const startsWithDeclOrJump =
      /^(?:precision|uniform|attribute|varying|in|out|inout|const|return|discard)\b/.test(trimmed);
    const endsComplete = /[;{}:,\\]$/.test(trimmed);
    if (startsWithDeclOrJump && !endsComplete && !trimmed.includes("(")) {
      diagnostics.push({
        line: lineNum,
        column: noLineComment.length,
        endColumn: noLineComment.length + 1,
        severity: "error",
        message: "Expected ';' at end of GLSL statement."
      });
    }
  }

  if (bracketStack.length > 0) {
    const unclosed = bracketStack[bracketStack.length - 1];
    diagnostics.push({
      line: unclosed.line,
      column: unclosed.column,
      endColumn: unclosed.column + 1,
      severity: "error",
      message: `Unclosed '${unclosed.char}' in GLSL.`
    });
  }

  if (ifdefStack.length > 0) {
    const unclosedIf = ifdefStack[ifdefStack.length - 1];
    diagnostics.push({
      line: unclosedIf.line,
      column: 1,
      endColumn: 10,
      severity: "error",
      message: `Unclosed '#${unclosedIf.dir}' directive (missing '#endif').`
    });
  }

  const hasMain = /\bvoid\s+main\s*\(/.test(cleaned);
  const isHeaderGuard = /^\s*#ifndef\b/.test(cleaned);
  if (diagnostics.length === 0 && !hasMain && !isHeaderGuard) {
    diagnostics.push({
      line: 1,
      column: 1,
      endColumn: 2,
      severity: "warning",
      message: "Shader has no 'void main()' entry point."
    });
  }

  return diagnostics;
}

const GLSLLanguage = {
  id: "glsl",
  label: "GLSL",
  extensions: [".glsl", ".vert", ".frag", ".vs", ".fs"],
  comment: "//",
  tokenize: tokenizeGLSL,
  highlight: highlightGLSL,
  check: checkGLSL
};

export { GLSLLanguage };
