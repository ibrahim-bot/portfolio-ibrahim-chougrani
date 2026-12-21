import gsap from 'gsap'

export const initMenu = ({ reduced, lock, unlock, go }) => {
  const root = document.documentElement
  const menu = document.getElementById('menu')
  const burger = document.querySelector('.burger')
  const label = burger.querySelector('.burger-label')
  const outside = ['main', 'footer', '.nav-name', '.nav-actions .btn'].map((s) => document.querySelector(s))
  const links = [...menu.querySelectorAll('.menu-links a')]
  const tiles = [...menu.querySelectorAll('.menu-tiles img')]
  let open = false

  const light = (i) => tiles.forEach((t, k) => t.classList.toggle('on', k === i))
  for (const a of links) {
    const on = () => light(Number(a.dataset.tile))
    a.addEventListener('pointerenter', on)
    a.addEventListener('focus', on)
  }

  const toggle = (next, target) => {
    if (next === open) return
    open = next
    root.classList.toggle('menu-open', open)
    burger.setAttribute('aria-expanded', String(open))
    label.textContent = open ? 'Fermer le menu' : 'Ouvrir le menu'
    for (const el of outside) el.inert = open
    gsap.killTweensOf([menu, ...links, ...tiles])
    const d = reduced ? 0 : 1
    if (open) {
      menu.hidden = false
      light(0)
      lock()
      gsap.fromTo(menu, { clipPath: 'ellipse(120% 0% at 50% 0%)' }, { clipPath: 'ellipse(120% 130% at 50% 0%)', duration: 0.9 * d, ease: 'site' })
      gsap.fromTo(links, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7 * d, stagger: 0.05 * d, delay: 0.25 * d, ease: 'power3.out' })
      gsap.fromTo(tiles, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 * d, stagger: 0.06 * d, delay: 0.2 * d, ease: 'power3.out' })
      return
    }
    unlock()
    if (target) go(target)
    else burger.focus({ preventScroll: true })
    gsap.to(menu, {
      clipPath: 'ellipse(120% 0% at 50% 0%)',
      duration: 0.7 * d,
      ease: 'site',
      onComplete: () => { menu.hidden = true },
    })
  }

  burger.addEventListener('click', () => toggle(!open))
  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]')
    if (!a) return
    e.preventDefault()
    e.stopPropagation()
    toggle(false, a.hash)
  })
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
