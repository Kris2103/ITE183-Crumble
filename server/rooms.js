import { randomInt } from 'node:crypto'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const colors = ['#a78bfa', '#60afff', '#ff91bf', '#6fe2bd', '#ffce64']
const spawns = [[.5,.5], [-3.5,.5], [.5,-3.5], [.5,4.5], [4.5,.5]]
const step = 1000 / 60
const clamp = n => Math.max(-5.5, Math.min(5.5, n))

export function direction(value) {
  const { x, z } = value ?? {}
  if (![x,z].every(n => Number.isFinite(n) && Math.abs(n) <= 1)) return { x: 0, z: 0 }
  const length = Math.max(1, Math.hypot(x, z))
  return { x: x / length, z: z / length }
}

export function advance(player) {
  player.x = clamp(player.x + player.input.x * 4.5 / 60)
  player.z = clamp(player.z + player.input.z * 4.5 / 60)
}

export function attachRooms(io) {
  const rooms = new Map()
  function createRoom() {
    let code
    do {
      code = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('')
    } while (rooms.has(code))
    const room = { code, active: false, players: new Map() }
    rooms.set(code, room)
    return room
  }
  const host = room => room.players.keys().next().value
  function publish(room) {
    io.to(room.code).emit('room', {
      code: room.code, active: room.active, host: host(room),
      players: Array.from(room.players.values(), ({ id, name, color, x, z }) => ({ id, name, color, x, z }))
    })
  }

  io.on('connection', socket => {
    let room
    const reject = message => socket.emit('notice', message)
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
        if (target.active) return reject('This game has already started.')
        if (target.players.size >= colors.length) return reject('This room is full.')
        room = target
      }
      const others = [...room.players.values()]
      const slot = colors.findIndex(color => !others.some(p => p.color === color))
      const [x,z] = spawns[slot]
      room.players.set(socket.id, { id: socket.id, name, color: colors[slot], x, z, input: direction() })
      socket.join(room.code)
      publish(room)
    })
    socket.on('start', () => {
      if (!room || room.active || host(room) !== socket.id) return reject('Only the lobby host can start.')
      if (room.players.size < 2) return reject('Wait for at least one more player.')
      room.active = true
      publish(room)
    })
    socket.on('move', value => {
      if (room?.active) room.players.get(socket.id).input = direction(value)
    })
    function leave() {
      if (!room) return
      socket.leave(room.code)
      room.players.delete(socket.id)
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
    previous = Math.max(previous, now - 250)
    while (now - previous >= step) {
      previous += step
      tick++
      for (const room of rooms.values()) {
        if (!room.active) continue
        for (const player of room.players.values()) advance(player)
        if (tick % 3 === 0) {
          const positions = Array.from(room.players.values(), ({id,x,z}) => ({id,x,z}))
          io.to(room.code).volatile.emit('positions', positions)
        }
      }
    }
  }, 10).unref()
}
