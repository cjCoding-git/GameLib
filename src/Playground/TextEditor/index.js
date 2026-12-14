import { getLanguage } from "./Languages/index.js";

const ICONS = {
  search: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  chevronRight: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  chevronDown: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  arrowUp: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
  arrowDown: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>`,
  close: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
};

const AUTO_PAIRS = {
  "(": ")",
  "[": "]",
  "{": "}",
  '"': '"',
  "'": "'",
  "`": "`"
};

const CLOSING_CHARS = new Set(Object.values(AUTO_PAIRS));

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

class TextEditor {
  static async init() {
    return true;
  }

  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-text-editor-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-text-editor-styles";
    style.textContent = TextEditor.STYLES;
    document.head.appendChild(style);
  }

  constructor(options = {}) {
    this.initialValue = typeof options.value === "string" ? options.value : "";
    this.language = getLanguage(options.language || "js");
    this.readOnly = Boolean(options.readOnly);
    this.placeholder = typeof options.placeholder === "string" ? options.placeholder : "";
    this.indentSize = Number.isFinite(options.indentSize) && options.indentSize > 0 ? options.indentSize : 2;
    this.indentUnit = " ".repeat(this.indentSize);

    this.onChange = typeof options.onChange === "function" ? options.onChange : null;
    this.onCursorChange = typeof options.onCursorChange === "function" ? options.onCursorChange : null;
    this.onRun = typeof options.onRun === "function" ? options.onRun : null;
    this.onSave = typeof options.onSave === "function" ? options.onSave : null;
    this.onDiagnosticsChange =
      typeof options.onDiagnosticsChange === "function" ? options.onDiagnosticsChange : null;

    this.container = null;
    this.dom = {};
    this._resizeObserver = null;
    this._checkTimer = null;

    this._value = this.initialValue;
    this._lineCount = 0;
    this._activeLine = 1;
    this._diagnostics = [];

    // Custom Undo/Redo stack
    this._history = [];
    this._redoStack = [];
    this._lastEditTime = 0;
    this._maxHistory = 200;

    // Find & Replace state
    this._findOpen = false;
    this._replaceOpen = false;
    this._matchCase = false;
    this._wholeWord = false;
    this._matches = [];
    this._currentMatchIndex = -1;

    this._boundOnInput = this._handleInput.bind(this);
    this._boundOnScroll = this._handleScroll.bind(this);
    this._boundOnSelection = this._handleSelectionChange.bind(this);
    this._boundOnEditorKeyDown = this._handleEditorKeyDown.bind(this);
    this._boundOnRootKeyDown = this._handleRootKeyDown.bind(this);
    this._boundOnClick = this._handleClick.bind(this);
    this._boundOnFindInput = () => this._updateMatches(true);
    this._boundOnFindKeyDown = this._handleFindKeyDown.bind(this);
    this._boundOnReplaceKeyDown = this._handleReplaceKeyDown.bind(this);
  }

  async mount(container) {
    if (!container) return this;
    TextEditor.ensureStyles();
    this.destroy();
    this.container = container;

    container.innerHTML = `
      <div class="glb-text-root${this.readOnly ? " is-readonly" : ""}" data-ref="root">
        <div class="glb-text-find" data-ref="findWidget" role="dialog" aria-label="Find and Replace">
          <div class="glb-text-find-row">
            <button type="button" class="glb-text-icon-btn" data-action="toggleReplace" data-ref="btnToggleReplace" title="Toggle Replace">
              ${ICONS.chevronRight}
            </button>
            <input type="text" class="glb-text-find-input" data-ref="findInput" placeholder="Find" spellcheck="false" />
            <button type="button" class="glb-text-icon-btn" data-action="toggleCase" data-ref="btnCase" title="Match Case">Aa</button>
            <button type="button" class="glb-text-icon-btn" data-action="toggleWord" data-ref="btnWord" title="Match Whole Word">\\b</button>
            <span class="glb-text-find-count" data-ref="matchCount">No results</span>
            <button type="button" class="glb-text-icon-btn" data-action="findPrev" title="Previous Match (Shift+Enter)">
              ${ICONS.arrowUp}
            </button>
            <button type="button" class="glb-text-icon-btn" data-action="findNext" title="Next Match (Enter)">
              ${ICONS.arrowDown}
            </button>
            <button type="button" class="glb-text-icon-btn" data-action="closeFind" title="Close (Escape)">
              ${ICONS.close}
            </button>
          </div>
          <div class="glb-text-find-row is-hidden" data-ref="replaceRow">
            <span class="glb-text-find-spacer"></span>
            <input type="text" class="glb-text-find-input" data-ref="replaceInput" placeholder="Replace" spellcheck="false" />
            <button type="button" class="glb-text-btn" data-action="replaceOne" data-ref="btnReplaceOne" title="Replace Current Match">Replace</button>
            <button type="button" class="glb-text-btn" data-action="replaceAll" data-ref="btnReplaceAll" title="Replace All Matches">All</button>
          </div>
        </div>

        <div class="glb-text-body">
          <div class="glb-text-gutter" data-ref="gutter" aria-hidden="true"></div>
          <div class="glb-text-stage" data-ref="stage">
            <div class="glb-text-active-line" data-ref="activeLineBar"></div>
            <div class="glb-text-diag-layer" data-ref="diagLayer" aria-hidden="true"></div>
            <pre class="glb-text-backdrop" data-ref="backdrop" aria-hidden="true"><code data-ref="code"></code></pre>
            <textarea
              class="glb-text-input"
              data-ref="input"
              spellcheck="false"
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
            ></textarea>
          </div>
        </div>

        <div class="glb-text-statusbar">
          <div class="glb-text-status-group">
            <span class="glb-text-diag-summary" data-ref="diagSummary">0 errors</span>
            <span class="glb-text-diag-msg" data-ref="diagMessage"></span>
          </div>
          <div class="glb-text-status-group">
            <span data-ref="cursorPos">Ln 1, Col 1</span>
            <span data-ref="selectionInfo"></span>
            <button type="button" class="glb-text-status-btn" data-action="openFind" title="Find & Replace (Ctrl+F)">
              ${ICONS.search}
              <span>Find</span>
            </button>
            <span>Spaces: ${this.indentSize}</span>
            <span class="glb-text-lang-badge" data-ref="langLabel">${escapeHtml(this.language.label)}</span>
          </div>
        </div>
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    if (this.placeholder) {
      this.dom.input.placeholder = this.placeholder;
    }
    this.dom.input.readOnly = this.readOnly;
    this.dom.input.style.tabSize = String(this.indentSize);
    this.dom.backdrop.style.tabSize = String(this.indentSize);

    if (typeof ResizeObserver === "function") {
      this._resizeObserver = new ResizeObserver(() => {
        this.refresh();
      });
      this._resizeObserver.observe(this.dom.stage);
    }

    this._bindEvents();
    this.setValue(this._value, { silent: true, resetHistory: true });
    return this;
  }

  destroy() {
    if (this._checkTimer) {
      clearTimeout(this._checkTimer);
      this._checkTimer = null;
    }
    this._resizeObserver?.disconnect();
    this._resizeObserver = null;

    if (this.dom.input) {
      this.dom.input.removeEventListener("input", this._boundOnInput);
      this.dom.input.removeEventListener("scroll", this._boundOnScroll);
      this.dom.input.removeEventListener("click", this._boundOnSelection);
      this.dom.input.removeEventListener("keyup", this._boundOnSelection);
      this.dom.input.removeEventListener("select", this._boundOnSelection);
      this.dom.input.removeEventListener("keydown", this._boundOnEditorKeyDown);
    }
    if (this.dom.root) {
      this.dom.root.removeEventListener("keydown", this._boundOnRootKeyDown);
      this.dom.root.removeEventListener("click", this._boundOnClick);
    }
    if (this.dom.findInput) {
      this.dom.findInput.removeEventListener("input", this._boundOnFindInput);
      this.dom.findInput.removeEventListener("keydown", this._boundOnFindKeyDown);
    }
    if (this.dom.replaceInput) {
      this.dom.replaceInput.removeEventListener("keydown", this._boundOnReplaceKeyDown);
    }

    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }

  /* ------------------------------------------------------------------ */
  /* Public API                                                         */
  /* ------------------------------------------------------------------ */

  getValue() {
    return this.dom.input ? this.dom.input.value : this._value;
  }

  setValue(value, options = {}) {
    const { silent = false, resetHistory = true } = options;
    const nextValue = String(value ?? "");
    this._value = nextValue;

    if (!this.dom.input) {
      this.initialValue = nextValue;
      return;
    }

    this.dom.input.value = nextValue;
    if (resetHistory) {
      this._history = [{ value: nextValue, start: 0, end: 0 }];
      this._redoStack = [];
    }

    this._renderAll();
    this.runChecksNow();

    if (!silent) {
      this.onChange?.(nextValue);
    }
  }

  setLanguage(languageOrId) {
    this.language = getLanguage(languageOrId);
    if (this.dom.langLabel) {
      this.dom.langLabel.textContent = this.language.label;
    }
    if (this.dom.input) {
      this._renderCode();
      this.runChecksNow();
    }
  }

  setReadOnly(readOnly) {
    this.readOnly = Boolean(readOnly);
    if (this.dom.root) {
      this.dom.root.classList.toggle("is-readonly", this.readOnly);
    }
    if (this.dom.input) {
      this.dom.input.readOnly = this.readOnly;
    }
    if (this.dom.btnReplaceOne) this.dom.btnReplaceOne.disabled = this.readOnly;
    if (this.dom.btnReplaceAll) this.dom.btnReplaceAll.disabled = this.readOnly;
  }

  setDiagnostics(diagnostics) {
    this._diagnostics = Array.isArray(diagnostics) ? diagnostics : [];
    this._renderDiagnostics();
    this.onDiagnosticsChange?.(this._diagnostics);
  }

  focus() {
    this.dom.input?.focus();
  }

  refresh() {
    if (!this.dom.input) return;
    this._handleScroll();
    this._updateCursorAndActiveLine();
    this._renderDiagnostics();
  }

  runChecksNow() {
    if (this._checkTimer) {
      clearTimeout(this._checkTimer);
      this._checkTimer = null;
    }
    const code = this.getValue();
    const results = typeof this.language?.check === "function" ? this.language.check(code) : [];
    this.setDiagnostics(results);
  }

  /* ------------------------------------------------------------------ */
  /* Event Binding & Keyboard Shortcuts                                 */
  /* ------------------------------------------------------------------ */

  _bindEvents() {
    const { input, root, findInput, replaceInput } = this.dom;
    input.addEventListener("input", this._boundOnInput);
    input.addEventListener("scroll", this._boundOnScroll);
    input.addEventListener("click", this._boundOnSelection);
    input.addEventListener("keyup", this._boundOnSelection);
    input.addEventListener("select", this._boundOnSelection);
    input.addEventListener("keydown", this._boundOnEditorKeyDown);

    root.addEventListener("keydown", this._boundOnRootKeyDown);
    root.addEventListener("click", this._boundOnClick);

    findInput.addEventListener("input", this._boundOnFindInput);
    findInput.addEventListener("keydown", this._boundOnFindKeyDown);
    replaceInput.addEventListener("keydown", this._boundOnReplaceKeyDown);
  }

  _handleInput() {
    const input = this.dom.input;
    this._value = input.value;
    this._recordHistory(input.value, input.selectionStart, input.selectionEnd, true);
    this._renderAll();
    this._scheduleChecks();
    this.onChange?.(this._value);
  }

  _handleScroll() {
    const { input, backdrop, gutter, diagLayer } = this.dom;
    backdrop.scrollTop = input.scrollTop;
    backdrop.scrollLeft = input.scrollLeft;
    gutter.scrollTop = input.scrollTop;
    diagLayer.scrollTop = input.scrollTop;
    diagLayer.scrollLeft = input.scrollLeft;
    this._updateActiveLinePosition();
  }

  _handleSelectionChange() {
    this._updateCursorAndActiveLine();
  }

  _handleRootKeyDown(e) {
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();

    if (mod && key === "f") {
      e.preventDefault();
      this.openFind(false);
    } else if (mod && key === "h") {
      e.preventDefault();
      this.openFind(true);
    } else if (mod && e.key === "Enter" && this.onRun) {
      e.preventDefault();
      this.onRun(this.getValue());
    } else if (mod && key === "s" && this.onSave) {
      e.preventDefault();
      this.onSave(this.getValue());
    } else if (e.key === "Escape" && this._findOpen) {
      e.preventDefault();
      this.closeFind();
      this.focus();
    }
  }

  _handleClick(e) {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === "openFind") this.openFind(false);
    else if (action === "closeFind") {
      this.closeFind();
      this.focus();
    } else if (action === "toggleReplace") this.toggleReplace();
    else if (action === "toggleCase") {
      this._matchCase = !this._matchCase;
      this.dom.btnCase.classList.toggle("is-active", this._matchCase);
      this._updateMatches(true);
    } else if (action === "toggleWord") {
      this._wholeWord = !this._wholeWord;
      this.dom.btnWord.classList.toggle("is-active", this._wholeWord);
      this._updateMatches(true);
    } else if (action === "findNext") this.findNext();
    else if (action === "findPrev") this.findPrev();
    else if (action === "replaceOne") this.replaceCurrent();
    else if (action === "replaceAll") this.replaceAll();
  }

  _handleFindKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (e.shiftKey) this.findPrev();
      else this.findNext();
    }
  }

  _handleReplaceKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      this.replaceCurrent();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Undo / Redo Stack                                                  */
  /* ------------------------------------------------------------------ */

  _recordHistory(value, start, end, coalesce = false) {
    const now = Date.now();
    const top = this._history[this._history.length - 1];

    if (top && top.value === value) {
      top.start = start;
      top.end = end;
      return;
    }

    if (coalesce && top && now - this._lastEditTime < 450 && Math.abs(value.length - top.value.length) <= 2) {
      top.value = value;
      top.start = start;
      top.end = end;
    } else {
      this._history.push({ value, start, end });
      if (this._history.length > this._maxHistory) {
        this._history.shift();
      }
    }

    this._lastEditTime = now;
    this._redoStack = [];
  }

  undo() {
    if (this.readOnly || this._history.length <= 1) return;
    const current = this._history.pop();
    this._redoStack.push(current);
    const prev = this._history[this._history.length - 1];
    this._applySnapshot(prev);
  }

  redo() {
    if (this.readOnly || this._redoStack.length === 0) return;
    const next = this._redoStack.pop();
    this._history.push(next);
    this._applySnapshot(next);
  }

  _applySnapshot(snap) {
    const input = this.dom.input;
    this._value = snap.value;
    input.value = snap.value;
    input.focus();
    input.setSelectionRange(snap.start, snap.end);
    this._renderAll();
    this._scheduleChecks();
    this.onChange?.(this._value);
  }

  _commitEdit(nextValue, nextStart, nextEnd) {
    const input = this.dom.input;
    this._value = nextValue;
    input.value = nextValue;
    input.focus();
    input.setSelectionRange(nextStart, nextEnd);
    this._recordHistory(nextValue, nextStart, nextEnd, false);
    this._renderAll();
    this._scheduleChecks();
    this.onChange?.(this._value);
  }

  /* ------------------------------------------------------------------ */
  /* Editing Ergonomics (Indent, Auto-Close, Enter, Toggle Comment)     */
  /* ------------------------------------------------------------------ */

  _handleEditorKeyDown(e) {
    if (this.readOnly) return;

    const input = this.dom.input;
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key;

    // Undo / Redo
    if (mod && !e.altKey && key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if (mod && !e.altKey && key.toLowerCase() === "y") {
      e.preventDefault();
      this.redo();
      return;
    }

    // Toggle line comment (Ctrl+/ or Cmd+/)
    if (mod && !e.altKey && key === "/" && this.language.comment) {
      e.preventDefault();
      this._toggleLineComment();
      return;
    }

    const val = input.value;
    const start = input.selectionStart;
    const end = input.selectionEnd;

    // Tab / Shift+Tab indentation
    if (key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        this._outdentSelection(val, start, end);
      } else {
        this._indentSelection(val, start, end);
      }
      return;
    }

    // Smart Enter auto-indent
    if (key === "Enter" && !mod && !e.altKey) {
      e.preventDefault();
      const lineStart = val.lastIndexOf("\n", start - 1) + 1;
      const lineBeforeCursor = val.slice(lineStart, start);
      const baseIndent = (lineBeforeCursor.match(/^[ \t]*/) || [""])[0];
      const prevChar = val[start - 1] || "";
      const nextChar = val[end] || "";

      const isOpener = prevChar === "{" || prevChar === "[" || prevChar === "(";
      const isMatchingPair =
        (prevChar === "{" && nextChar === "}") ||
        (prevChar === "[" && nextChar === "]") ||
        (prevChar === "(" && nextChar === ")");

      if (isMatchingPair) {
        const inner = `\n${baseIndent}${this.indentUnit}\n${baseIndent}`;
        const cursor = start + 1 + baseIndent.length + this.indentUnit.length;
        this._commitEdit(val.slice(0, start) + inner + val.slice(end), cursor, cursor);
      } else {
        const extra = isOpener ? this.indentUnit : "";
        const insertion = `\n${baseIndent}${extra}`;
        const cursor = start + insertion.length;
        this._commitEdit(val.slice(0, start) + insertion + val.slice(end), cursor, cursor);
      }
      return;
    }

    // Backspace deletes empty auto-closed pair
    if (key === "Backspace" && start === end && start > 0) {
      const prev = val[start - 1];
      const next = val[start];
      if (AUTO_PAIRS[prev] && AUTO_PAIRS[prev] === next) {
        e.preventDefault();
        this._commitEdit(val.slice(0, start - 1) + val.slice(start + 1), start - 1, start - 1);
        return;
      }
    }

    // Skip over existing closing bracket/quote
    if (start === end && CLOSING_CHARS.has(key) && val[start] === key) {
      // Avoid skipping quotes when preceded by an identifier character
      const isQuote = key === '"' || key === "'" || key === "`";
      const prevChar = val[start - 1] || "";
      if (!isQuote || !/[\w$]/.test(prevChar)) {
        e.preventDefault();
        input.setSelectionRange(start + 1, start + 1);
        this._updateCursorAndActiveLine();
        return;
      }
    }

    // Auto-close brackets & quotes
    if (!mod && !e.altKey && AUTO_PAIRS[key]) {
      const closeChar = AUTO_PAIRS[key];
      if (start !== end) {
        e.preventDefault();
        const wrapped = key + val.slice(start, end) + closeChar;
        this._commitEdit(val.slice(0, start) + wrapped + val.slice(end), start + 1, end + 1);
        return;
      }

      const nextChar = val[start] || "";
      const prevChar = val[start - 1] || "";
      const isQuote = key === '"' || key === "'" || key === "`";
      const canClose =
        (!nextChar || /[\s)\]}.,;:]/.test(nextChar)) && (!isQuote || !/[\w$]/.test(prevChar));

      if (canClose) {
        e.preventDefault();
        this._commitEdit(val.slice(0, start) + key + closeChar + val.slice(end), start + 1, start + 1);
      }
    }
  }

  _indentSelection(val, start, end) {
    if (start === end) {
      const nextVal = val.slice(0, start) + this.indentUnit + val.slice(end);
      const cursor = start + this.indentUnit.length;
      this._commitEdit(nextVal, cursor, cursor);
      return;
    }

    const blockStart = val.lastIndexOf("\n", start - 1) + 1;
    const rawEnd = end > start && val[end - 1] === "\n" ? end - 1 : end;
    const blockEndIdx = val.indexOf("\n", rawEnd);
    const blockEnd = blockEndIdx === -1 ? val.length : blockEndIdx;

    const lines = val.slice(blockStart, blockEnd).split("\n");
    const indented = lines.map((line) => this.indentUnit + line).join("\n");

    const nextVal = val.slice(0, blockStart) + indented + val.slice(blockEnd);
    const nextStart = start + this.indentUnit.length;
    const nextEnd = end + this.indentUnit.length * lines.length;
    this._commitEdit(nextVal, nextStart, nextEnd);
  }

  _outdentSelection(val, start, end) {
    const blockStart = val.lastIndexOf("\n", start - 1) + 1;
    const rawEnd = end > start && val[end - 1] === "\n" ? end - 1 : end;
    const blockEndIdx = val.indexOf("\n", rawEnd);
    const blockEnd = blockEndIdx === -1 ? val.length : blockEndIdx;

    const lines = val.slice(blockStart, blockEnd).split("\n");
    let firstRemoved = 0;
    let totalRemoved = 0;

    const outdented = lines
      .map((line, idx) => {
        let removed = 0;
        if (line.startsWith("\t")) {
          removed = 1;
        } else {
          while (removed < this.indentSize && line[removed] === " ") {
            removed++;
          }
        }
        if (idx === 0) firstRemoved = removed;
        totalRemoved += removed;
        return line.slice(removed);
      })
      .join("\n");

    if (totalRemoved === 0) return;

    const nextVal = val.slice(0, blockStart) + outdented + val.slice(blockEnd);
    const nextStart = Math.max(blockStart, start - firstRemoved);
    const nextEnd = Math.max(nextStart, end - totalRemoved);
    this._commitEdit(nextVal, nextStart, nextEnd);
  }

  _toggleLineComment() {
    const token = this.language.comment;
    if (!token) return;

    const input = this.dom.input;
    const val = input.value;
    const start = input.selectionStart;
    const end = input.selectionEnd;

    const blockStart = val.lastIndexOf("\n", start - 1) + 1;
    const rawEnd = end > start && val[end - 1] === "\n" ? end - 1 : end;
    const blockEndIdx = val.indexOf("\n", rawEnd);
    const blockEnd = blockEndIdx === -1 ? val.length : blockEndIdx;

    const lines = val.slice(blockStart, blockEnd).split("\n");
    const nonEmptyLines = lines.filter((l) => l.trim().length > 0);
    const escapedToken = escapeRegExp(token);
    const commentRegex = new RegExp(`^([ \\t]*)${escapedToken}\\s?`);
    const shouldUncomment =
      nonEmptyLines.length > 0 && nonEmptyLines.every((l) => commentRegex.test(l));

    let firstDelta = 0;
    let totalDelta = 0;

    const transformed = lines
      .map((line, idx) => {
        if (shouldUncomment) {
          const match = line.match(commentRegex);
          if (!match) return line;
          const removed = match[0].length - match[1].length;
          if (idx === 0) firstDelta = -removed;
          totalDelta -= removed;
          return match[1] + line.slice(match[0].length);
        } else {
          if (line.trim().length === 0) return line;
          const indent = (line.match(/^[ \t]*/) || [""])[0];
          const added = token.length + 1;
          if (idx === 0) firstDelta = added;
          totalDelta += added;
          return `${indent}${token} ${line.slice(indent.length)}`;
        }
      })
      .join("\n");

    const nextVal = val.slice(0, blockStart) + transformed + val.slice(blockEnd);
    const nextStart = Math.max(blockStart, start + firstDelta);
    const nextEnd = Math.max(nextStart, end + totalDelta);
    this._commitEdit(nextVal, nextStart, nextEnd);
  }

  /* ------------------------------------------------------------------ */
  /* Find & Replace                                                     */
  /* ------------------------------------------------------------------ */

  openFind(showReplace = false) {
    if (!this.dom.findWidget) return;
    this._findOpen = true;
    this.dom.findWidget.classList.add("is-open");
    this._setReplaceVisible(showReplace || this._replaceOpen);

    const input = this.dom.input;
    const selected = input.value.slice(input.selectionStart, input.selectionEnd);
    if (selected && !selected.includes("\n")) {
      this.dom.findInput.value = selected;
    }

    this.dom.findInput.focus();
    this.dom.findInput.select();
    this._updateMatches(true);
  }

  closeFind() {
    if (!this.dom.findWidget) return;
    this._findOpen = false;
    this.dom.findWidget.classList.remove("is-open");
    this._matches = [];
    this._currentMatchIndex = -1;
    this._renderCode();
  }

  toggleReplace() {
    this._setReplaceVisible(!this._replaceOpen);
  }

  _setReplaceVisible(visible) {
    this._replaceOpen = Boolean(visible);
    this.dom.replaceRow.classList.toggle("is-hidden", !this._replaceOpen);
    this.dom.btnToggleReplace.innerHTML = this._replaceOpen ? ICONS.chevronDown : ICONS.chevronRight;
  }

  _updateMatches(jumpToNearest = false) {
    const query = this._findOpen ? this.dom.findInput.value : "";
    const text = this.getValue();
    this._matches = [];

    if (!query) {
      this._currentMatchIndex = -1;
      this._updateMatchCounter();
      this._renderCode();
      return;
    }

    const flags = this._matchCase ? "g" : "gi";
    const pattern = this._wholeWord ? `\\b${escapeRegExp(query)}\\b` : escapeRegExp(query);
    const regex = new RegExp(pattern, flags);

    let match;
    while ((match = regex.exec(text)) !== null) {
      if (match[0].length === 0) {
        regex.lastIndex++;
        continue;
      }
      this._matches.push({ start: match.index, end: match.index + match[0].length });
    }

    if (this._matches.length === 0) {
      this._currentMatchIndex = -1;
    } else if (jumpToNearest) {
      const cursor = this.dom.input.selectionStart;
      const foundIdx = this._matches.findIndex((m) => m.start >= cursor);
      this._currentMatchIndex = foundIdx === -1 ? 0 : foundIdx;
      this._revealMatch(this._currentMatchIndex, false);
    } else if (this._currentMatchIndex >= this._matches.length || this._currentMatchIndex < 0) {
      this._currentMatchIndex = 0;
    }

    this._updateMatchCounter();
    this._renderCode();
  }

  findNext() {
    if (this._matches.length === 0) return;
    this._currentMatchIndex = (this._currentMatchIndex + 1) % this._matches.length;
    this._revealMatch(this._currentMatchIndex, true);
    this._updateMatchCounter();
    this._renderCode();
  }

  findPrev() {
    if (this._matches.length === 0) return;
    this._currentMatchIndex =
      (this._currentMatchIndex - 1 + this._matches.length) % this._matches.length;
    this._revealMatch(this._currentMatchIndex, true);
    this._updateMatchCounter();
    this._renderCode();
  }

  replaceCurrent() {
    if (this.readOnly || this._matches.length === 0 || this._currentMatchIndex < 0) return;
    const target = this._matches[this._currentMatchIndex];
    const replacement = this.dom.replaceInput.value;
    const val = this.getValue();

    const nextVal = val.slice(0, target.start) + replacement + val.slice(target.end);
    const nextEnd = target.start + replacement.length;

    this._value = nextVal;
    this.dom.input.value = nextVal;
    this.dom.input.setSelectionRange(nextEnd, nextEnd);
    this._recordHistory(nextVal, nextEnd, nextEnd, false);

    this._renderGutter();
    this._updateCursorAndActiveLine();
    this._scheduleChecks();
    this._updateMatches(true);
    this.onChange?.(this._value);
  }

  replaceAll() {
    if (this.readOnly || this._matches.length === 0) return;
    const query = this.dom.findInput.value;
    if (!query) return;

    const replacement = this.dom.replaceInput.value;
    const flags = this._matchCase ? "g" : "gi";
    const pattern = this._wholeWord ? `\\b${escapeRegExp(query)}\\b` : escapeRegExp(query);
    const regex = new RegExp(pattern, flags);

    const nextVal = this.getValue().replace(regex, () => replacement);
    const cursor = Math.min(this.dom.input.selectionStart, nextVal.length);

    this._commitEdit(nextVal, cursor, cursor);
    this._updateMatches(false);
  }

  _revealMatch(index, selectInEditor) {
    const match = this._matches[index];
    if (!match) return;
    const input = this.dom.input;

    if (selectInEditor) {
      input.focus();
      input.setSelectionRange(match.start, match.end);
    }

    const lineIndex = input.value.slice(0, match.start).split("\n").length - 1;
    const lineHeight = 20;
    const targetScrollTop = Math.max(0, lineIndex * lineHeight - input.clientHeight / 2 + lineHeight);
    input.scrollTop = targetScrollTop;
    this._handleScroll();
    this._updateCursorAndActiveLine();
  }

  _updateMatchCounter() {
    const el = this.dom.matchCount;
    if (!el) return;
    if (!this.dom.findInput.value) {
      el.textContent = "No results";
      el.classList.remove("is-empty");
      return;
    }
    if (this._matches.length === 0) {
      el.textContent = "No results";
      el.classList.add("is-empty");
    } else {
      el.textContent = `${this._currentMatchIndex + 1} of ${this._matches.length}`;
      el.classList.remove("is-empty");
    }
  }

  /* ------------------------------------------------------------------ */
  /* Rendering: Code, Gutter, Active Line & Diagnostics                 */
  /* ------------------------------------------------------------------ */

  _renderAll() {
    if (this._findOpen && this.dom.findInput.value) {
      this._updateMatches(false);
    } else {
      this._renderCode();
    }
    this._renderGutter();
    this._updateCursorAndActiveLine();
  }

  _renderCode() {
    if (!this.dom.code) return;
    const code = this.getValue();
    const tokens =
      typeof this.language?.tokenize === "function"
        ? this.language.tokenize(code)
        : [{ type: null, text: code }];

    const hasMatches = this._findOpen && this._matches.length > 0;
    let html = "";

    if (!hasMatches) {
      html = tokens
        .map((tok) => {
          const escaped = escapeHtml(tok.text);
          return tok.type ? `<span class="glb-tok-${tok.type}">${escaped}</span>` : escaped;
        })
        .join("");
    } else {
      // Slice token stream cleanly across match boundaries so <mark> never breaks <span> tags
      let offset = 0;
      let matchIdx = 0;

      for (const tok of tokens) {
        const tokStart = offset;
        const tokEnd = offset + tok.text.length;
        offset = tokEnd;

        while (matchIdx < this._matches.length && this._matches[matchIdx].end <= tokStart) {
          matchIdx++;
        }

        let pos = tokStart;
        let scanIdx = matchIdx;

        while (scanIdx < this._matches.length && this._matches[scanIdx].start < tokEnd) {
          const m = this._matches[scanIdx];
          if (m.start > pos) {
            const plainSlice = escapeHtml(code.slice(pos, m.start));
            html += tok.type ? `<span class="glb-tok-${tok.type}">${plainSlice}</span>` : plainSlice;
          }

          const hlStart = Math.max(pos, m.start);
          const hlEnd = Math.min(tokEnd, m.end);
          const hlSlice = escapeHtml(code.slice(hlStart, hlEnd));
          const inner = tok.type ? `<span class="glb-tok-${tok.type}">${hlSlice}</span>` : hlSlice;
          const cls = scanIdx === this._currentMatchIndex ? "glb-text-match is-current" : "glb-text-match";
          html += `<mark class="${cls}">${inner}</mark>`;

          pos = hlEnd;
          if (m.end <= tokEnd) {
            scanIdx++;
          } else {
            break;
          }
        }

        if (pos < tokEnd) {
          const tailSlice = escapeHtml(code.slice(pos, tokEnd));
          html += tok.type ? `<span class="glb-tok-${tok.type}">${tailSlice}</span>` : tailSlice;
        }
      }
    }

    // Trailing newline ensures final empty line maintains height in <pre>
    if (code.endsWith("\n")) {
      html += "\n ";
    }

    this.dom.code.innerHTML = html;
  }

  _renderGutter() {
    if (!this.dom.gutter) return;
    const lines = this.getValue().split("\n");
    const count = lines.length;
    this._lineCount = count;

    const diagByLine = new Map();
    for (const d of this._diagnostics) {
      const existing = diagByLine.get(d.line);
      if (!existing || d.severity === "error") {
        diagByLine.set(d.line, d);
      }
    }

    const parts = new Array(count);
    for (let i = 1; i <= count; i++) {
      const diag = diagByLine.get(i);
      const classes = ["glb-text-gutter-line"];
      if (i === this._activeLine) classes.push("is-active");
      if (diag) {
        classes.push(diag.severity === "warning" ? "is-warning" : "is-error");
      }
      const titleAttr = diag ? ` title="${escapeHtml(diag.message)}"` : "";
      parts[i - 1] = `<div class="${classes.join(" ")}" data-line="${i}"${titleAttr}>${i}</div>`;
    }

    this.dom.gutter.innerHTML = parts.join("");
  }

  _updateCursorAndActiveLine() {
    const input = this.dom.input;
    if (!input) return;

    const val = input.value;
    const pos = input.selectionStart;
    const selEnd = input.selectionEnd;

    const beforeCursor = val.slice(0, pos);
    const lastNewline = beforeCursor.lastIndexOf("\n");
    const line = beforeCursor.split("\n").length;
    const column = pos - lastNewline;

    if (line !== this._activeLine) {
      const prevEl = this.dom.gutter?.querySelector(`.glb-text-gutter-line[data-line="${this._activeLine}"]`);
      prevEl?.classList.remove("is-active");
      this._activeLine = line;
      const nextEl = this.dom.gutter?.querySelector(`.glb-text-gutter-line[data-line="${line}"]`);
      nextEl?.classList.add("is-active");
    }

    this._updateActiveLinePosition();

    if (this.dom.cursorPos) {
      this.dom.cursorPos.textContent = `Ln ${line}, Col ${column}`;
    }

    if (this.dom.selectionInfo) {
      const selectedLen = Math.abs(selEnd - pos);
      this.dom.selectionInfo.textContent = selectedLen > 0 ? `(${selectedLen} selected)` : "";
    }

    // Show diagnostic message for active line if present
    if (this.dom.diagMessage) {
      const lineDiag = this._diagnostics.find((d) => d.line === line) || this._diagnostics[0];
      this.dom.diagMessage.textContent = lineDiag ? `Ln ${lineDiag.line}: ${lineDiag.message}` : "";
    }

    this.onCursorChange?.({ line, column });
  }

  _updateActiveLinePosition() {
    if (!this.dom.activeLineBar || !this.dom.input) return;
    const padTop = 12;
    const lineHeight = 20;
    const top = padTop + (this._activeLine - 1) * lineHeight - this.dom.input.scrollTop;
    this.dom.activeLineBar.style.transform = `translateY(${top}px)`;
  }

  _scheduleChecks() {
    if (this._checkTimer) clearTimeout(this._checkTimer);
    this._checkTimer = setTimeout(() => {
      this.runChecksNow();
    }, 220);
  }

  _renderDiagnostics() {
    this._renderGutter();

    if (this.dom.diagSummary) {
      const errors = this._diagnostics.filter((d) => d.severity !== "warning").length;
      const warnings = this._diagnostics.filter((d) => d.severity === "warning").length;
      this.dom.diagSummary.classList.toggle("has-errors", errors > 0);
      this.dom.diagSummary.classList.toggle("has-warnings", errors === 0 && warnings > 0);

      if (errors === 0 && warnings === 0) {
        this.dom.diagSummary.textContent = "No issues";
      } else {
        const parts = [];
        if (errors > 0) parts.push(`${errors} ${errors === 1 ? "error" : "errors"}`);
        if (warnings > 0) parts.push(`${warnings} ${warnings === 1 ? "warning" : "warnings"}`);
        this.dom.diagSummary.textContent = parts.join(", ");
      }
    }

    if (this.dom.diagMessage) {
      const lineDiag =
        this._diagnostics.find((d) => d.line === this._activeLine) || this._diagnostics[0];
      this.dom.diagMessage.textContent = lineDiag ? `Ln ${lineDiag.line}: ${lineDiag.message}` : "";
    }

    if (!this.dom.diagLayer) return;
    if (this._diagnostics.length === 0) {
      this.dom.diagLayer.innerHTML = "";
      return;
    }

    const lines = this.getValue().split("\n");
    const markers = this._diagnostics.map((d) => {
      const lineIdx = Math.max(0, Math.min(lines.length - 1, (d.line || 1) - 1));
      const lineText = lines[lineIdx] || "";
      const startCol = Math.max(0, (d.column || 1) - 1);
      const endCol = Math.max(startCol + 1, Math.min(lineText.length, (d.endColumn || startCol + 2) - 1));
      const padSpaces = " ".repeat(startCol);
      const squiggleSpaces = " ".repeat(Math.max(1, endCol - startCol));
      const cls = d.severity === "warning" ? "is-warning" : "is-error";

      return `<div class="glb-text-diag-line ${cls}" style="top: ${12 + lineIdx * 20}px;"><span>${padSpaces}</span><u class="glb-text-squiggle ${cls}">${squiggleSpaces}</u></div>`;
    });

    this.dom.diagLayer.innerHTML = markers.join("");
  }
}

TextEditor.STYLES = `
.glb-text-root {
  --glb-te-font: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, 'Courier New', monospace;
  --glb-te-font-size: 13px;
  --glb-te-line-height: 20px;
  --glb-te-pad-y: 12px;
  --glb-te-pad-x: 14px;

  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #f8fafc;
  color: #0f172a;
  font-family: inherit;
  box-sizing: border-box;
}

.glb-text-root *,
.glb-text-root *::before,
.glb-text-root *::after {
  box-sizing: border-box;
}

/* Floating Find & Replace Panel */
.glb-text-find {
  position: absolute;
  top: 8px;
  right: 16px;
  z-index: 20;
  display: none;
  flex-direction: column;
  gap: 6px;
  padding: 7px 8px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.12);
}

.glb-text-find.is-open {
  display: flex;
}

.glb-text-find-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.glb-text-find-row.is-hidden {
  display: none;
}

.glb-text-find-spacer {
  width: 26px;
  display: inline-block;
  flex-shrink: 0;
}

.glb-text-find-input {
  height: 27px;
  width: 180px;
  padding: 0 8px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #0f172a;
  font-family: var(--glb-te-font);
  font-size: 12px;
  outline: none;
}

.glb-text-find-input:focus {
  border-color: #2563eb;
}

.glb-text-find-count {
  min-width: 66px;
  padding: 0 4px;
  font-size: 11px;
  color: #64748b;
  text-align: center;
  white-space: nowrap;
  user-select: none;
}

.glb-text-find-count.is-empty {
  color: #dc2626;
}

.glb-text-icon-btn {
  height: 27px;
  min-width: 27px;
  padding: 0 6px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: #475569;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
}

.glb-text-icon-btn:hover:not(:disabled) {
  background: #f1f5f9;
  color: #0f172a;
}

.glb-text-icon-btn.is-active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #2563eb;
}

.glb-text-btn {
  height: 27px;
  padding: 0 9px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  cursor: pointer;
}

.glb-text-btn:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
}

.glb-text-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

/* Main Editor Body */
.glb-text-body {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.glb-text-gutter {
  flex: 0 0 auto;
  width: 50px;
  padding: var(--glb-te-pad-y) 8px var(--glb-te-pad-y) 0;
  background: #f1f5f9;
  border-right: 1px solid #e2e8f0;
  color: #94a3b8;
  font-family: var(--glb-te-font);
  font-size: var(--glb-te-font-size);
  line-height: var(--glb-te-line-height);
  text-align: right;
  overflow: hidden;
  user-select: none;
}

.glb-text-gutter-line {
  position: relative;
  height: var(--glb-te-line-height);
  padding-right: 4px;
}

.glb-text-gutter-line.is-active {
  color: #0f172a;
  font-weight: 600;
}

.glb-text-gutter-line.is-error {
  color: #dc2626;
  font-weight: 700;
}

.glb-text-gutter-line.is-warning {
  color: #d97706;
  font-weight: 600;
}

.glb-text-stage {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow: hidden;
  background: #ffffff;
}

.glb-text-active-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: var(--glb-te-line-height);
  background: rgba(37, 99, 235, 0.05);
  pointer-events: none;
  z-index: 1;
}

.glb-text-root.is-readonly .glb-text-stage {
  background: #f8fafc;
}

/* Shared Typography Metrics for Pixel-Exact Alignment */
.glb-text-backdrop,
.glb-text-input,
.glb-text-diag-layer {
  position: absolute;
  inset: 0;
  margin: 0;
  border: 0;
  padding: var(--glb-te-pad-y) var(--glb-te-pad-x);
  font-family: var(--glb-te-font);
  font-size: var(--glb-te-font-size);
  line-height: var(--glb-te-line-height);
  letter-spacing: 0px;
  tab-size: 2;
  white-space: pre;
  word-wrap: normal;
  overflow-wrap: normal;
  font-variant-ligatures: none;
}

.glb-text-diag-layer {
  z-index: 2;
  pointer-events: none;
  overflow: hidden;
}

.glb-text-diag-line {
  position: absolute;
  left: var(--glb-te-pad-x);
  right: 0;
  height: var(--glb-te-line-height);
  white-space: pre;
}

.glb-text-diag-line.is-error {
  background: rgba(220, 38, 38, 0.06);
}

.glb-text-diag-line.is-warning {
  background: rgba(217, 119, 6, 0.06);
}

.glb-text-squiggle {
  text-decoration: none;
  border-bottom: 2px wavy #dc2626;
}

.glb-text-squiggle.is-warning {
  border-bottom-color: #d97706;
}

.glb-text-backdrop {
  z-index: 3;
  pointer-events: none;
  overflow: hidden;
  color: #0f172a;
  padding-bottom: 48px;
  padding-right: 64px;
}

.glb-text-backdrop code {
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
}

.glb-text-input {
  z-index: 4;
  width: 100%;
  height: 100%;
  background: transparent;
  color: transparent;
  caret-color: #0f172a;
  resize: none;
  outline: none;
  overflow: auto;
}

.glb-text-input::selection {
  background: rgba(37, 99, 235, 0.2);
}

/* Syntax Token Colors (Light IDE Palette) */
.glb-tok-comment { color: #64748b; font-style: italic; }
.glb-tok-preprocessor { color: #9333ea; font-weight: 500; }
.glb-tok-string { color: #15803d; }
.glb-tok-number { color: #c2410c; }
.glb-tok-keyword { color: #7c3aed; font-weight: 500; }
.glb-tok-engine { color: #0284c7; font-weight: 600; }
.glb-tok-function { color: #2563eb; }
.glb-tok-property { color: #0f766e; }
.glb-tok-operator { color: #475569; }

/* Find Match Highlights */
.glb-text-match {
  background: rgba(250, 204, 21, 0.35);
  outline: 1px solid rgba(202, 138, 4, 0.6);
  border-radius: 2px;
  color: inherit;
}

.glb-text-match.is-current {
  background: rgba(249, 115, 22, 0.42);
  outline: 1px solid #ea580c;
}

/* Bottom Status Bar */
.glb-text-statusbar {
  height: 26px;
  padding: 0 12px;
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  color: #64748b;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
  user-select: none;
}

.glb-text-status-group {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.glb-text-diag-summary {
  font-weight: 600;
  color: #64748b;
  white-space: nowrap;
}

.glb-text-diag-summary.has-errors {
  color: #dc2626;
}

.glb-text-diag-summary.has-warnings {
  color: #d97706;
}

.glb-text-diag-msg {
  color: #dc2626;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.glb-text-status-btn {
  background: none;
  border: 0;
  padding: 0;
  color: #64748b;
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.glb-text-status-btn:hover {
  color: #2563eb;
}

.glb-text-lang-badge {
  font-weight: 600;
  color: #475569;
}
`;

export { TextEditor };
