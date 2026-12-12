import "../../dist/GameLib.min.js";
import { MainUI } from "./MainUI/index.js";
import { Blocks } from "./Blocks/index.js";
import { LogicEditor } from "./LogicEditor/index.js";
import { Viewport } from "./Viewport/index.js";
import { TextEditor } from "./TextEditor/index.js";
import { TerrainEditor } from "./TerrainEditor/index.js";
import { ModelEditor } from "./ModelEditor/index.js";
import { ImageEditor } from "./ImageEditor/index.js";
import { ShaderEditor } from "./ShaderEditor/index.js";
import { Project } from "./Project.js";
import { Storage } from "./Storage.js";

async function initModule(moduleRef, context) {
  if (moduleRef && typeof moduleRef.init === "function") {
    await moduleRef.init(context);
  }
}

globalThis.Playground = {
  isReady: false,

  bootstrap: async function () {
    const { Loader } = MainUI;

    try {
      console.log("[Playground] Starting...");

      Loader.setStatus("Applying workspace theme...");
      MainUI.initStyles();

      Loader.setStatus("Initializing storage...");
      await initModule(Storage, this);

      Loader.setStatus("Loading project data...");
      await initModule(Project, this);

      Loader.setStatus("Building interface...");
      await initModule(MainUI, this);

      Loader.setStatus("Initializing editors...");
      await initModule(Blocks, this);
      await initModule(LogicEditor, this);
      await initModule(Viewport, this);
      await initModule(TextEditor, this);
      await initModule(TerrainEditor, this);
      await initModule(ModelEditor, this);
      await initModule(ImageEditor, this);
      await initModule(ShaderEditor, this);

      this.isReady = true;
      Loader.setStatus("Ready");
      await Loader.hide();
    } catch (error) {
      console.error("[Playground] Bootstrap failed:", error);
      Loader.showError(error);
    }
  },

  MainUI,
  Blocks,
  LogicEditor,
  Viewport,
  TextEditor,
  TerrainEditor,
  ModelEditor,
  ImageEditor,
  ShaderEditor,
  Project,
  Storage
};

if (document.readyState === "complete") {
  Playground.bootstrap();
} else {
  window.addEventListener("load", function () {
    Playground.bootstrap();
  });
}
