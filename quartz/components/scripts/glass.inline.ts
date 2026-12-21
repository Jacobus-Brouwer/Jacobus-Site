// The live card faces (see glass.tsx): CurvHul's section and comb, redrawn as
// the bilge's curvature moves; the SearXFOIL box typing its question; and
// BoatDB's selection stepping down the figures. Each moves only while its
// face is the one showing, and holds still for reduced motion.

type GlPt = { s: number; k: number }
const GL_GIRTH = 2.0
const GL_GREEN = "#8be0a8"
const GL_GREEN_DIM = "#3f8f5c"

const glStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

function glShowing(el: HTMLElement) {
  if (document.hidden || el.offsetWidth < 2) return false
  const face = el.closest(".jb-face")
  return !face || face.classList.contains("is-active")
}

// The same chain of curvature as the CurvHul page: kappa piecewise linear
// along the girth, integrated once for the angle and again for the shape.
function glKappa(pts: GlPt[], s: number) {
  for (let i = 1; i < pts.length; i++) {
    if (s <= pts[i].s) {
      const a = pts[i - 1]
      const b = pts[i]
      const t = b.s === a.s ? 0 : (s - a.s) / (b.s - a.s)
      return a.k + t * (b.k - a.k)
    }
  }
  return pts[pts.length - 1].k
}

function glSolve(pts: GlPt[], n = 240) {
  const k: number[] = []
  const phi: number[] = []
  const x: number[] = []
  const y: number[] = []
  const ds = GL_GIRTH / n
  let ph = 0
  let X = 0
  let Y = 0
  for (let i = 0; i <= n; i++) {
    const ki = glKappa(pts, i * ds)
    if (i > 0) {
      const next = ph + ((k[i - 1] + ki) / 2) * ds
      const mid = (ph + next) / 2
      X += Math.cos(mid) * ds
      Y += Math.sin(mid) * ds
      ph = next
    }
    k.push(ki)
    phi.push(ph)
    x.push(X)
    y.push(Y)
  }
  return { k, phi, x, y }
}

// The page's own points at t = 0; the bilge's peak rises and falls, and slides
// a little along the girth, and the bottom's curvature breathes with it.
function glPoints(t: number): GlPt[] {
  return [
    { s: 0, k: 0.85 + 0.3 * Math.sin(t * 0.45) },
    { s: 0.88, k: 0.95 },
    { s: 0.97 + 0.04 * Math.sin(t * 0.6), k: 5.4 - 1.6 * (1 - Math.cos(t * 0.8)) * 0.5 },
    { s: 1.03 + 0.04 * Math.sin(t * 0.6), k: 0.55 },
    { s: GL_GIRTH, k: 0.05 },
  ]
}

function glComb(el: HTMLElement) {
  const svg = el.querySelector<SVGSVGElement>(".gl-ch-svg")
  const readout = el.querySelector<HTMLElement>(".gl-ch-readout")
  if (!svg) return () => {}
  const f = (v: number) => v.toFixed(1)

  const draw = (t: number) => {
    const w = el.clientWidth
    const h = el.clientHeight
    if (w < 20 || h < 20) return
    const m = glSolve(glPoints(t))
    const n = m.x.length - 1
    const xMin = Math.min(...m.x, 0)
    const xMax = Math.max(...m.x, 0.1)
    const yMin = Math.min(...m.y, 0)
    const yMax = Math.max(...m.y, 0.1)
    const pad = Math.max(10, Math.min(28, h * 0.12))
    const sc = Math.min((w - 2 * pad) / (xMax - xMin), (h - 2 * pad) / (yMax - yMin))
    const left = pad + (w - 2 * pad - (xMax - xMin) * sc) / 2 - xMin * sc
    const base = h - pad + yMin * sc
    const X = (v: number) => left + v * sc
    const Y = (v: number) => base - v * sc
    const kAbs = Math.max(...m.k.map(Math.abs), 0.1)
    const combLen = Math.min(36, h * 0.16)
    let comb = ""
    let tips = ""
    let curve = ""
    for (let i = 0; i <= n; i += 5) {
      const len = (m.k[i] / kAbs) * combLen
      const x0 = X(m.x[i])
      const y0 = Y(m.y[i])
      const tx = x0 + Math.sin(m.phi[i]) * len
      const ty = y0 + Math.cos(m.phi[i]) * len
      comb += `M${f(x0)} ${f(y0)}L${f(tx)} ${f(ty)}`
      tips += `${tips ? "L" : "M"}${f(tx)} ${f(ty)}`
    }
    for (let i = 0; i <= n; i++) curve += `${i ? "L" : "M"}${f(X(m.x[i]))} ${f(Y(m.y[i]))}`
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`)
    svg.innerHTML =
      `<line x1="${f(X(0))}" x2="${f(X(0))}" y1="6" y2="${f(h - 6)}" stroke="#2c2c2c" stroke-dasharray="3 4"/>` +
      `<path d="${comb}" fill="none" stroke="${GL_GREEN_DIM}" stroke-width="0.8"/>` +
      `<path d="${tips}" fill="none" stroke="${GL_GREEN_DIM}" stroke-width="0.8"/>` +
      `<path d="${curve}" fill="none" stroke="${GL_GREEN}" stroke-width="2" stroke-linecap="round"/>`
    if (readout) {
      const turn = (m.phi[n] * 180) / Math.PI
      readout.textContent = `girth ${GL_GIRTH.toFixed(2)} m, turns ${turn.toFixed(0)}°`
    }
  }

  let raf = 0
  let timer = 0
  let last = -1
  const t0 = performance.now()
  const tick = (now: number) => {
    if (!glShowing(el)) {
      timer = window.setTimeout(() => (raf = requestAnimationFrame(tick)), 400)
      return
    }
    if (now - last > 40) {
      draw((now - t0) / 1000)
      last = now
    }
    raf = requestAnimationFrame(tick)
  }
  const ro = new ResizeObserver(() => {
    if (glStill()) draw(0)
  })
  ro.observe(el)
  draw(0)
  if (!glStill()) raf = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(raf)
    window.clearTimeout(timer)
    ro.disconnect()
  }
}

// The SearXFOIL box: types the question, holds it, rubs it out, again.
function glSearch(el: HTMLElement) {
  const typed = el.querySelector<HTMLElement>(".gl-se-typed")
  const rows = Array.from(el.querySelectorAll<HTMLElement>(".gl-se-row"))
  const text = el.dataset.heartbeat ?? ""
  if (!typed || !text) return () => {}
  const show = (s: string) => {
    typed.textContent = s
    const t = s.toLowerCase()
    for (const r of rows) r.classList.toggle("is-hit", t.length > 0 && (r.dataset.q ?? "").toLowerCase().startsWith(t))
  }
  if (glStill()) {
    show(text)
    return () => {}
  }
  let timer = 0
  const beat = (i: number, dir: 1 | -1) => {
    if (!glShowing(el)) {
      timer = window.setTimeout(() => beat(i, dir), 400)
      return
    }
    show(text.slice(0, i))
    let next = i + dir
    let d = dir
    let wait = dir > 0 ? 95 + Math.random() * 70 : 40
    if (dir > 0 && i >= text.length) {
      d = -1
      next = i - 1
      wait = 2200
    } else if (dir < 0 && i <= 0) {
      d = 1
      next = 1
      wait = 700
    }
    timer = window.setTimeout(() => beat(next, d), wait)
  }
  beat(0, 1)
  return () => window.clearTimeout(timer)
}

// BoatDB: the selection steps from A1 down the figures and back.
function glSheet(el: HTMLElement) {
  const sel = el.querySelector<SVGGElement>(".gl-db-sel")
  if (!sel || glStill()) return () => {}
  const box = sel.querySelector<SVGRectElement>("rect")
  const handle = sel.querySelector<SVGRectElement>(".gl-db-handle")
  const stops = (sel.dataset.stops ?? "")
    .split(";")
    .map((s) => s.split(",").map(Number))
    .filter((s) => s.length === 4)
  if (stops.length < 2 || !box || !handle) return () => {}
  let i = 0
  let timer = 0
  const step = () => {
    if (glShowing(el)) {
      i = (i + 1) % stops.length
      const [x, y, w, h] = stops[i]
      sel.style.transform = `translate(${x}px, ${y}px)`
      box.setAttribute("width", String(w))
      box.setAttribute("height", String(h))
      handle.setAttribute("x", String(w - 3))
      handle.setAttribute("y", String(h - 3))
    }
    timer = window.setTimeout(step, i === 0 ? 2400 : 1300)
  }
  timer = window.setTimeout(step, 1600)
  return () => window.clearTimeout(timer)
}

// The pictures drawn as one SVG (the board, the spreadsheet) are framed on
// the part that matters: whole where the card has room, at no less than a
// readable scale where it hasn't, and within the picture's edges.
// data-frame is "cx cy w h smallest-scale"; data-bounds is "x0 y0 x1 y1".
function glFrame(svg: SVGSVGElement) {
  const fr = (svg.dataset.frame ?? "").split(" ").map(Number)
  if (fr.length < 5 || fr.some((v) => !Number.isFinite(v))) return () => {}
  const [cx, cy, fw, fh, smin] = fr
  const b = svg.dataset.bounds?.split(" ").map(Number)
  const set = () => {
    const W = svg.clientWidth
    const H = svg.clientHeight
    if (W < 2 || H < 2) return
    let s = Math.min(W / fw, H / fh)
    if (s < smin) s = Math.min(smin, Math.max(W / fw, H / fh))
    const vw = W / s
    const vh = H / s
    let x = cx - vw / 2
    let y = cy - vh / 2
    if (b && b.length === 4) {
      x = vw >= b[2] - b[0] ? b[0] : Math.min(Math.max(x, b[0]), b[2] - vw)
      y = vh >= b[3] - b[1] ? b[1] : Math.min(Math.max(y, b[1]), b[3] - vh)
    }
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet")
    svg.setAttribute("viewBox", `${x.toFixed(1)} ${y.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`)
  }
  const ro = new ResizeObserver(set)
  ro.observe(svg)
  set()
  return () => ro.disconnect()
}

document.addEventListener("nav", () => {
  const stops: (() => void)[] = []
  for (const svg of Array.from(document.querySelectorAll<SVGSVGElement>(".gl svg[data-frame]"))) stops.push(glFrame(svg))
  for (const el of Array.from(document.querySelectorAll<HTMLElement>(".gl[data-gl]"))) {
    const kind = el.dataset.gl
    if (kind === "comb") stops.push(glComb(el))
    else if (kind === "search") stops.push(glSearch(el))
    else if (kind === "sheet") stops.push(glSheet(el))
  }
  window.addCleanup(() => stops.forEach((s) => s()))
})
