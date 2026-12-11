// First time user opens the playground, IntroPage is shown and then they click launch app and it will move to start page, and IntroPage will not be shown again for the rest of the day.
import { Styles } from "./Styles.js";
import { Loader } from "./Loader.js";
import { IntroPage } from "./IntroPage.js";
import { StartPage } from "./StartPage.js";
import { ProjectWizard } from "./ProjectWizard.js";
import { Storage } from "../Storage.js";
import { LoadingScreenCreator } from "./LoadingScreenCreator.js"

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

  static root = null;
  static activeView = null;
  static activePageName = null;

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

  static async mountPage(pageName, PageClass, options = {}) {
    const root = this.ensureRoot();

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
      }
    });
  }

  static async showProjectWizard(options = {}) {
    return this.mountPage("wizard", ProjectWizard, {
      ...options,
      onCancel: async () => {
        await this.showStart();
      }
    });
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
