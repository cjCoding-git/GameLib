import { Styles } from "./Styles.js";
import { Project } from "../Project.js";
import { BUNDLE_EXTENSION, importProjectBundle } from "../ProjectBundle.js";
import { CustomSelect } from "./CustomSelect.js"

const START_PAGE_CSS = `
  .pg-start {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    padding: 28px 24px 40px;
    background: var(--pg-bg-app);
    color: var(--pg-text-primary);
  }

  .pg-start-shell {
    width: 100%;
    max-width: 1120px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .pg-start-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 20px 24px;
    background: var(--pg-bg-surface);
    border: 1px solid var(--pg-border);
    border-radius: 12px;
    box-shadow: var(--pg-shadow-sm);
  }

  .pg-start-title-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .pg-start-eyebrow {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--pg-accent);
  }

  .pg-start-title {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.015em;
    color: var(--pg-text-primary);
  }

  .pg-start-subtitle {
    margin: 0;
    font-size: 13px;
    color: var(--pg-text-secondary);
  }

  .pg-start-header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .pg-start-new-btn {
    height: 36px;
    padding: 0 16px;
    font-size: 13px;
    font-weight: 600;
    border-radius: var(--pg-radius-md);
  }

  .pg-start-stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }

  .pg-start-stat-card {
    padding: 14px 16px;
    background: var(--pg-bg-surface);
    border: 1px solid var(--pg-border);
    border-radius: var(--pg-radius-md);
    box-shadow: var(--pg-shadow-sm);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .pg-start-stat-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: var(--pg-text-secondary);
  }

  .pg-start-stat-value {
    font-size: 18px;
    font-weight: 700;
    color: var(--pg-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .pg-start-stat-detail {
    font-size: 12px;
    color: var(--pg-text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .pg-start-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    background: var(--pg-bg-surface);
    border: 1px solid var(--pg-border);
    border-radius: var(--pg-radius-md);
    box-shadow: var(--pg-shadow-sm);
  }

  .pg-start-search-wrap {
    position: relative;
    flex: 1 1 260px;
    max-width: 380px;
    display: flex;
    align-items: center;
  }

  .pg-start-search-icon {
    position: absolute;
    left: 10px;
    color: var(--pg-text-muted);
    pointer-events: none;
    display: inline-flex;
  }

  .pg-start-search {
    width: 100%;
    height: 32px;
    padding: 0 10px 0 32px;
    border: 1px solid var(--pg-border-strong);
    border-radius: var(--pg-radius-sm);
    background: var(--pg-bg-subtle);
    color: var(--pg-text-primary);
    font-family: inherit;
    font-size: 13px;
  }

  .pg-start-search:focus {
    outline: none;
    background: var(--pg-bg-surface);
    border-color: var(--pg-accent);
  }

  .pg-start-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .pg-start-filter-group {
    display: inline-flex;
    padding: 2px;
    background: var(--pg-bg-subtle);
    border: 1px solid var(--pg-border);
    border-radius: var(--pg-radius-sm);
  }

  .pg-start-filter-btn {
    height: 26px;
    padding: 0 10px;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: var(--pg-text-secondary);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.12s ease, color 0.12s ease;
  }

  .pg-start-filter-btn:hover {
    color: var(--pg-text-primary);
  }

  .pg-start-filter-btn.is-active {
    background: var(--pg-bg-surface);
    color: var(--pg-accent);
    font-weight: 600;
    box-shadow: var(--pg-shadow-sm);
  }

  .pg-start-sort {
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--pg-border-strong);
    border-radius: var(--pg-radius-sm);
    background: var(--pg-bg-surface);
    color: var(--pg-text-primary);
    font-family: inherit;
    font-size: 12px;
    cursor: pointer;
  }

  .pg-start-sort:focus {
    outline: none;
    border-color: var(--pg-accent);
  }

  .pg-start-banner-error {
    padding: 10px 14px;
    border-radius: var(--pg-radius-md);
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: var(--pg-danger);
    font-size: 12px;
    font-weight: 500;
  }

  .pg-start-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
    gap: 14px;
  }

  .pg-start-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 14px;
    padding: 18px;
    background: var(--pg-bg-surface);
    border: 1px solid var(--pg-border);
    border-radius: 10px;
    box-shadow: var(--pg-shadow-sm);
    transition: border-color 0.14s ease, box-shadow 0.14s ease;
  }

  .pg-start-card:hover {
    border-color: var(--pg-border-strong);
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }

  .pg-start-card-top {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .pg-start-badges {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .pg-start-badge {
    display: inline-flex;
    align-items: center;
    height: 22px;
    padding: 0 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.01em;
  }

  .pg-start-badge-2d {
    background: #ecfdf5;
    color: #047857;
    border: 1px solid #a7f3d0;
  }

  .pg-start-badge-3d {
    background: var(--pg-accent-soft);
    color: var(--pg-accent);
    border: 1px solid #bfdbfe;
  }

  .pg-start-badge-pure {
    background: #fef3c7;
    color: #b45309;
    border: 1px solid #fde68a;
  }

  .pg-start-badge-mode {
    background: var(--pg-bg-subtle);
    color: var(--pg-text-secondary);
    border: 1px solid var(--pg-border);
  }

  .pg-start-card-title {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    color: var(--pg-text-primary);
    line-height: 1.35;
    word-break: break-word;
  }

  .pg-start-card-desc {
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--pg-text-secondary);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: 36px;
  }

  .pg-start-card-desc.is-empty {
    color: var(--pg-text-muted);
    font-style: italic;
  }

  .pg-start-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .pg-start-tag {
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--pg-bg-subtle);
    border: 1px solid var(--pg-border);
    font-size: 11px;
    color: var(--pg-text-secondary);
  }

  .pg-start-card-footer {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-top: 12px;
    border-top: 1px solid var(--pg-border);
  }

  .pg-start-card-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    color: var(--pg-text-muted);
  }

  .pg-start-card-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .pg-start-btn-danger {
    color: var(--pg-danger);
    border-color: #fecaca;
    background: #ffffff;
  }

  .pg-start-btn-danger:hover {
    background: #fef2f2;
    border-color: var(--pg-danger);
  }

  .pg-start-btn-danger-solid {
    background: var(--pg-danger);
    border-color: var(--pg-danger);
    color: #ffffff;
  }

  .pg-start-btn-danger-solid:hover {
    background: #b91c1c;
    border-color: #b91c1c;
  }

  .pg-start-empty {
    padding: 44px 24px;
    background: var(--pg-bg-surface);
    border: 1px dashed var(--pg-border-strong);
    border-radius: 12px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .pg-start-empty-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: var(--pg-accent-soft);
    color: var(--pg-accent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .pg-start-empty-title {
    margin: 4px 0 0;
    font-size: 16px;
    font-weight: 600;
    color: var(--pg-text-primary);
  }

  .pg-start-empty-desc {
    margin: 0 0 6px;
    max-width: 420px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--pg-text-secondary);
  }

  @media (max-width: 860px) {
    .pg-start-stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 520px) {
    .pg-start {
      padding: 16px;
    }

    .pg-start-stats {
      grid-template-columns: 1fr;
    }
  }
  
  .pg-start-import-btn {
    position: relative;
    height: 36px;
    padding: 0 14px;
    font-size: 13px;
    font-weight: 600;
    border-radius: var(--pg-radius-md);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    user-select: none;
  }

  .pg-start-import-btn:focus-within {
    outline: 2px solid var(--pg-accent);
    outline-offset: 2px;
  }

  .pg-start-import-btn.is-disabled {
    opacity: 0.6;
    cursor: not-allowed;
    pointer-events: none;
  }

  .pg-start-import-input {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    opacity: 0;
    pointer-events: none;
  }

  .pg-start-banner-warn {
    padding: 10px 14px;
    border-radius: var(--pg-radius-md);
    background: #fffbeb;
    border: 1px solid #fde68a;
    color: #92400e;
    font-size: 12px;
    font-weight: 500;
  }
`;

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

function formatTimestamp(timestamp) {
  if (!timestamp || typeof timestamp !== "number") {
    return "Unknown date";
  }

  const diffMs = Date.now() - timestamp;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) {
    return "Just now";
  }
  if (diffMin < 60) {
    return `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return `${diffHr}h ago`;
  }

  const date = new Date(timestamp);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

class StartPage {
  #root = null;
  #container = null;
  #statsContainer = null;
  #contentContainer = null;
  #errorBanner = null;
  #searchInput = null;
  #sortSelect = null;
  #filterButtons = new Map();

  #projects = [];
  #searchQuery = "";
  #engineFilter = "all";
  #sortBy = "updatedAt";
  #confirmDeleteId = null;
  #busyProjectId = null;
  #errorMessage = "";

  #onNewProject = null;
  #onOpenProject = null;
  #warningBanner = null;
  #importLabel = null;
  #importInput = null;
  #importText = null;
  #isImporting = false;
  #onImportProject = null;

  constructor(options = {}) {
    this.#onNewProject = typeof options.onNewProject === "function" ? options.onNewProject : null;
    this.#onOpenProject = typeof options.onOpenProject === "function" ? options.onOpenProject : null;
    this.#onImportProject = typeof options.onImportProject === "function" ? options.onImportProject : null;
  }

  async mount(root, options = {}) {
    if (typeof options.onNewProject === "function") {
      this.#onNewProject = options.onNewProject;
    }
    if (typeof options.onOpenProject === "function") {
      this.#onOpenProject = options.onOpenProject;
    }
    if (typeof options.onImportProject === "function") {
      this.#onImportProject = options.onImportProject;
    }

    Styles.register("start-page", START_PAGE_CSS);
    this.destroy();

    this.#root = root;
    this.#buildShell();
    root.appendChild(this.#container);

    await this.refresh();
    return this;
  }

  #setWarning(message) {
    if (!this.#warningBanner) return;
    if (!message) {
      this.#warningBanner.hidden = true;
      this.#warningBanner.textContent = "";
    } else {
      this.#warningBanner.hidden = false;
      this.#warningBanner.textContent = message;
    }
  }

  async #handleImportFile(file) {
    if (this.#isImporting || !file) return;
    this.#isImporting = true;
    this.#setError("");
    this.#setWarning("");

    if (this.#importInput) this.#importInput.disabled = true;
    if (this.#importLabel) this.#importLabel.classList.add("is-disabled");
    if (this.#importText) this.#importText.textContent = "Importing...";

    try {
      const bundle = await importProjectBundle(file);
      const importedProject = Project.fromBundle(bundle, { preserveId: false });
      await importedProject.save();

      if (bundle.warnings.length > 0) {
        console.warn("[Playground] Import warnings:", bundle.warnings);
      }

      if (this.#onImportProject) {
        await this.#onImportProject(importedProject, bundle);
      } else {
        await this.refresh();
        if (bundle.warnings.length > 0) {
          this.#setWarning(
            `Imported "${bundle.manifest.projectName}" with ${bundle.warnings.length} warning(s): ${bundle.warnings.join(" ")}`
          );
        }
      }
    } catch (err) {
      console.error("[Playground] Failed to import project bundle:", err);
      this.#setError(err instanceof Error ? err.message : "Failed to import project bundle.");
    } finally {
      this.#isImporting = false;
      if (this.#importInput) this.#importInput.disabled = false;
      if (this.#importLabel) this.#importLabel.classList.remove("is-disabled");
      if (this.#importText) this.#importText.textContent = "Import";
    }
  }

  #buildShell() {
    const wrapper = document.createElement("div");
    wrapper.className = "pg-start";

    const shell = document.createElement("div");
    shell.className = "pg-start-shell";

    // Header
    const header = document.createElement("header");
    header.className = "pg-start-header";

    const titleGroup = document.createElement("div");
    titleGroup.className = "pg-start-title-group";

    const eyebrow = document.createElement("span");
    eyebrow.className = "pg-start-eyebrow";
    eyebrow.textContent = "GameLib Playground";

    const title = document.createElement("h1");
    title.className = "pg-start-title";
    title.textContent = "Projects";

    const subtitle = document.createElement("p");
    subtitle.className = "pg-start-subtitle";
    subtitle.textContent = "Create a new 2D or 3D project, or open an existing workspace stored in your browser.";

    titleGroup.append(eyebrow, title, subtitle);

    const headerActions = document.createElement("div");
    headerActions.className = "pg-start-header-actions";

    const importLabel = document.createElement("label");
    importLabel.className = "pg-btn pg-start-import-btn";
    importLabel.title = `Import bundled project (${BUNDLE_EXTENSION})`;

    const importInput = document.createElement("input");
    importInput.type = "file";
    importInput.className = "pg-start-import-input";
    importInput.accept = `${BUNDLE_EXTENSION},application/zip,application/octet-stream`;
    importInput.setAttribute("aria-label", `Import ${BUNDLE_EXTENSION} project`);

    const importText = document.createTextNode("Import");
    importLabel.append(
      createSvgIcon(
        [
          "M21 15V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V15",
          "M7 10L12 15L17 10",
          "M12 15V3"
        ],
        15
      ),
      importText,
      importInput
    );

    importInput.addEventListener("change", () => {
      const file = importInput.files?.[0];
      importInput.value = ""; // Allows re-importing the same file
      if (file) {
        void this.#handleImportFile(file);
      }
    });

    const newBtn = document.createElement("button");
    newBtn.type = "button";
    newBtn.className = "pg-btn pg-btn-primary pg-start-new-btn";
    newBtn.append(
      createSvgIcon(["M12 5V19", "M5 12H19"], 15),
      document.createTextNode("New Project")
    );
    newBtn.addEventListener("click", () => {
      if (this.#onNewProject) {
        this.#onNewProject();
      }
    });
    
    headerActions.append(importLabel, newBtn);
    header.append(titleGroup, headerActions);

    // At-a-glance stats strip
    const statsContainer = document.createElement("section");
    statsContainer.className = "pg-start-stats";
    statsContainer.setAttribute("aria-label", "Project overview");

    // Toolbar
    const toolbar = document.createElement("div");
    toolbar.className = "pg-start-toolbar";

    const searchWrap = document.createElement("div");
    searchWrap.className = "pg-start-search-wrap";

    const searchIcon = document.createElement("span");
    searchIcon.className = "pg-start-search-icon";
    searchIcon.appendChild(
      createSvgIcon(["M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z", "M21 21L16.65 16.65"], 14)
    );

    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "pg-start-search";
    searchInput.placeholder = "Filter projects by name, description, or tag...";
    searchInput.setAttribute("aria-label", "Filter projects");
    searchInput.addEventListener("input", () => {
      this.#searchQuery = searchInput.value.trim().toLowerCase();
      this.#renderContent();
    });

    searchWrap.append(searchIcon, searchInput);

    const controls = document.createElement("div");
    controls.className = "pg-start-controls";

    const filterGroup = document.createElement("div");
    filterGroup.className = "pg-start-filter-group";
    filterGroup.setAttribute("role", "group");
    filterGroup.setAttribute("aria-label", "Filter by engine type");

    this.#filterButtons.clear();
    const filterOptions = [
      { id: "all", label: "All" },
      { id: "2d", label: "2D" },
      { id: "3d", label: "3D" },
      { id: "pure", label: "Pure" }
    ];

    for (const opt of filterOptions) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pg-start-filter-btn";
      btn.textContent = opt.label;
      if (opt.id === this.#engineFilter) {
        btn.classList.add("is-active");
      }
      btn.addEventListener("click", () => {
        this.#engineFilter = opt.id;
        for (const [key, buttonEl] of this.#filterButtons.entries()) {
          buttonEl.classList.toggle("is-active", key === this.#engineFilter);
        }
        this.#renderContent();
      });
      this.#filterButtons.set(opt.id, btn);
      filterGroup.appendChild(btn);
    }

    const sortSelect = document.createElement("select");
    sortSelect.className = "pg-start-sort";
    sortSelect.setAttribute("aria-label", "Sort projects");
    
    const sortRecentOpt = document.createElement("option");
    sortRecentOpt.value = "updatedAt";
    sortRecentOpt.textContent = "Sort: Last Updated";
    
    const sortNameOpt = document.createElement("option");
    sortNameOpt.value = "name";
    sortNameOpt.textContent = "Sort: Name (A-Z)";
    
    sortSelect.append(sortRecentOpt, sortNameOpt);
    sortSelect.value = this.#sortBy;
    sortSelect.addEventListener("change", () => {
      this.#sortBy = sortSelect.value;
      this.#renderContent();
    });
    
    controls.append(filterGroup, sortSelect);
    CustomSelect.enhance(sortSelect);
    toolbar.append(searchWrap, controls);

    // Error banner
    const errorBanner = document.createElement("div");
    errorBanner.className = "pg-start-banner-error";
    errorBanner.hidden = true;

    // Warning banner
    const warningBanner = document.createElement("div");
    warningBanner.className = "pg-start-banner-warn";
    warningBanner.hidden = true;

    // Project grid / empty state mount point
    const contentContainer = document.createElement("div");

    shell.append(header, statsContainer, toolbar, errorBanner, warningBanner, contentContainer);
    wrapper.appendChild(shell);

    this.#container = wrapper;
    this.#statsContainer = statsContainer;
    this.#contentContainer = contentContainer;
    this.#errorBanner = errorBanner;
    this.#warningBanner = warningBanner;
    this.#searchInput = searchInput;
    this.#sortSelect = sortSelect;
    this.#importLabel = importLabel;
    this.#importInput = importInput;
    this.#importText = importText;
  }

  async refresh() {
    this.#setError("");
    try {
      this.#projects = await Project.list();
    } catch (err) {
      console.error("[Playground] Failed to load project list:", err);
      this.#projects = [];
      this.#setError(err instanceof Error ? err.message : "Failed to load saved projects.");
    }

    this.#renderStats();
    this.#renderContent();
  }

  #setError(message) {
    this.#errorMessage = message;
    if (!this.#errorBanner) {
      return;
    }
    if (!message) {
      this.#errorBanner.hidden = true;
      this.#errorBanner.textContent = "";
    } else {
      this.#errorBanner.hidden = false;
      this.#errorBanner.textContent = message;
    }
  }

  #isPureSummary(summary) {
    return summary?.projectType === "pure" || summary?.config?.projectType === "pure";
  }

  #renderStats() {
    if (!this.#statsContainer) {
      return;
    }

    const total = this.#projects.length;
    const count2D = this.#projects.filter((p) => p.engineType === "2d").length;
    const count3D = this.#projects.filter((p) => p.engineType === "3d").length;
    const countPure = this.#projects.filter((p) => this.#isPureSummary(p)).length;
    const countVisual = this.#projects.filter(
      (p) => !this.#isPureSummary(p) && p.scriptingMode === "visual"
    ).length;
    const countText = this.#projects.filter(
      (p) => !this.#isPureSummary(p) && p.scriptingMode === "text"
    ).length;
    const latest = total > 0 ? this.#projects[0] : null;

    const cards = [
      {
        label: "Saved Projects",
        value: String(total),
        detail: total === 1 ? "1 workspace in local database" : `${total} workspaces in local database`
      },
      {
        label: "Engine Modes",
        value: `${count2D} 2D / ${count3D} 3D`,
        detail: "GameLib2D & GameLib3D"
      },
      {
        label: "Scripting Modes",
        value: `${countVisual} Visual / ${countText} Text`,detail: countPure > 0 ? `${countPure} Pure single-script` : "Blocks & JavaScript"
      },
      {
        label: "Last Edited",
        value: latest ? latest.metadata?.name || "Untitled Project" : "None yet",
        detail: latest ? formatTimestamp(latest.metadata?.updatedAt) : "Create a project to begin"
      }
    ];

    this.#statsContainer.innerHTML = "";
    for (const item of cards) {
      const card = document.createElement("div");
      card.className = "pg-start-stat-card";

      const label = document.createElement("span");
      label.className = "pg-start-stat-label";
      label.textContent = item.label;

      const value = document.createElement("span");
      value.className = "pg-start-stat-value";
      value.textContent = item.value;

      const detail = document.createElement("span");
      detail.className = "pg-start-stat-detail";
      detail.textContent = item.detail;

      card.append(label, value, detail);
      this.#statsContainer.appendChild(card);
    }
  }

  #getFilteredProjects() {
    const query = this.#searchQuery;
    const filtered = this.#projects.filter((project) => {
      if (this.#engineFilter === "pure") {
        if (!this.#isPureSummary(project)) {
          return false;
        }
      } else if (this.#engineFilter !== "all" && project.engineType !== this.#engineFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      const name = (project.metadata?.name || "").toLowerCase();
      const desc = (project.metadata?.description || "").toLowerCase();
      const tags = Array.isArray(project.metadata?.tags)
        ? project.metadata.tags.join(" ").toLowerCase()
        : "";

      return name.includes(query) || desc.includes(query) || tags.includes(query);
    });

    if (this.#sortBy === "name") {
      return [...filtered].sort((a, b) =>
        (a.metadata?.name || "").localeCompare(b.metadata?.name || "")
      );
    }

    return [...filtered].sort(
      (a, b) => (b.metadata?.updatedAt || 0) - (a.metadata?.updatedAt || 0)
    );
  }

  #renderContent() {
    if (!this.#contentContainer) {
      return;
    }

    this.#contentContainer.innerHTML = "";

    if (this.#projects.length === 0) {
      this.#contentContainer.appendChild(this.#createEmptyState(false));
      return;
    }

    const visibleProjects = this.#getFilteredProjects();
    if (visibleProjects.length === 0) {
      this.#contentContainer.appendChild(this.#createEmptyState(true));
      return;
    }

    const grid = document.createElement("div");
    grid.className = "pg-start-grid";

    for (const summary of visibleProjects) {
      grid.appendChild(this.#createProjectCard(summary));
    }

    this.#contentContainer.appendChild(grid);
  }

  #createEmptyState(isFiltered) {
    const box = document.createElement("div");
    box.className = "pg-start-empty";

    const icon = document.createElement("div");
    icon.className = "pg-start-empty-icon";
    icon.appendChild(
      createSvgIcon(
        isFiltered
          ? ["M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z", "M21 21L16.65 16.65"]
          : ["M3 7C3 5.89543 3.89543 5 5 5H9.5L11.5 7H19C20.1046 7 21 7.89543 21 9V17C21 18.1046 20.1046 19 19 19H5C3.89543 19 3 18.1046 3 17V7Z"],
        20
      )
    );

    const title = document.createElement("h2");
    title.className = "pg-start-empty-title";
    title.textContent = isFiltered ? "No matching projects" : "No projects yet";

    const desc = document.createElement("p");
    desc.className = "pg-start-empty-desc";
    desc.textContent = isFiltered
      ? "Try clearing your search text or switching the engine filter back to All."
      : "Create a new 2D or 3D project to start building scenes, scripts, shaders, models, and textures.";

    const actionBtn = document.createElement("button");
    actionBtn.type = "button";
    actionBtn.className = isFiltered ? "pg-btn" : "pg-btn pg-btn-primary";
    actionBtn.textContent = isFiltered ? "Reset Filters" : "Create Your First Project";
    actionBtn.addEventListener("click", () => {
      if (isFiltered) {
        this.#searchQuery = "";
        this.#engineFilter = "all";
        if (this.#searchInput) {
          this.#searchInput.value = "";
        }
        for (const [key, btn] of this.#filterButtons.entries()) {
          btn.classList.toggle("is-active", key === "all");
        }
        this.#renderContent();
      } else if (this.#onNewProject) {
        this.#onNewProject();
      }
    });

    box.append(icon, title, desc, actionBtn);
    return box;
  }

  #createProjectCard(summary) {
    const is2D = summary.engineType === "2d";
    const isPure = this.#isPureSummary(summary);
    const isVisual = !isPure && summary.scriptingMode !== "text";
    const isConfirmingDelete = this.#confirmDeleteId === summary.id;
    const isBusy = this.#busyProjectId === summary.id;

    const card = document.createElement("article");
    card.className = "pg-start-card";

    card.addEventListener("dblclick", (event) => {
      if (event.target.closest("button")) {
        return;
      }
      this.#handleOpenProject(summary.id);
    });

    // Top section
    const top = document.createElement("div");
    top.className = "pg-start-card-top";

    const badges = document.createElement("div");
    badges.className = "pg-start-badges";

    const engineBadge = document.createElement("span");
    engineBadge.className = `pg-start-badge ${is2D ? "pg-start-badge-2d" : "pg-start-badge-3d"}`;
    engineBadge.textContent = is2D ? "2D Engine" : "3D Engine";
    badges.append(engineBadge);

    if (isPure) {
      const pureBadge = document.createElement("span");
      pureBadge.className = "pg-start-badge pg-start-badge-pure";
      pureBadge.textContent = "Pure · Single Script";
      badges.append(pureBadge);
    } else {
      const scriptBadge = document.createElement("span");
      scriptBadge.className = "pg-start-badge pg-start-badge-mode";
      scriptBadge.textContent = isVisual ? "Visual Blocks" : "JavaScript";
      badges.append(scriptBadge);
    }

    const title = document.createElement("h2");
    title.className = "pg-start-card-title";
    title.textContent = summary.metadata?.name || "Untitled Project";

    const desc = document.createElement("p");
    const rawDesc = (summary.metadata?.description || "").trim();
    desc.className = rawDesc ? "pg-start-card-desc" : "pg-start-card-desc is-empty";
    desc.textContent = rawDesc || "No description provided.";

    top.append(badges, title, desc);

    const tags = Array.isArray(summary.metadata?.tags) ? summary.metadata.tags.filter(Boolean) : [];
    if (tags.length > 0) {
      const tagRow = document.createElement("div");
      tagRow.className = "pg-start-tags";
      for (const tag of tags.slice(0, 4)) {
        const tagEl = document.createElement("span");
        tagEl.className = "pg-start-tag";
        tagEl.textContent = tag;
        tagRow.appendChild(tagEl);
      }
      top.appendChild(tagRow);
    }

    // Footer section
    const footer = document.createElement("div");
    footer.className = "pg-start-card-footer";

    const meta = document.createElement("div");
    meta.className = "pg-start-card-meta";

    const updatedEl = document.createElement("span");
    updatedEl.textContent = `Updated ${formatTimestamp(summary.metadata?.updatedAt)}`;

    const versionEl = document.createElement("span");
    versionEl.textContent = `v${summary.metadata?.version || "0.1.0"}`;

    meta.append(updatedEl, versionEl);

    const actions = document.createElement("div");
    actions.className = "pg-start-card-actions";

    if (isConfirmingDelete) {
      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "pg-btn";
      cancelBtn.textContent = "Cancel";
      cancelBtn.disabled = isBusy;
      cancelBtn.addEventListener("click", () => {
        this.#confirmDeleteId = null;
        this.#renderContent();
      });

      const confirmBtn = document.createElement("button");
      confirmBtn.type = "button";
      confirmBtn.className = "pg-btn pg-start-btn-danger-solid";
      confirmBtn.textContent = isBusy ? "Removing..." : "Confirm Remove";
      confirmBtn.disabled = isBusy;
      confirmBtn.addEventListener("click", () => {
        this.#handleDeleteProject(summary.id);
      });

      actions.append(cancelBtn, confirmBtn);
    } else {
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "pg-btn pg-start-btn-danger";
      removeBtn.textContent = "Remove";
      removeBtn.disabled = isBusy;
      removeBtn.addEventListener("click", () => {
        this.#confirmDeleteId = summary.id;
        this.#renderContent();
      });

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "pg-btn pg-btn-primary";
      openBtn.textContent = isBusy ? "Opening..." : "Open Project";
      openBtn.disabled = isBusy;
      openBtn.addEventListener("click", () => {
        this.#handleOpenProject(summary.id);
      });

      actions.append(removeBtn, openBtn);
    }

    footer.append(meta, actions);
    card.append(top, footer);
    return card;
  }

  async #handleOpenProject(projectId) {
    if (this.#busyProjectId) {
      return;
    }

    this.#busyProjectId = projectId;
    this.#setError("");
    this.#renderContent();

    try {
      const project = await Project.open(projectId);
      if (!project) {
        throw new Error("Project could not be found in local storage.");
      }

      this.#busyProjectId = null;
      if (this.#onOpenProject) {
        await this.#onOpenProject(project);
      }
    } catch (err) {
      console.error("[Playground] Failed to open project:", err);
      this.#busyProjectId = null;
      this.#setError(err instanceof Error ? err.message : "Failed to open project.");
      this.#renderContent();
    }
  }

  async #handleDeleteProject(projectId) {
    if (this.#busyProjectId) {
      return;
    }

    this.#busyProjectId = projectId;
    this.#setError("");
    this.#renderContent();

    try {
      await Project.delete(projectId);
      this.#confirmDeleteId = null;
      this.#busyProjectId = null;
      await this.refresh();
    } catch (err) {
      console.error("[Playground] Failed to delete project:", err);
      this.#busyProjectId = null;
      this.#setError(err instanceof Error ? err.message : "Failed to remove project.");
      this.#renderContent();
    }
  }

  destroy() {
    this.#sortSelect?._customSelect?.destroy();
    if (this.#container && this.#container.parentNode) {
      this.#container.remove();
    }
    this.#container = null;
    this.#statsContainer = null;
    this.#contentContainer = null;
    this.#errorBanner = null;
    this.#warningBanner = null;
    this.#importLabel = null;
    this.#importInput = null;
    this.#importText = null;
    this.#searchInput = null;
    this.#sortSelect = null;
    this.#filterButtons.clear();
    this.#root = null;
  }
}

export { StartPage };
