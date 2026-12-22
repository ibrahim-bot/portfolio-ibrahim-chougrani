// Scène 3D commune : lumière, caméra et ordinateur.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { createComputer } from './computer.js'
import { createSiteScreen, createCodeScreen } from './screens.js'

export const createStage = async (renderer) => {
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.42
  pmrem.dispose()

  const key = new THREE.DirectionalLight('#fff4ec', 1.3)
  key.position.set(-3.5, 5, 6)
  const rim = new THREE.DirectionalLight('#ffc2b0', 1.5)
  rim.position.set(5, 2.5, -2)
  scene.add(key, rim)

  const site = await createSiteScreen(renderer)
  const code = createCodeScreen(renderer)
  const computer = createComputer(site.texture, code.texture)
  scene.add(computer.group)

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60)
  return { scene, camera, computer, code }
}
