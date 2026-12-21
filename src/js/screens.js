// Les deux écrans de l'ordinateur, dessinés sur des <canvas> :
//  - devant : le site vu par le client
//  - derrière : le code qui le fait tourner
import * as THREE from 'three'
import { SIGNATURE_PATH } from './signature.js'

const W = 1200
const H = 900
const SANS = '"Mona Sans Variable", system-ui, sans-serif'
const SERIF = '"Gloock", Georgia, serif'
const MONO = 'ui-monospace, "Cascadia Code", Consolas, Menlo, monospace'

const canvasTexture = (renderer) => {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  return { ctx: canvas.getContext('2d'), texture }
}

const rounded = (ctx, x, y, w, h, r, fill) => {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

export const createSiteScreen = (renderer) => {
  const { ctx, texture } = canvasTexture(renderer)
  ctx.fillStyle = '#fbf5f3'
  ctx.fillRect(0, 0, W, H)

  // Barre de navigation
  ctx.save()
  ctx.translate(44, 22)
  ctx.scale(0.24, 0.24)
  ctx.translate(-266, -156)
  ctx.strokeStyle = '#3c1020'
  ctx.lineWidth = 13
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(SIGNATURE_PATH))
  ctx.restore()
  ctx.fillStyle = '#3c1020'
  ctx.font = `600 24px ${SANS}`
  ctx.textBaseline = 'middle'
  ctx.fillText('Accueil', 590, 62)
  ctx.fillText('Services', 712, 62)
  ctx.fillText('Avis', 846, 62)
  rounded(ctx, 960, 34, 190, 56, 14, '#ff2e7e')
  ctx.fillStyle = '#2a0a15'
  ctx.font = `700 24px ${SANS}`
  ctx.fillText('Contact', 1010, 63)

  // Visuel abstrait
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(650, 150, 500, 640, 250)
  ctx.clip()
  ctx.fillStyle = '#3c1020'
  ctx.fillRect(650, 150, 500, 640)
  for (let i = 0; i < 15; i++) {
    ctx.strokeStyle = i % 3 === 0 ? '#ff2e7e' : 'rgba(255,46,126,.38)'
    ctx.lineWidth = i % 3 === 0 ? 7 : 3
    ctx.beginPath()
    for (let x = 640; x <= 1160; x += 10) {
      const y = 210 + i * 42 + Math.sin(x / 74 + i * 0.5) * 30 + Math.sin(x / 31 + i) * 7
      x === 640 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.restore()

  // Titre
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#2a0a15'
  ctx.font = `800 118px ${SANS}`
  ctx.fillText('Votre', 50, 330)
  ctx.fillText('site,', 50, 446)
  ctx.font = `400 136px ${SERIF}`
  ctx.fillStyle = '#c51e5d'
  ctx.fillText('en ligne.', 50, 574)
  ctx.fillStyle = '#6b4450'
  ctx.font = `500 28px ${SANS}`
  ctx.fillText('Clair, rapide et fait pour vous.', 54, 640)
  rounded(ctx, 52, 690, 330, 78, 18, '#2a0a15')
  ctx.fillStyle = '#fbf5f3'
  ctx.font = `700 27px ${SANS}`
  ctx.fillText('Demander un devis', 84, 738)
  texture.needsUpdate = true
  return { texture }
}

// Jetons : [type, texte]. Le contenu reprend les vraies infos d'Ibrahim.
const C = {
  k: '#ff6aa3', s: '#ffd9a8', p: '#f6dfe4', f: '#ffb0cd', c: '#9d6476', n: '#ff8f6b', t: '#ffffff',
}
const CODE = [
  [['k', 'import'], ['p', ' { construire } '], ['k', 'from'], ['s', " './metier'"]],
  [],
  [['k', 'export const '], ['t', 'ibrahim'], ['p', ' = {']],
  [['p', '  ville: '], ['s', "'Lyon'"], ['p', ',']],
  [['p', '  métier: '], ['s', "'développeur'"], ['p', ',']],
  [['p', '  outils: ['], ['s', "'HTML'"], ['p', ', '], ['s', "'CSS'"], ['p', ', '], ['s', "'JavaScript'"], ['p', ',']],
  [['p', '           '], ['s', "'Tailwind'"], ['p', ', '], ['s', "'React'"], ['p', ', '], ['s', "'C#'"], ['p', '],']],
  [['p', '  aime: ['], ['s', "'apprendre'"], ['p', ', '], ['s', "'aider'"], ['p', '],']],
  [['p', '  disponible: '], ['n', 'true'], ['p', ',']],
  [['p', '}']],
  [],
  [['k', 'export function '], ['f', 'VotreSite'], ['p', '({ idée }) {']],
  [['k', '  return '], ['p', '<'], ['k', 'main'], ['p', '>']],
  [['p', '    {'], ['f', 'construire'], ['p', '(idée, ibrahim)}']],
  [['p', '  </'], ['k', 'main'], ['p', '>']],
  [['p', '}']],
]
const LENGTH = CODE.reduce((n, line) => n + line.reduce((m, [, s]) => m + s.length, 0) + 1, 0)

export const createCodeScreen = (renderer) => {
  const { ctx, texture } = canvasTexture(renderer)
  let typed = 45
  let blink = true

  const draw = () => {
    ctx.fillStyle = '#1b060d'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#2a0a15'
    ctx.fillRect(0, 0, W, 74)
    ctx.fillStyle = '#1b060d'
    ctx.fillRect(60, 16, 280, 58)
    ctx.fillStyle = '#ff2e7e'
    ctx.fillRect(60, 14, 280, 4)
    ctx.textBaseline = 'middle'
    ctx.font = `600 25px ${MONO}`
    ctx.fillStyle = '#f6dfe4'
    ctx.fillText('portfolio.jsx', 98, 47)
    ctx.fillStyle = '#9d6476'
    ctx.fillText('style.css', 384, 47)

    ctx.font = `600 31px ${MONO}`
    const cw = ctx.measureText('M').width
    const top = 118
    const lh = 42.5
    let left = Math.floor(typed)
    let cursor = [98, top]
    CODE.forEach((line, i) => {
      const y = top + i * lh
      ctx.fillStyle = left > 0 ? '#7a4354' : '#3a1522'
      ctx.textAlign = 'right'
      ctx.fillText(String(i + 1), 70, y)
      ctx.textAlign = 'left'
      let x = 98
      for (const [type, text] of line) {
        if (left <= 0) break
        const part = text.slice(0, left)
        ctx.fillStyle = C[type]
        ctx.fillText(part, x, y)
        x += part.length * cw
        left -= part.length
      }
      if (left >= 0) cursor = [x, y]
      left -= 1
    })
    if (blink) {
      ctx.fillStyle = '#ff2e7e'
      ctx.fillRect(cursor[0] + 2, cursor[1] - 20, 15, 38)
    }
    ctx.fillStyle = '#ff2e7e'
    ctx.fillRect(0, H - 62, W, 62)
    ctx.fillStyle = '#2a0a15'
    ctx.font = `700 22px ${MONO}`
    ctx.fillText('main', 98, H - 36)
    ctx.fillText('0 erreur', 200, H - 36)
    ctx.textAlign = 'right'
    ctx.fillText('UTF-8', W - 90, H - 36)
    ctx.textAlign = 'left'
    texture.needsUpdate = true
  }

  let clock = 0
  let lastChar = -1
  let lastBlink = true
  return {
    texture,
    finish() { typed = LENGTH; draw() },
    update(dt) {
      clock += dt
      typed = Math.min(LENGTH, typed + dt * 75)
      blink = typed < LENGTH || clock % 1.1 < 0.6
      const char = Math.floor(typed)
      // On ne redessine que si quelque chose a changé.
      if (char !== lastChar || blink !== lastBlink) {
        lastChar = char
        lastBlink = blink
        draw()
      }
    },
  }
}
