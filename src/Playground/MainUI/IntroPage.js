import { Styles } from "./Styles.js";

const INTRO_PAGE_CSS = `
  .pg-intro {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 32px 24px;
    background:
      radial-gradient(circle at top right, rgba(37, 99, 235, 0.06), transparent 42%),
      var(--pg-bg-app);
  }

  .pg-intro-card {
    width: 100%;
    max-width: 920px;
    background: var(--pg-bg-surface);
    border: 1px solid var(--pg-border);
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
    padding: 32px;
    display: flex;
    flex-direction: column;
    gap: 28px;
  }

  .pg-intro-header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    padding-bottom: 24px;
    border-bottom: 1px solid var(--pg-border);
  }

  .pg-intro-brand {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 580px;
  }

  .pg-intro-badge {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--pg-accent-soft);
    color: var(--pg-accent);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }

  .pg-intro-title {
    margin: 0;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.2;
    color: var(--pg-text-primary);
  }

  .pg-intro-subtitle {
    margin: 0;
    font-size: 14px;
    line-height: 1.55;
    color: var(--pg-text-secondary);
  }

  .pg-intro-actions {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
  }

  .pg-intro-launch-btn {
    height: 38px;
    padding: 0 18px;
    font-size: 13px;
    font-weight: 600;
    border-radius: var(--pg-radius-md);
  }

  .pg-intro-launch-btn:disabled {
    opacity: 0.65;
    cursor: default;
  }

  .pg-intro-note {
    margin: 0;
    font-size: 12px;
    line-height: 1.45;
    color: var(--pg-text-muted);
    max-width: 240px;
    text-align: right;
  }

  .pg-intro-section-label {
    margin: 0 0 12px 0;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    color: var(--pg-text-secondary);
  }

  .pg-intro-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  .pg-intro-feature {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px;
    background: var(--pg-bg-subtle);
    border: 1px solid var(--pg-border);
    border-radius: var(--pg-radius-md);
  }

  .pg-intro-feature-head {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .pg-intro-icon {
    width: 30px;
    height: 30px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--pg-radius-sm);
    background: var(--pg-accent-soft);
    color: var(--pg-accent);
  }

  .pg-intro-feature-title {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--pg-text-primary);
  }

  .pg-intro-feature-desc {
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--pg-text-secondary);
  }

  @media (max-width: 780px) {
    .pg-intro {
      align-items: flex-start;
      padding: 16px;
    }

    .pg-intro-card {
      padding: 20px;
    }

    .pg-intro-actions {
      align-items: flex-start;
    }

    .pg-intro-note {
      text-align: left;
      max-width: none;
    }

    .pg-intro-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 520px) {
    .pg-intro-grid {
      grid-template-columns: 1fr;
    }
  }
`;

const CAPABILITIES = [
  {
    title: "2D & 3D Engines",
    description: "Build and test scenes with GameLib2D or GameLib3D, complete with live viewport preview and physics.",
    iconPaths: [
      "M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z",
      "M12 12L20 7.5",
      "M12 12V21",
      "M12 12L4 7.5"
    ]
  },
  {
    title: "Visual Blocks & JavaScript",
    description: "Author game logic using visual building blocks or write JavaScript directly in the code editor.",
    iconPaths: [
      "M8 7L4 12L8 17",
      "M16 7L20 12L16 17",
      "M13.5 5L10.5 19"
    ]
  },
  {
    title: "Visual & GLSL Shaders",
    description: "Assemble shader graphs from visual blocks or edit GLSL source compiled through ShaderFactory.",
    iconPaths: [
      "M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5L12 3Z"
    ]
  },
  {
    title: "3D Model Editor",
    description: "Construct, inspect, and customize 3D meshes, primitives, and surface materials.",
    iconPaths: [
      "M4 16L12 20L20 16",
      "M4 12L12 16L20 12",
      "M12 4L4 8L12 12L20 8L12 4Z"
    ]
  },
  {
    title: "Terrain Editor",
    description: "Sculpt elevation heightmaps and configure multi-layer ground surfaces for 3D worlds.",
    iconPaths: [
      "M3 18L9 9L13.5 14.5L16.5 11L21 18H3Z"
    ]
  },
  {
    title: "Image & Texture Editor",
    description: "Create and edit 2D sprites and surface textures without leaving the workspace.",
    iconPaths: [
      "M4 5H20V19H4V5Z",
      "M8.5 10C9.32843 10 10 9.32843 10 8.5C10 7.67157 9.32843 7 8.5 7C7.67157 7 7 7.67157 7 8.5C7 9.32843 7.67157 10 8.5 10Z",
      "M5 17L10 12L13.5 15.5L16 13L19 17"
    ]
  }
];

function createSvgIcon(paths, size = 16) {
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

class IntroPage {
  #root = null;
  #container = null;
  #launchButton = null;
  #onLaunch = null;
  #handleLaunchClick = null;

  constructor(options = {}) {
    this.#onLaunch = typeof options.onLaunch === "function" ? options.onLaunch : null;
  }

  async mount(root, options = {}) {
    if (typeof options.onLaunch === "function") {
      this.#onLaunch = options.onLaunch;
    }

    Styles.register("intro-page", INTRO_PAGE_CSS);
    this.destroy();

    this.#root = root;

    const wrapper = document.createElement("div");
    wrapper.className = "pg-intro";

    const card = document.createElement("section");
    card.className = "pg-intro-card";
    card.setAttribute("aria-labelledby", "pg-intro-title");

    // Header
    const header = document.createElement("header");
    header.className = "pg-intro-header";

    const brand = document.createElement("div");
    brand.className = "pg-intro-brand";

    const badge = document.createElement("span");
    badge.className = "pg-intro-badge";
    badge.textContent = "Interactive Engine Workspace";

    const title = document.createElement("h1");
    title.id = "pg-intro-title";
    title.className = "pg-intro-title";
    title.textContent = "GameLib Playground";

    const subtitle = document.createElement("p");
    subtitle.className = "pg-intro-subtitle";
    subtitle.textContent =
      "Prototype 2D and 3D games in the browser with visual scene building, block or JavaScript scripting, node-based shaders, and built-in asset editors.";

    brand.append(badge, title, subtitle);

    const actions = document.createElement("div");
    actions.className = "pg-intro-actions";

    const launchBtn = document.createElement("button");
    launchBtn.type = "button";
    launchBtn.className = "pg-btn pg-btn-primary pg-intro-launch-btn";
    launchBtn.append(
      createSvgIcon(["M7 5L19 12L7 19V5Z"], 14),
      document.createTextNode("Launch App")
    );

    const note = document.createElement("p");
    note.className = "pg-intro-note";
    note.textContent =
      "Projects save locally in your browser. This welcome screen will stay hidden for the rest of today.";

    actions.append(launchBtn, note);
    header.append(brand, actions);

    // Capabilities section
    const capabilitiesSection = document.createElement("div");

    const sectionLabel = document.createElement("h2");
    sectionLabel.className = "pg-intro-section-label";
    sectionLabel.textContent = "Included Tools";

    const grid = document.createElement("div");
    grid.className = "pg-intro-grid";

    for (const item of CAPABILITIES) {
      const feature = document.createElement("article");
      feature.className = "pg-intro-feature";

      const featureHead = document.createElement("div");
      featureHead.className = "pg-intro-feature-head";

      const iconBox = document.createElement("span");
      iconBox.className = "pg-intro-icon";
      iconBox.appendChild(createSvgIcon(item.iconPaths, 16));

      const featureTitle = document.createElement("h3");
      featureTitle.className = "pg-intro-feature-title";
      featureTitle.textContent = item.title;

      featureHead.append(iconBox, featureTitle);

      const featureDesc = document.createElement("p");
      featureDesc.className = "pg-intro-feature-desc";
      featureDesc.textContent = item.description;

      feature.append(featureHead, featureDesc);
      grid.appendChild(feature);
    }

    capabilitiesSection.append(sectionLabel, grid);
    card.append(header, capabilitiesSection);
    wrapper.appendChild(card);

    this.#handleLaunchClick = async () => {
      if (!this.#launchButton || this.#launchButton.disabled) {
        return;
      }

      this.#launchButton.disabled = true;
      this.#launchButton.textContent = "Launching...";

      try {
        if (this.#onLaunch) {
          await this.#onLaunch();
        }
      } catch (err) {
        console.error("[Playground] Failed to launch from IntroPage:", err);
        if (this.#launchButton) {
          this.#launchButton.disabled = false;
          this.#launchButton.replaceChildren(
            createSvgIcon(["M7 5L19 12L7 19V5Z"], 14),
            document.createTextNode("Launch App")
          );
        }
      }
    };

    launchBtn.addEventListener("click", this.#handleLaunchClick);

    this.#launchButton = launchBtn;
    this.#container = wrapper;
    root.appendChild(wrapper);

    return this;
  }

  destroy() {
    if (this.#launchButton && this.#handleLaunchClick) {
      this.#launchButton.removeEventListener("click", this.#handleLaunchClick);
    }
    if (this.#container && this.#container.parentNode) {
      this.#container.remove();
    }
    this.#launchButton = null;
    this.#handleLaunchClick = null;
    this.#container = null;
    this.#root = null;
  }
}

export { IntroPage };
