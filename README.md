# Crumble

**Outrun the fall. Outlast them all.**

Crumble is a real-time browser survival game for **ITE 183 Lab 4 – In-Browser Graphics & Multiplayer Loop**. Two to five players race across a floating 12 × 12 arena. Every step starts a countdown beneath your bunny. Be the last one standing.

![Five bunnies on the WebGL2 arena with yellow and coral warning tiles](docs/gameplay.png)

## Install and run

The host needs Node.js 22 and npm. Each player needs a keyboard and a browser with WebGL2 enabled. From the project root, run

```sh
npm ci
npm start
```

Open [Crumble locally](http://127.0.0.1:3000). The default server accepts connections from this computer only. Stop it with Ctrl+C. For development, `npm run dev` restarts the server on server-side edits and clears active rooms.

## Play a round

1. Enter a nickname of up to 16 characters and select **Create Room**. Share the six-character code.
2. Other players enter their nickname and code and select **Join Room**. To test on one laptop, open separate browser tabs. Only the focused tab receives keyboard input.
3. With 2–5 players present, the host selects **Start Game**. Joining closes and everyone sees the same 3–2–1 countdown.
4. Find the white label over your bunny. Use **WASD** or **arrow keys** to move relative to the screen. Hold two perpendicular directions to move diagonally. Losing focus releases movement while the round continues.
5. A tile turns yellow on first contact, then coral for the final 0.25 seconds. It drops after **0.8 seconds** even if another player steps on it. Avoid holes and edges.
6. Eliminated players spectate. One survivor wins. If the last players fall in the same simulation step, the result is a draw. Standings show survival times and shared places.
7. The host can select **Play Again** with at least two players or **Return to Lobby** to invite others. Use **Leave Room** to exit. Host duties pass to the longest-connected remaining player.

## Play across laptops on a trusted LAN

Only the host runs Node.js. Connect everyone to the same trusted network. Use the host's active Wi-Fi or Ethernet adapter, avoiding virtual and disconnected adapters.

1. Stop any running server. In PowerShell, run [`ipconfig`](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig) and find **IPv4 Address** under the active adapter.
2. In the project folder, substitute the host's actual address for the example below. These variables apply to this PowerShell session.

   ```powershell
   $env:CRUMBLE_HOST = '192.168.1.25'
   $env:PORT = '3000'
   npm.cmd start
   ```

3. Everyone, including the host, opens the exact URL printed by the server, for example `http://192.168.1.25:3000`. Create and join a room as above. Type the code manually if clipboard access is unavailable.
4. After the demo, press Ctrl+C. Close that terminal or run `Remove-Item Env:CRUMBLE_HOST, Env:PORT -ErrorAction SilentlyContinue` before starting in local-only mode again.

**Connection checks.** Confirm the printed URL works on the host first. From a second Windows laptop run [`Test-NetConnection 192.168.1.25 -Port 3000`](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection?view=windowsserver2025-ps) with the actual host IP and port. If `TcpTestSucceeded` is false, recheck the address and ask whether the network isolates clients. In [Windows Security → Firewall & network protection](https://support.microsoft.com/en-us/windows/security/windows-security/firewall-and-network-protection-in-the-windows-security-app), inspect the active profile and existing Node.js permissions. Keep the firewall enabled. Ask the administrator about blocked connections on managed networks. Do not enable public access or router port forwarding.

## Deploy on Render

1. Create a [Render Web Service](https://render.com/docs/web-services) from the repository using the Node runtime and the repository root.
2. Set the build command to `npm ci` and the start command to `npm start`.
3. Leave `CRUMBLE_HOST` unset or set it to `0.0.0.0`. Render supplies `RENDER=true` and `PORT`. Crumble uses that port for both Express and Socket.IO.
4. Use one instance because rooms live in memory. After deployment, open the service's HTTPS URL in two tabs, create a room in one and join from the other. Start a round to check synchronization.

Redeploying clears active rooms. Keep `RENDER` unset on local machines.

## Technology and architecture

- **Browser** — HTML, CSS and JavaScript modules handle screens and keyboard input. Three.js renders procedural bunnies, 144 tiles and shadows with WebGL2 through a fixed orthographic camera. Clients interpolate positions and animate falls.
- **Server** — Node.js and Express serve the app and local Three.js files. Socket.IO carries direction changes to the server and sends room-specific snapshots back at 20 Hz, with immediate updates for round transitions.
- **Game loop** — `server/rooms.js` validates membership and host actions. `server/round.js` resolves movement, tile expiry and eliminations at 60 Hz. The shared settings in `public/js/config.js` set movement to 4.5 units per second and tile lifetime to 48 simulation steps.

## Verification

- `node --test` runs the regression suite for movement, rounds, focus and label placement.
- `npm ls --all` checks the dependency tree. `npm audit` checks registry advisories.
- `node scripts/balance.js` compares seeded straight-line and turning strategies.
- For a browser check, join five clients, check the roster, start a round and watch an idle player fall. Compare both views, replay without moving to force a draw, then return to the lobby. See the [four-minute demo outline](docs/DEMO.md).

## Limitations

Rooms live in memory. Empty rooms disappear and restarting the server clears all rooms. Disconnecting during play counts as elimination for a living player. Reconnection returns to the home screen. The compact layout still needs a keyboard. LAN play uses plain HTTP with room codes and no accounts. Use a trusted network only.
