import { HZ, SPAWNS } from '../public/js/config.js'
import { depart, reset, setInput, simulate, snapshot } from './round.js'
import { randomInt } from 'node:crypto'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const colors = ['#a78bfa', '#60afff', '#ff91bf', '#6fe2bd', '#ffce64']
const step = 1000 / HZ

export function attachRooms(io) {
  // We use the room code as the key so we can look up a game when someone joins.
  const rooms = new Map()
  function createRoom() {
    let code
    // Try another code if a room is already using the one we picked.
    do {
      code = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('')
    } while (rooms.has(code))
    const room = { code, players: new Map() }
    reset(room)
    rooms.set(code, room)
    return room
  }
  // A Map keeps players in join order. If the host leaves, the next player becomes host.
  const host = room => room.players.keys().next().value
  // Only players in this room should receive its roster and round updates.
  function publish(room) {
    io.to(room.code).emit('room', {
      ...snapshot(room), code: room.code, host: host(room), standings: room.standings,
      players: Array.from(room.players.values(), ({ id, name, color, x, z, alive }) => ({ id, name, color, x, z, alive }))
    })
  }

  // Each browser connection gets its own socket and remembers which room it joined.
  io.on('connection', socket => {
    let room
    const reject = message => socket.emit('notice', message)
    // Create Room and Join Room both use this event. Check the nickname before either action.
    socket.on('enter', data => {
      if (room) return reject('Leave your current room first.')
      const name = typeof data?.name === 'string' ? data.name.trim() : ''
      if (!name || name.length > 16 || /[\p{Cc}\p{Cf}]/u.test(name)) return reject('Enter a nickname of 1–16 visible characters.')
      if (data.create === true) {
        room = createRoom()
      } else {
        const code = typeof data.code === 'string' ? data.code.trim().toUpperCase() : ''
        if (!/^[A-Z0-9]{6}$/.test(code)) return reject('Enter a six-character room code.')
        const target = rooms.get(code)
        if (!target) return reject('Room not found. Check the code.')
        if (target.phase !== 'lobby') return reject('This game has already started.')
        if (target.players.size >= colors.length) return reject('This room is full.')
        room = target
      }
      const others = [...room.players.values()]
      // Each free slot gives the bunny a matching color and starting position.
      const slot = colors.findIndex(color => !others.some(p => p.color === color))
      const [x,z] = SPAWNS[slot]
      room.players.set(socket.id, { id: socket.id, name, color: colors[slot], x, z, spawn: { x, z }, alive: true })
      socket.join(room.code)
      publish(room)
    })
    // Check the host here too, since hiding the Start button alone cannot enforce the rule.
    socket.on('start', () => {
      if (!room || !['lobby', 'finished'].includes(room.phase) || host(room) !== socket.id) return reject('Only the lobby host can start.')
      if (room.players.size < 2) return reject('Wait for at least one more player.')
      reset(room, true)
      publish(room)
    })
    socket.on('lobby', () => {
      if (room?.phase !== 'finished' || host(room) !== socket.id) return reject('Only the host can return to the lobby.')
      reset(room)
      publish(room)
    })
    // Save the direction for this socket. The game loop in round.js calculates the position.
    socket.on('move', value => {
      if (room) setInput(room, room.players.get(socket.id), value)
    })
    // Leaving through the button or closing the tab should clean up the same player.
    function leave() {
      if (!room) return
      socket.leave(room.code)
      depart(room, room.players.get(socket.id))
      if (room.players.size) publish(room)
      else rooms.delete(room.code)
      room = undefined
    }
    socket.on('leave', () => {
      leave()
      socket.emit('room', null)
    })
    socket.on('disconnect', leave)
  })

  // Catch up in fixed steps, bounding stalls. Send one snapshot every three ticks.
  let previous = performance.now()
  let tick = 0
  setInterval(() => {
    const now = performance.now()
    // After a long pause, catch up on at most 250 ms of gameplay.
    previous = Math.max(previous, now - 250)
    while (now - previous >= step) {
      previous += step
      tick++
      for (const room of rooms.values()) {
        // Send big changes right away. Regular movement updates go out 20 times a second.
        if (simulate(room)) publish(room)
        else if (room.phase === 'playing' && tick % 3 === 0) {
          io.to(room.code).volatile.emit('frame', snapshot(room))
        }
      }
    }
  }, 10).unref()
}
