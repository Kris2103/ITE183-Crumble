// Local, repeatable comparison. These scripted players never join real rooms.
import { reset, simulate, setInput, tileAt } from '../server/round.js'
import { HZ, SPAWNS, SPEED } from '../public/js/config.js'

const directions = Array.from({ length: 8 }, (_, i) => {
  const angle = i * Math.PI / 4
  const length = i % 2 ? Math.SQRT2 : 1
  return { x: Math.round(Math.cos(angle)) / length, z: Math.round(Math.sin(angle)) / length }
})

function steer(player, room, random) {
  // Prefer continuing straight, occasionally turning even on clear ground.
  const turn = random() < .5 ? -1 : 1
  const offsets = [0, 1, -1, 2, -2, 3, -3, 4]
  if (random() < .2) offsets.unshift(1)
  for (const offset of offsets) {
    const heading = (player.heading + offset * turn + 8) % 8
    const { x, z } = directions[heading]
    const clear = [.12, .25, .4].every(seconds => {
      const index = tileAt(player.x + x * SPEED * seconds, player.z + z * SPEED * seconds)
      return index >= 0 && (index === tileAt(player.x, player.z) || room.expires[index] === null)
    })
    if (clear) return heading
  }
  return player.heading
}

function compare(count, turning) {
  let seed = 715
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  const times = []
  for (let trial = 0; trial < 100; trial++) {
    const players = new Map()
    for (const [id, [x,z]] of SPAWNS.slice(0, count).entries()) {
      players.set(id, { id, spawn: { x, z }, heading: Math.floor(random() * 8) })
    }
    const room = { players }
    reset(room, true)
    while (room.phase !== 'finished') {
      if (room.tick >= 0 && room.tick % Math.round(HZ / 4) === 0) {
        for (const p of players.values()) {
          if (!p.alive) continue
          if (turning) p.heading = steer(p, room, random)
          setInput(room, p, directions[p.heading])
        }
      }
      simulate(room)
    }
    times.push(room.tick / HZ)
  }
  times.sort((a, b) => a - b)
  return { players: count, turning, medianSeconds: ((times[49] + times[50]) / 2).toFixed(2) }
}

console.table([2, 5].flatMap(count => [compare(count, false), compare(count, true)]))
