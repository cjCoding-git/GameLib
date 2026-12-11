import "../../dist/GameLib.min.js"
import { MainUI } from "./MainUI/index.js"
import { Blocks } from "./Blocks/index.js"
import { TextEditor } from "./TextEditor/index.js"
import { TerrainEditor } from "./TerrainEditor/index.js"
import { ModelEditor } from "./ModelEditor/index.js"
import { ImageEditor } from "./ImageEditor/index.js"
import { ShaderEditor } from "./ShaderEditor/index.js"
import { Project } from "./Project.js"
import { Storage } from "./Storage.js"
globalThis.Playground = {
  bootstrap: async function() {
    console.log("[Playground] Starting...");
  },
  MainUI,
  Blocks,
  TextEditor,
  TerrainEditor,
  ModelEditor,
  ImageEditor,
  ShaderEditor,
  Project,
  Storage
};
window.addEventListener('load', function() {
  Playground.bootstrap();
});
