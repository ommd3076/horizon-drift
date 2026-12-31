# Controls & Accessibility

## Keyboard Bindings

- **A / D** or **Arrow Left / Right**: Lateral banking & steering
- **W / S** or **Arrow Up / Down**: Throttle & airbrake
- **Space / Shift**: Slipstream boost
- **C**: Cycle camera rig (`chase`, `cockpit`, `overview`)
- **M**: Toggle procedural Web Audio mute
- **P / Esc**: Pause or resume

## Accessibility

- Explicit `aria-label` attributes on icon/action controls and SVG minimap.
- Visible keyboard focus outlines (`:focus-visible`) on all buttons.
- `prefers-reduced-motion: reduce` respected for UI transitions.
- Touch steering and boost buttons automatically appear on narrow viewports (`<= 780px`).
- Dynamic viewport sizing (`100dvh`) with `env(safe-area-inset-*)` padding.
