const keys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'])

export function createInput(enabled) {
  const held = new Set()
  const clear = () => held.clear()
  window.addEventListener('blur', clear)
  window.addEventListener('keydown', event => {
    if (!enabled() || !keys.has(event.code) || event.ctrlKey || event.metaKey || event.altKey) return
    event.preventDefault()
    held.add(event.code)
  })
  window.addEventListener('keyup', event => held.delete(event.code))
  const down = (letter, arrow) => held.has('Key' + letter) || held.has('Arrow' + arrow)

  function read() {
    const right = down('D', 'Right') - down('A', 'Left')
    const forward = down('W', 'Up') - down('S', 'Down')
    // Rotate screen directions onto the ground plane and normalize.
    const length = Math.hypot(right, forward) * Math.SQRT2 || 1
    return { x: (right - forward) / length, z: (-right - forward) / length }
  }
  return { read, clear }
}
