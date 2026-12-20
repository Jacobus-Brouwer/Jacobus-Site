// Card stacks (rolodex-style) on any page; on the home page, also the arrow
// field that follows the cursor and the Projects / Boats / Other filters.

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
const phone = () => window.matchMedia("(max-width: 760px)").matches

function listen<K extends keyof HTMLElementEventMap>(
  el: HTMLElement | Document | Window,
  type: K | string,
  fn: (e: any) => void,
  opts?: AddEventListenerOptions,
) {
  el.addEventListener(type, fn, opts)
  window.addCleanup(() => el.removeEventListener(type, fn, opts))
}

// A stack of cards: the tabs pick a card, and the new card slides up over the
// old one (or the top card drops away when going back), like a rolodex.
function setupStack(stack: HTMLElement) {
  const tabs = Array.from(stack.querySelectorAll<HTMLButtonElement>(".jb-tab"))
  const faces = Array.from(stack.querySelectorAll<HTMLElement>(".jb-face"))
  if (faces.length === 0) return
  let cur = Math.min(Number(stack.dataset.open ?? 0), faces.length - 1)
  let busy = false
  let queued: number | null = null

  const markTabs = (i: number) =>
    tabs.forEach((t, k) => {
      t.classList.toggle("is-active", k === i)
      t.setAttribute("aria-pressed", k === i ? "true" : "false")
    })
  const showOnly = (i: number) => faces.forEach((f, k) => f.classList.toggle("is-active", k === i))

  const go = (i: number) => {
    if (i < 0 || i >= faces.length || i === cur) return
    if (busy) {
      queued = i
      return
    }
    const from = cur
    cur = i
    markTabs(i)
    if (reducedMotion()) {
      showOnly(i)
      return
    }
    busy = true
    const forward = i > from
    const mover = forward ? faces[i] : faces[from]
    const under = forward ? faces[from] : faces[i]
    under.classList.add("is-active")
    under.style.zIndex = "1"
    mover.classList.add("is-active")
    mover.style.zIndex = "2"
    mover.style.transition = "none"
    mover.style.transform = forward ? "translateY(100%)" : "translateY(0)"
    void mover.offsetHeight
    mover.style.transition = forward
      ? "transform 300ms cubic-bezier(.2,.75,.25,1)"
      : "transform 260ms cubic-bezier(.45,0,.7,.6)"
    mover.style.transform = forward ? "translateY(0)" : "translateY(100%)"
    let finished = false
    const done = () => {
      if (finished) return
      finished = true
      window.clearTimeout(timer)
      mover.removeEventListener("transitionend", done)
      for (const f of faces) {
        f.style.transition = ""
        f.style.transform = ""
        f.style.zIndex = ""
      }
      showOnly(cur)
      busy = false
      if (queued !== null) {
        const q = queued
        queued = null
        go(q)
      }
    }
    mover.addEventListener("transitionend", done)
    const timer = window.setTimeout(done, 420)
  }

  const step = (d: number) => go(Math.max(0, Math.min(faces.length - 1, (queued ?? cur) + d)))

  tabs.forEach((t, k) => {
    listen(t, "click", () => go(k))
    listen(t, "keydown", (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault()
        step(1)
        tabs[Math.min(tabs.length - 1, k + 1)]?.focus()
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault()
        step(-1)
        tabs[Math.max(0, k - 1)]?.focus()
      }
    })
  })

  // Scrolling over a stack turns it one card at a time, like the rolodex knob.
  let acc = 0
  listen(
    stack,
    "wheel",
    (e: WheelEvent) => {
      e.preventDefault()
      acc += e.deltaY
      if (Math.abs(acc) >= 40) {
        step(acc > 0 ? 1 : -1)
        acc = 0
      }
    },
    { passive: false },
  )

  // On a phone, swipe up or down on the card.
  const facesBox = stack.querySelector<HTMLElement>(".jb-faces")
  let startY: number | null = null
  if (facesBox) {
    listen(facesBox, "touchstart", (e: TouchEvent) => (startY = e.touches[0]?.clientY ?? null), {
      passive: true,
    })
    listen(facesBox, "touchend", (e: TouchEvent) => {
      const y = e.changedTouches[0]?.clientY
      if (startY !== null && y !== undefined && Math.abs(y - startY) > 30) step(y < startY ? 1 : -1)
      startY = null
    })
  }
}

// The arrow field: every arrow turns to face the cursor, anywhere on the page.
// With no cursor (or while the email link is hovered) they point at the link.
function setupField(home: HTMLElement) {
  const canvas = home.querySelector<HTMLCanvasElement>(".jb-field-canvas")
  const email = home.querySelector<HTMLElement>(".jb-email")
  if (!canvas) return
  let mouse: { x: number; y: number } | null = null
  let onEmail = false
  let ang: Float32Array | null = null
  let drawn = false
  let raf = 0

  const draw = (snap: boolean) => {
    const r = canvas.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return
    const dpr = window.devicePixelRatio || 1
    const W = Math.round(r.width * dpr)
    const H = Math.round(r.height * dpr)
    let changed = snap || !drawn
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W
      canvas.height = H
      changed = true
    }
    let tx: number, ty: number
    if (onEmail || !mouse) {
      if (email) {
        const e = email.getBoundingClientRect()
        tx = e.left + e.width / 2 - r.left
        ty = e.top + e.height / 2 - r.top
      } else {
        tx = r.width / 2
        ty = -60
      }
    } else {
      tx = mouse.x - r.left
      ty = mouse.y - r.top
    }
    const sp = 34
    const cols = Math.max(1, Math.floor(r.width / sp))
    const rows = Math.max(1, Math.floor(r.height / sp))
    const ox = (r.width - (cols - 1) * sp) / 2
    const oy = (r.height - (rows - 1) * sp) / 2
    if (!ang || ang.length !== cols * rows) {
      ang = new Float32Array(cols * rows).fill(NaN)
      changed = true
    }
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i
        const a = Math.atan2(ty - (oy + j * sp), tx - (ox + i * sp))
        let c = ang[k]
        if (isNaN(c) || snap) c = a
        else {
          const d = Math.atan2(Math.sin(a - c), Math.cos(a - c))
          if (Math.abs(d) > 0.002) changed = true
          c += d * 0.14
        }
        ang[k] = c
      }
    if (!changed) return
    drawn = true
    const ctx = canvas.getContext("2d")!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, r.width, r.height)
    ctx.strokeStyle = "rgba(239, 239, 239, 0.62)"
    ctx.lineWidth = 1.6
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.beginPath()
    const L = 17
    const head = 5.5
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const c = ang[j * cols + i]
        const x = ox + i * sp
        const y = oy + j * sp
        const cx = Math.cos(c)
        const sy = Math.sin(c)
        const x2 = x + (cx * L) / 2
        const y2 = y + (sy * L) / 2
        ctx.moveTo(x - (cx * L) / 2, y - (sy * L) / 2)
        ctx.lineTo(x2, y2)
        ctx.moveTo(x2 - head * Math.cos(c - 0.45), y2 - head * Math.sin(c - 0.45))
        ctx.lineTo(x2, y2)
        ctx.lineTo(x2 - head * Math.cos(c + 0.45), y2 - head * Math.sin(c + 0.45))
      }
    ctx.stroke()
  }

  const still = reducedMotion()
  const loop = () => {
    draw(false)
    raf = requestAnimationFrame(loop)
  }
  if (still) draw(true)
  else raf = requestAnimationFrame(loop)
  window.addCleanup(() => cancelAnimationFrame(raf))

  const redrawIfStill = () => still && draw(true)
  listen(document, "mousemove", (e: MouseEvent) => {
    mouse = { x: e.clientX, y: e.clientY }
    redrawIfStill()
  })
  listen(document.documentElement, "mouseleave", () => {
    mouse = null
    redrawIfStill()
  })
  listen(window, "resize", () => draw(true))
  if (email) {
    const on = () => {
      onEmail = true
      redrawIfStill()
    }
    const off = () => {
      onEmail = false
      redrawIfStill()
    }
    listen(email, "mouseenter", on)
    listen(email, "mouseleave", off)
    listen(email, "focus", on)
    listen(email, "blur", off)
  }
}

// Projects / Boats / Other: on the home page they fade out everything else
// (click again to clear); on a phone they switch between the groups.
const groups = ["projects", "boats", "other"]
function setFilter(group: string | null) {
  if (group) document.documentElement.dataset.jbFilter = group
  else delete document.documentElement.dataset.jbFilter
}

document.addEventListener("nav", () => {
  // Card stacks appear on the home page and on project pages.
  for (const stack of document.querySelectorAll<HTMLElement>(".jb-stack")) setupStack(stack)

  const home = document.querySelector<HTMLElement>(".jb-home")
  if (!home) {
    setFilter(null)
    return
  }
  const fromHash = location.hash.replace("#", "")
  setFilter(groups.includes(fromHash) ? fromHash : phone() ? "projects" : null)

  for (const link of document.querySelectorAll<HTMLAnchorElement>(".jb-group")) {
    listen(link, "click", (e: MouseEvent) => {
      e.preventDefault()
      const g = link.dataset.group!
      const now = document.documentElement.dataset.jbFilter
      const next = now === g && !phone() ? null : g
      setFilter(next)
      history.replaceState(null, "", next ? `#${next}` : location.pathname)
    })
  }
  window.addCleanup(() => setFilter(null))

  setupField(home)
})
