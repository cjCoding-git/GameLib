import { Styles } from "./Styles.js";
import { Project } from "../Project.js";

const PROJECT_WIZARD_CSS = `
  .pg-wizard-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(2px);
    animation: pg-wizard-fade-in 0.14s ease-out;
  }

  @keyframes pg-wizard-fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .pg-wizard-modal {
    width: 100%;
    max-width: 500px;
    max-height: calc(100vh - 40px);
    overflow-y: auto;
    background: var(--pg-bg-surface);
    border: 1px solid var(--pg-border);
    border-radius: 12px;
    box-shadow: 0 20px 44px rgba(15, 23, 42, 0.18);
    display: flex;
    flex-direction: column;
    color: var(--pg-text-primary);
  }

  .pg-wizard-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 20px 22px 16px;
    border-bottom: 1px solid var(--pg-border);
  }

  .pg-wizard-title-group {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .pg-wizard-title {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    color: var(--pg-text-primary);
  }

  .pg-wizard-subtitle {
    margin: 0;
    font-size: 12px;
    color: var(--pg-text-secondary);
  }

  .pg-wizard-close-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--pg-radius-sm);
    background: transparent;
    color: var(--pg-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease;
  }

  .pg-wizard-close-btn:hover {
    background: var(--pg-bg-subtle);
    border-color: var(--pg-border);
    color: var(--pg-text-primary);
  }

  .pg-wizard-close-btn:focus-visible {
    outline: 2px solid var(--pg-accent);
    outline-offset: 1px;
  }

  .pg-wizard-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 20px 22px;
  }

  .pg-wizard-field {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .pg-wizard-field[hidden],
  .pg-wizard-note[hidden] {
    display: none;
  }

  .pg-wizard-note {
    margin: 0;
    padding: 10px 12px;
    font-size: 12px;
    line-height: 1.45;
    color: var(--pg-text-secondary);
    background: var(--pg-bg-subtle);
    border: 1px solid var(--pg-border);
    border-radius: var(--pg-radius-sm);
  }

  .pg-wizard-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--pg-text-primary);
  }

  .pg-wizard-input {
    width: 100%;
    height: 36px;
    padding: 0 12px;
    border: 1px solid var(--pg-border-strong);
    border-radius: var(--pg-radius-sm);
    background: var(--pg-bg-surface);
    color: var(--pg-text-primary);
    font-family: inherit;
    font-size: 13px;
    transition: border-color 0.12s ease, box-shadow 0.12s ease;
  }

  .pg-wizard-input:focus {
    outline: none;
    border-color: var(--pg-accent);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
  }

  .pg-wizard-input.is-invalid {
    border-color: var(--pg-danger);
  }

  .pg-wizard-error-text {
    margin: 0;
    font-size: 12px;
    color: var(--pg-danger);
  }

  .pg-wizard-options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .pg-wizard-option {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    padding: 12px 14px;
    text-align: left;
    border: 1px solid var(--pg-border-strong);
    border-radius: var(--pg-radius-md);
    background: var(--pg-bg-subtle);
    color: var(--pg-text-primary);
    font-family: inherit;
    cursor: pointer;
    transition: border-color 0.12s ease, background-color 0.12s ease, box-shadow 0.12s ease;
  }

  .pg-wizard-option:hover {
    background: var(--pg-bg-surface);
    border-color: var(--pg-accent);
  }

  .pg-wizard-option:focus-visible {
    outline: 2px solid var(--pg-accent);
    outline-offset: 1px;
  }

  .pg-wizard-option.is-selected {
    background: var(--pg-accent-soft);
    border-color: var(--pg-accent);
    box-shadow: 0 0 0 1px var(--pg-accent);
  }

  .pg-wizard-option-head {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .pg-wizard-option-title-wrap {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .pg-wizard-option-icon {
    width: 26px;
    height: 26px;
    border-radius: var(--pg-radius-sm);
    background: var(--pg-bg-surface);
    border: 1px solid var(--pg-border);
    color: var(--pg-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .pg-wizard-option.is-selected .pg-wizard-option-icon {
    background: var(--pg-accent);
    border-color: var(--pg-accent);
    color: #ffffff;
  }

  .pg-wizard-option-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--pg-text-primary);
  }

  .pg-wizard-option-radio {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 1.5px solid var(--pg-border-strong);
    background: var(--pg-bg-surface);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .pg-wizard-option.is-selected .pg-wizard-option-radio {
    border-color: var(--pg-accent);
  }

  .pg-wizard-option.is-selected .pg-wizard-option-radio::after {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--pg-accent);
  }

  .pg-wizard-option-desc {
    margin: 0;
    font-size: 12px;
    line-height: 1.45;
    color: var(--pg-text-secondary);
  }

  .pg-wizard-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding: 14px 22px 18px;
    border-top: 1px solid var(--pg-border);
    background: var(--pg-bg-subtle);
    border-bottom-left-radius: 12px;
    border-bottom-right-radius: 12px;
  }

  .pg-wizard-footer .pg-btn {
    height: 34px;
    padding: 0 14px;
    font-size: 13px;
  }

  @media (max-width: 500px) {
    .pg-wizard-options {
      grid-template-columns: 1fr;
    }
  }
`;

const PROJECT_TYPE_CHOICES = [
  {
    id: "standard",
    title: "Standard Project",
    description: "Full scene editor, hierarchy, visual blocks or scripts, and edit-mode viewport.",
    iconPaths: [
      "M3 5H21V19H3V5Z",
      "M9 5V19",
      "M9 12H21"
    ]
  },
  {
    id: "pure",
    title: "Pure Project",
    description: "Single main.js entry script launched directly in a canvas window with no scene editor.",
    iconPaths: [
      "M4 5H20V19H4V5Z",
      "M9 9.5L7 12L9 14.5",
      "M15 9.5L17 12L15 14.5",
      "M12.8 8.5L11.2 15.5"
    ]
  }
];

const ENGINE_CHOICES = [
  {
    id: "2d",
    title: "2D Engine",
    description: "Sprites, 2D layers, orthographic camera, and 2D physics via GameLib2D.",
    iconPaths: [
      "M4 5H20V19H4V5Z",
      "M9 9H15V15H9V9Z"
    ]
  },
  {
    id: "3d",
    title: "3D Engine",
    description: "3D meshes, lighting, terrain, and spatial physics via GameLib3D.",
    iconPaths: [
      "M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z",
      "M12 12L20 7.5",
      "M12 12V21",
      "M12 12L4 7.5"
    ]
  }
];

const SCRIPTING_CHOICES = [
  {
    id: "visual",
    title: "Visual Blocks",
    description: "Build game logic with snap-together visual blocks that compile to JavaScript.",
    iconPaths: [
      "M4 6H11V11H4V6Z",
      "M13 6H20V11H13V6Z",
      "M8 13H16V18H8V13Z"
    ]
  },
  {
    id: "text",
    title: "Text Code",
    description: "Write JavaScript directly in the built-in code editor with full API access.",
    iconPaths: [
      "M8 7L4 12L8 17",
      "M16 7L20 12L16 17",
      "M13.5 5L10.5 19"
    ]
  }
];

function createSvgIcon(paths, size = 15) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  for (const d of paths) {
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  }

  return svg;
}

class ProjectWizard {
  #root = null;
  #backdrop = null;
  #nameInput = null;
  #errorEl = null;
  #submitBtn = null;
  #cancelBtn = null;
  #closeBtn = null;
  #projectTypeButtons = new Map();
  #engineButtons = new Map();
  #scriptingButtons = new Map();
  #scriptField = null;
  #pureNote = null;

  #projectType = "standard";
  #engineType = "3d";
  #scriptingMode = "visual";
  #isSubmitting = false;

  #onCreate = null;
  #onCancel = null;
  #handleKeyDown = null;

  constructor(options = {}) {
    if (options.projectType === "standard" || options.projectType === "pure") {
      this.#projectType = options.projectType;
    }
    if (options.engineType === "2d" || options.engineType === "3d") {
      this.#engineType = options.engineType;
    }
    if (options.scriptingMode === "visual" || options.scriptingMode === "text") {
      this.#scriptingMode = options.scriptingMode;
    }
    this.#onCreate = typeof options.onCreate === "function" ? options.onCreate : null;
    this.#onCancel = typeof options.onCancel === "function" ? options.onCancel : null;
  }

  async mount(root, options = {}) {
    if (options.engineType === "2d" || options.engineType === "3d") {
      this.#engineType = options.engineType;
    }
    if (options.scriptingMode === "visual" || options.scriptingMode === "text") {
      this.#scriptingMode = options.scriptingMode;
    }
    if (typeof options.onCreate === "function") {
      this.#onCreate = options.onCreate;
    }
    if (typeof options.onCancel === "function") {
      this.#onCancel = options.onCancel;
    }

    Styles.register("project-wizard", PROJECT_WIZARD_CSS);
    this.destroy();

    this.#root = root;
    this.#buildModal(options.defaultName || "");
    root.appendChild(this.#backdrop);

    this.#handleKeyDown = (event) => {
      if (event.key === "Escape" && !this.#isSubmitting) {
        event.preventDefault();
        this.#close();
      }
    };
    document.addEventListener("keydown", this.#handleKeyDown);

    requestAnimationFrame(() => {
      if (this.#nameInput) {
        this.#nameInput.focus();
        this.#nameInput.select();
      }
    });

    return this;
  }

  #buildModal(defaultName) {
    const backdrop = document.createElement("div");
    backdrop.className = "pg-wizard-backdrop";
    backdrop.addEventListener("mousedown", (event) => {
      if (event.target === backdrop && !this.#isSubmitting) {
        this.#close();
      }
    });

    const dialog = document.createElement("div");
    dialog.className = "pg-wizard-modal";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "pg-wizard-title");

    // Header
    const header = document.createElement("div");
    header.className = "pg-wizard-header";

    const titleGroup = document.createElement("div");
    titleGroup.className = "pg-wizard-title-group";

    const title = document.createElement("h2");
    title.id = "pg-wizard-title";
    title.className = "pg-wizard-title";
    title.textContent = "Create New Project";

    const subtitle = document.createElement("p");
    subtitle.className = "pg-wizard-subtitle";
    subtitle.textContent = "Configure the project type, engine dimension, and scripting workflow.";

    titleGroup.append(title, subtitle);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "pg-wizard-close-btn";
    closeBtn.setAttribute("aria-label", "Close project wizard");
    closeBtn.appendChild(createSvgIcon(["M6 6L18 18", "M18 6L6 18"], 16));
    closeBtn.addEventListener("click", () => {
      if (!this.#isSubmitting) {
        this.#close();
      }
    });

    header.append(titleGroup, closeBtn);

    // Form
    const form = document.createElement("form");
    form.className = "pg-wizard-form";
    form.noValidate = true;

    // 1. Project Name
    const nameField = document.createElement("div");
    nameField.className = "pg-wizard-field";

    const nameLabel = document.createElement("label");
    nameLabel.className = "pg-wizard-label";
    nameLabel.htmlFor = "pg-wizard-name-input";
    nameLabel.textContent = "Project Name";

    const nameInput = document.createElement("input");
    nameInput.id = "pg-wizard-name-input";
    nameInput.type = "text";
    nameInput.className = "pg-wizard-input";
    nameInput.placeholder = "e.g. Platformer Prototype";
    nameInput.value = defaultName;
    nameInput.maxLength = 80;
    nameInput.required = true;
    nameInput.addEventListener("input", () => {
      if (nameInput.value.trim()) {
        this.#setError("");
      }
    });

    const errorEl = document.createElement("p");
    errorEl.className = "pg-wizard-error-text";
    errorEl.hidden = true;

    nameField.append(nameLabel, nameInput, errorEl);

    const projectTypeField = document.createElement("div");
    projectTypeField.className = "pg-wizard-field";

    const projectTypeLabel = document.createElement("span");
    projectTypeLabel.className = "pg-wizard-label";
    projectTypeLabel.id = "pg-wizard-type-label";
    projectTypeLabel.textContent = "Project Type";

    const projectTypeGroup = document.createElement("div");
    projectTypeGroup.className = "pg-wizard-options";
    projectTypeGroup.setAttribute("role", "radiogroup");
    projectTypeGroup.setAttribute("aria-labelledby", "pg-wizard-type-label");

    this.#projectTypeButtons.clear();
    for (const choice of PROJECT_TYPE_CHOICES) {
      const btn = this.#createChoiceCard(
        choice,
        choice.id === this.#projectType,
        () => {
          if (this.#isSubmitting) {
            return;
          }
          this.#projectType = choice.id;
          this.#syncChoiceSelection(this.#projectTypeButtons, this.#projectType);
          this.#syncProjectTypeUI();
        }
      );
      this.#projectTypeButtons.set(choice.id, btn);
      projectTypeGroup.appendChild(btn);
    }

    projectTypeField.append(projectTypeLabel, projectTypeGroup);

    // 2. Engine Type (2D / 3D)
    const engineField = document.createElement("div");
    engineField.className = "pg-wizard-field";

    const engineLabel = document.createElement("span");
    engineLabel.className = "pg-wizard-label";
    engineLabel.id = "pg-wizard-engine-label";
    engineLabel.textContent = "Engine Mode";

    const engineGroup = document.createElement("div");
    engineGroup.className = "pg-wizard-options";
    engineGroup.setAttribute("role", "radiogroup");
    engineGroup.setAttribute("aria-labelledby", "pg-wizard-engine-label");

    this.#engineButtons.clear();
    for (const choice of ENGINE_CHOICES) {
      const btn = this.#createChoiceCard(
        choice,
        choice.id === this.#engineType,
        () => {
          if (this.#isSubmitting) {
            return;
          }
          this.#engineType = choice.id;
          this.#syncChoiceSelection(this.#engineButtons, this.#engineType);
        }
      );
      this.#engineButtons.set(choice.id, btn);
      engineGroup.appendChild(btn);
    }

    engineField.append(engineLabel, engineGroup);

    // 3. Scripting Mode (Visual / Text)
    const scriptField = document.createElement("div");
    scriptField.className = "pg-wizard-field";

    const scriptLabel = document.createElement("span");
    scriptLabel.className = "pg-wizard-label";
    scriptLabel.id = "pg-wizard-script-label";
    scriptLabel.textContent = "Scripting Mode";

    const scriptGroup = document.createElement("div");
    scriptGroup.className = "pg-wizard-options";
    scriptGroup.setAttribute("role", "radiogroup");
    scriptGroup.setAttribute("aria-labelledby", "pg-wizard-script-label");

    this.#scriptingButtons.clear();
    for (const choice of SCRIPTING_CHOICES) {
      const btn = this.#createChoiceCard(
        choice,
        choice.id === this.#scriptingMode,
        () => {
          if (this.#isSubmitting) {
            return;
          }
          this.#scriptingMode = choice.id;
          this.#syncChoiceSelection(this.#scriptingButtons, this.#scriptingMode);
        }
      );
      this.#scriptingButtons.set(choice.id, btn);
      scriptGroup.appendChild(btn);
    }

    scriptField.append(scriptLabel, scriptGroup);

    const pureNote = document.createElement("p");
    pureNote.className = "pg-wizard-note";
    pureNote.textContent =
      "Pure projects start with a single main.js JavaScript file (no visual blocks, scene hierarchy, or edit-mode viewport). Click Play in the editor to launch the canvas window.";

    form.append(nameField, projectTypeField, engineField, scriptField, pureNote);

    // Footer
    const footer = document.createElement("div");
    footer.className = "pg-wizard-footer";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "pg-btn";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => {
      if (!this.#isSubmitting) {
        this.#close();
      }
    });

    const submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.className = "pg-btn pg-btn-primary";
    submitBtn.textContent = "Create Project";

    footer.append(cancelBtn, submitBtn);
    form.appendChild(footer);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.#handleSubmit();
    });

    dialog.append(header, form);
    backdrop.appendChild(dialog);

    this.#backdrop = backdrop;
    this.#nameInput = nameInput;
    this.#errorEl = errorEl;
    this.#submitBtn = submitBtn;
    this.#cancelBtn = cancelBtn;
    this.#closeBtn = closeBtn;

    this.#scriptField = scriptField;
    this.#pureNote = pureNote;
    this.#syncProjectTypeUI();
  }

  #createChoiceCard(choice, isSelected, onSelect) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = isSelected ? "pg-wizard-option is-selected" : "pg-wizard-option";
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", isSelected ? "true" : "false");

    const head = document.createElement("div");
    head.className = "pg-wizard-option-head";

    const titleWrap = document.createElement("span");
    titleWrap.className = "pg-wizard-option-title-wrap";

    const icon = document.createElement("span");
    icon.className = "pg-wizard-option-icon";
    icon.appendChild(createSvgIcon(choice.iconPaths, 14));

    const title = document.createElement("span");
    title.className = "pg-wizard-option-title";
    title.textContent = choice.title;

    titleWrap.append(icon, title);

    const radio = document.createElement("span");
    radio.className = "pg-wizard-option-radio";
    radio.setAttribute("aria-hidden", "true");

    head.append(titleWrap, radio);

    const desc = document.createElement("p");
    desc.className = "pg-wizard-option-desc";
    desc.textContent = choice.description;

    btn.append(head, desc);
    btn.addEventListener("click", onSelect);
    return btn;
  }

  #syncChoiceSelection(buttonMap, selectedId) {
    for (const [id, btn] of buttonMap.entries()) {
      const active = id === selectedId;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-checked", active ? "true" : "false");
    }
  }

  #syncProjectTypeUI() {
    const isPure = this.#projectType === "pure";
    if (this.#scriptField) {
      this.#scriptField.hidden = isPure;
    }
    if (this.#pureNote) {
      this.#pureNote.hidden = !isPure;
    }
  }

  #setError(message) {
    if (!this.#errorEl || !this.#nameInput) {
      return;
    }
    if (!message) {
      this.#errorEl.hidden = true;
      this.#errorEl.textContent = "";
      this.#nameInput.classList.remove("is-invalid");
    } else {
      this.#errorEl.hidden = false;
      this.#errorEl.textContent = message;
      this.#nameInput.classList.add("is-invalid");
    }
  }

  #setSubmitting(submitting) {
    this.#isSubmitting = submitting;
    if (this.#submitBtn) {
      this.#submitBtn.disabled = submitting;
      this.#submitBtn.textContent = submitting ? "Creating..." : "Create Project";
    }
    if (this.#cancelBtn) {
      this.#cancelBtn.disabled = submitting;
    }
    if (this.#closeBtn) {
      this.#closeBtn.disabled = submitting;
    }
    if (this.#nameInput) {
      this.#nameInput.disabled = submitting;
    }
  }

  async #handleSubmit() {
    if (this.#isSubmitting) {
      return;
    }

    const name = this.#nameInput ? this.#nameInput.value.trim() : "";
    if (!name) {
      this.#setError("Please enter a project name.");
      if (this.#nameInput) {
        this.#nameInput.focus();
      }
      return;
    }

    this.#setError("");
    this.#setSubmitting(true);

    try {
      const isPure = this.#projectType === "pure";
      const project = Project.create({
        name,
        engineType: this.#engineType,
        scriptingMode: isPure ? "text" : this.#scriptingMode,
        projectType: this.#projectType,
        config: {
          projectType: this.#projectType
        }
      });
      await project.save();

      const onCreate = this.#onCreate;
      this.destroy();

      if (onCreate) {
        await onCreate(project);
      }
    } catch (err) {
      console.error("[Playground] Failed to create project:", err);
      this.#setSubmitting(false);
      this.#setError(err instanceof Error ? err.message : "Failed to create project.");
    }
  }

  async #close() {
    const onCancel = this.#onCancel;
    this.destroy();
    if (onCancel) {
      await onCancel();
    }
  }

  destroy() {
    if (this.#handleKeyDown) {
      document.removeEventListener("keydown", this.#handleKeyDown);
      this.#handleKeyDown = null;
    }
    if (this.#backdrop && this.#backdrop.parentNode) {
      this.#backdrop.remove();
    }
    this.#backdrop = null;
    this.#nameInput = null;
    this.#errorEl = null;
    this.#submitBtn = null;
    this.#cancelBtn = null;
    this.#closeBtn = null;
    this.#projectTypeButtons.clear();
    this.#engineButtons.clear();
    this.#scriptingButtons.clear();
    this.#scriptField = null;
    this.#pureNote = null;
    this.#isSubmitting = false;
    this.#root = null;
  }
}

export { ProjectWizard };
