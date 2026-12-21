// Simulation de fluide sur GPU (Navier-Stokes simplifié).
// La souris y injecte une "encre" ; cette encre sert ensuite de masque
// pour révéler une seconde image sous la première.
import * as THREE from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const mat = (frag, uniforms) =>
  new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: 'precision highp float;\nvarying vec2 vUv;\n' + frag,
    uniforms,
    depthTest: false,
    depthWrite: false,
  })

const target = (w, h) => {
  const make = () =>
    new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    })
  let a = make()
  let b = make()
  return {
    get read() { return a },
    get write() { return b },
    swap() { [a, b] = [b, a] },
    dispose() { a.dispose(); b.dispose() },
  }
}

export class Fluid {
  constructor(renderer, { aspect = 1, sim = 112, dye = 384, iterations = 12 } = {}) {
    this.renderer = renderer
    this.aspect = aspect
    this.iterations = iterations
    this.quad = new FullScreenQuad()
    this.queue = []
    this.fade = 0.62

    const simW = Math.round(sim * Math.max(1, aspect))
    const simH = Math.round(sim * Math.max(1, 1 / aspect))
    const dyeW = Math.round(dye * Math.max(1, aspect))
    const dyeH = Math.round(dye * Math.max(1, 1 / aspect))
    this.texel = new THREE.Vector2(1 / simW, 1 / simH)

    this.velocity = target(simW, simH)
    this.pressure = target(simW, simH)
    this.divergence = target(simW, simH)
    this.dye = target(dyeW, dyeH)

    this.splatMat = mat(
      /* glsl */ `
      uniform sampler2D uTarget; uniform vec2 uFrom, uTo; uniform vec3 uValue;
      uniform float uRadius, uAspect, uMax;
      // Distance à un segment : le trait reste continu même si la souris va vite.
      float seg(vec2 p, vec2 a, vec2 b) {
        vec2 pa = p - a, ba = b - a;
        float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
        return length(pa - ba * h);
      }
      void main() {
        vec2 k = vec2(uAspect, 1.0);
        float d = seg(vUv * k, uFrom * k, uTo * k);
        vec3 base = texture2D(uTarget, vUv).xyz;
        vec3 next = base + uValue * exp(-d * d / uRadius);
        gl_FragColor = vec4(uMax > 0.0 ? min(next, vec3(uMax)) : next, 1.0);
      }`,
      {
        uTarget: { value: null }, uFrom: { value: new THREE.Vector2() }, uTo: { value: new THREE.Vector2() },
        uValue: { value: new THREE.Vector3() }, uRadius: { value: 0.01 }, uAspect: { value: aspect }, uMax: { value: 0 },
      }
    )
    this.advectMat = mat(
      /* glsl */ `
      uniform sampler2D uVelocity, uSource; uniform float uDt, uDissipation; uniform vec2 uScale;
      void main() {
        vec2 p = vUv - uDt * texture2D(uVelocity, vUv).xy * uScale;
        gl_FragColor = texture2D(uSource, p) / (1.0 + uDissipation * uDt);
      }`,
      {
        uVelocity: { value: null }, uSource: { value: null }, uDt: { value: 0.016 },
        uDissipation: { value: 0 }, uScale: { value: new THREE.Vector2(1 / aspect, 1) },
      }
    )
    this.divMat = mat(
      /* glsl */ `
      uniform sampler2D uVelocity; uniform vec2 uTexel;
      void main() {
        float l = texture2D(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
        float r = texture2D(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
        float b = texture2D(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
        float t = texture2D(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
        gl_FragColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
      }`,
      { uVelocity: { value: null }, uTexel: { value: this.texel } }
    )
    this.pressMat = mat(
      /* glsl */ `
      uniform sampler2D uPressure, uDivergence; uniform vec2 uTexel;
      void main() {
        float l = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
        float r = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
        float b = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
        float t = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
        gl_FragColor = vec4((l + r + b + t - texture2D(uDivergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
      }`,
      { uPressure: { value: null }, uDivergence: { value: null }, uTexel: { value: this.texel } }
    )
    this.gradMat = mat(
      /* glsl */ `
      uniform sampler2D uPressure, uVelocity; uniform vec2 uTexel;
      void main() {
        float l = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
        float r = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
        float b = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
        float t = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
        vec2 v = texture2D(uVelocity, vUv).xy - 0.5 * vec2(r - l, t - b);
        gl_FragColor = vec4(v, 0.0, 1.0);
      }`,
      { uPressure: { value: null }, uVelocity: { value: null }, uTexel: { value: this.texel } }
    )
  }

  // Trace un trait d'encre entre deux points (coordonnées 0..1, origine en bas à gauche).
  stroke(x0, y0, x1, y1, { radius = 0.006, ink = 0.6, force = 9 } = {}) {
    this.queue.push({ x0, y0, x1, y1, radius, ink, force })
    if (this.queue.length > 8) this.queue.shift()
  }

  pass(material, out) {
    this.quad.material = material
    this.renderer.setRenderTarget(out)
    this.quad.render(this.renderer)
  }

  splat(buffer, s, value, radius, max) {
    const u = this.splatMat.uniforms
    u.uTarget.value = buffer.read.texture
    u.uFrom.value.set(s.x0, s.y0)
    u.uTo.value.set(s.x1, s.y1)
    u.uValue.value.set(...value)
    u.uRadius.value = radius
    u.uMax.value = max
    this.pass(this.splatMat, buffer.write)
    buffer.swap()
  }

  step(dt) {
    const previous = this.renderer.getRenderTarget()
    for (const s of this.queue) {
      const vx = (s.x1 - s.x0) * this.aspect * s.force
      const vy = (s.y1 - s.y0) * s.force
      this.splat(this.velocity, s, [vx, vy, 0], s.radius * 1.4, 0)
      this.splat(this.dye, s, [s.ink, 0, 0], s.radius, 1.25)
    }
    this.queue.length = 0

    const a = this.advectMat.uniforms
    a.uDt.value = dt
    a.uVelocity.value = this.velocity.read.texture
    a.uSource.value = this.velocity.read.texture
    a.uDissipation.value = 1.6
    this.pass(this.advectMat, this.velocity.write)
    this.velocity.swap()

    this.divMat.uniforms.uVelocity.value = this.velocity.read.texture
    this.pass(this.divMat, this.divergence.write)
    this.divergence.swap()

    const p = this.pressMat.uniforms
    p.uDivergence.value = this.divergence.read.texture
    for (let i = 0; i < this.iterations; i++) {
      p.uPressure.value = this.pressure.read.texture
      this.pass(this.pressMat, this.pressure.write)
      this.pressure.swap()
    }

    this.gradMat.uniforms.uPressure.value = this.pressure.read.texture
    this.gradMat.uniforms.uVelocity.value = this.velocity.read.texture
    this.pass(this.gradMat, this.velocity.write)
    this.velocity.swap()

    a.uVelocity.value = this.velocity.read.texture
    a.uSource.value = this.dye.read.texture
    a.uDissipation.value = this.fade
    this.pass(this.advectMat, this.dye.write)
    this.dye.swap()

    this.renderer.setRenderTarget(previous)
  }

  get mask() { return this.dye.read.texture }

  dispose() {
    for (const t of [this.velocity, this.pressure, this.divergence, this.dye]) t.dispose()
    for (const m of [this.splatMat, this.advectMat, this.divMat, this.pressMat, this.gradMat]) m.dispose()
    this.quad.dispose()
  }
}

// Matériau qui mélange deux images selon le masque liquide.
// straight = true quand les images ont un alpha non prémultiplié (photos PNG / WebP).
export const revealMaterial = ({ straight = false } = {}) =>
  mat(
    /* glsl */ `
    uniform sampler2D uFront, uBack, uMask;
    uniform float uTime, uAspect;
    uniform vec3 uEdge;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
    }
    vec4 pick(sampler2D t, vec2 uv) {
      vec4 c = texture2D(t, uv);
      ${straight ? 'c.rgb *= c.a;' : ''}
      return c;
    }
    void main() {
      vec2 q = vUv * vec2(uAspect, 1.0);
      float n = noise(q * 5.0 + uTime * 0.12) * 0.6 + noise(q * 11.0 - uTime * 0.1) * 0.4;
      float m = texture2D(uMask, vUv).x + (n - 0.5) * 0.34;
      float aa = fwidth(m) * 1.1 + 0.004;
      float mask = smoothstep(0.34 - aa, 0.34 + aa, m);
      // Fine réfraction au bord du liquide.
      float rim = smoothstep(0.34, 0.40, m) * (1.0 - smoothstep(0.40, 0.56, m));
      vec2 e = vec2(0.006 / uAspect, 0.006);
      vec2 slope = vec2(
        texture2D(uMask, vUv + vec2(e.x, 0.0)).x - texture2D(uMask, vUv - vec2(e.x, 0.0)).x,
        texture2D(uMask, vUv + vec2(0.0, e.y)).x - texture2D(uMask, vUv - vec2(0.0, e.y)).x
      );
      vec2 bend = slope / (1.0 + length(slope) * 4.0) * rim * 0.02;
      vec4 c = mix(pick(uFront, vUv), pick(uBack, vUv + bend), mask);
      c.rgb += uEdge * rim * 0.09 * c.a * mask;
      float a = c.a;
      gl_FragColor = vec4(clamp(a > 0.0 ? c.rgb / a : vec3(0.0), 0.0, 1.0), 1.0);
      #include <colorspace_fragment>
      gl_FragColor = vec4(gl_FragColor.rgb * a, a);
    }`,
    {
      uFront: { value: null }, uBack: { value: null }, uMask: { value: null },
      uTime: { value: 0 }, uAspect: { value: 1 }, uEdge: { value: new THREE.Color('#ff2e7e') },
    }
  )
