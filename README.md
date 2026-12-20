# Crumble

**Outrun the fall. Outlast them all.**

A multiplayer browser game for ITE 183 Lab 4 – In-Browser Graphics & Multiplayer Loop. In Phase 4, 2–5 players race across a collapsing pastel arena. The last bunny standing wins.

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
3. Once at least two players are present, the host can select **Start Game**. Joining closes during the synchronized 3–2–1 countdown. You can hold a direction to move as soon as play begins.
4. Move with WASD or the arrow keys relative to the screen. Combine perpendicular directions for diagonal movement.
5. Keep moving. A tile turns yellow on first contact, turns coral for its final quarter-second and disappears 0.8 seconds after activation. Crossing it again does not extend its lifetime.
6. Falling off an edge or onto a missing tile ends your run. Watch the remaining players as a spectator. If the last players fall together, the round is a draw.
7. Check the standings and survival times. The host can select **Play Again** with at least two connected players, or **Return to Lobby** to invite others.
8. Select **Leave Room** to return home. The longest-connected remaining player becomes host if the host leaves. Leaving during play counts as elimination. If fewer than two players remain during countdown, the room returns to the lobby. A disconnected player returns home on reconnection.

Rooms exist in server memory. Empty rooms are deleted. Restarting the server, including a development watch restart, clears all rooms. Refresh the browser after editing client files.

## Implementation

- `public/index.html` and `public/css/style.css` define the home, lobby, gameplay and results screens.
- `public/js/main.js` connects Socket.IO, updates the roster and sends direction changes from `input.js`.
- `public/js/game.js` renders the orthographic scene and interpolates server positions. `arena.js` builds 144 indexed tiles and `player.js` creates colored bunnies.
- `server/index.js` serves local assets with Express and attaches Socket.IO.
- `server/rooms.js` manages membership, validates input and simulates movement at 60 Hz. Speed is capped at 4.5 units per second. Rooms receive position snapshots at 20 Hz.
- `server/round.js` runs the countdown and tracks each tile by its expiry tick. At 60 Hz, 48 steps equal 800 ms. Small visual seams belong to the neighboring grid cells. The cell under the player center determines support. At an exact seam the higher index wins.
- All eliminations within one step are resolved together. Players eliminated together share a place. The winner's time stops when the round ends. Drop animations run locally and never change a tile's availability.

## Checks

Run `node --test` for movement, countdown, tile timing, edges, elimination, disconnects, ties and resets. For a browser smoke test, start five tabs in one room, keep two players moving and verify the others become spectators. Play another round without moving to force a draw. Check that returning to the lobby restores every tile.
