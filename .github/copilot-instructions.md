# Repository overview

- 説明は日本語で表示するようにして。

This is a dependency-free browser game MVP. The app is plain HTML/CSS/JavaScript, with no package manager or build step:

- `index.html` provides the page structure, Canvas element, controls, and script/style links.
- `style.css` handles the responsive shell and displays touch controls only on coarse-pointer/touch devices.
- `script.js` owns game state, update/draw loops, input, collision logic, and canvas rendering.

Run it through a local HTTP server rather than opening `index.html` directly:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

# Validation

There is no package manifest, test framework, or configured lint command. Use the available JavaScript parser to check `script.js`:

```bash
node --check script.js
```

For the smallest HTTP smoke check:

```bash
python3 -m http.server 4173
curl --fail http://127.0.0.1:4173/
```

Also verify in a browser that keyboard controls, responsive touch controls, coins, enemies, falling/reset behavior, the goal, and restart flows work.

# Architecture and conventions

- The game uses one fixed-size Canvas (`960x540`) and a `2600`-pixel logical world. Keep gameplay coordinates in world space; `cameraX` translates the world when rendering.
- `update()` advances physics and game state, while `draw()` renders the scene. `gameLoop()` calls them every frame through `requestAnimationFrame`.
- Game entities use plain objects/arrays (`player`, `platforms`, `coins`, `enemies`, `goal`) with `{ x, y, width, height }`-style coordinates.
- Collision checks use `rectsOverlap(...)` for axis-aligned rectangles. Platform collision is the only grounded/surface collision logic and depends on downward movement.
- `state` controls the mode: `"playing"`, `"clear"`, or `"gameover"`. Restart behavior must reset both state and mutable world objects, especially coin `collected` flags and player/life counters.
- Input is centralized through `keys.left` and `keys.right`; keyboard and pointer handlers update the same state.
- Rendering is draw-order sensitive: sky, transformed world, then HUD and end-state overlay.
- Preserve the existing Japanese UI text and use Japanese for user-facing labels in this repository.
