// The tidal turbine chart: a slider through the tide, from six hours before
// high water to six after. The streams are schematic and rectilinear: they
// run with the flood after high water and the ebb before it, strongest three
// hours either side and slack at high water and at ±6. Each tidal diamond
// gets an arrow (feathered for the flood, plain for the ebb) whose length
// follows the rate, and the rotor in the inset plan turns with the stream.

type TcStream = { x: number; y: number; bearing: number }

function setupTideChart(world: HTMLElement) {
  const canvas = world.querySelector<HTMLCanvasElement>(".tc-streams")
  const range = world.querySelector<HTMLInputElement>(".tc-range")
  const readout = world.querySelector<HTMLElement>(".tc-hw")
  const play = world.querySelector<HTMLButtonElement>(".tc-play")
  const rotor = world.querySelector<HTMLElement>(".tc-rotor")
  if (!canvas || !range) return
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const streams: TcStream[] = JSON.parse(canvas.dataset.streams ?? "[]")
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const W = canvas.width
  const ink = "#1e1e1e"
  const magenta = "#b0228c"

  const rate = (t: number) => Math.sin((Math.PI * t) / 6)

  const arrow = (x: number, y: number, bearing: number, len: number, flood: boolean) => {
    const a = (bearing * Math.PI) / 180
    const dx = Math.sin(a)
    const dy = -Math.cos(a)
    const x0 = x - (dx * len) / 2
    const y0 = y - (dy * len) / 2
    const x1 = x + (dx * len) / 2
    const y1 = y + (dy * len) / 2
    ctx.strokeStyle = ink
    ctx.fillStyle = ink
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(x1, y1)
    ctx.stroke()
    const h = 7
    const px = -dy
    const py = dx
    ctx.beginPath()
    ctx.moveTo(x1 + dx * 2, y1 + dy * 2)
    ctx.lineTo(x1 - dx * h + px * h * 0.55, y1 - dy * h + py * h * 0.55)
    ctx.lineTo(x1 - dx * h - px * h * 0.55, y1 - dy * h - py * h * 0.55)
    ctx.closePath()
    ctx.fill()
    if (flood) {
      // feathers on the tail
      for (const k of [0, 4]) {
        const fx = x0 + dx * k
        const fy = y0 + dy * k
        ctx.beginPath()
        ctx.moveTo(fx, fy)
        ctx.lineTo(fx - dx * 5 + px * 5, fy - dy * 5 + py * 5)
        ctx.stroke()
      }
    }
  }

  const diamond = (x: number, y: number, letter: string) => {
    const r = 9
    ctx.strokeStyle = magenta
    ctx.lineWidth = 1.6
    ctx.fillStyle = "rgba(253, 252, 246, 0.9)"
    ctx.beginPath()
    ctx.moveTo(x, y - r)
    ctx.lineTo(x + r, y)
    ctx.lineTo(x, y + r)
    ctx.lineTo(x - r, y)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = magenta
    ctx.font = "bold 10px 'Times New Roman', 'Liberation Serif', serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(letter, x, y + 0.5)
  }

  let t = Number(range.value)
  const draw = () => {
    ctx.clearRect(0, 0, W, W)
    const v = rate(t)
    streams.forEach((s, i) => {
      const x = s.x * W
      const y = s.y * W
      const flood = v >= 0
      if (Math.abs(v) > 0.06) {
        const len = 10 + 22 * Math.abs(v)
        // the arrow sits just off the diamond, down-stream
        const a = ((flood ? s.bearing : s.bearing + 180) * Math.PI) / 180
        arrow(x + Math.sin(a) * (len / 2 + 11), y - Math.cos(a) * (len / 2 + 11), flood ? s.bearing : s.bearing + 180, len, flood)
      }
      diamond(x, y, String.fromCharCode(65 + i))
    })
    if (readout) {
      const tq = Math.round(t * 4) / 4
      const hw = tq === 0 ? "HW" : `HW ${tq > 0 ? "+" : "−"}${Math.abs(tq)}`
      const state = Math.abs(v) <= 0.06 ? "slack" : v > 0 ? "flood" : "ebb"
      readout.textContent = `${hw}, ${state}`
    }
  }

  // ---- rotor and play loop
  let angle = 0
  let playing = false
  let last = performance.now()
  let raf = 0
  const tick = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (playing) {
      t += dt * 1.2
      if (t > 6) t = -6
      range.value = String(Math.round(t * 4) / 4)
      draw()
    }
    if (rotor && !still) {
      angle = (angle + dt * 220 * Math.abs(rate(t))) % 360
      rotor.style.transform = `rotate(${angle}deg)`
    }
    raf = requestAnimationFrame(tick)
  }
  const onInput = () => {
    t = Number(range.value)
    draw()
  }
  const toggle = () => {
    playing = !playing
    play?.setAttribute("aria-pressed", String(playing))
    if (play) play.textContent = playing ? "Pause" : "Play"
  }
  const onVis = () => {
    cancelAnimationFrame(raf)
    if (!document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }

  draw()
  range.addEventListener("input", onInput)
  play?.addEventListener("click", toggle)
  document.addEventListener("visibilitychange", onVis)
  if (!still || playing) raf = requestAnimationFrame(tick)
  if (still && play) play.hidden = true
  window.addCleanup(() => {
    cancelAnimationFrame(raf)
    range.removeEventListener("input", onInput)
    play?.removeEventListener("click", toggle)
    document.removeEventListener("visibilitychange", onVis)
  })
}

document.addEventListener("nav", () => {
  const world = document.querySelector<HTMLElement>(".jb-world.tc")
  if (world) setupTideChart(world)
})
