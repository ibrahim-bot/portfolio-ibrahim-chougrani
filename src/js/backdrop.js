// Fond fixe de toute la page : couleurs des sections, bords incurvés
// et lignes de niveau qui ondulent lentement.
const VERT = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uDpr, uTime, uScroll; uniform int uCount;
uniform float uTop[5]; uniform vec3 uBg[5]; uniform vec4 uLine[5]; uniform float uBlob[5];
out vec4 o;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 view = uRes / uDpr;
  float s = max(view.x, 700.0);
  vec2 q = (px + vec2(0.0, uScroll * 0.35)) / s * 2.5;
  q += 0.35 * vec2(noise(q * 0.9 + uTime * 0.02), noise(q * 0.9 + 5.0 - uTime * 0.02));
  float h = noise(q + vec2(uTime * 0.015, 0.0)) * 0.78 + noise(q * 2.1 + 9.0) * 0.22;
  float v = h * 7.0;
  float w = fwidth(v);
  float d = abs(fract(v) - 0.5);
  float line = 1.0 - smoothstep(0.0, 1.0, (0.5 - d) / max(w, 1e-4) - 0.15);
  float blob = smoothstep(0.557, 0.563, h) - smoothstep(0.717, 0.723, h);

  vec3 col = uBg[0]; vec4 ln = uLine[0]; float bl = uBlob[0];
  float x = px.x / view.x - 0.5;
  for (int i = 1; i < uCount; i++) {
    float lift = clamp(uTop[i] / view.y, 0.0, 1.0);
    float edge = uTop[i] + lift * view.y * 0.14 * (4.0 * x * x) + lift * (1.0 - lift) * 30.0 * sin(x * 9.0 + uTime * 0.7);
    float m = smoothstep(edge - 0.75, edge + 0.75, px.y);
    col = mix(col, uBg[i], m); ln = mix(ln, uLine[i], m); bl = mix(bl, uBlob[i], m);
  }
  col = mix(col, ln.rgb, blob * bl);
  col = mix(col, ln.rgb, line * ln.a);
  o = vec4(col, 1.0);
}`

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const THEMES = {
  craie: { bg: '#f6f0ee', line: '#8a4a5c', a: 0.2 },
  cendre: { bg: '#cdbab9', line: '#6d2340', a: 0.26 },
  bordeaux: { bg: '#34091a', line: '#ff2e7e', a: 0.2 },
  noir: { bg: '#130409', line: '#ff2e7e', a: 0.1 },
  rose: { bg: '#ff2e7e', line: '#34091a', a: 0.16 },
}

export const initBackdrop = (canvas, { reduced }) => {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const compile = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()
  try {
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
  } catch (error) {
    console.warn('Fond WebGL indisponible', error)
    return null
  }
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  const names = ['uRes', 'uDpr', 'uTime', 'uScroll', 'uCount', 'uTop', 'uBg', 'uLine', 'uBlob']
  const loc = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)]))

  const items = [...document.querySelectorAll('[data-bg]')].map((el) => {
    const t = THEMES[el.dataset.bg]
    return { el, bg: rgb(t.bg), line: [...rgb(t.line), t.a], blob: 'blobs' in el.dataset ? 0.07 : 0 }
  })

  let dpr = 1
  const resize = () => {
    const w = window.innerWidth
    // clientHeight du canvas fixe = hauteur visible réelle, barre d'adresse comprise.
    const h = canvas.clientHeight || window.innerHeight
    dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2.6e6 / (w * h)))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
  }
  document.documentElement.classList.add('gl')
  resize()
  new ResizeObserver(resize).observe(canvas)
  // Si la carte graphique lâche, on retombe sur les aplats CSS.
  canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.remove('gl'))

  const top = new Float32Array(5)
  const bg = new Float32Array(15)
  const line = new Float32Array(20)
  const blob = new Float32Array(5)

  return (time) => {
    if (document.hidden) return
    const vh = canvas.height / dpr
    let n = 0
    for (const it of items) {
      const r = it.el.getBoundingClientRect()
      if (r.bottom < -2 || r.top > vh + 2 || n === 5) continue
      top[n] = r.top
      bg.set(it.bg, n * 3)
      line.set(it.line, n * 4)
      blob[n] = it.blob
      n++
    }
    if (!n) return
    gl.uniform2f(loc.uRes, canvas.width, canvas.height)
    gl.uniform1f(loc.uDpr, dpr)
    gl.uniform1f(loc.uTime, reduced ? 0 : time)
    gl.uniform1f(loc.uScroll, window.scrollY)
    gl.uniform1i(loc.uCount, n)
    gl.uniform1fv(loc.uTop, top)
    gl.uniform3fv(loc.uBg, bg)
    gl.uniform4fv(loc.uLine, line)
    gl.uniform1fv(loc.uBlob, blob)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
