import * as T from '/vendor/three/three.module.js'
import { SIZE } from './config.js'

export function createArena() {
  const group = new T.Group()
  const tiles = []
  // Draw the outline of one rounded tile, then give it thickness with ExtrudeGeometry.
  const shape = new T.Shape()
  shape.moveTo(-.37, -.425)
  for (let i = 0; i < 4; i++) {
    const c = Math.round(Math.cos(i * Math.PI / 2))
    const s = Math.round(Math.sin(i * Math.PI / 2))
    shape.lineTo(.37*c + .425*s, .37*s - .425*c)
    shape.quadraticCurveTo(.425*(c+s), .425*(s-c), .425*c + .37*s, .425*s - .37*c)
  }
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: .31, bevelSize: .046, bevelThickness: .045, bevelSegments: 2, curveSegments: 3
  })
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, -.355, 0)

  // All 144 tiles share the same shape, but each has its own color and position.
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const color = new T.Color(0xc1b5ff)
        .lerp(new T.Color(0x98dfff), row / 15)
        .lerp(new T.Color(0xffbceb), col / 16)
        .multiplyScalar(.81 + .17 * Math.cos(row * 31 + col * 17) ** 2)
      const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color }))
      mesh.position.set(col - (SIZE-1)/2, 0, row - (SIZE-1)/2)
      mesh.receiveShadow = true
      mesh.userData = { row, col }
      group.add(mesh)
      // Stable row-major address for future server updates.
      tiles.push({ row, col, state: '.', color, mesh })
    }
  }
  // Read the tile symbols sent by snapshot() in server/round.js.
  function sync(states) {
    for (const [i, tile] of tiles.entries()) {
      const state = states?.[i] ?? '.'
      if (tile.state === state) continue
      tile.state = state
      const { mesh } = tile
      if (state === 'x') {
        tile.falling = performance.now()
      } else {
        mesh.visible = true
        mesh.scale.setScalar(1)
        mesh.position.y = 0
        mesh.material.emissive.set(state === '!' ? 0x631204 : 0)
        mesh.material.color.set(state === '.' ? tile.color : state === '+' ? 0xffd51f : 0xff4540)
      }
    }
  }

  // The server has already removed the tile from play. We just animate its fall.
  function animate(now) {
    for (const { mesh, state, falling } of tiles) {
      if (state !== 'x' || !mesh.visible) continue
      const t = Math.max(0, now - falling) / 480
      mesh.position.y = -10 * t * t
      mesh.scale.setScalar(Math.max(0, 1 - t ** 3))
      mesh.visible = t < 1
    }
  }
  return { group, sync, animate }
}
