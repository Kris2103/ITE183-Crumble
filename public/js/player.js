import * as T from '/vendor/three/three.module.js'

export function createPlayer(color = 0xa78bfa) {
  const model = new T.Group()
  model.rotation.y = Math.PI / 4
  // We stretch the same sphere into the body, ears, feet and face details.
  const sphere = new T.SphereGeometry(1, 20, 14)
  function part(tint, x, y, z, width, height, depth) {
    const mesh = new T.Mesh(sphere, new T.MeshStandardMaterial({ color: tint }))
    mesh.position.set(x, y, z)
    mesh.scale.set(width, height, depth)
    mesh.castShadow = true
    model.add(mesh)
    return mesh
  }

  part(color, 0, .49, 0, .48, .49, .42)
  part(0xfff6ff, 0, .54, .20, .385, .36, .265)
  // Using -1 for left and 1 for right lets us build both sides with the same code.
  for (const side of [-1, 1]) {
    part(color, side*.21, 1, 0, .133, .33, .13).rotation.z = -side*.25
    part(0xffbad9, side*.22, 1.06, .092, .067, .19, .044).rotation.z = -side*.25
    part(color, side*.2, .095, .16, .165, .095, .19)
    part(0x211739, side*.135, .635, .44, .049, .074, .039)
    part(0xff82ad, side*.225, .535, .412, .062, .033, .019)
  }
  part(0x382447, 0, .55, .465, .039, .024, .015)
  return model
}

export function updatePlayer(model, position, time, moving) {
  // The little bounce only changes how the bunny looks. It cannot jump over a hole.
  model.position.set(position.x, moving ? .09 * Math.abs(Math.sin(time * 11)) : 0, position.z)
  model.rotation.z = moving ? .075 * Math.sin(time * 11) : 0
}
