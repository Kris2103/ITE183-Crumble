const keys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'])

export function createInput(enabled, changed) {
  const held = new Set()
  const clear = () => held.clear()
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
  const down = (letter, arrow) => held.has('Key' + letter) || held.has('Arrow' + arrow)

  function read() {
    const right = down('D', 'Right') - down('A', 'Left')
    const forward = down('W', 'Up') - down('S', 'Down')
    // Rotate screen directions onto the ground plane and normalize.
    const length = Math.hypot(right, forward) * Math.SQRT2
    if (!length) return { x: 0, z: 0 }
    return { x: (right - forward) / length, z: (-right - forward) / length }
  }
  return { read, clear }
}
