import * as T from '/vendor/three/three.module.js'

export const SIZE = 12

export function createArena() {
  const group = new T.Group()
  const tiles = []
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
      tiles.push({ row, col, state: 'solid', mesh })
    }
  }
  return { group, tiles }
}
