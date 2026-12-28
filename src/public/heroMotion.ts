import type { Pose } from './jewel'

const periods = [8, 12, 7, 10, 14]
const clamp = (n: number) => Math.min(1, Math.max(0, n))
const ease = (n: number) => {
  const t = clamp(n)
  return t * t * (3 - 2 * t)
}

// Um destaque sai no topo e reaparece na base enquanto os demais sobem.
// As faixas usam a mesma altura, inclusive quando os nomes quebram linha.
export function motion(
  cover: HTMLElement,
  ready: (active: boolean) => void,
  cuts: number[],
) {
  const strip = cover.querySelector<HTMLElement>('.capsules')
  const wire = cover.querySelector<SVGPathElement>('.thread path')
  const layer = cover.querySelector<HTMLElement>('.glassLayer')
  if (!strip || !wire || !layer) return
  const buttons = Array.from(strip.querySelectorAll('button'))
  if (!buttons.length) return
  const controller = new AbortController()
  const options = { signal: controller.signal }
  let view: ReturnType<typeof import('./jewel').mount> | undefined
  let visible = false,
    loading = false,
    frame = 0,
    last = 0,
    clock = 0,
    shift = 0,
    step = 0,
    next = 6
  let lastVideo = 0,
    target = -1,
    pointer = -1,
    focus = -1,
    dirty = true,
    ended = false
  let measuredWidth = 0,
    measuredHeight = 0
  let base: Pose[] = []
  const n = buttons.length
  const accents = buttons.map(() => 0)
  const path = wire
  const host = layer
  function measure() {
    buttons.forEach((b) => b.style.removeProperty('transform'))
    const origin = host.getBoundingClientRect()
    measuredWidth = host.clientWidth
    measuredHeight = host.clientHeight
    base = buttons.map((b) => {
      const r = b.getBoundingClientRect(),
        icon = b.querySelector('svg')!.getBoundingClientRect()
      return {
        x: r.left + r.width / 2 - origin.left,
        y: r.top + r.height / 2 - origin.top,
        w: r.width,
        h: r.height,
        radius: icon.width * 0.46,
        iconX: icon.x + icon.width / 2 - r.left,
        accent: 0,
      }
    })
    view!.resize()
    dirty = false
  }
  function draw(now: number) {
    frame = 0
    if (!view || ended) return
    if (now - last < 1000 / 40) {
      schedule()
      return
    }
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
    last = now
    if (
      dirty ||
      measuredWidth !== host.clientWidth ||
      measuredHeight !== host.clientHeight
    )
      measure()
    const paused = cover.dataset.paused === 'true'
    if (paused && step) {
      if (step > 0.5) shift = (shift + 1) % n
      step = 0
      next = clock + 6
    }
    const locked = target >= 0 || !!cover.querySelector('dialog[open]')
    const video = cover.querySelector('video')
    const playback = video?.currentTime ?? 0
    const cut =
      playback < lastVideo || cuts.some((t) => lastVideo < t && t <= playback)
    lastVideo = playback
    if (!paused && !locked) {
      clock += dt
      if (n > 1 && !step && (playback > 0 ? cut : clock >= next)) step = 0.001
      if (step) {
        step += dt / 2.4
        if (step >= 1) {
          step = 0
          shift = (shift + 1) % n
          next = clock + 6
        }
      }
    }
    const travel = ease((step - 0.22) / 0.56)
    const poses = base.map((home, i) => {
      const slot = (i - shift + n) % n,
        from = base[slot]!,
        to = base[(slot + n - 1) % n]!
      const phase = (clock * 2 * Math.PI) / periods[i]! + i * 1.3
      const wrap = slot === 0 && step > 0
      const u = wrap ? Number(step >= 0.5) : travel
      const depth = wrap
        ? 1 - ease(step / 0.22) + ease((step - 0.78) / 0.22)
        : 1
      const scale = (0.988 + 0.012 * Math.cos(phase)) * depth
      const x =
        from.x +
        (to.x - from.x) * u +
        Math.sin(phase) * 8 +
        Math.sin(u * Math.PI) * 9
      const y = from.y + (to.y - from.y) * u + Math.cos(phase) * 5
      const accent =
        accents[i]! + (Number(target === i) - accents[i]!) * Math.min(1, dt * 9)
      return {
        x,
        y,
        w: home.w * scale,
        h: home.h * scale,
        radius: home.radius * scale,
        iconX: home.iconX * scale,
        accent,
      }
    })
    // Reject unsafe arrangements before painting. The portrait stays left of the stage.
    const safe = poses.every(
      (p, i) =>
        p.w < 1 ||
        (p.x - p.w / 2 >= 0 &&
          p.x + p.w / 2 <= host.clientWidth &&
          p.y - p.h / 2 >= 0 &&
          p.y + p.h / 2 <= host.clientHeight &&
          poses.every(
            (q, j) =>
              j === i || q.w < 1 || Math.abs(p.y - q.y) >= (p.h + q.h) / 2 + 12,
          )),
    )
    if (!safe) {
      stop()
      return
    }
    poses.forEach((p, i) => {
      const home = base[i]!,
        b = buttons[i]!
      accents[i] = p.accent
      b.style.transform =
        'translate3d(' +
        (p.x - home.x) +
        'px,' +
        (p.y - home.y) +
        'px,0) scale(' +
        p.w / home.w +
        ')'
    })
    const line = poses.filter((p) => p.w > 1).sort((a, b) => a.y - b.y)
    const first = line[0]!,
      end = line[line.length - 1]!
    let d =
      'M 0 ' +
      (first.y - 30) +
      ' Q ' +
      first.x +
      ' 0 ' +
      first.x +
      ' ' +
      first.y
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1]!,
        b = line[i]!,
        x = i % 2 ? host.clientWidth - 4 : 6
      d += ' C ' + x + ' ' + a.y + ' ' + x + ' ' + b.y + ' ' + b.x + ' ' + b.y
    }
    path.setAttribute(
      'd',
      d +
        ' Q ' +
        host.clientWidth +
        ' ' +
        host.clientHeight +
        ' 0 ' +
        (end.y + 22),
    )
    view.draw(poses, clock)
    cover.classList.add('lit')
    if (
      !paused &&
      (!locked ||
        accents.some((v, i) => Math.abs(v - Number(i === target)) > 0.003))
    )
      schedule()
  }
  function schedule() {
    if (!ended && view && visible && !document.hidden && !frame)
      frame = requestAnimationFrame(draw)
  }
  function lock() {
    target = focus >= 0 ? focus : pointer
    if (step && focus === shift) {
      step = 0
      next = clock + 6
    }
    schedule()
  }
  buttons.forEach((b, i) => {
    b.addEventListener(
      'focus',
      () => {
        focus = i
        lock()
      },
      options,
    )
    b.addEventListener(
      'blur',
      () => {
        focus = -1
        lock()
      },
      options,
    )
  })
  cover.addEventListener(
    'pointermove',
    (e) => {
      const hit = buttons.findIndex((b) => {
        const r = b.getBoundingClientRect()
        return (
          r.width > 1 &&
          e.clientX >= r.left - 6 &&
          e.clientX <= r.right + 6 &&
          e.clientY >= r.top - 6 &&
          e.clientY <= r.bottom + 6
        )
      })
      if (hit !== pointer) {
        pointer = hit
        lock()
      }
    },
    options,
  )
  cover.addEventListener(
    'pointerleave',
    () => {
      pointer = -1
      lock()
    },
    options,
  )
  const changes = new MutationObserver(() => {
    last = 0
    schedule()
  })
  changes.observe(cover, {
    attributes: true,
    attributeFilter: ['data-paused', 'open'],
    childList: true,
    subtree: true,
  })
  const size = new ResizeObserver(() => {
    dirty = true
    schedule()
  })
  size.observe(strip)
  size.observe(host)
  document.fonts.addEventListener(
    'loadingdone',
    () => {
      dirty = true
      schedule()
    },
    options,
  )
  function wake() {
    if (document.hidden || !visible) {
      cancelAnimationFrame(frame)
      frame = last = 0
      return
    }
    if (!loading && !view) {
      loading = true
      import('./jewel')
        .then(({ mount }) => {
          if (ended) return
          view = mount(host, buttons)
          view.canvas.addEventListener('webglcontextlost', stop, options)
          ready(true)
          schedule()
        })
        .catch(stop)
    }
    schedule()
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    wake()
  })
  observer.observe(cover)
  document.addEventListener('visibilitychange', wake, options)
  function stop() {
    if (ended) return
    ended = true
    cancelAnimationFrame(frame)
    controller.abort()
    observer.disconnect()
    changes.disconnect()
    size.disconnect()
    view?.dispose()
    cover.classList.remove('lit')
    buttons.forEach((b) => b.style.removeProperty('transform'))
    ready(false)
  }
  return stop
}
