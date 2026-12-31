import type { InputState } from "./types";

export class InputController {
  private pressed = new Set<string>();
  private touch: Partial<InputState> = {};
  private onPause?: () => void;
  private onCamera?: () => void;
  private onMute?: () => void;

  constructor(callbacks?: {
    onPause?: () => void;
    onCamera?: () => void;
    onMute?: () => void;
  }) {
    this.onPause = callbacks?.onPause;
    this.onCamera = callbacks?.onCamera;
    this.onMute = callbacks?.onMute;
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    const code = event.code;
    if (
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(code)
    ) {
      event.preventDefault();
    }
    this.pressed.add(code);
    if (event.repeat) return;
    if (code === "Escape" || code === "KeyP") this.onPause?.();
    if (code === "KeyC") this.onCamera?.();
    if (code === "KeyM") this.onMute?.();
  };

  private handleKeyUp = (event: KeyboardEvent): void => {
    this.pressed.delete(event.code);
  };

  setTouchControl(key: keyof InputState, active: boolean): void {
    this.touch[key] = active;
  }

  sample(): InputState {
    return {
      left:
        this.pressed.has("ArrowLeft") ||
        this.pressed.has("KeyA") ||
        Boolean(this.touch.left),
      right:
        this.pressed.has("ArrowRight") ||
        this.pressed.has("KeyD") ||
        Boolean(this.touch.right),
      accelerate:
        this.pressed.has("ArrowUp") ||
        this.pressed.has("KeyW") ||
        Boolean(this.touch.accelerate),
      brake:
        this.pressed.has("ArrowDown") ||
        this.pressed.has("KeyS") ||
        Boolean(this.touch.brake),
      boost:
        this.pressed.has("Space") ||
        this.pressed.has("ShiftLeft") ||
        this.pressed.has("ShiftRight") ||
        Boolean(this.touch.boost),
    };
  }

  dispose(): void {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
  }
}
