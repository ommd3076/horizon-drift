import type { HudSnapshot, InputState, TrackId } from "../game/types";
import { renderHudHtml } from "./hud";
import { renderMenuHtml } from "./menu";
import { renderPauseHtml } from "./pause";
import { renderResultsHtml } from "./results";

export interface UiHandlers {
  onSelectTrack: (trackId: TrackId) => void;
  onStart: () => void;
  onResume: () => void;
  onPause: () => void;
  onMenu: () => void;
  onCamera: () => void;
  onMute: () => void;
  onTouch: (key: keyof InputState, active: boolean) => void;
}

export class UiController {
  private lastSignature = "";
  private readonly root: HTMLElement;
  private readonly handlers: UiHandlers;

  constructor(root: HTMLElement, handlers: UiHandlers) {
    this.root = root;
    this.handlers = handlers;
    root.addEventListener("click", this.handleClick);
    root.addEventListener("pointerdown", this.handlePointerDown);
    root.addEventListener("pointerup", this.handlePointerUp);
    root.addEventListener("pointercancel", this.handlePointerUp);
  }

  private handleClick = (event: MouseEvent): void => {
    const target = (event.target as HTMLElement | null)?.closest("button");
    if (!target) return;
    const trackId = target.dataset.track as TrackId | undefined;
    if (trackId) {
      this.handlers.onSelectTrack(trackId);
      return;
    }
    switch (target.dataset.action) {
      case "start":
      case "restart":
        this.handlers.onStart();
        break;
      case "resume":
      case "pause":
        this.handlers.onPause();
        break;
      case "menu":
        this.handlers.onMenu();
        break;
      case "camera":
        this.handlers.onCamera();
        break;
      case "mute":
        this.handlers.onMute();
        break;
    }
  };

  private handlePointerDown = (event: PointerEvent): void => {
    const btn = (event.target as HTMLElement | null)?.closest("button[data-touch]") as HTMLElement | null;
    if (!btn) return;
    const key = btn.dataset.touch as keyof InputState;
    this.handlers.onTouch(key, true);
  };

  private handlePointerUp = (): void => {
    this.handlers.onTouch("left", false);
    this.handlers.onTouch("right", false);
    this.handlers.onTouch("boost", false);
  };

  render(snapshot: HudSnapshot): void {
    // Throttle DOM rewrites for menu/paused/finished states so focus and clicks stay rock-solid.
    const isModal = snapshot.phase === "menu" || snapshot.phase === "paused" || snapshot.phase === "finished";
    if (isModal) {
      const sig = `${snapshot.phase}:${snapshot.track.id}:${snapshot.position}:${Math.round(snapshot.elapsedMs / 1000)}`;
      if (sig === this.lastSignature) return;
      this.lastSignature = sig;
    } else {
      this.lastSignature = "";
    }

    if (snapshot.phase === "menu") {
      this.root.innerHTML = renderMenuHtml(snapshot.track);
    } else if (snapshot.phase === "paused") {
      this.root.innerHTML = renderPauseHtml(snapshot.track.name);
    } else if (snapshot.phase === "finished") {
      this.root.innerHTML = renderResultsHtml(snapshot);
    } else {
      this.root.innerHTML = renderHudHtml(snapshot);
    }
  }

  dispose(): void {
    this.root.removeEventListener("click", this.handleClick);
    this.root.removeEventListener("pointerdown", this.handlePointerDown);
    this.root.removeEventListener("pointerup", this.handlePointerUp);
    this.root.removeEventListener("pointercancel", this.handlePointerUp);
  }
}
