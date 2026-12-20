import test from 'node:test'
import assert from 'node:assert/strict'
import { createInput } from '../public/js/input.js'
import { placeLabels } from '../public/js/labels.js'

test('blur and a hidden tab release held movement without restarting on key repeat', t => {
  const win = new EventTarget()
  const doc = new EventTarget()
  globalThis.window = win
  globalThis.document = doc
  t.after(() => {
    delete globalThis.window
    delete globalThis.document
  })
  const sent = []
  const input = createInput(() => true, () => sent.push(input.read()))
  const press = repeat => win.dispatchEvent(Object.assign(new Event('keydown'), { code: 'KeyW', repeat }))
  press(false)
  assert.ok(sent[0].x < 0 && sent[0].z < 0)
  win.dispatchEvent(new Event('blur'))
  press(true)
  assert.equal(sent.length, 2)
  assert.deepEqual(sent.at(-1), { x: 0, z: 0 })
  press(false)
  doc.hidden = true
  doc.dispatchEvent(new Event('visibilitychange'))
  assert.deepEqual(sent.at(-1), { x: 0, z: 0 })
})

test('five overlapping names fit inside a narrow arena, including along the upper edge', () => {
  for (const y of [0, 70, 150, 238]) {
    const labels = Array.from({length:5}, (_,i) => ({
      x: 5 + i, y, w: 85 + i * 5, h: i === 0 ? 24 : 22
    }))
    placeLabels(labels, 320, 240)
    for (const [i, box] of labels.entries()) {
      assert.ok(box.left >= 0 && box.left + box.w <= 320)
      assert.ok(box.top >= 0 && box.top + box.h <= 240)
      for (const other of labels.slice(0,i)) {
        assert.ok(box.top + box.h <= other.top || other.top + other.h <= box.top)
      }
    }
  }
})

test('separate labels stay above the respective bunnies', () => {
  const labels = [80,240].map(x => ({x,y:100,w:60,h:20}))
  placeLabels(labels, 320, 240)
  for (const box of labels) {
    assert.equal(box.top, 80)
    assert.equal(box.left + 30, box.x)
  }
})
