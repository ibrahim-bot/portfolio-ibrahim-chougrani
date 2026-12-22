// Menu plein écran (tablette et mobile).
import gsap from 'gsap'

export const initMenu = ({ reduced, lock, unlock, go }) => {
  const root = document.documentElement
  const menu = document.getElementById('menu')
  const burger = document.querySelector('.burger')
  const label = burger.querySelector('.burger-label')
  const outside = ['main', 'footer', '.nav-name', '.nav-actions .btn'].map((s) => document.querySelector(s))
  const links = [...menu.querySelectorAll('.menu-links a')]
  const d = reduced ? 0 : 1
  let open = false

  const toggle = (next, target) => {
    if (next === open) return
    open = next
    root.classList.toggle('menu-open', open)
    burger.setAttribute('aria-expanded', String(open))
    label.textContent = open ? 'Fermer le menu' : 'Ouvrir le menu'
    for (const el of outside) el.inert = open
    gsap.killTweensOf([menu, ...links])
    if (open) {
      menu.hidden = false
      lock()
      gsap.fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6 * d, ease: 'site' })
      gsap.fromTo(links, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 * d, stagger: 0.035 * d, delay: 0.18 * d, ease: 'power3.out' })
      return
    }
    unlock()
    if (target) go(target)
    else burger.focus({ preventScroll: true })
    gsap.to(menu, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.45 * d, ease: 'site', onComplete: () => { menu.hidden = true } })
  }

  burger.addEventListener('click', () => toggle(!open))
  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]')
    if (!a) return
    e.preventDefault()
    e.stopPropagation()
    toggle(false, a.hash)
  })
  // Le bouton du menu disparaît sur grand écran : on ferme pour ne pas rester bloqué.
  matchMedia('(min-width: 1100px)').addEventListener('change', (e) => e.matches && toggle(false))
  document.addEventListener('keydown', (e) => {
    if (!open) return
    if (e.key === 'Escape') return toggle(false)
    if (e.key !== 'Tab') return
    // Le focus tourne entre le bouton et les liens du menu.
    const stops = [burger, ...menu.querySelectorAll('a')]
    const i = stops.indexOf(document.activeElement)
    const step = e.shiftKey ? -1 : 1
    e.preventDefault()
    stops[(Math.max(i, 0) + step + stops.length) % stops.length].focus()
  })
}
