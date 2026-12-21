import { placeLabels } from './labels.js'
import * as T from '/vendor/three/three.module.js'
import { createArena } from './arena.js'
import { createPlayer, updatePlayer } from './player.js'

export function startGame(canvas, context) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  // An orthographic camera keeps the far tiles the same size as the near ones.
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
  let width, height
  function resize() {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    const aspect = width / height
    // Show more vertical space on narrow screens so both side corners stay visible.
    const halfHeight = Math.max(5.95, 9.2 / aspect)
    camera.left = -halfHeight * aspect
    camera.right = halfHeight * aspect
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    for (const avatar of avatars.values()) {
      avatar.w = avatar.label.offsetWidth
      avatar.h = avatar.label.offsetHeight
    }
  }
  new ResizeObserver(resize).observe(canvas)
  resize()

  // Match bunnies to socket IDs so players can share a nickname without sharing a model.
  function roster(players, self, active) {
    const ids = new Set(players.map(p => p.id))
    for (const [id, avatar] of avatars) {
      if (ids.has(id)) continue
      scene.remove(avatar.model)
      // Free the graphics resources for a bunny that left the room.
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
      label.className = player.id === self ? 'label self' : 'label'
      label.title = player.name
      label.style.borderColor = player.color
      label.textContent = player.name + (player.id === self ? ' · You' : '')
      canvas.parentElement.append(label)
      avatars.set(player.id, { model, label, position: { ...player }, target: player })
    }
    for (const player of players) {
      const avatar = avatars.get(player.id)
      avatar.label.hidden = !active || player.alive === false
      if (player.alive !== false) {
        avatar.model.visible = true
        avatar.model.scale.setScalar(1)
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
    // Between server updates, move a little closer to the latest position each frame.
    const blend = 1 - Math.exp(-Math.max(0, now - previous) / 42)
    previous = now
    arena.animate(now)
    const labels = []
    for (const { model, position, target, label, falling, w, h } of avatars.values()) {
      const dx = target.x - position.x
      const dz = target.z - position.z
      position.x += dx * blend
      position.z += dz * blend
      updatePlayer(model, position, now / 1000, Math.hypot(dx,dz) > .01)
      if (falling != null) {
        const t = Math.max(0, now - falling) / 600
        model.position.y = -12 * t * t
        model.rotation.z = t * t * 2
        model.scale.setScalar(Math.max(0, 1 - t ** 3))
        model.visible = t < 1
      }
      if (!label.hidden) {
        // Project a point above the ears onto the screen so the name follows the bunny.
        point.set(position.x, 1.52, position.z).project(camera)
        labels.push({ label, w, h, x: (point.x + 1) * width / 2, y: (1 - point.y) * height / 2 })
      }
    }
    placeLabels(labels, width, height)
    for (const { label, left, top } of labels) {
      label.style.transform = `translate3d(${left}px,${top}px,0)`
    }
    // Draw the scene, then ask the browser to run this loop again before the next repaint.
    renderer.render(scene, camera)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return { roster, sync }
}
