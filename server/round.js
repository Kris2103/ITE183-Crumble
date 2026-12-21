import { SIZE as width, HZ, SPEED, TILE_SECONDS, WARNING_SECONDS, COUNTDOWN_SECONDS } from '../public/js/config.js'

// At 60 updates per second, a tile lasts 0.8 x 60 = 48 game steps.
const lifetime = Math.round(TILE_SECONDS * HZ)
const warning = Math.round(WARNING_SECONDS * HZ)

export function direction(value) {
  const { x, z } = value ?? {}
  if (![x,z].every(n => Number.isFinite(n) && Math.abs(n) <= 1)) return { x: 0, z: 0 }
  // Limit the direction to length 1 so pressing two keys cannot give a speed boost.
  const length = Math.max(1, Math.hypot(x, z))
  return { x: x / length, z: z / length }
}

export function advance(player) {
  // SPEED is measured per second. Dividing by HZ gives the distance for one step.
  player.x += player.input.x * SPEED / HZ
  player.z += player.input.z * SPEED / HZ
}

// The visual seams belong to adjacent cells. An exact seam goes to the higher index.
export function tileAt(x, z) {
  // The arena is centered at zero. Adding 6 shifts the coordinates into our 12 by 12 grid.
  const col = Math.floor(x + width / 2)
  const row = Math.floor(z + width / 2)
  if (col < 0 || col >= width || row < 0 || row >= width) return -1
  // Count all the tiles in the earlier rows, then move across to this column.
  return row * width + col
}

export function reset(room, start = false) {
  room.phase = start ? 'countdown' : 'lobby'
  // We count up from -180 during the countdown. Gameplay starts at zero.
  room.tick = start ? -COUNTDOWN_SECONDS * HZ : 0
  // Each tile starts with null. The first player to step on it sets its drop time.
  room.expires = Array(width * width).fill(null)
  room.standings = []
  room.departed = []
  for (const player of room.players.values()) {
    Object.assign(player, player.spawn, { alive: true, input: direction() })
  }
}

export function setInput(room, player, input) {
  if (room.phase === 'playing' && player.alive) player.input = direction(input)
}

export function depart(room, player) {
  room.players.delete(player.id)
  if (room.phase === 'countdown' && room.players.size < 2) reset(room)
  if (room.phase === 'playing' && player.alive) room.departed.push(player)
}

function result({ id, name, color }, rank, tick, reason) {
  return { id, name, color, rank, seconds: tick / HZ, reason }
}

// Return true for transitions requiring an immediate, reliable room update.
export function simulate(room) {
  if (room.phase !== 'countdown' && room.phase !== 'playing') return false
  room.tick++
  if (room.tick < 0) return room.tick % HZ === 0
  room.phase = 'playing'
  // Count disconnects and falls together so they can tie on the same step.
  const eliminated = room.departed.splice(0).map(player => ({ player, reason: 'left' }))
  const survivors = []
  for (const player of room.players.values()) {
    if (!player.alive) continue
    advance(player)
    const index = tileAt(player.x, player.z)
    if (index < 0 || (room.expires[index] !== null && room.expires[index] <= room.tick)) {
      eliminated.push({ player, reason: index < 0 ? 'edge' : 'tile' })
      continue
    }
    // The ??= operator only sets the timer once, even if another bunny steps here.
    room.expires[index] ??= room.tick + lifetime
    survivors.push(player)
  }

  // Ties share a place. Resolve every player before deciding the outcome.
  for (const { player, reason } of eliminated) {
    player.alive = false
    player.input = direction()
    room.standings.unshift(result(player, survivors.length + 1, room.tick, reason))
  }
  // One bunny left wins. If everyone fell together, there is no winner.
  if (survivors.length <= 1) {
    room.phase = 'finished'
    if (survivors.length) room.standings.unshift(result(survivors[0], 1, room.tick, 'winner'))
  }
  return room.tick === 0 || eliminated.length > 0
}

export function snapshot(room) {
  return {
    phase: room.phase,
    countdown: Math.max(0, Math.ceil(-room.tick / HZ)),
    seconds: Math.max(0, room.tick / HZ),
    // Compact full state lets clients recover after a dropped movement packet.
    // One character per tile in arena.js order. The symbols mean safe (.), yellow (+), coral (!) and gone (x).
    tiles: room.expires.map(end => {
      if (end === null) return '.'
      if (end <= room.tick) return 'x'
      return end - room.tick <= warning ? '!' : '+'
    }).join(''),
    players: Array.from(room.players.values(), ({ id, x, z, alive }) => ({ id, x, z, alive }))
  }
}
