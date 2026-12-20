import * as T from '/vendor/three/three.module.js'
import { createArena } from './arena.js'
import { createPlayer, updatePlayer } from './player.js'

export function startGame(canvas, context) {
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
  scene.add(arena.group)
  const avatars = new Map()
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

  function roster(players, self, active) {
    const ids = new Set(players.map(p => p.id))
    for (const [id, avatar] of avatars) {
      if (ids.has(id)) continue
      scene.remove(avatar.model)
      avatar.model.traverse(part => {
        if (part.isMesh) {
          part.geometry.dispose()
          part.material.dispose()
        }
      })
      avatar.label.remove()
      avatars.delete(id)
    }
    for (const player of players) {
      if (avatars.has(player.id)) continue
      const model = createPlayer(player.color)
      scene.add(model)
      const label = document.createElement('span')
      label.className = 'label'
      label.style.borderColor = player.color
      label.textContent = player.name + (player.id === self ? ' (you)' : '')
      canvas.parentElement.append(label)
      avatars.set(player.id, { model, label, position: { ...player }, target: player })
    }
    for (const player of players) {
      const avatar = avatars.get(player.id)
      avatar.label.hidden = !active || player.alive === false
      if (player.alive !== false) {
        avatar.model.visible = true
        avatar.falling = null
        if (!active) Object.assign(avatar.position, player)
      }
    }
    resize()
  }

  function sync(snapshot) {
    arena.sync(snapshot?.tiles)
    for (const player of snapshot?.players ?? []) {
      const avatar = avatars.get(player.id)
      if (!avatar) continue
      avatar.target = player
      if (snapshot.phase === 'countdown') Object.assign(avatar.position, player)
      if (!player.alive && avatar.falling == null) avatar.falling = performance.now()
    }
  }

  const point = new T.Vector3()
  let previous = performance.now()
  function frame(now) {
    const blend = 1 - Math.exp(-Math.max(0, now - previous) / 42)
    previous = now
    arena.animate(now)
    for (const { model, position, target, label, falling } of avatars.values()) {
      const dx = target.x - position.x
      const dz = target.z - position.z
      position.x += dx * blend
      position.z += dz * blend
      updatePlayer(model, position, now / 1000, Math.hypot(dx,dz) > .01)
      if (falling != null) {
        const t = Math.max(0, now - falling) / 600
        model.position.y = -12 * t * t
        model.rotation.z = t * 2
        model.visible = t < 1
      }
      if (!label.hidden) {
        point.set(position.x, 1.52, position.z).project(camera)
        label.style.left = (point.x + 1) * 50 + '%'
        label.style.top = (1 - point.y) * 50 + '%'
      }
    }
    renderer.render(scene, camera)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return { roster, sync }
}
