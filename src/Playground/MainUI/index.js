import { Styles } from "./Styles.js";
import { Loader } from "./Loader.js";
import { IntroPage } from "./IntroPage.js";
import { StartPage } from "./StartPage.js";
import { ProjectWizard } from "./ProjectWizard.js";
import { LoadingScreenCreator } from "./LoadingScreenCreator.js";
import { EditorPage } from "./EditorPage.js";
import { ExportWizard } from "./ExportWizard.js"
import { Storage } from "../Storage.js";

const INTRO_DISMISSED_KEY = "gamelib.playground.introDismissedDate";

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

class MainUI {
  static Styles = Styles;
  static Loader = Loader;
  static IntroPage = IntroPage;
  static IntoPage = IntroPage;
  static StartPage = StartPage;
  static ProjectWizard = ProjectWizard;
  static LoadingScreenCreator = LoadingScreenCreator;
  static EditorPage = EditorPage;
  static ExportWizard = ExportWizard;

  static root = null;
  static activeView = null;
  static activePageName = null;
  static activeModal = null;

  constructor() {}

  static initStyles() {
    Styles.init();
  }

  static async shouldShowIntro() {
    try {
      const savedDate = await Storage.getItem(INTRO_DISMISSED_KEY, null);
      return savedDate !== getTodayKey();
    } catch {
      return true;
    }
  }

  static async markIntroDismissedToday() {
    try {
      await Storage.setItem(INTRO_DISMISSED_KEY, getTodayKey());
    } catch {
      // Ignore storage errors if database is unavailable
    }
  }

  static ensureRoot() {
    let root = document.getElementById("playground-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "playground-root";
      document.body.appendChild(root);
    }
    this.root = root;
    return root;
  }

  static closeModal() {
    if (this.activeModal && typeof this.activeModal.destroy === "function") {
      this.activeModal.destroy();
    }
    this.activeModal = null;
  }

  static async mountPage(pageName, PageClass, options = {}) {
    const root = this.ensureRoot();
    this.closeModal();

    if (this.activeView && typeof this.activeView.destroy === "function") {
      this.activeView.destroy();
    }

    root.innerHTML = "";
    this.activeView = null;
    this.activePageName = pageName;

    if (!PageClass) {
      return null;
    }

    if (typeof PageClass.init === "function") {
      this.activeView = await PageClass.init(root, options);
      return this.activeView;
    }

    if (typeof PageClass.show === "function") {
      this.activeView = await PageClass.show(root, options);
      return this.activeView;
    }

    if (typeof PageClass === "function") {
      const instance = new PageClass(options);
      this.activeView = instance;

      if (typeof instance.mount === "function") {
        await instance.mount(root, options);
      } else if (typeof instance.init === "function") {
        await instance.init(root, options);
      } else if (typeof instance.render === "function") {
        const rendered = await instance.render(options);
        if (rendered instanceof Node) {
          root.appendChild(rendered);
        } else if (typeof rendered === "string") {
          root.innerHTML = rendered;
        }
      }

      return instance;
    }

    return null;
  }

  static async showIntro() {
    return this.mountPage("intro", IntroPage, {
      onLaunch: async () => {
        await this.markIntroDismissedToday();
        await this.showStart();
      }
    });
  }

  static async showStart() {
    return this.mountPage("start", StartPage, {
      onNewProject: async (wizardOptions = {}) => {
        await this.showProjectWizard(wizardOptions);
      },
      onOpenProject: async (project) => {
        await this.showEditor(project);
      }
    });
  }

  static async showEditor(project, options = {}) {
    return this.mountPage("editor", EditorPage, {
      project,
      onExitToStart: async () => {
        await this.showStart();
      },
      ...options
    });
  }

  static async showProjectWizard(options = {}) {
    if (this.activePageName !== "start") {
      await this.showStart();
    }

    this.closeModal();
    const root = this.ensureRoot();

    const wizard = new ProjectWizard({
      ...options,
      onCreate: async (project) => {
        this.activeModal = null;
        if (this.activeView && typeof this.activeView.refresh === "function") {
          await this.activeView.refresh();
        }
        if (typeof options.onCreate === "function") {
          await options.onCreate(project);
        } else {
          await this.showEditor(project);
        }
      },
      onCancel: async () => {
        this.activeModal = null;
        if (typeof options.onCancel === "function") {
          await options.onCancel();
        }
      }
    });

    this.activeModal = wizard;
    await wizard.mount(root);
    return wizard;
  }

  static async init() {
    this.initStyles();
    this.ensureRoot();

    if (await this.shouldShowIntro()) {
      await this.showIntro();
    } else {
      await this.showStart();
    }

    return this.root;
  }
}

export { MainUI };
