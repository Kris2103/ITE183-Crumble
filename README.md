# Crumble

**Outrun the fall. Outlast them all.**

An original multiplayer survival game for ITE 183 Lab 4 – In-Browser Graphics & Multiplayer Loop. Our five-person team is targeting a playable prototype in one hour.

In the planned game, 2–5 players race across a floating arena. Each tile disappears 0.8 seconds after a player steps on it. The last player standing wins.

## Run locally

Use Node.js 22 with npm and a WebGL2-capable browser. From the project root, run the following commands on a fresh checkout.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Phase 2 opens a local practice arena. Move the lavender bunny with WASD or arrow keys relative to the screen. Hold two perpendicular directions to move diagonally. Select **Reset position** to return to the center. The perimeter stops movement for now. All tiles stay solid and multiplayer is pending.

Node watches server files in development. Refresh the browser after editing client files. Use `npm start` to run without watch mode. Set `PORT` to change the port. Press Ctrl+C to stop.

## Project layout

- `public/index.html` contains the browser entry page.
- `public/css/style.css` defines the base theme.
- `public/js/main.js` checks WebGL2 availability and connects the reset button.
- `public/js/game.js` handles the orthographic camera, lighting, resize, render loop and temporary local movement.
- `public/js/arena.js` builds 144 tiles. Look up a tile by zero-based `row * SIZE + col`.
- `public/js/player.js` builds a color-configurable character and animates its movement.
- `public/js/input.js` converts keyboard input into normalized ground-plane directions.
- `server/index.js` serves the client and local Three.js modules through Express and attaches Socket.IO to the HTTP server.
