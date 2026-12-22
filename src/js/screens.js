// Les deux écrans de l'ordinateur, dessinés sur des <canvas> :
//  - devant : l'accueil de ce portfolio
//  - derrière : du C#
import * as THREE from 'three'

const W = 1200
const H = 900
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

// Capture de l'accueil du portfolio, au format de l'écran (4:3).
export const createSiteScreen = async (renderer) => {
  const { ctx, texture } = canvasTexture(renderer)
  const image = new Image()
  image.src = './img/portfolio-accueil.webp'
  await image.decode()
  // Une petite marge, car le bord de l'écran est arrondi.
  ctx.fillStyle = '#0b0a0a'
  ctx.fillRect(0, 0, W, H)
  ctx.drawImage(image, W * 0.03, H * 0.03, W * 0.94, H * 0.94)
  texture.needsUpdate = true
  return { texture }
}

// Jetons : [type, texte]. Le contenu reprend les vraies infos d'Ibrahim.
const C = { k: '#df7083', s: '#e8c9a0', p: '#d9cfc6', f: '#f3e3d2', t: '#f0a9b4' }
const CODE = [
  [['k', 'public sealed class '], ['t', 'Ibrahim'], ['p', ' : '], ['t', 'Developpeur']],
  [['p', '{']],
  [['k', '    public string '], ['f', 'Ville'], ['p', ' => '], ['s', '"Lyon"'], ['p', ';']],
  [],
  [['k', '    public string'], ['p', '[] '], ['f', 'Applicatif'], ['p', ' =>']],
  [['p', '        ['], ['s', '"C#"'], ['p', ', '], ['s', '".NET"'], ['p', ', '], ['s', '"SQL"'], ['p', ', '], ['s', '"Oracle"'], ['p', '];']],
  [],
  [['k', '    public string'], ['p', '[] '], ['f', 'Web'], ['p', ' =>']],
  [['p', '        ['], ['s', '"HTML"'], ['p', ', '], ['s', '"JavaScript"'], ['p', ', '], ['s', '"React"'], ['p', '];']],
  [],
  [['k', '    public '], ['t', 'Projet'], ['f', ' Realiser'], ['p', '('], ['t', 'Besoin'], ['p', ' besoin) =>']],
  [['f', '        Comprendre'], ['p', '(besoin)']],
  [['p', '            .'], ['f', 'Concevoir'], ['p', '()']],
  [['p', '            .'], ['f', 'Developper'], ['p', '()']],
  [['p', '            .'], ['f', 'Tester'], ['p', '();']],
  [['p', '}']],
]
const LENGTH = CODE.reduce((n, line) => n + line.reduce((m, [, s]) => m + s.length, 0) + 1, 0)

export const createCodeScreen = (renderer) => {
  const { ctx, texture } = canvasTexture(renderer)
  let typed = 45
  let blink = true

  const draw = () => {
    ctx.fillStyle = '#0e090a'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#1d1214'
    ctx.fillRect(0, 0, W, 74)
    ctx.fillStyle = '#0e090a'
    ctx.fillRect(60, 16, 280, 58)
    ctx.fillStyle = '#df7083'
    ctx.fillRect(60, 14, 280, 4)
    ctx.textBaseline = 'middle'
    ctx.font = `600 25px ${MONO}`
    ctx.fillStyle = '#ece6dd'
    ctx.fillText('Ibrahim.cs', 98, 47)
    ctx.fillStyle = '#8a7a78'
    ctx.fillText('Projet.cs', 384, 47)

    ctx.font = `600 31px ${MONO}`
    const cw = ctx.measureText('M').width
    const top = 118
    const lh = 42.5
    let left = Math.floor(typed)
    let cursor = [98, top]
    CODE.forEach((line, i) => {
      const y = top + i * lh
      ctx.fillStyle = left > 0 ? '#6d5c5b' : '#2e2222'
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
      ctx.fillStyle = '#df7083'
      ctx.fillRect(cursor[0] + 2, cursor[1] - 20, 15, 38)
    }
    ctx.fillStyle = '#6b1a2d'
    ctx.fillRect(0, H - 62, W, 62)
    ctx.fillStyle = '#ece6dd'
    ctx.font = `700 22px ${MONO}`
    ctx.fillText('main', 98, H - 36)
    ctx.fillText('0 erreur', 200, H - 36)
    ctx.textAlign = 'right'
    ctx.fillText('C#', W - 90, H - 36)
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
