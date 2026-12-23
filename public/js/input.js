const keys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'])

export function createInput(enabled, changed) {
  // A Set remembers which keys are down, including two keys held for a diagonal.
  const held = new Set()
  const clear = () => held.clear()
  // If we switch tabs, we might miss the keyup event. Tell the server to stop moving.
  function release() {
    clear()
    changed()
  }
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) release()
  })
  window.addEventListener('keydown', event => {
    if (!enabled() || !keys.has(event.code) || event.ctrlKey || event.metaKey || event.altKey) return
    event.preventDefault()
    if (event.repeat) return
    held.add(event.code)
    changed()
  })
  window.addEventListener('keyup', event => {
    if (held.delete(event.code)) changed()
  })
  document.querySelectorAll('#touch-controls [data-direction]').forEach(button => {
    const code = { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD' }[button.dataset.direction]
    button.addEventListener('pointerdown', event => {
      if (!enabled()) return
      event.preventDefault()
      button.setPointerCapture(event.pointerId)
      if (!held.has(code)) { held.add(code); changed() }
    })
    const release = event => {
      if (held.delete(code)) changed()
      if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId)
    }
    button.addEventListener('pointerup', release)
    button.addEventListener('pointercancel', release)
    button.addEventListener('lostpointercapture', () => { if (held.delete(code)) changed() })
  })
  const down = (letter, arrow) => held.has('Key' + letter) || held.has('Arrow' + arrow)

  function read() {
    const right = down('D', 'Right') - down('A', 'Left')
    const forward = down('W', 'Up') - down('S', 'Down')
    // Rotate screen directions onto the ground plane and normalize.
    // The camera faces the grid at 45 degrees, so moving up changes both X and Z.
    const length = Math.hypot(right, forward) * Math.SQRT2
    if (!length) return { x: 0, z: 0 }
    return { x: (right - forward) / length, z: (-right - forward) / length }
  }
  return { read, clear }
}
