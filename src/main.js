import '@fontsource-variable/mona-sans/wdth.css'
import '@fontsource/gloock/latin.css'
import '@fontsource/gloock/latin-ext.css'
import 'lenis/dist/lenis.css'
import './styles/main.css'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { CustomEase } from 'gsap/CustomEase'
import Lenis from 'lenis'

import { initBackdrop } from './js/backdrop.js'
import { initTiles } from './js/tiles.js'
import { initMenu } from './js/menu.js'
import { TOOLS } from './js/tools.js'
import { signatureSVG, CODE_PATH, CODE_VIEWBOX } from './js/signature.js'

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, CustomEase)
CustomEase.create('site', '0.65,0.05,0,1')
ScrollTrigger.config({ ignoreMobileResize: true })

const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
const root = document.documentElement
const reduced = root.classList.contains('calm')
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/* ------------------------------------------------ Contenus générés */
for (const el of $$('[data-signature]')) el.innerHTML = signatureSVG('', el.dataset.signature)
$('[data-code]').innerHTML = `<svg viewBox="${CODE_VIEWBOX}" fill="none"><path d="${CODE_PATH}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const toolRow = $('.tools-row')
for (let copy = 0; copy < 3; copy++)
  for (const { name, path } of TOOLS)
    toolRow.insertAdjacentHTML(
      'beforeend',
      `<li${copy ? ' aria-hidden="true"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${path}"/></svg>${name}</li>`
    )
$$('.fan-wheel img').forEach((img, i) => img.style.setProperty('--i', i))

/* ---------------------------------------------------- Défilement doux */
const lenis = reduced ? null : new Lenis({ lerp: 0.11, autoRaf: false })
const go = (hash) => {
  const target = hash === '#accueil' ? null : $(hash)
  if (lenis) lenis.scrollTo(target ?? 0, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else if (target) target.scrollIntoView()
  else window.scrollTo(0, 0)
  if (target) {
    target.tabIndex = -1
    target.style.outline = 'none'
    target.focus({ preventScroll: true })
  }
  history.replaceState(null, '', target ? hash : location.pathname)
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]')
  if (!a || a.classList.contains('skip')) return
  e.preventDefault()
  go(a.hash)
})
lenis?.on('scroll', ScrollTrigger.update)

/* ------------------------------------------------- Boucle principale */
const drawBackdrop = initBackdrop($('.backdrop'), { reduced })
const nav = $('.nav')
const toned = $$('main > section, .end-panel')
let lastY = 0
const updateNav = () => {
  const y = window.scrollY
  const under = toned.findLast((s) => s.getBoundingClientRect().top <= 44)
  nav.classList.toggle('on-dark', root.classList.contains('menu-open') || !!under?.closest('[data-tone="dark"]'))
  // Le nom s'efface en descendant et revient en remontant.
  if (Math.abs(y - lastY) > 6) {
    nav.classList.toggle('tucked', y > lastY && y > innerHeight * 0.5)
    lastY = y
  }
}
gsap.ticker.add((time) => {
  lenis?.raf(time * 1000)
  updateNav()
  drawBackdrop?.(time)
})
gsap.ticker.lagSmoothing(0)

/* --------------------------------------------------------------- Menu */
initMenu({
  reduced,
  go,
  lock: () => {
    lenis?.stop()
    document.body.style.overflow = 'hidden'
  },
  unlock: () => {
    lenis?.start()
    document.body.style.overflow = ''
  },
})

/* ------------------------------------------- Choix : animations oui / non */
const setMotion = (value) => {
  try { localStorage.setItem('animations', value) } catch { /* stockage bloqué */ }
  location.reload()
}
$('[data-motion]').addEventListener('click', () => setMotion('oui'))
const motionToggle = $('[data-motion-toggle]')
motionToggle.textContent = reduced ? 'Activer les animations' : 'Réduire les animations'
motionToggle.addEventListener('click', () => setMotion(reduced ? 'oui' : 'non'))

/* ------------------------------------------------------- Copier l'e-mail */
$('[data-copy]').addEventListener('click', async (e) => {
  const button = e.currentTarget
  const state = $('b', button)
  try {
    await navigator.clipboard.writeText(button.dataset.copy)
    state.textContent = 'Copié'
  } catch {
    // Presse-papiers refusé : on sélectionne l'adresse pour un copier manuel.
    getSelection().selectAllChildren($('span', button))
    state.textContent = 'Ctrl + C'
  }
  setTimeout(() => { state.textContent = 'Copier' }, 2200)
})

/* ------------------------------------------------------ Apparition du texte */
const maskUp = (el) => {
  const inner = document.createElement('span')
  inner.className = 'rise'
  inner.append(...el.childNodes)
  el.append(inner)
  el.classList.add('mask')
  return inner
}

const animate = () => {
  if (reduced) return
  const mm = gsap.matchMedia()

  mm.add('all', () => {
    for (const h of $$('main h2:not(.sr), .end h2')) {
      const parts = $$(':scope > span', h).map(maskUp)
      gsap.from(parts, {
        yPercent: 115, rotate: 3, transformOrigin: '0 100%', duration: 1.1, stagger: 0.1, ease: 'site',
        scrollTrigger: { trigger: h, start: 'top 88%' },
      })
    }
    SplitText.create('[data-split]', {
      type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 110, duration: 1.1, stagger: 0.09, ease: 'site',
          scrollTrigger: { trigger: self.elements[0], start: 'top 78%' },
        }),
    })

    // Philosophie : deux lignes qui se croisent, puis la signature
    gsap
      .timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.idea', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } })
      .fromTo('.idea-row[data-row="-1"]', { xPercent: -2 }, { xPercent: -42, duration: 1 }, 0)
      .fromTo('.idea-row[data-row="1"]', { xPercent: -38 }, { xPercent: -4, duration: 1 }, 0)
      .fromTo('.idea-photo', { scale: 0.62 }, { scale: 1, duration: 0.6, ease: 'power2.out' }, 0.15)
      .fromTo('.idea-photo img', { scale: 1.2 }, { scale: 1, duration: 0.85 }, 0.15)
      .fromTo('.idea-sign path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.42, ease: 'power1.inOut' }, 0.42)

    // Projets et services
    gsap.fromTo('.feature-media', { clipPath: 'inset(14% 10% round 24px)' }, { clipPath: 'inset(0% 0% round 6px)', ease: 'none', scrollTrigger: { trigger: '.feature', start: 'top 90%', end: 'top 25%', scrub: true } })
    gsap.fromTo('.feature-media img', { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.feature', start: 'top 90%', end: 'bottom 60%', scrub: true } })
    gsap.from('.service', { y: 70, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.service-list', start: 'top 82%' } })

    // Outils, éventail, signature de fin
    gsap.fromTo('.tools-sign path', { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none', scrollTrigger: { trigger: '.tools', start: 'top 70%', end: 'top 5%', scrub: 0.8 } })
    gsap.fromTo('.tools-row', { xPercent: -4 }, { xPercent: -36, ease: 'none', scrollTrigger: { trigger: '.tools', start: 'top bottom', end: 'bottom top', scrub: 0.5 } })
    gsap.fromTo('.fan-wheel', { rotate: 26 }, { rotate: -20, ease: 'none', scrollTrigger: { trigger: '.online', start: 'top bottom', end: 'bottom top', scrub: 0.7 } })
    gsap.fromTo('.end-sign path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: '.end-panel', start: 'top 72%' } })
  })

  // Grand écran : parcours horizontal, colonnes décalées, duo code / hors code
  mm.add('(min-width: 900px)', () => {
    root.classList.add('ready')
    const section = $('.path')
    const track = $('.path-track')
    let travel = 0
    const measure = () => {
      travel = Math.max(0, track.scrollWidth - innerWidth)
      section.style.setProperty('--travel', `${travel}px`)
    }
    measure()
    ScrollTrigger.addEventListener('refreshInit', measure)
    const slide = { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true }
    gsap.to(track, { x: () => -travel, ease: 'none', scrollTrigger: slide })
    for (const el of $$('[data-drift]', track)) {
      const d = Number(el.dataset.drift)
      gsap.fromTo(el, { x: () => d * -innerWidth }, { x: () => d * innerWidth, ease: 'none', scrollTrigger: { ...slide } })
    }
    // Navigation au clavier : on amène l'élément ciblé dans l'écran.
    const focus = (e) => {
      const r = e.target.getBoundingClientRect()
      if (r.left < 0 || r.right > innerWidth) lenis.scrollTo(window.scrollY + r.left - innerWidth / 2, { immediate: true })
    }
    track.addEventListener('focusin', focus)

    const sides = { trigger: '.sides', start: 'top bottom', end: 'top top', scrub: 0.5 }
    gsap.fromTo('.side-code > img', { xPercent: -60, rotate: -9 }, { xPercent: 0, rotate: 0, ease: 'power1.out', scrollTrigger: sides })
    gsap.fromTo('.side-life > img', { xPercent: 60 }, { xPercent: 0, ease: 'power1.out', scrollTrigger: { ...sides } })
    for (const col of $$('.grid-col')) {
      const s = Number(col.dataset.speed)
      gsap.fromTo(col, { yPercent: s }, { yPercent: -s, ease: 'none', scrollTrigger: { trigger: '.grid', start: 'top bottom', end: 'bottom top', scrub: true } })
    }
    return () => {
      root.classList.remove('ready')
      ScrollTrigger.removeEventListener('refreshInit', measure)
      track.removeEventListener('focusin', focus)
    }
  })

  // Petit écran : apparitions simples
  mm.add('(max-width: 899px)', () => {
    for (const el of $$('.stop, .path-photo, .tile, .side > img'))
      gsap.from(el, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } })
    for (const el of $$('.side')) ScrollTrigger.create({ trigger: el, start: 'top 45%', onEnter: () => el.classList.add('drawn') })
  })
}

/* ------------------------------------------------------------- Démarrage */
const hasGL = !!drawBackdrop
const hero = $('.hero')

const startHero = async () => {
  if (!hasGL) return
  try {
    const { initHero } = await import('./js/hero.js')
    const stage = await initHero({ host: $('.hero-stage'), canvas: $('.hero-stage canvas'), reduced })
    hero.classList.add('live')
    if (!reduced) ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onUpdate: (s) => stage.setScroll(s.progress) })
  } catch (error) {
    // L'image fixe de l'ordinateur reste affichée.
    console.warn('Héros 3D indisponible', error)
  }
}

const startPortrait = () => {
  if (!hasGL) return
  const host = $('.end-portrait')
  const io = new IntersectionObserver(
    async ([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      try {
        const { initPortrait } = await import('./js/hero.js')
        await initPortrait({ host, canvas: $('canvas', host), frontSrc: './img/avatar.webp', backSrc: './img/avatar-ordi.webp', reduced })
        host.classList.add('live')
      } catch (error) {
        console.warn('Portrait interactif indisponible', error)
      }
    },
    { rootMargin: '600px' }
  )
  io.observe(host)
}

const intro = async (heroReady) => {
  const loader = $('.loader')
  if (reduced) return loader.classList.add('done')
  const title = $$('h1 > span').map(maskUp)
  let seen = false
  try {
    seen = sessionStorage.getItem('vu') === '1'
    sessionStorage.setItem('vu', '1')
  } catch { /* stockage bloqué : on joue l'intro normale */ }
  loader.style.animation = 'none'
  gsap.set(title, { yPercent: 115 })
  const draw = gsap.fromTo('.loader-sign path', { drawSVG: '0%' }, { drawSVG: '100%', duration: seen ? 0.5 : 1.15, ease: 'power2.inOut' })
  await Promise.all([draw, Promise.race([heroReady, wait(3500)])])
  gsap.to(loader, { yPercent: -101, duration: 1, ease: 'site', onComplete: () => loader.classList.add('done') })
  gsap.to(title, { yPercent: 0, duration: 1.1, stagger: 0.1, delay: 0.45, ease: 'site' })
  gsap.from('.hero-card', { opacity: 0, x: 30, duration: 0.9, delay: 0.85, ease: 'power3.out' })
}

const boot = async () => {
  await Promise.race([document.fonts.ready, wait(1500)])
  intro(startHero())
  animate()
  initTiles({ reduced })
  startPortrait()
  ScrollTrigger.refresh()
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1))
  if (target) setTimeout(() => (lenis ? lenis.scrollTo(target, { immediate: true }) : target.scrollIntoView()), 60)
}
boot()
