// L'ordinateur, entièrement construit en géométrie (aucun modèle 3D téléchargé).
// Il existe en deux versions superposées : "front" (clair, écran = un site livré)
// et "back" (bordeaux laqué, écran = du C#).
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { SIGNATURE_PATH, SIGNATURE_VIEWBOX } from './signature.js'

const roundedPoints = (w, h, r, n = 10) => {
  const pts = []
  const corners = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, Math.PI / 2],
    [-w / 2 + r, -h / 2 + r, Math.PI],
    [w / 2 - r, -h / 2 + r, Math.PI * 1.5],
  ]
  for (const [cx, cy, a] of corners)
    for (let i = 0; i <= n; i++) {
      const t = a + (i / n) * (Math.PI / 2)
      pts.push(new THREE.Vector2(cx + Math.cos(t) * r, cy + Math.sin(t) * r))
    }
  return pts
}

// Relie une suite de rectangles arrondis : sert pour l'arrière et le creux de l'écran.
const loft = (rings, { cap = false, flip = false } = {}) => {
  const pos = []
  const idx = []
  const n = 44
  rings.forEach(({ w, h, r, z, y = 0 }) => {
    for (const p of roundedPoints(w, h, r)) pos.push(p.x, p.y + y, z)
  })
  for (let k = 0; k < rings.length - 1; k++)
    for (let i = 0; i < n; i++) {
      const a = k * n + i
      const b = k * n + ((i + 1) % n)
      const c = a + n
      const d = b + n
      flip ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d)
    }
  if (cap) {
    const last = (rings.length - 1) * n
    const { z, y = 0 } = rings.at(-1)
    pos.push(0, y, z)
    const center = pos.length / 3 - 1
    for (let i = 0; i < n; i++) idx.push(last + i, center, last + ((i + 1) % n))
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const SCREEN_Y = 0.24
const OPEN = { w: 2.86, h: 2.16, r: 0.24 }

const shellGeometry = () => {
  const outer = new THREE.Shape(roundedPoints(3.62, 3.2, 0.3))
  const hole = new THREE.Path(roundedPoints(OPEN.w, OPEN.h, OPEN.r).map((p) => p.add(new THREE.Vector2(0, SCREEN_Y))).reverse())
  outer.holes.push(hole)
  const g = new THREE.ExtrudeGeometry(outer, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 6, curveSegments: 8 })
  return g
}

const screenGeometry = () => {
  const w = 2.66
  const h = 1.995
  const g = new THREE.PlaneGeometry(w, h, 36, 28)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2)
    const y = p.getY(i) / (h / 2)
    p.setZ(i, 0.11 * (1 - x * x) * (1 - y * y) + 0.05 * (1 - (x * x + y * y) / 2))
  }
  g.computeVertexNormals()
  return g
}

// Disposition du clavier : largeur des touches, rangée par rangée.
const ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2],
  [2.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.6],
  [1.3, 1.3, 1.3, 6.2, 1.3, 1.3, 1.15, 1.15],
]
const ACCENTS = new Set(['0-0', '2-12', '4-3'])

const badgeTexture = (color) => {
  const [x, y, w, h] = SIGNATURE_VIEWBOX.split(' ').map(Number)
  const c = document.createElement('canvas')
  c.width = 632
  c.height = 222
  const ctx = c.getContext('2d')
  ctx.scale(632 / w, 222 / h)
  ctx.translate(-x, -y)
  ctx.strokeStyle = color
  ctx.lineWidth = 13
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(SIGNATURE_PATH))
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const skins = {
  front: () => ({
    shell: new THREE.MeshPhysicalMaterial({ color: '#d8cfc4', roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.5 }),
    recess: new THREE.MeshStandardMaterial({ color: '#a79d93', roughness: 0.7 }),
    dark: new THREE.MeshStandardMaterial({ color: '#2b2626', roughness: 0.6 }),
    board: new THREE.MeshPhysicalMaterial({ color: '#c5bbb0', roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.5 }),
    key: new THREE.MeshPhysicalMaterial({ color: '#e9e2d8', roughness: 0.5, clearcoat: 0.25 }),
    accent: new THREE.MeshPhysicalMaterial({ color: '#8c1f35', roughness: 0.4, clearcoat: 0.4 }),
    led: new THREE.MeshBasicMaterial({ color: '#c23a54' }),
    badge: '#3a2226',
  }),
  back: () => ({
    shell: new THREE.MeshPhysicalMaterial({ color: '#3a0815', roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.16, envMapIntensity: 0.7, specularIntensity: 0.4 }),
    recess: new THREE.MeshPhysicalMaterial({ color: '#0f0607', roughness: 0.35, clearcoat: 0.6 }),
    dark: new THREE.MeshStandardMaterial({ color: '#0b0506', roughness: 0.5 }),
    board: new THREE.MeshPhysicalMaterial({ color: '#280610', roughness: 0.4, clearcoat: 0.45, clearcoatRoughness: 0.16, envMapIntensity: 0.6, specularIntensity: 0.4 }),
    key: new THREE.MeshPhysicalMaterial({ color: '#4a0f1e', roughness: 0.5, clearcoat: 0.25, envMapIntensity: 0.5, specularIntensity: 0.4 }),
    accent: new THREE.MeshPhysicalMaterial({ color: '#d8cfc4', roughness: 0.4 }),
    led: new THREE.MeshBasicMaterial({ color: '#f0b8c0' }),
    badge: '#d9a7ae',
  }),
}

const geo = {}
const once = (name, make) => (geo[name] ??= make())

const build = (kind, screenTexture) => {
  const skin = skins[kind]()
  const root = new THREE.Group()
  const add = (geometry, material, parent = root, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, material)
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }

  // --- Écran et coque
  const head = new THREE.Group()
  head.position.y = 0.55
  root.add(head)
  add(once('shell', shellGeometry), skin.shell, head, 0, 0, -0.1)
  add(
    once('rear', () =>
      loft(
        [
          { w: 3.6, h: 3.18, r: 0.34, z: -0.12 },
          { w: 3.5, h: 3.08, r: 0.4, z: -0.5 },
          { w: 2.9, h: 2.55, r: 0.4, z: -1.25 },
          { w: 2.5, h: 2.2, r: 0.4, z: -1.85 },
          { w: 2.3, h: 2.0, r: 0.4, z: -2.0 },
        ],
        { cap: true }
      )
    ),
    skin.shell,
    head
  )
  const funnel = add(
    once('funnel', () =>
      loft([
        { ...OPEN, w: OPEN.w + 0.02, h: OPEN.h + 0.02, z: 0.48, y: SCREEN_Y },
        { w: 2.6, h: 1.93, r: 0.2, z: 0.2, y: SCREEN_Y },
      ])
    ),
    skin.recess,
    head
  )
  funnel.material.side = THREE.DoubleSide

  add(once('screen', screenGeometry), new THREE.MeshBasicMaterial({ map: screenTexture }), head, 0, SCREEN_Y, 0.16)
  add(
    once('screen', screenGeometry),
    new THREE.MeshPhysicalMaterial({
      color: '#000000', transparent: true, opacity: 0.1, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }),
    head, 0, SCREEN_Y, 0.172
  )

  // --- Façade : fente, voyant, signature, aérations
  add(once('slot', () => new RoundedBoxGeometry(0.95, 0.07, 0.06, 3, 0.03)), skin.dark, head, 0.98, -1.28, 0.49)
  add(once('slot2', () => new RoundedBoxGeometry(0.28, 0.13, 0.05, 3, 0.03)), skin.dark, head, 0.98, -1.28, 0.478)
  add(once('led', () => new THREE.SphereGeometry(0.04, 16, 12)), skin.led, head, 0.3, -1.28, 0.49)
  const badge = add(
    once('badge', () => new THREE.PlaneGeometry(0.92, 0.323)),
    new THREE.MeshBasicMaterial({ map: badgeTexture(skin.badge), transparent: true }),
    head, -1.08, -1.24, 0.497
  )
  badge.renderOrder = 2
  for (const side of [-1, 1])
    for (let i = 0; i < 7; i++)
      add(once('vent', () => new RoundedBoxGeometry(0.06, 1.5, 0.05, 2, 0.02)), skin.dark, head, side * 1.735, 0.25, -0.2 - i * 0.1)

  // --- Pied
  add(once('neck', () => new THREE.CylinderGeometry(0.85, 1.05, 0.3, 48)), skin.recess, root, 0, -1.22, -0.55)
  add(once('foot', () => new RoundedBoxGeometry(2.7, 0.2, 2.2, 5, 0.1)), skin.shell, root, 0, -1.42, -0.5)

  // --- Clavier
  const board = new THREE.Group()
  board.position.set(0, -1.4, 1.85)
  board.rotation.x = 0.1
  root.add(board)
  add(once('board', () => new RoundedBoxGeometry(3.9, 0.2, 1.46, 5, 0.09)), skin.board, board)
  const unit = 0.244
  const keyGeometry = once('key', () => new RoundedBoxGeometry(1, 0.15, 0.2, 3, 0.04))
  const normal = []
  const accent = []
  ROWS.forEach((row, r) => {
    const total = row.reduce((a, b) => a + b, 0) * unit
    let x = -total / 2
    row.forEach((w, i) => {
      const entry = { x: x + (w * unit) / 2, z: -0.5 + r * 0.25, w: w * unit - 0.04 }
      ;(ACCENTS.has(`${r}-${i}`) ? accent : normal).push(entry)
      x += w * unit
    })
  })
  const m4 = new THREE.Matrix4()
  for (const [list, material] of [[normal, skin.key], [accent, skin.accent]]) {
    const mesh = new THREE.InstancedMesh(keyGeometry, material, list.length)
    list.forEach((k, i) => {
      m4.makeScale(k.w, 1, 1).setPosition(k.x, 0.14, k.z)
      mesh.setMatrixAt(i, m4)
    })
    board.add(mesh)
  }

  // --- Câble
  add(
    once('cable', () => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.5, -1.4, 1.2), new THREE.Vector3(1.75, -1.44, 0.8), new THREE.Vector3(2.15, -1.46, 0.7),
        new THREE.Vector3(2.3, -1.46, 0.1), new THREE.Vector3(1.7, -1.46, -0.6), new THREE.Vector3(1.0, -1.42, -1.0),
      ])
      return new THREE.TubeGeometry(curve, 60, 0.035, 10)
    }),
    skin.dark
  )
  return root
}

const shadowPlane = (color, opacity) => {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.45, 'rgba(255,255,255,.55)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 6),
    new THREE.MeshBasicMaterial({ color, alphaMap: new THREE.CanvasTexture(c), transparent: true, opacity, depthWrite: false })
  )
  // alphaMap lit le canal vert : le dégradé doit être opaque sur fond noir.
  ctx.globalCompositeOperation = 'destination-over'
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, 256, 256)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(0, -1.53, 0.5)
  return mesh
}

export const createComputer = (siteTexture, codeTexture) => {
  const front = build('front', siteTexture)
  const back = build('back', codeTexture)
  front.add(shadowPlane('#000000', 0.7))
  back.add(shadowPlane('#5a1526', 0.55))
  const group = new THREE.Group()
  group.add(front, back)
  return {
    group,
    show(which) {
      front.visible = which === 'front'
      back.visible = which === 'back'
    },
  }
}
