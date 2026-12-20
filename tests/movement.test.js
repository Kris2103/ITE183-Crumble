import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, direction } from '../server/rooms.js'

function simulate(x, z, ticks) {
  const player = { x: 0, z: 0, input: direction({ x, z }) }
  for (let i = 0; i < ticks; i++) advance(player)
  return player
}

test('one second at 60 Hz moves 4.5 units even with diagonal input', () => {
  for (const [x,z] of [[1,0],[0,-1],[1,1],[-1,1]]) {
    const p = simulate(x,z,60)
    assert.ok(Math.abs(Math.hypot(p.x,p.z) - 4.5) < 1e-9)
  }
})

test('invalid movement stops the player', () => {
  for (const value of [null, {}, {x:2,z:0}, {x:0,z:'1'}, {x:NaN,z:0}, {x:0,z:Infinity}]) {
    assert.deepEqual(direction(value), {x:0,z:0})
  }
})

test('all corners stay inside the outer tiles', () => {
  for (const x of [-1,1]) for (const z of [-1,1]) {
    const p = simulate(x,z,300)
    assert.equal(p.x, x * 5.5)
    assert.equal(p.z, z * 5.5)
  }
})
