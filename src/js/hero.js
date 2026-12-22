// Accueil : on calcule deux rendus de l'ordinateur à chaque image,
// puis le masque liquide décide lequel est visible.
// Le même masque sert à la séquence de l'avatar (initPortrait, en bas de fichier).
import * as THREE from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { Fluid, revealMaterial } from './fluid.js'
import { createStage } from './stage.js'

const makeRenderer = (canvas) => {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.NoToneMapping
  return renderer
}

// Suit le pointeur dans un élément et renvoie des traits d'encre.
const trackPointer = (host, onMove) => {
  let last = null
  const move = (e) => {
    const r = host.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = 1 - (e.clientY - r.top) / r.height
    if (last) onMove(last, { x, y })
    last = { x, y }
  }
  const reset = () => { last = null }
  host.addEventListener('pointermove', move, { passive: true })
  host.addEventListener('pointerleave', reset)
  host.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && reset())
  host.addEventListener('pointercancel', reset)
}

// Boucle d'animation qui s'arrête quand l'élément sort de l'écran.
const loopWhileVisible = (host, frame) => {
  let raf = 0
  let before = 0
  let visible = false
  const tick = (now) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.033, (now - before) / 1000 || 0.016)
    before = now
    frame(dt, now / 1000)
  }
  const sync = () => {
    const run = visible && !document.hidden
    if (run && !raf) { before = performance.now(); raf = requestAnimationFrame(tick) }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0 }
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync() }).observe(host)
  document.addEventListener('visibilitychange', sync)
}

export const initHero = async ({ host, canvas, reduced }) => {
  const renderer = makeRenderer(canvas)
  const { scene, camera, computer, code } = await createStage(renderer)
  const quad = new FullScreenQuad(revealMaterial())
  const u = quad.material.uniforms
  u.uEdge.value.set('#b04a5c')
  const size = new THREE.Vector2()
  let fluid, front, back
  let layout = { dist: 12, y: 0 }
  let quality = 1
  let applied = 0

  const resize = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, w < 800 ? 2 : 1.6) * quality
    if (size.x === w && size.y === h && applied === quality) return
    applied = quality
    // Sur mobile, la barre d'adresse change la hauteur : on garde le fluide en place.
    const aspectChanged = !fluid || Math.abs(size.x - w) > 2
    size.set(w, h)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    const aspect = w / h
    camera.aspect = aspect
    // L'ordinateur doit tenir en largeur comme en hauteur.
    const tan = Math.tan((camera.fov * Math.PI) / 360)
    layout = { dist: Math.max(2.85 / tan, 3.05 / (tan * aspect)) + 1.2, y: 0.16 }
    camera.updateProjectionMatrix()

    front?.dispose()
    back?.dispose()
    const options = { samples: quality < 0.7 ? 2 : 4, type: THREE.HalfFloatType }
    front = new THREE.WebGLRenderTarget(w * dpr, h * dpr, options)
    back = new THREE.WebGLRenderTarget(w * dpr, h * dpr, options)
    if (aspectChanged) {
      fluid?.dispose()
      fluid = new Fluid(renderer, { aspect, dye: w < 800 ? 288 : 384 })
    }
    u.uAspect.value = aspect
  }
  resize()
  new ResizeObserver(resize).observe(host)

  const aim = new THREE.Vector2()
  const ease = new THREE.Vector2()
  let idle = 99
  let posed = false
  let scroll = 0
  trackPointer(host, (a, b) => {
    idle = 0
    posed = false
    aim.set(b.x * 2 - 1, b.y * 2 - 1)
    fluid.stroke(a.x, a.y, b.x, b.y, { radius: 0.0085, ink: 0.55, force: 14 })
  })

  // Sans souris, un tracé automatique passe sur l'écran pour montrer l'effet.
  const path = (t) => ({
    x: 0.5 + Math.sin(t * 0.9) * 0.22 + Math.sin(t * 2.3) * 0.03,
    y: 0.6 + Math.cos(t * 1.35) * 0.15,
  })
  let ghost = path(0)
  let ghostTime = 0

  // Face demandée par les deux accès du bas (null : jeu libre du pointeur).
  let face = null
  let sweep = 1
  // De larges traits descendent sur l'ordinateur et découvrent toute la face du code.
  const cover = (dt) => {
    if (sweep >= 1) return
    const y = (v) => 0.98 - v * 0.96
    const next = Math.min(1, sweep + dt / 0.55)
    for (const x of [0.22, 0.5, 0.78]) fluid.stroke(x, y(sweep), x, y(next), { radius: 0.05, ink: 0.9, force: 1.5 })
    sweep = next
  }

  const draw = (dt, time) => {
    ease.lerp(aim, 1 - Math.exp(-dt * 3.2))
    computer.group.rotation.y = -0.2 + ease.x * 0.24
    camera.position.set(0, 0.95 - ease.y * 0.35 + scroll * 1.4, layout.dist)
    camera.lookAt(0, layout.y + scroll * 0.5, 0)

    code.update(reduced ? 0 : dt)
    fluid.step(dt)

    computer.show('front')
    renderer.setRenderTarget(front)
    renderer.clear()
    renderer.render(scene, camera)
    computer.show('back')
    renderer.setRenderTarget(back)
    renderer.clear()
    renderer.render(scene, camera)

    u.uFront.value = front.texture
    u.uBack.value = back.texture
    u.uMask.value = fluid.mask
    u.uTime.value = time
    renderer.setRenderTarget(null)
    renderer.clear()
    quad.render(renderer)
  }

  if (reduced) code.finish()

  // Si la machine peine, on baisse la définition du rendu plutôt que la fluidité.
  let slow = 0
  let stamp = 0
  const watchSpeed = () => {
    const now = performance.now()
    const gap = now - stamp
    stamp = now
    if (gap > 250) return
    slow = slow * 0.97 + gap * 0.03
    if (slow > 25 && quality > 0.55) {
      quality -= 0.2
      slow = 0
      resize()
    }
  }

  loopWhileVisible(host, (dt, time) => {
    watchSpeed()
    idle += dt
    if (face === 'back') cover(reduced ? 1 : dt)
    if (idle > 1.6 && !reduced && !face) {
      ghostTime += dt
      const next = path(ghostTime)
      fluid.stroke(ghost.x, ghost.y, next.x, next.y, { radius: 0.011, ink: 0.2, force: 8 })
      ghost = next
      aim.set(Math.sin(time * 0.5) * 0.45, Math.cos(time * 0.4) * 0.3)
    }
    if (face) {
      fluid.fade = face === 'back' ? 0 : 3.5
      posed = false
      idle = 0
    } else if (reduced) {
      // Animations réduites : une partie du code reste visible, sans mouvement.
      const still = idle > 2.4
      fluid.fade = still ? 0 : 0.62
      if (still && !posed) {
        posed = true
        fluid.stroke(0.6, 0.86, 0.52, 0.3, { radius: 0.016, ink: 1.1, force: 0 })
      }
    } else {
      // Après un survol, le code s'efface vite, puis on revient au rythme normal.
      fluid.fade += (0.62 - fluid.fade) * (1 - Math.exp(-dt * 0.8))
    }
    draw(dt, time)
  })
  draw(0.016, 0)

  return {
    setScroll: (v) => { scroll = v },
    setFace: (next) => {
      if (face === 'back' && next !== 'back') fluid.fade = 2.4
      if (next === 'back' && face !== 'back') sweep = 0
      face = next
    },
  }
}

// Même effet sur deux images fixes (portrait en bas de page).
export const initPortrait = async ({ host, canvas, frontSrc, backSrc, reduced }) => {
  const loader = new THREE.TextureLoader()
  const [a, b] = await Promise.all([loader.loadAsync(frontSrc), loader.loadAsync(backSrc)])
  for (const t of [a, b]) {
    t.colorSpace = THREE.SRGBColorSpace
    t.minFilter = THREE.LinearMipmapLinearFilter
    t.anisotropy = 4
  }
  const renderer = makeRenderer(canvas)
  const aspect = a.image.width / a.image.height
  const fluid = new Fluid(renderer, { aspect, dye: 320, sim: 96 })
  const quad = new FullScreenQuad(revealMaterial({ straight: true }))
  const u = quad.material.uniforms
  u.uFront.value = a
  u.uBack.value = b
  u.uAspect.value = aspect

  const resize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(host.clientWidth, host.clientHeight, false)
  }
  resize()
  new ResizeObserver(resize).observe(host)

  let idle = 99
  trackPointer(host, (p, q) => {
    idle = 0
    fluid.stroke(p.x, p.y, q.x, q.y, { radius: 0.012, ink: 0.55, force: 12 })
  })
  const path = (t) => ({ x: 0.4 + Math.sin(t * 1.1) * 0.17, y: 0.74 + Math.cos(t * 1.6) * 0.16 })
  let t = 0
  let ghost = path(0)
  loopWhileVisible(host, (dt, time) => {
    idle += dt
    if (idle > 2 && !reduced) {
      t += dt
      const next = path(t)
      // L'avatar d'abord ; l'ordinateur n'apparaît que par courtes vagues.
      if (t % 9 > 6.4) fluid.stroke(ghost.x, ghost.y, next.x, next.y, { radius: 0.014, ink: 0.22, force: 8 })
      ghost = next
    }
    fluid.step(dt)
    u.uMask.value = fluid.mask
    u.uTime.value = time
    renderer.setRenderTarget(null)
    renderer.clear()
    quad.render(renderer)
  })
}
