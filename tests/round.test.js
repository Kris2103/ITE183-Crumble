import test from 'node:test'
import assert from 'node:assert/strict'
import { reset, depart, simulate, snapshot, setInput, tileAt } from '../server/round.js'

function setup(count = 2) {
  const players = new Map()
  for (let id = 0; id < count; id++) players.set(id, { id, spawn: { x: id + .5, z: .5 } })
  const room = { players }
  reset(room, true)
  return room
}
function steps(room, n) {
  for (let i = 0; i < n; i++) simulate(room)
}

test('countdown gates movement and leaves 144 tiles safe until zero', () => {
  const room = setup(5)
  for (const n of [3,2,1]) {
    assert.equal(snapshot(room).countdown, n)
    assert.equal(snapshot(room).tiles, '.'.repeat(144))
    setInput(room, room.players.get(0), { x: 1, z: 0 })
    steps(room, 60)
  }
  assert.equal(room.phase, 'playing')
  assert.equal(room.players.get(0).x, .5)
  assert.equal(snapshot(room).tiles.split('+').length - 1, 5)
})

test('shared tile keeps original expiry, turns coral, falls at 800 ms and stays gone', () => {
  const room = setup(4)
  steps(room, 180)
  const i = tileAt(.5,.5)
  steps(room, 20)
  room.players.get(1).x = .5
  for (const id of [2,3]) setInput(room, room.players.get(id), { x: 0, z: -1 })
  steps(room, 13)
  assert.equal(room.expires[i], 48)
  assert.equal(snapshot(room).tiles[i], '!')
  steps(room, 14)
  assert.equal(room.players.get(0).alive, true)
  simulate(room)
  assert.equal(snapshot(room).tiles[i], 'x')
  assert.equal(room.standings.length, 2)
  assert.ok(room.standings.every(s => s.rank === 3 && s.seconds === .8))
  const dead = room.players.get(0)
  setInput(room, dead, { x: -1, z: 0 })
  steps(room, 10)
  assert.equal(dead.x, .5)
  assert.equal(room.phase, 'playing')
  room.players.get(2).x = .5
  room.players.get(2).z = .5
  simulate(room)
  assert.equal(room.standings[0].id, 3)
  assert.equal(room.standings[1].reason, 'tile')
  const final = snapshot(room)
  assert.equal(simulate(room), false)
  assert.deepEqual(snapshot(room), final)
})

test('seams, diagonal crossings and all four outside edges', () => {
  assert.equal(tileAt(-6,-6), 0)
  assert.equal(tileAt(5.99,5.99), 143)
  assert.equal(tileAt(0,0), 78)
  assert.equal(tileAt(-.001,-.001), 65)
  for (const [x,z] of [[-6.01,0],[6,0],[0,-6.01],[0,6]]) assert.equal(tileAt(x,z), -1)
  const room = setup()
  steps(room,180)
  setInput(room, room.players.get(0), {x:-1,z:-1})
  steps(room,10)
  assert.equal(room.expires[65], 58)
  assert.equal(room.expires[66], null)
  assert.equal(room.expires[77], null)
})

test('edge fall awards one winner and disconnection shares the same simulation step', () => {
  for (const disconnect of [false,true]) {
    const room = setup()
    steps(room,180)
    room.players.get(0).x = 6
    if (disconnect) depart(room, room.players.get(1))
    simulate(room)
    assert.equal(room.phase, 'finished')
    assert.equal(room.standings.filter(s => s.reason === 'winner').length, disconnect ? 0 : 1)
    assert.ok(room.standings.some(s => s.reason === 'edge'))
  }
})

test('three consecutive draws reset state and leave another room untouched', () => {
  const room = setup(5)
  const other = setup()
  for (let n = 0; n < 3; n++) {
    reset(room,true)
    assert.equal(room.standings.length,0)
    assert.equal(snapshot(room).tiles, '.'.repeat(144))
    assert.ok([...room.players.values()].every(p => p.alive && p.x === p.spawn.x))
    steps(room,228)
    assert.equal(room.phase,'finished')
    assert.equal(room.standings.length,5)
    assert.ok(room.standings.every(p => p.reason === 'tile' && p.rank === 1))
    assert.equal(simulate(room),false)
  }
  depart(other,other.players.get(0))
  assert.equal(other.phase,'lobby')
  assert.equal(snapshot(other).tiles, '.'.repeat(144))
})

test('crossing another spawn on its expiry tick causes a simultaneous draw', () => {
  const room = setup()
  room.players.get(1).spawn.x = -3.5
  reset(room, true)
  steps(room,180)
  setInput(room, room.players.get(0), { x: -1, z: 0 })
  steps(room,48)
  assert.equal(room.phase, 'finished')
  assert.ok(room.standings.every(p => p.reason === 'tile' && p.seconds === .8))
})
