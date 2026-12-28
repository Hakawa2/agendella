// Só o reflexo decorativo percorre a página. O botão continua na capa e
// o link continua no catálogo, inclusive ao voltar pelo teclado.
export function transfer(cover: HTMLElement, buttons: HTMLButtonElement[]) {
  const cards = new Map(
    Array.from(
      document.querySelectorAll<HTMLElement>('[data-treatment]'),
      (el) => [el.dataset.treatment, el] as const,
    ),
  )
  const pairings = buttons.flatMap((button) => {
    const target = cards.get(button.dataset.highlight)
    const icon = button.querySelector('svg')
    if (!target || !icon) return []
    const glint = document.createElement('div')
    glint.className = 'travellingGlass'
    glint.setAttribute('aria-hidden', 'true')
    glint.append(icon.cloneNode(true))
    cover.append(glint)
    return [{ button, target, glint }]
  })
  let frame = 0
  const comparator = document.querySelector('.focus-result')
  function update() {
    frame = 0
    const origin = cover.getBoundingClientRect()
    const progress = -origin.top
    const blocked = cover.dataset.paused === 'true' || progress <= 0
    const middle = comparator?.getBoundingClientRect()
    pairings.forEach(({ button, target, glint }) => {
      const dest = target.getBoundingClientRect()
      const finish = dest.top + progress - window.innerHeight * 0.58
      if (blocked || progress >= finish || finish <= 0) {
        glint.hidden = true
        return
      }
      const t = progress / finish
      const start = button.getBoundingClientRect()
      const x0 = start.right - 38,
        y0 = start.top + start.height / 2
      const x1 = dest.right + 32,
        y1 = dest.top + dest.height / 2
      const x = x0 + (x1 - x0) * Math.min(1, t * 3)
      const y = y0 + (y1 - y0) * t
      const opacity =
        middle && y > middle.top - 32 && y < middle.bottom + 32
          ? 0
          : Math.min(1, t * 5, (1 - t) * 6)
      glint.hidden = opacity <= 0
      glint.style.opacity = String(opacity)
      glint.style.transform =
        'translate3d(' +
        (x - origin.left - 20) +
        'px,' +
        (y - origin.top - 20) +
        'px,0) scale(' +
        (1 - 0.34 * t) +
        ')'
    })
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  const changes = new MutationObserver(schedule)
  changes.observe(cover, { attributes: true, attributeFilter: ['data-paused'] })
  schedule()
  return () => {
    changes.disconnect()
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    pairings.forEach(({ glint }) => glint.remove())
  }
}
