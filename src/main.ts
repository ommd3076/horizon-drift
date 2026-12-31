import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/hud.css";
import "./styles/menus.css";
import { HorizonDriftEngine } from "./render/engine";
import { UiController } from "./ui/controller";

const canvas = document.getElementById("race-canvas") as HTMLCanvasElement | null;
const uiRoot = document.getElementById("ui-root");

if (!canvas || !uiRoot) {
  throw new Error("Required DOM elements (#race-canvas, #ui-root) are missing.");
}

let engine: HorizonDriftEngine;

const ui = new UiController(uiRoot, {
  onSelectTrack: (id) => engine.selectTrack(id),
  onStart: () => engine.startRace(),
  onResume: () => engine.togglePause(),
  onPause: () => engine.togglePause(),
  onMenu: () => engine.returnToMenu(),
  onCamera: () => engine.cycleCamera(),
  onMute: () => engine.toggleMute(),
  onTouch: (key, active) => engine.setTouchControl(key, active),
});

engine = new HorizonDriftEngine(canvas, (snapshot) => {
  ui.render(snapshot);
});

window.addEventListener("beforeunload", () => {
  ui.dispose();
  engine.dispose();
});
