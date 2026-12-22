// Inspired by React Bits Snow Cap https://www.reactbits.dev/advent/22
// The sky supplies the snowfall. Only animate the ridge and dislodged snow here.
export function mountSnowCap(host, still) {
  const canvas = document.createElement('canvas')
  canvas.className = 'snow-cap'
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  host.append(canvas)
  const step = 3, top = 15, fall = 115
  let width, radius, frame, previous, ridge = [], pieces = []
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }

  function resize() {
    width = host.clientWidth
    radius = host.clientHeight / 2
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(width * scale)
    canvas.height = fall * scale
    ctx.setTransform(scale, 0, 0, scale, 0, top * scale)
    const old = ridge
    ridge = []
    for (let x = 3; x < width - 2; x += step) {
      const edge = Math.min(x, width - x)
      const dx = Math.max(0, radius - edge)
      const y = radius - Math.sqrt(radius ** 2 - dx ** 2) - 1
      const depth = Math.min(1, (edge - 2) / 18) *
        (8 + 1.6 * Math.sin(x / 18) + Math.sin(x / 6) + .45 * Math.sin(x * 2))
      const prior = old[Math.floor(x / width * old.length)]
      ridge.push({x, y, depth, amount: prior?.amount ?? (still ? 1 : .2), delay: prior?.delay ?? 0})
    }
    wake()
  }

  function draw(now) {
    frame = 0
    const dt = Math.min(.05, (now - (previous ?? now)) / 1000)
    previous = now
    ctx.clearRect(0, -top, width, fall)
    let growing = false
    for (const point of ridge) {
      point.delay = Math.max(0, point.delay - dt)
      if (!point.delay) point.amount = Math.min(1, point.amount + dt / 6)
      growing ||= point.amount < 1
    }
    const snow = ctx.createLinearGradient(0, -8, 0, 3)
    snow.addColorStop(0, '#fff')
    snow.addColorStop(.65, '#effaff')
    snow.addColorStop(1, '#98c4dc')
    ctx.fillStyle = snow
    ctx.beginPath()
    for (const p of ridge) ctx.lineTo(p.x, p.y - p.depth * p.amount)
    for (let i = ridge.length - 1; i >= 0; i--) {
      const p = ridge[i]
      ctx.lineTo(p.x, p.y + p.amount * 3)
    }
    ctx.fill()
    ctx.fillStyle = '#fff'
    for (const p of pieces) {
      p.x += p.vx * dt
      p.vy += 520 * dt
      p.y += p.vy * dt
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, p.y) / 90)
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    pieces = pieces.filter(p => p.y < 90)
    if (growing || pieces.length) wake()
  }

  function brush(event) {
    if (still) return
    const x = event.clientX - canvas.getBoundingClientRect().left
    for (const p of ridge) {
      const distance = Math.abs(p.x - x)
      if (distance >= 36) continue
      const next = Math.min(p.amount, Math.max(0, (distance - 18) / 18))
      if (p.amount - next > .12) {
        pieces.push({x: p.x, y: p.y - p.depth * p.amount, size: 1 + Math.random() * 2.5,
          vx: (p.x - x) * 2 + Math.random() * 60 - 30, vy: -Math.random() * 75})
      }
      p.amount = next
      p.delay = 1
    }
    wake()
  }

  // Cancel the synthetic tap before it can focus search or activate Near me.
  // Leave ordinary taps, text editing and vertical scrolling to the browser.
  let start, swiped
  function begin(event) {
    swiped = false
    start = event.touches.length === 1 && !still &&
      !(event.target.matches('input') && event.target === document.activeElement)
      ? event.touches[0] : null
  }
  function track(event) {
    const end = event.changedTouches[0]
    if (start && end && start.identifier === end.identifier &&
        Math.abs(end.clientX - start.clientX) >= 8) swiped = true
  }
  function finish(event) {
    track(event)
    if (swiped && event.cancelable) {
      event.preventDefault()
    }
    start = null
  }
  host.addEventListener('touchstart', begin, {passive: true})
  host.addEventListener('touchmove', track, {passive: true})
  host.addEventListener('touchend', finish, {passive: false})

  const observer = new ResizeObserver(resize)
  observer.observe(host)
  const events = ['pointerenter', 'pointermove', 'pointerdown']
  for (const name of events) host.addEventListener(name, brush, {passive: true})
  return () => {
    host.removeEventListener('touchstart', begin)
    host.removeEventListener('touchmove', track)
    host.removeEventListener('touchend', finish)
    observer.disconnect()
    cancelAnimationFrame(frame)
    for (const name of events) host.removeEventListener(name, brush)
    canvas.remove()
  }
}
