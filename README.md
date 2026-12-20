# Crumble

**Outrun the fall. Outlast them all.**

A multiplayer browser game for ITE 183 Lab 4 – In-Browser Graphics & Multiplayer Loop. Phase 3 supports real-time movement for 2–5 players. Tiles stay solid and players stop at the perimeter. Survival rules are planned for Phase 4.

## Run locally

Use Node.js 22 with npm and a WebGL2-capable browser. From the project root on a fresh checkout, run

```sh
npm ci
npm run dev
```

Open http://localhost:3000 in two to five tabs. Use `npm start` to run without watch mode. Set `PORT` to change the port. Press Ctrl+C to stop.

## Play together

1. Enter a nickname of up to 16 characters and select **Create Room**.
2. Copy the six-character code. In each other tab, enter a nickname and the code, then select **Join Room**.
3. Once at least two players are present, the host can select **Start Game**. Joining closes when play begins.
4. Move with WASD or the arrow keys relative to the screen. Combine perpendicular directions for diagonal movement.
5. Select **Leave Room** to return home. The longest-connected remaining player becomes host if the host leaves. A disconnected player returns home on reconnection.

Rooms exist in server memory. Empty rooms are deleted. Restarting the server, including a development watch restart, clears all rooms. Refresh the browser after editing client files.

## Implementation

- `public/index.html` and `public/css/style.css` define the home, lobby and gameplay screens.
- `public/js/main.js` connects Socket.IO, updates the roster and sends direction changes from `input.js`.
- `public/js/game.js` renders the orthographic scene and interpolates server positions. `arena.js` builds 144 indexed tiles and `player.js` creates colored bunnies.
- `server/index.js` serves local assets with Express and attaches Socket.IO.
- `server/rooms.js` manages membership, validates input and simulates movement at 60 Hz. Speed is capped at 4.5 units per second. Rooms receive position snapshots at 20 Hz.

## Checks

Run `node --test` for movement speed, input validation and boundary tests. For a browser smoke test, fill a lobby with five tabs, try a sixth join, then start and compare positions across tabs. Close the host tab and check that its bunny disappears.
