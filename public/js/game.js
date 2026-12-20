import * as T from '/vendor/three/three.module.js'
import { createArena, SIZE } from './arena.js'
import { createPlayer, updatePlayer } from './player.js'

const limit = SIZE / 2 - .5
const speed = 4.5
const clamp = value => Math.max(-limit, Math.min(limit, value))

export function move(position, direction, delta) {
  position.x = clamp(position.x + direction.x * speed * delta)
  position.z = clamp(position.z + direction.z * speed * delta)
}

export function startGame(canvas, context, input) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera()
  camera.position.set(12, 12, 12)
  camera.lookAt(0, .35, 0)

  const sun = new T.DirectionalLight(0xfff8ef, 2.35)
  sun.position.set(-4, 10, 5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 4
  sun.shadow.normalBias = .018
  scene.add(new T.AmbientLight(0xdbceff, 1.55), sun)

  const arena = createArena()
  const player = createPlayer()
  scene.add(arena.group, player)
  const position = { x: 0, z: 0 }

  function resize() {
    const width = canvas.clientWidth || 1
    const height = canvas.clientHeight || 1
    const aspect = width / height
    const halfHeight = Math.max(5.95, 9.2 / aspect)
    camera.left = -halfHeight * aspect
    camera.right = halfHeight * aspect
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(width, height, false)
  }
  new ResizeObserver(resize).observe(canvas)
  resize()

  let previous
  function frame(now) {
    const delta = previous === undefined ? 0 : Math.min((now - previous) / 1000, .1)
    previous = now
    const direction = input.read()
    move(position, direction, delta)
    updatePlayer(player, position, now / 1000, direction.x || direction.z)
    renderer.render(scene, camera)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)

  return function reset() {
    input.clear()
    position.x = position.z = 0
  }
}
