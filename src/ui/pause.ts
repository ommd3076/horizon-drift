export function renderPauseHtml(trackName: string): string {
  return `
    <div class="overlay-screen" role="dialog" aria-modal="true" aria-label="Race paused">
      <div class="menu-card" style="max-width: 420px;">
        <div>
          <div class="menu-eyebrow">Flight Hold</div>
          <h2 style="font-size: 1.7rem;">Paused</h2>
          <p class="menu-sub" style="margin-top: 4px;">${trackName}</p>
        </div>
        <div class="menu-row" style="justify-content: flex-start;">
          <button type="button" class="btn-launch" data-action="resume">Resume</button>
          <button type="button" class="btn-ghost" data-action="restart">Restart</button>
          <button type="button" class="btn-ghost" data-action="menu">Circuits</button>
        </div>
      </div>
    </div>
  `;
}
