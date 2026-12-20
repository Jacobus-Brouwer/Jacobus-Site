// The CurvHul page. Its working piece of CurvHul: half a section drawn from a chain of
// curvature kappa(s), piecewise linear between control points along the girth
// s. Integrating once gives the angle phi(s); integrating cos and sin of phi
// gives the shape. kappa'(s) is the slope of each straight piece of kappa.

type Pt = { s: number; k: number }

const GIRTH = 2.0 // m
const K_MIN = -1
const K_MAX = 7
const DEFAULT: Pt[] = [
  { s: 0, k: 0.85 },
  { s: 0.88, k: 0.95 },
  { s: 0.97, k: 5.4 },
  { s: 1.03, k: 0.55 },
  { s: GIRTH, k: 0.05 },
]
const NS = "http://www.w3.org/2000/svg"
const GREEN = "#8be0a8"
const GREEN_DIM = "#3f8f5c"

function kappaAt(pts: Pt[], s: number) {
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

function solve(pts: Pt[], n = 400) {
  const s: number[] = []
  const k: number[] = []
  const phi: number[] = []
  const x: number[] = []
  const y: number[] = []
  const ds = GIRTH / n
  let ph = 0
  let X = 0
  let Y = 0
  for (let i = 0; i <= n; i++) {
    const si = i * ds
    const ki = kappaAt(pts, si)
    if (i > 0) {
      const next = ph + ((k[i - 1] + ki) / 2) * ds
      const mid = (ph + next) / 2
      X += Math.cos(mid) * ds
      Y += Math.sin(mid) * ds
      ph = next
    }
    s.push(si)
    k.push(ki)
    phi.push(ph)
    x.push(X)
    y.push(Y)
  }
  return { s, k, phi, x, y }
}

function el(parent: Element, tag: string, attrs: Record<string, string | number>) {
  const e = document.createElementNS(NS, tag)
  for (const [key, v] of Object.entries(attrs)) e.setAttribute(key, String(v))
  parent.appendChild(e)
  return e
}

function line(xs: number[], ys: number[]) {
  let d = ""
  for (let i = 0; i < xs.length; i++) d += `${i ? "L" : "M"}${xs[i].toFixed(1)} ${ys[i].toFixed(1)}`
  return d
}

// A plot frame: maps girth s along x and a value range along y to pixels.
function frame(svg: SVGSVGElement, lo: number, hi: number, bottom: number) {
  const r = svg.getBoundingClientRect()
  const w = Math.max(40, r.width)
  const h = Math.max(30, r.height)
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`)
  const left = 34
  const right = 12
  const top = 26
  const px = (s: number) => left + (s / GIRTH) * (w - left - right)
  const py = (v: number) => top + (1 - (v - lo) / (hi - lo)) * (h - top - bottom)
  return { w, h, px, py, left, right, top, bottom }
}

function axes(
  svg: SVGSVGElement,
  f: ReturnType<typeof frame>,
  ticks: number[],
  label: (v: number) => string,
  sTicks: boolean,
) {
  for (const v of ticks) {
    const y = f.py(v)
    el(svg, "line", { x1: f.left, x2: f.w - f.right, y1: y, y2: y, stroke: v === 0 ? "#3d3d3d" : "#1d1d1d", "stroke-width": 1 })
    const t = el(svg, "text", { x: f.left - 6, y: y + 4, "text-anchor": "end", class: "ch-tick" })
    t.textContent = label(v)
  }
  if (sTicks) {
    for (const s of [0, 0.5, 1, 1.5, 2]) {
      const t = el(svg, "text", { x: f.px(s), y: f.h - 4, "text-anchor": s === 2 ? "end" : "middle", class: "ch-tick" })
      t.textContent = s === 2 ? "2.0 m" : s.toFixed(1)
    }
  }
}

function setup(world: HTMLElement) {
  const svg = (name: string) => world.querySelector<SVGSVGElement>(`svg[data-ch="${name}"]`)!
  const sectionSvg = svg("section")
  const phiSvg = svg("phi")
  const kappaSvg = svg("kappa")
  const kdashSvg = svg("kdash")
  const readout = world.querySelector<HTMLElement>("[data-ch-readout]")
  let pts: Pt[] = DEFAULT.map((p) => ({ ...p }))
  let dragging = -1
  let focusIndex = -1

  const clear = (e: Element) => {
    while (e.firstChild) e.removeChild(e.firstChild)
  }

  const draw = () => {
    const m = solve(pts)
    const n = m.s.length - 1

    // Half a section, keel at the bottom left on the centreline, with its curvature comb.
    clear(sectionSvg)
    const r = sectionSvg.getBoundingClientRect()
    const w = Math.max(40, r.width)
    const h = Math.max(40, r.height)
    sectionSvg.setAttribute("viewBox", `0 0 ${w} ${h}`)
    const xMin = Math.min(...m.x, 0)
    const xMax = Math.max(...m.x, 0.1)
    const yMin = Math.min(...m.y, 0)
    const yMax = Math.max(...m.y, 0.1)
    const pad = 28
    const sc = Math.min((w - 2 * pad) / (xMax - xMin), (h - 2 * pad) / (yMax - yMin))
    const left = pad + (w - 2 * pad - (xMax - xMin) * sc) / 2 - xMin * sc
    const base = h - pad + yMin * sc
    const X = (v: number) => left + v * sc
    const Y = (v: number) => base - v * sc
    el(sectionSvg, "line", { x1: X(0), x2: X(0), y1: 6, y2: h - 6, stroke: "#2c2c2c", "stroke-dasharray": "3 4" })
    const kAbs = Math.max(...m.k.map(Math.abs), 0.1)
    const combLen = 36
    const tips: [number, number][] = []
    let comb = ""
    for (let i = 0; i <= n; i += 8) {
      const ph = m.phi[i]
      const len = (m.k[i] / kAbs) * combLen
      const x0 = X(m.x[i])
      const y0 = Y(m.y[i])
      const tx = x0 + Math.sin(ph) * len
      const ty = y0 + Math.cos(ph) * len
      comb += `M${x0.toFixed(1)} ${y0.toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}`
      tips.push([tx, ty])
    }
    el(sectionSvg, "path", { d: comb, fill: "none", stroke: GREEN_DIM, "stroke-width": 0.8 })
    el(sectionSvg, "path", { d: line(tips.map((t) => t[0]), tips.map((t) => t[1])), fill: "none", stroke: GREEN_DIM, "stroke-width": 0.8 })
    el(sectionSvg, "path", { d: line(m.x.map(X), m.y.map(Y)), fill: "none", stroke: GREEN, "stroke-width": 2, "stroke-linecap": "round" })
    if (readout) {
      const turn = (m.phi[n] * 180) / Math.PI
      readout.textContent = `girth ${GIRTH.toFixed(2)} m, turns ${turn.toFixed(0)}°`
    }

    // phi, in degrees.
    clear(phiSvg)
    const phiDeg = m.phi.map((p) => (p * 180) / Math.PI)
    const pLo = Math.min(0, Math.floor(Math.min(...phiDeg) / 30) * 30)
    const pHi = Math.max(90, Math.ceil(Math.max(...phiDeg) / 30) * 30)
    const fp = frame(phiSvg, pLo, pHi, 8)
    const pTicks: number[] = []
    for (let v = pLo; v <= pHi; v += pHi - pLo > 120 ? 60 : 30) pTicks.push(v)
    axes(phiSvg, fp, pTicks, (v) => `${v}`, false)
    el(phiSvg, "path", { d: line(m.s.map(fp.px), phiDeg.map(fp.py)), fill: "none", stroke: "#c8c8c8", "stroke-width": 1.6 })

    // kappa, with its draggable points.
    clear(kappaSvg)
    const fk = frame(kappaSvg, K_MIN, K_MAX, 8)
    axes(kappaSvg, fk, [0, 2, 4, 6], (v) => `${v}`, false)
    el(kappaSvg, "path", { d: line(pts.map((p) => fk.px(p.s)), pts.map((p) => fk.py(p.k))), fill: "none", stroke: GREEN, "stroke-width": 1.8 })
    pts.forEach((p, i) => {
      const c = el(kappaSvg, "circle", {
        cx: fk.px(p.s),
        cy: fk.py(p.k),
        r: 5.5,
        class: "ch-point",
        tabindex: 0,
        role: "slider",
        "aria-label": `Curvature at s = ${p.s.toFixed(2)} m`,
        "aria-valuemin": K_MIN,
        "aria-valuemax": K_MAX,
        "aria-valuenow": p.k.toFixed(2),
        "data-i": i,
      })
      if (i === focusIndex) (c as SVGElement).focus()
    })

    // kappa', constant along each straight piece of kappa.
    clear(kdashSvg)
    const xs: number[] = []
    const ys: number[] = []
    let big = 5
    for (let i = 1; i < pts.length; i++) {
      const d = (pts[i].k - pts[i - 1].k) / Math.max(1e-6, pts[i].s - pts[i - 1].s)
      big = Math.max(big, Math.abs(d))
      xs.push(pts[i - 1].s, pts[i].s)
      ys.push(d, d)
    }
    const lim = Math.ceil((big * 1.15) / 10) * 10
    const fd = frame(kdashSvg, -lim, lim, 20)
    axes(kdashSvg, fd, [-lim, 0, lim], (v) => `${v}`, true)
    el(kdashSvg, "path", { d: line(xs.map(fd.px), ys.map(fd.py)), fill: "none", stroke: "#8a8a8a", "stroke-width": 1.6 })
  }

  // Dragging a kappa point: up and down sets its curvature; inner points also
  // slide along the girth, but never past their neighbours.
  const move = (i: number, s: number, k: number) => {
    const p = pts[i]
    p.k = Math.max(K_MIN, Math.min(K_MAX, k))
    if (i > 0 && i < pts.length - 1) {
      p.s = Math.max(pts[i - 1].s + 0.02, Math.min(pts[i + 1].s - 0.02, s))
    }
    draw()
  }
  const toData = (e: PointerEvent) => {
    const r = kappaSvg.getBoundingClientRect()
    const left = 34
    const right = 12
    const top = 26
    const bottom = 8
    const s = ((e.clientX - r.left - left) / (r.width - left - right)) * GIRTH
    const k = K_MAX - ((e.clientY - r.top - top) / (r.height - top - bottom)) * (K_MAX - K_MIN)
    return { s, k }
  }
  const down = (e: PointerEvent) => {
    const t = e.target as Element
    if (!t.classList.contains("ch-point")) return
    dragging = Number(t.getAttribute("data-i"))
    focusIndex = -1
    kappaSvg.setPointerCapture(e.pointerId)
    e.preventDefault()
  }
  const drag = (e: PointerEvent) => {
    if (dragging < 0) return
    const { s, k } = toData(e)
    move(dragging, s, k)
  }
  const up = (e: PointerEvent) => {
    if (dragging >= 0 && kappaSvg.hasPointerCapture(e.pointerId)) kappaSvg.releasePointerCapture(e.pointerId)
    dragging = -1
  }
  const key = (e: KeyboardEvent) => {
    const t = e.target as Element
    if (!t.classList.contains("ch-point")) return
    const i = Number(t.getAttribute("data-i"))
    const p = pts[i]
    const steps: Record<string, [number, number]> = {
      ArrowUp: [0, 0.1],
      ArrowDown: [0, -0.1],
      ArrowRight: [0.02, 0],
      ArrowLeft: [-0.02, 0],
    }
    const st = steps[e.key]
    if (!st) return
    e.preventDefault()
    focusIndex = i
    move(i, p.s + st[0], p.k + st[1])
  }

  kappaSvg.addEventListener("pointerdown", down)
  kappaSvg.addEventListener("pointermove", drag)
  kappaSvg.addEventListener("pointerup", up)
  kappaSvg.addEventListener("pointercancel", up)
  kappaSvg.addEventListener("keydown", key)
  const reset = world.querySelector<HTMLButtonElement>("[data-ch-reset]")
  const doReset = () => {
    pts = DEFAULT.map((p) => ({ ...p }))
    draw()
  }
  reset?.addEventListener("click", doReset)
  const ro = new ResizeObserver(() => draw())
  for (const s of [sectionSvg, phiSvg, kappaSvg, kdashSvg]) ro.observe(s)
  window.addCleanup(() => {
    kappaSvg.removeEventListener("pointerdown", down)
    kappaSvg.removeEventListener("pointermove", drag)
    kappaSvg.removeEventListener("pointerup", up)
    kappaSvg.removeEventListener("pointercancel", up)
    kappaSvg.removeEventListener("keydown", key)
    reset?.removeEventListener("click", doReset)
    ro.disconnect()
  })
  draw()
}


// The line field across the top of the page. The first line has two or three
// small defects. Each line after follows the last at a small gap, never
// closer than a minimum, slightly exaggerating the bends it follows and adding
// a tiny wobble of its own: the defects grow, spread and crowd into each other.
function random(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function smooth(v: Float64Array, r: number) {
  const n = v.length
  const out = new Float64Array(n)
  let sum = 0
  let count = 0
  for (let i = 0; i < Math.min(n, r); i++) {
    sum += v[i]
    count++
  }
  for (let i = 0; i < n; i++) {
    if (i + r < n) {
      sum += v[i + r]
      count++
    }
    if (i - r - 1 >= 0) {
      sum -= v[i - r - 1]
      count--
    }
    out[i] = sum / count
  }
  return out
}

function growLines(W: number, H: number, seed: number) {
  const step = 2
  const gap = 10
  const minGap = 3
  const grow = 0.03
  const wobble = 0.36
  const rand = random(seed)
  const n = Math.ceil((H + 60) / step)
  const ys = Array.from({ length: n }, (_, i) => -30 + i * step)
  const first = new Float64Array(n).fill(12)
  const defects = 2 + Math.floor(rand() * 2)
  for (let d = 0; d < defects; d++) {
    const yc = 30 + rand() * (H - 60)
    const width = 5 + rand() * 9
    const a = (rand() < 0.5 ? -1 : 1) * (2.5 + rand() * 3)
    for (let i = 0; i < n; i++) first[i] += a * Math.exp(-(((ys[i] - yc) / width) ** 2))
  }
  const lines = [first]
  while (lines.length < 400) {
    const prev = lines[lines.length - 1]
    const base = smooth(prev, 40)
    const bend = smooth(prev.map((v, i) => v - base[i]), 2)
    const noise = smooth(smooth(new Float64Array(n).map(() => rand() * 2 - 1), 6), 6)
    const next = new Float64Array(n)
    let leftmost = Infinity
    for (let i = 0; i < n; i++) {
      next[i] = Math.max(prev[i] + minGap, prev[i] + gap + grow * bend[i] + wobble * noise[i])
      if (ys[i] > 0 && ys[i] < H) leftmost = Math.min(leftmost, next[i])
    }
    lines.push(next)
    if (leftmost > W + 10) break
  }
  return { ys, lines, defects }
}

function setupLines(world: HTMLElement) {
  const canvas = world.querySelector<HTMLCanvasElement>("[data-ch-lines]")
  const caption = world.querySelector<HTMLElement>("[data-ch-lines-caption]")
  const again = world.querySelector<HTMLButtonElement>("[data-ch-again]")
  if (!canvas) return
  const words = ["", "one", "two", "three"]
  let seed = 3
  let raf = 0
  let resizeTimer = 0

  const draw = (animate: boolean) => {
    cancelAnimationFrame(raf)
    const r = canvas.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.round(r.width * dpr)
    canvas.height = Math.round(r.height * dpr)
    const ctx = canvas.getContext("2d")!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, r.width, r.height)
    ctx.strokeStyle = "rgba(239, 239, 239, 0.8)"
    ctx.lineWidth = 1
    ctx.lineJoin = "round"
    const { ys, lines, defects } = growLines(r.width, r.height, seed)
    if (caption) {
      caption.textContent = `One line with ${words[defects]} small defects. Every line after follows the last as closely as it can without crossing it, and the defects grow.`
    }
    const stroke = (x: Float64Array) => {
      ctx.beginPath()
      for (let i = 0; i < ys.length; i++) {
        if (i) ctx.lineTo(x[i], ys[i])
        else ctx.moveTo(x[i], ys[i])
      }
      ctx.stroke()
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!animate || still) {
      for (const x of lines) stroke(x)
      return
    }
    // Draw them one after another, the way they were made.
    const perFrame = Math.max(1, Math.ceil(lines.length / 110))
    let k = 0
    const frame = () => {
      for (let j = 0; j < perFrame && k < lines.length; j++, k++) stroke(lines[k])
      if (k < lines.length) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
  }

  const redraw = () => {
    seed = Math.floor(Math.random() * 1e9)
    draw(true)
  }
  again?.addEventListener("click", redraw)
  const ro = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => draw(false), 150)
  })
  ro.observe(canvas)
  window.addCleanup(() => {
    cancelAnimationFrame(raf)
    window.clearTimeout(resizeTimer)
    again?.removeEventListener("click", redraw)
    ro.disconnect()
  })
  draw(true)
}

document.addEventListener("nav", () => {
  const world = document.querySelector<HTMLElement>(".jb-world.ch")
  if (!world) return
  setup(world)
  setupLines(world)
})
