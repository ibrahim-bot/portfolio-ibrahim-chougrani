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
import { initMenu } from './js/menu.js'
import { initEtudes, initFiltres } from './js/realisations.js'
import { initParcours } from './js/parcours.js'
import { initTableau } from './js/tableau.js'
import { signatureSVG } from './js/signature.js'

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, CustomEase)
CustomEase.create('site', '0.65,0.05,0,1')
ScrollTrigger.config({ ignoreMobileResize: true })

const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
const root = document.documentElement
const reduced = root.classList.contains('calm')
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

for (const el of $$('[data-signature]')) el.innerHTML = signatureSVG('', el.dataset.signature)

/* ---------------------------------------------------- Défilement doux */
const lenis = reduced ? null : new Lenis({ lerp: 0.13, autoRaf: false })
let parcours = null
const defiler = (cible, options = { duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) }) => lenis?.scrollTo(cible, options)
// Une étape du parcours n'a pas de position verticale propre : c'est la section qui la donne.
const viser = (el) => (el && parcours?.position(el)) ?? el
const go = (hash) => {
  const target = hash === '#accueil' ? null : document.getElementById(hash.slice(1))
  if (lenis) defiler(viser(target) ?? 0)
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

const lock = () => {
  lenis?.stop()
  document.body.style.overflow = 'hidden'
}
const unlock = () => {
  lenis?.start()
  document.body.style.overflow = ''
}

/* ---------------------------------------------------------- Navigation */
const nav = $('.nav')
const reperes = $$('.nav-links a').map((a) => ({ a, cible: $(a.hash) }))
let lastY = -1
const updateNav = () => {
  const y = window.scrollY
  if (y === lastY) return
  nav.classList.toggle('posee', y > 24)
  // La barre s'efface en descendant et revient en remontant.
  if (Math.abs(y - lastY) > 3) nav.classList.toggle('cachee', y > lastY && y > innerHeight * 0.5)
  lastY = y
  const milieu = innerHeight * 0.45
  const ici = reperes.find(({ cible }) => {
    const r = cible.getBoundingClientRect()
    return r.top <= milieu && r.bottom > milieu
  })
  for (const { a } of reperes) {
    if (a === ici?.a) a.setAttribute('aria-current', 'true')
    else a.removeAttribute('aria-current')
  }
}

/* ------------------------------------------------- Boucle principale */
const drawBackdrop = initBackdrop($('.backdrop'), { reduced })
gsap.ticker.add((time) => {
  lenis?.raf(time * 1000)
  updateNav()
  drawBackdrop?.(time)
})
gsap.ticker.lagSmoothing(0)

initMenu({ reduced, go, lock, unlock })
initFiltres({ reduced, onChange: () => ScrollTrigger.refresh() })
initTableau($('[data-bord]'), { reduced })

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

/* --------------------------------------------------- Animations au scroll */
const animate = () => {
  if (reduced) return
  SplitText.create('[data-split]', {
    type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110, duration: 0.95, stagger: 0.07, ease: 'site',
        scrollTrigger: { trigger: self.elements[0], start: 'top 86%' },
      }),
  })
  // Les visuels s'ouvrent légèrement en entrant dans l'écran.
  for (const el of $$('.projet .media'))
    gsap.fromTo(el, { clipPath: 'inset(7% 5% round 10px)' }, { clipPath: 'inset(0% 0% round 10px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 60%', scrub: true } })
  // Les écrans et les téléphones n'avancent pas à la même vitesse.
  for (const [el, d] of [['.vue-herrera .ecran-dessus', 14], ['.vue-yuumiam .telephone:nth-of-type(2)', 6], ['.vue-yuumiam .telephone:nth-of-type(3)', 12], ['.vue-yuumiam .telephone:nth-of-type(4)', 18]])
    gsap.fromTo(el, { yPercent: d }, { yPercent: -d, ease: 'none', scrollTrigger: { trigger: $(el).parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.4 } })
  // Une action descend de l'interface à la base, puis remonte.
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.archi', start: 'top 72%', end: 'bottom 78%', scrub: 0.5 } })
    .from('.niveau-ecran .choisie i', { scaleX: 0, transformOrigin: '0 50%', duration: 0.4, stagger: 0.08 })
    .from('.trajet .aller', { scaleY: 0, transformOrigin: '50% 0', duration: 0.5, stagger: 0.8 }, 0.5)
    .from('.entite.choisie', { opacity: 0.25, duration: 0.3 }, 1.7)
    .from('.trajet .retour', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.5, stagger: -0.6 }, 2)
  gsap.fromTo('.end-sign path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.7, ease: 'power2.inOut', scrollTrigger: { trigger: '.end-scene', start: 'top 70%' } })
}

/* ------------------------------------------------------------- Démarrage */
const hasGL = !!drawBackdrop

const startHero = async () => {
  if (!hasGL) return
  const hero = $('.hero')
  try {
    const { initHero } = await import('./js/hero.js')
    const stage = await initHero({ host: $('.hero-stage'), canvas: $('.hero-stage canvas'), reduced })
    hero.classList.add('live')
    // Survoler un accès montre la face correspondante de l'ordinateur.
    for (const a of $$('[data-face]')) {
      const voir = () => stage.setFace(a.dataset.face)
      const laisser = () => stage.setFace(null)
      a.addEventListener('pointerenter', voir)
      a.addEventListener('focus', voir)
      a.addEventListener('pointerleave', laisser)
      a.addEventListener('blur', laisser)
    }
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

const boot = async () => {
  await Promise.race([document.fonts.ready, wait(1500)])
  startHero()
  parcours = initParcours({ reduced, defiler })
  animate()
  startPortrait()
  ScrollTrigger.refresh()
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1))
  if (target) setTimeout(() => (lenis ? defiler(viser(target), { immediate: true }) : target.scrollIntoView()), 60)
  initEtudes({ reduced, lock, unlock })
}
boot()
