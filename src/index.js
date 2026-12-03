/*!
  GameLib
  Copyright (c) 2025 Charles Jager
  Libraries Used in GameLib:
    Ammo.js Copyright (c) 2011 ammo.js contributors
    Matter.js Copyright (c) Liam Brummitt and contributors
*/
import { GameLibCore } from "./Core/index.js"
import { GameLib2D } from "./2D/index.js"
import { GameLib3D } from "./3D/index.js"
import { CONFIG } from "./CONFIG.js"
GameLibCore.CONFIG = CONFIG;
GameLib3D.CONFIG = CONFIG;
GameLib2D.CONFIG = CONFIG;
var libraryExports = {
  GameLibCore,
  GameLib2D,
  GameLib3D
};
for(var i=0;i<Object.keys(libraryExports).length;i++) {
  var key = Object.keys(libraryExports)[i];
  self[key] = libraryExports[key];
}
