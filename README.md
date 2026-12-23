# Crumble

**Outrun the fall. Outlast them all.**

[![HTML5](https://img.shields.io/badge/HTML5-Web-orange)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-Styles-blue)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-yellow)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-black)](https://threejs.org/)
[![WebGL2](https://img.shields.io/badge/WebGL2-Rendering-red)](https://developer.mozilla.org/docs/Web/API/WebGL2RenderingContext)
[![Node.js](https://img.shields.io/badge/Node.js-Runtime-green)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-lightgrey)](https://expressjs.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-white)](https://socket.io/)

Crumble is a real-time browser survival game for **ITE 183 Lab 4 – In-Browser Graphics & Multiplayer Loop**. Two to five players race across a floating 12 × 12 arena. Every step starts a countdown beneath your bunny. Be the last one standing.

**Play Crumble:** [https://ite183-crumble.onrender.com/](https://ite183-crumble.onrender.com/)



![Five bunnies on the WebGL2 arena with lavender, blue, and pink tiles plus yellow and coral warning tiles](Images/gameplay.png)


## Game Overview

Crumble supports **2–5 players** in a shared arena. Players must move strategically, avoid falling, and stay on the remaining tiles as the platform becomes smaller.
The game can also be played on mobile devices using the on-screen directional controls.

### Gameplay Mechanics

- **Multiplayer Rooms** – Players can create or join rooms using a six-character room code.
- **Tile Disappearance** – Safe tiles blend lavender, blue, and pink. They turn yellow when marked and coral red when close to disappearing.
- **Player Movement** – Players can move around the arena to avoid falling tiles.
- **Elimination** – Players who fall are eliminated and can spectate the remaining players.
- **Winner Detection** – The last surviving player wins the round. A draw is possible when players fall during the same game step.
- **Play Again** – Players can start another round without creating a new room.

## Game Controls

| Key | Action |
|---|---|
| W / ↑ | Move forward |
| S / ↓ | Move backward |
| A / ← | Move left |
| D / → | Move right |
| Touch controls | Hold the on-screen arrows to move; press two directions together to move diagonally |

## How to Play

1. Open the game in your browser.
2. Create a room or join an existing room using its code.
3. Choose a nickname and wait for other players.
4. The host starts the game when everyone is ready.
5. Move around the arena using the keyboard or mobile touch controls.
6. Avoid tiles that are about to disappear.
7. Stay on the arena and outlast the other players.
8. The last surviving player wins!

## Running the Project Locally

### Requirements
- Node.js
- npm

### Installation

Clone the repository and open its project folder:

```bash
git clone https://github.com/Kris2103/ITE183-Crumble.git
cd ITE183-Crumble
```

Install dependencies:

```bash
npm ci
```

Start the game server:

```bash
npm start
```

Open the game in your browser:

```text
http://127.0.0.1:3000
```

To run the server in development mode:

```bash
npm run dev
```

## Project Objective

Crumble demonstrates the development of a browser-based 3D multiplayer game using real-time communication and game logic. It combines player movement, arena mechanics, collision and elimination handling, and synchronized multiplayer gameplay into one interactive experience.
