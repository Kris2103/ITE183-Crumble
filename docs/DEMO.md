# Crumble demo · 4 minutes

## Before recording

Start the server with `npm start` after installation. For separate keyboards, follow the [LAN setup](../README.md#play-across-laptops-on-a-trusted-lan) and test the connection before recording. Prepare five browser clients and capture a host view and a second player view. Keep personal notifications, terminal paths and network addresses out of frame.

Rounds can end in seconds. Record a full round at normal speed first. Use a clearly labeled slow replay or pause the recording during the explanation. Keep the original countdown and at least one full-speed finish in the video.

| Time | Speaker | What to show and explain |
| --- | --- | --- |
| 0:00–0:30 | Member 1 · Host | Open the home screen. Introduce Crumble, ITE 183 Lab 4 and the objective. Enter a nickname, select **Create Room** and show the code. |
| 0:30–1:10 | Member 2 · Joining | Demonstrate **Join Room**. Bring in the other three players. Show all five colors, the host crown and the host-only start control. |
| 1:10–1:55 | Member 3 · Graphics | Show the arena. Explain how Three.js uses WebGL2 to draw 144 tiles and the procedural bunnies from a fixed camera. Put two clients side by side. Start the synchronized countdown and show movement using WASD or arrows. |
| 1:55–2:45 | Member 4 · Survival | Replay the action slowly. Follow a tile from yellow to coral to a hole over 0.8 seconds of game time. Show an idle bunny falling, the reduced player count and the spectator view while two others keep moving. |
| 2:45–3:30 | Member 5 · Networking | Compare the same movements and holes on both screens. Explain that Socket.IO sends directions to Node.js, which runs 60 simulation steps per second and sends 20 snapshots per second. Show the winning nickname, color, standings and survival times. |
| 3:30–4:00 | Member 1 · Replay | Select **Play Again**. Show restored tiles, positions and the new countdown. Everyone stays still for a draw. Return to the lobby and close with the tagline. |

## Rehearsal cues

- For a reliable spectator shot, have Member 4 stay still while at least two players turn onto clear tiles. For a winner, let one survivor keep moving while the others stop.
- With a single laptop, five tabs can show the roster. Use two focused players on separate devices for the spectator shot when available. If only one keyboard is available, record the winner and draw sequences locally and arrange a second keyboard-equipped laptop for the live spectator sequence.
- Check that the final recording lasts 3–5 minutes, includes all five speakers and clearly shows two synchronized clients. Verify the sound and playback before submission.
