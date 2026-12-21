// Petites scènes dessinées en direct dans la grille de projets.
const ROSE = '#ff2e7e'

// --- Cub3D : lancer de rayons sur la vraie carte du dépôt 42-Cub3d (map/new_map.cub)
const MAP = [
  '        1111111111111111111111111',
  '        1000000000110000000000001',
  '        1011000001110000002000001',
  '        1001000000000000000000001',
  '111111111011000001110000000000001',
  '100000000011000001110111111111111',
  '11110111111111011100000010001',
  '11110111111111011101010010001',
  '11000000110101011100000010001',
  '10002000000000001100000010001',
  '10000000000000001101010010001',
  '11000001110101011111011110N0111',
  '11110111 1110101 101111010001',
  '11111111 1111111 111111111111',
]
const wall = (x, y) => {
  const c = MAP[Math.floor(y)]?.[Math.floor(x)]
  return c === undefined || c === '1' || c === ' '
}
const cast = (px, py, a) => {
  const dx = Math.cos(a)
  const dy = Math.sin(a)
  let mx = Math.floor(px)
  let my = Math.floor(py)
  const ddx = Math.abs(1 / (dx || 1e-6))
  const ddy = Math.abs(1 / (dy || 1e-6))
  let sx = (dx < 0 ? px - mx : mx + 1 - px) * ddx
  let sy = (dy < 0 ? py - my : my + 1 - py) * ddy
  let side = 0
  for (let i = 0; i < 48; i++) {
    if (sx < sy) {
      sx += ddx
      mx += dx < 0 ? -1 : 1
      side = 0
    } else {
      sy += ddy
      my += dy < 0 ? -1 : 1
      side = 1
    }
    if (wall(mx, my)) break
  }
  const dist = side ? sy - ddy : sx - ddx
  const hit = side ? px + dist * dx : py + dist * dy
  return { dist, side, u: hit - Math.floor(hit) }
}
const cub3d = (canvas) => {
  const W = (canvas.width = 200)
  const H = (canvas.height = 150)
  canvas.style.imageRendering = 'pixelated'
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(W, H)
  const me = { x: 12.5, y: 3.5, a: 0.1, turn: 0 }
  return (dt) => {
    const ahead = cast(me.x, me.y, me.a).dist
    const l = cast(me.x, me.y, me.a - 0.7).dist
    const r = cast(me.x, me.y, me.a + 0.7).dist
    // Promenade automatique : on tourne vers le côté le plus dégagé.
    if (ahead < 1.7 && !me.turn) me.turn = l > r ? -1 : 1
    if (ahead > 2.6) me.turn = 0
    me.a += (me.turn ? me.turn * 1.5 : Math.max(-0.5, Math.min(0.5, (r - l) * 0.22))) * dt
    const speed = Math.min(1.5, Math.max(0, ahead - 0.7)) * dt
    const nx = me.x + Math.cos(me.a) * speed
    const ny = me.y + Math.sin(me.a) * speed
    if (!wall(nx + Math.sign(Math.cos(me.a)) * 0.2, me.y)) me.x = nx
    if (!wall(me.x, ny + Math.sign(Math.sin(me.a)) * 0.2)) me.y = ny

    for (let x = 0; x < W; x++) {
      const bend = Math.atan((x / W - 0.5) * 1.15)
      const ray = cast(me.x, me.y, me.a + bend)
      const dist = Math.max(0.05, ray.dist * Math.cos(bend))
      const size = H / dist
      const y0 = H / 2 - size / 2
      const fog = 1 / (1 + dist * dist * 0.05)
      for (let y = 0; y < H; y++) {
        const o = (y * W + x) * 4
        let c
        if (y < y0) c = [40, 10, 22]
        else if (y > y0 + size) {
          const f = (y - H / 2) / (H / 2)
          c = [70 * f + 20, 18 * f + 6, 38 * f + 12]
        } else {
          const v = (y - y0) / size
          const row = Math.floor(v * 8)
          const brick = (ray.u * 4 + (row % 2) * 0.5) % 1
          const joint = brick < 0.07 || (v * 8) % 1 < 0.12
          const base = ray.side ? [255, 46, 126] : [176, 24, 80]
          const k = (joint ? 0.35 : 1) * fog
          c = [base[0] * k + 20 * (1 - k), base[1] * k + 5 * (1 - k), base[2] * k + 10 * (1 - k)]
        }
        img.data[o] = c[0]
        img.data[o + 1] = c[1]
        img.data[o + 2] = c[2]
        img.data[o + 3] = 255
      }
    }
    ctx.putImageData(img, 0, 0)
  }
}

const hd = (canvas) => {
  canvas.width = 640
  canvas.height = 480
  return canvas.getContext('2d')
}

// --- Prospection : un plan de ville où des commerces apparaissent
const prospection = (canvas) => {
  const ctx = hd(canvas)
  let seed = 7
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const streets = Array.from({ length: 15 }, (_, i) => ({
    a: i % 2 ? 0.32 : -1.2,
    o: (Math.floor(i / 2) - 3.5) * 92 + rnd() * 36,
    w: rnd() > 0.7 ? 9 : 3,
  }))
  const pins = Array.from({ length: 11 }, () => ({ x: 60 + rnd() * 520, y: 60 + rnd() * 350 }))
  let t = 3
  return (dt) => {
    t = (t + dt * 0.75) % 9
    ctx.fillStyle = '#21070f'
    ctx.fillRect(0, 0, 640, 480)
    ctx.strokeStyle = '#4a1228'
    for (const s of streets) {
      ctx.save()
      ctx.translate(320, 240)
      ctx.rotate(s.a)
      ctx.lineWidth = s.w
      ctx.beginPath()
      ctx.moveTo(-500, s.o)
      ctx.lineTo(500, s.o)
      ctx.stroke()
      ctx.restore()
    }
    const radius = t * 72
    ctx.strokeStyle = ROSE
    ctx.globalAlpha = Math.max(0, 1 - t / 6)
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(320, 250, radius, 0, 7)
    ctx.stroke()
    ctx.globalAlpha = 1
    for (const p of pins) {
      const age = (radius - Math.hypot(p.x - 320, p.y - 250)) / 72
      if (age < 0) continue
      const k = Math.min(1, age * 3)
      const s = k * (2.2 - 1.2 * k) * Math.min(1, (9 - t) * 3)
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.scale(s, s)
      ctx.fillStyle = ROSE
      ctx.beginPath()
      ctx.arc(0, -26, 15, Math.PI * 0.85, Math.PI * 2.15)
      ctx.lineTo(0, 0)
      ctx.fill()
      ctx.fillStyle = '#21070f'
      ctx.beginPath()
      ctx.arc(0, -26, 5.5, 0, 7)
      ctx.fill()
      ctx.restore()
    }
    ctx.fillStyle = '#f6f0ee'
    ctx.beginPath()
    ctx.arc(320, 250, 7, 0, 7)
    ctx.fill()
  }
}

// --- Jeu vidéo : un relief en fil de fer
const terrain = (canvas) => {
  const ctx = hd(canvas)
  let t = 0
  const height = (x, z) =>
    (Math.sin(x * 0.55 + z * 0.2) + Math.sin(z * 0.42 - x * 0.3) * 1.2 + Math.sin(x * 1.3) * 0.35) * Math.min(1.6, Math.abs(x) * 0.28) * 0.75
  const project = (x, z, zz) => {
    const d = z + 1.2
    return [320 + (x * 330) / d, 205 + ((2.1 - height(x, zz)) * 250) / d]
  }
  return (dt) => {
    t += dt * 1.6
    const sky = ctx.createLinearGradient(0, 0, 0, 300)
    sky.addColorStop(0, '#21070f')
    sky.addColorStop(1, '#6d1238')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, 640, 480)
    ctx.fillStyle = ROSE
    ctx.beginPath()
    ctx.arc(320, 205, 84, 0, 7)
    ctx.fill()
    const shift = t % 1
    for (let r = 15; r >= 0; r--) {
      const z = r - shift + 0.4
      const zz = r + Math.floor(t)
      ctx.beginPath()
      for (let c = -13; c <= 13; c++) ctx.lineTo(...project(c, z, zz))
      ctx.lineTo(900, 600)
      ctx.lineTo(-260, 600)
      ctx.closePath()
      ctx.fillStyle = '#1b060d'
      ctx.fill()
      ctx.strokeStyle = `rgba(255,46,126,${Math.max(0.12, 1 - r / 14)})`
      ctx.lineWidth = Math.max(1, 3 - r * 0.2)
      ctx.stroke()
      if (r === 15) continue
      ctx.beginPath()
      for (let c = -13; c <= 13; c++) {
        ctx.moveTo(...project(c, z, zz))
        ctx.lineTo(...project(c, z + 1, zz + 1))
      }
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }
}

// --- IRC : un échange avec le serveur ("<" = envoyé, ">" = reçu)
const LINES = [
  ['<', 'NICK ibrahim'],
  ['<', 'USER ibrahim 0 * :Ibrahim'],
  ['>', ':ircserv 001 ibrahim :Bienvenue'],
  ['<', 'JOIN #lyon'],
  ['>', ':ibrahim JOIN #lyon'],
  ['<', 'PRIVMSG #lyon :Salut !'],
  ['>', 'PING :ircserv'],
  ['<', 'PONG :ircserv'],
]
const irc = (canvas) => {
  const ctx = hd(canvas)
  const total = LINES.reduce((n, [, s]) => n + s.length + 14, 0)
  let n = total * 0.6
  return (dt) => {
    n = (n + dt * 30) % (total + 90)
    ctx.fillStyle = '#21070f'
    ctx.fillRect(0, 0, 640, 480)
    ctx.font = '600 26px ui-monospace, "Cascadia Code", Consolas, monospace'
    let left = n
    LINES.forEach(([dir, text], i) => {
      if (left <= 0) return
      const sent = dir === '<'
      const y = 68 + i * 50
      ctx.fillStyle = sent ? ROSE : '#9d6476'
      ctx.fillText(sent ? '›' : '‹', 34, y)
      ctx.fillStyle = sent ? '#f6f0ee' : '#d3abb7'
      ctx.fillText(sent ? text.slice(0, left) : text, 66, y)
      left -= text.length + 14
    })
  }
}

const SCENES = { cub3d, prospection, terrain, irc }

export const initTiles = ({ reduced }) => {
  const live = new Map()
  const draws = new Map()
  let raf = 0
  let before = 0
  const tick = (now) => {
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    for (const draw of live.values()) draw(dt)
    raf = live.size ? requestAnimationFrame(tick) : 0
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) {
          live.delete(target)
          continue
        }
        if (!draws.has(target)) draws.set(target, SCENES[target.dataset.scene](target))
        draws.get(target)(0.016)
        if (!reduced) live.set(target, draws.get(target))
      }
      if (live.size && !raf) {
        before = performance.now()
        raf = requestAnimationFrame(tick)
      }
    },
    { rootMargin: '80px' }
  )
  document.querySelectorAll('canvas[data-scene]').forEach((c) => io.observe(c))
}
