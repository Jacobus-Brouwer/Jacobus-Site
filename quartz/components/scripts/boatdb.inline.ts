// The BoatDB page is a spreadsheet you can type in. Click or use the arrow
// keys to pick a cell, then type (or double-click, F2, or tap the cell again)
// to edit. Enter and Tab commit and move on, Escape cancels, Delete clears.
// A cell starting with = is a formula: + - * / ^, brackets, references such as
// B8, and SUM, AVERAGE, MIN, MAX, COUNT, ROUND, ABS, SQRT and PI. The figures
// under the title are read-only but formulas can use them. Nothing typed is
// kept: it is for fun.
//
// The sheet keeps Excel's cell proportions: a default column 64 px wide and a
// row 20 px high. The columns stretch with the window, so the number of rows
// follows from the height, never fewer than the figures need.

const COLS = "ABCDEFGHIJK"
const ROWS = 36 // rows in the page; those below the window are hidden
const MIN_ROWS = 19
const EXCEL = 64 / 20
const PROJECTS_PX = 290 // the stack of projects needs at least this much height

type Err = { err: string }
type Val = number | string | Err
const isErr = (v: unknown): v is Err => typeof v === "object" && v !== null && "err" in v

class FormulaError extends Error {
  constructor(public code: string) {
    super(code)
  }
}

const parseRef = (ref: string) => {
  const m = /^([A-Z])(\d{1,2})$/.exec(ref.toUpperCase())
  if (!m) return null
  const c = COLS.indexOf(m[1]) + 1
  const r = Number(m[2])
  if (c < 1 || r < 1 || r > ROWS) return null
  return { r, c }
}
const refOf = (r: number, c: number) => `${COLS[c - 1]}${r}`

const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i

function show(v: Val): string {
  if (isErr(v)) return v.err
  if (typeof v === "string") return v
  if (!Number.isFinite(v)) return "#NUM!"
  const a = Math.abs(v)
  if (a !== 0 && (a >= 1e11 || a < 1e-6)) return v.toExponential(4)
  return String(Number(v.toPrecision(10)))
}

// A small recursive-descent parser for formulas.
type Tok = { t: "num" | "ref" | "name" | "op"; v: string }

function tokens(src: string): Tok[] {
  const out: Tok[] = []
  const re = /\s*(?:(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)|([A-Za-z]+\d+)|([A-Za-z]+)|(\S))/y
  let m: RegExpExecArray | null
  while (re.lastIndex < src.length && (m = re.exec(src))) {
    if (m[1]) out.push({ t: "num", v: m[1] })
    else if (m[2]) out.push({ t: "ref", v: m[2].toUpperCase() })
    else if (m[3]) out.push({ t: "name", v: m[3].toUpperCase() })
    else if (m[4]) out.push({ t: "op", v: m[4] })
    else break
  }
  return out
}

function formula(src: string, get: (ref: string) => Val): Val {
  const toks = tokens(src)
  let i = 0
  const peek = () => toks[i]
  const take = (v?: string) => {
    const t = toks[i]
    if (!t || (v !== undefined && t.v !== v)) throw new FormulaError("#NAME?")
    i++
    return t
  }
  const num = (v: Val): number => {
    if (isErr(v)) throw new FormulaError(v.err)
    if (v === "") return 0
    if (typeof v === "string") throw new FormulaError("#VALUE!")
    return v
  }
  const cell = (ref: string): Val => {
    if (!parseRef(ref)) throw new FormulaError("#REF!")
    return get(ref)
  }
  const range = (a: string, b: string): Val[] => {
    const p = parseRef(a)
    const q = parseRef(b)
    if (!p || !q) throw new FormulaError("#REF!")
    const vals: Val[] = []
    for (let r = Math.min(p.r, q.r); r <= Math.max(p.r, q.r); r++)
      for (let c = Math.min(p.c, q.c); c <= Math.max(p.c, q.c); c++) vals.push(get(refOf(r, c)))
    return vals
  }

  // Arguments of a function: each is a range (its numbers) or an expression.
  const args = (): Val[][] => {
    const list: Val[][] = []
    take("(")
    if (peek()?.v === ")") {
      take(")")
      return list
    }
    for (;;) {
      const t = peek()
      if (t?.t === "ref" && toks[i + 1]?.v === ":") {
        i += 2
        const b = take()
        if (b.t !== "ref") throw new FormulaError("#REF!")
        list.push(range(t.v, b.v).filter((v) => typeof v === "number" || isErr(v)))
      } else list.push([expr()])
      if (peek()?.v === ",") take(",")
      else break
    }
    take(")")
    return list
  }
  const call = (name: string): number => {
    const a = args()
    const flat = a.flat().map(num)
    const one = () => {
      if (a.length < 1) throw new FormulaError("#VALUE!")
      return num(a[0][0])
    }
    switch (name) {
      case "SUM":
        return flat.reduce((s, x) => s + x, 0)
      case "AVERAGE":
        if (!flat.length) throw new FormulaError("#DIV/0!")
        return flat.reduce((s, x) => s + x, 0) / flat.length
      case "MIN":
        return flat.length ? Math.min(...flat) : 0
      case "MAX":
        return flat.length ? Math.max(...flat) : 0
      case "COUNT":
        return flat.length
      case "ABS":
        return Math.abs(one())
      case "SQRT": {
        const x = one()
        if (x < 0) throw new FormulaError("#NUM!")
        return Math.sqrt(x)
      }
      case "ROUND": {
        const x = one()
        const n = a.length > 1 ? Math.trunc(num(a[1][0])) : 0
        const f = 10 ** n
        return Math.round(x * f) / f
      }
      case "PI":
        return Math.PI
      default:
        throw new FormulaError("#NAME?")
    }
  }

  const primary = (): Val => {
    const t = take()
    if (t.t === "num") return Number(t.v)
    if (t.t === "ref") {
      if (peek()?.v === ":") throw new FormulaError("#VALUE!")
      return cell(t.v)
    }
    if (t.t === "name") return call(t.v)
    if (t.v === "(") {
      const v = expr()
      take(")")
      return v
    }
    throw new FormulaError("#NAME?")
  }
  const unary = (): Val => {
    const t = peek()
    if (t?.v === "-") {
      i++
      return -num(unary())
    }
    if (t?.v === "+") {
      i++
      return num(unary())
    }
    return power()
  }
  const power = (): Val => {
    const base = primary()
    if (peek()?.v === "^") {
      i++
      return num(base) ** num(unary())
    }
    return base
  }
  const term = (): Val => {
    let v = unary()
    while (peek()?.v === "*" || peek()?.v === "/") {
      const op = take().v
      const rhs = num(unary())
      if (op === "/" && rhs === 0) throw new FormulaError("#DIV/0!")
      v = op === "*" ? num(v) * rhs : num(v) / rhs
    }
    return v
  }
  const expr = (): Val => {
    let v = term()
    while (peek()?.v === "+" || peek()?.v === "-") {
      const op = take().v
      const rhs = num(term())
      v = op === "+" ? num(v) + rhs : num(v) - rhs
    }
    return v
  }

  if (!toks.length) throw new FormulaError("#NAME?")
  const v = expr()
  if (i < toks.length) throw new FormulaError("#NAME?")
  if (typeof v === "number" && !Number.isFinite(v)) throw new FormulaError("#NUM!")
  return v
}

function setupSheet(world: HTMLElement) {
  const editor = world.querySelector<HTMLInputElement>(".db-editor")
  if (!editor) return
  const small = window.matchMedia("(max-width: 760px)")

  const cells = new Map<string, HTMLElement>()
  world.querySelectorAll<HTMLElement>(".db-cell").forEach((el) => cells.set(el.dataset.ref!, el))
  const rowEls = [...world.querySelectorAll<HTMLElement>(".db-row")].slice(1)
  const colF = world.querySelector<HTMLElement>('.db-col[data-col="6"]')!

  const fixed = (ref: string) => cells.get(ref)?.classList.contains("db-fixed") ?? false
  const editable = (ref: string) => cells.has(ref) && !fixed(ref)
  const raw = new Map<string, string>()
  world.querySelectorAll<HTMLElement>(".db-fixed").forEach((el) => raw.set(el.dataset.ref!, el.dataset.v ?? ""))

  const span = (ref: string) => ({ ...parseRef(ref)!, rows: Number(cells.get(ref)!.dataset.rows ?? 1) })

  // How many rows, where the two blocks go, and which cells are left showing.
  let rows = MIN_ROWS
  let lastCol = COLS.length
  let owner: (string | null)[][] = []
  const layout = () => {
    const narrow = small.matches
    lastCol = narrow ? 5 : COLS.length
    let keep = 0
    if (!narrow) {
      const avail = world.clientHeight - 25
      const target = colF.getBoundingClientRect().width / EXCEL
      rows = Math.max(MIN_ROWS, Math.min(ROWS, Math.round(avail / (target + 1))))
      const rowH = (avail - rows) / rows
      keep = Math.max(5, Math.min(rows - 6, Math.round(Math.max(PROJECTS_PX, 0.4 * avail) / (rowH + 1))))
    } else rows = MIN_ROWS
    world.style.setProperty("--db-n", String(rows))
    world.style.setProperty("--db-about-rs", String(rows - keep - 2))
    world.style.setProperty("--db-proj-gr", String(rows - keep + 2))
    world.style.setProperty("--db-proj-rs", String(keep))
    world.style.setProperty("--db-after", String(rows + 2))
    world.style.setProperty("--db-after2", String(rows + 3))
    rowEls.forEach((el, i) => (el.hidden = i + 1 > rows))
    for (const [ref, el] of cells) {
      const p = parseRef(ref)!
      if (p.c > 5 && !el.classList.contains("db-fixed")) el.hidden = !narrow && p.r > 2 && p.r <= rows
    }
    owner = Array.from({ length: ROWS + 2 }, () => Array(COLS.length + 2).fill(null))
    for (const [ref, el] of cells) {
      const s = span(ref)
      if (el.hidden || s.r > rows || s.c > lastCol) continue
      for (let r = s.r; r < s.r + s.rows; r++) owner[r][s.c] = ref
    }
    const a = span(active)
    if (owner[a.r]?.[a.c] !== active) select("A1", false)
    spill()
  }

  // Text runs on over empty cells to its right, as in Excel.
  const spill = () => {
    for (const [ref, el] of cells) {
      const v = el.querySelector<HTMLElement>(".db-v")!
      v.style.maxWidth = ""
      el.classList.remove("is-spill")
      if (el.hidden || el.classList.contains("db-merged") || el.classList.contains("is-num")) continue
      if (el.classList.contains("is-err") || !v.textContent || el.classList.contains("is-editing")) continue
      const p = parseRef(ref)!
      let last = el
      for (let c = p.c + 1; c <= lastCol; c++) {
        const next = cells.get(refOf(p.r, c))
        if (!next || next.hidden || fixed(next.dataset.ref!) || raw.get(next.dataset.ref!)) break
        last = next
      }
      if (last === el) continue
      const width = last.getBoundingClientRect().right - el.getBoundingClientRect().left - 12
      v.style.maxWidth = `${Math.floor(width)}px`
      el.classList.add("is-spill")
    }
  }

  // Work out every cell again; the sheet is small.
  const recompute = () => {
    const cache = new Map<string, Val>()
    const busy = new Set<string>()
    const get = (ref: string): Val => {
      if (cache.has(ref)) return cache.get(ref)!
      if (busy.has(ref)) return { err: "#CIRC!" }
      const s = raw.get(ref) ?? ""
      let v: Val
      if (s.startsWith("=")) {
        busy.add(ref)
        try {
          v = formula(s.slice(1), get)
        } catch (e) {
          v = { err: e instanceof FormulaError ? e.code : "#NAME?" }
        }
        busy.delete(ref)
      } else v = NUMBER.test(s.trim()) ? Number(s.trim()) : s
      cache.set(ref, v)
      return v
    }
    for (const [ref, el] of cells) {
      if (!editable(ref)) continue
      const v = get(ref)
      el.querySelector(".db-v")!.textContent = show(v)
      el.classList.toggle("is-num", typeof v === "number")
      el.classList.toggle("is-err", isErr(v))
    }
    spill()
  }

  let active = "A1"
  function select(ref: string, focus = true) {
    const old = cells.get(active)
    old?.classList.remove("is-active")
    old?.setAttribute("tabindex", "-1")
    old?.setAttribute("aria-selected", "false")
    world.querySelectorAll(".db-head.is-on").forEach((h) => h.classList.remove("is-on"))
    active = ref
    const el = cells.get(ref)!
    el.classList.add("is-active")
    el.setAttribute("tabindex", "0")
    el.setAttribute("aria-selected", "true")
    const s = span(ref)
    world.querySelector(`.db-col[data-col="${s.c}"]`)?.classList.add("is-on")
    for (let r = s.r; r < s.r + s.rows; r++) world.querySelector(`.db-rowh[data-row="${r}"]`)?.classList.add("is-on")
    if (focus) el.focus({ preventScroll: !small.matches })
  }

  const move = (dr: number, dc: number) => {
    const s = span(active)
    const r = dr > 0 ? s.r + s.rows : dr < 0 ? s.r - 1 : s.r
    const c = s.c + dc
    if (r < 1 || r > rows || c < 1 || c > lastCol) return
    const next = owner[r][c]
    if (next) select(next)
  }

  let editing: string | null = null
  const edit = (ref: string, start?: string) => {
    if (!editable(ref)) return
    if (ref !== active) select(ref, false)
    editing = ref
    const p = parseRef(ref)!
    editor.style.gridRow = String(p.r + 1)
    editor.style.gridColumn = String(p.c + 1)
    editor.value = start ?? raw.get(ref) ?? ""
    editor.hidden = false
    cells.get(ref)!.classList.add("is-editing")
    spill()
    editor.focus({ preventScroll: true })
    editor.setSelectionRange(editor.value.length, editor.value.length)
  }
  const finish = (keep: boolean) => {
    if (!editing) return
    const ref = editing
    editing = null
    cells.get(ref)!.classList.remove("is-editing")
    editor.hidden = true
    if (keep) {
      const v = editor.value.slice(0, 200)
      if (v.trim() === "") raw.delete(ref)
      else raw.set(ref, v)
    }
    recompute()
  }

  const ac = new AbortController()
  const on = <K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    fn: (e: HTMLElementEventMap[K]) => void,
  ) => target.addEventListener(type, fn, { signal: ac.signal })

  const cellOf = (e: Event) => (e.target as Element).closest<HTMLElement>(".db-cell")

  let tapped: { ref: string; was: boolean; touch: boolean } | null = null
  on(world, "pointerdown", (e) => {
    const el = cellOf(e)
    if (!el) return
    const ref = el.dataset.ref!
    tapped = { ref, was: ref === active && !editing, touch: e.pointerType !== "mouse" }
    if (editing && editing !== ref) finish(true)
    select(ref)
  })
  on(world, "click", (e) => {
    const el = cellOf(e)
    if (el && tapped?.touch && tapped.was && tapped.ref === el.dataset.ref) edit(el.dataset.ref!)
    tapped = null
  })
  on(world, "dblclick", (e) => {
    const el = cellOf(e)
    if (el) edit(el.dataset.ref!)
  })

  on(world, "keydown", (e) => {
    if (e.target === editor) {
      if (e.key === "Enter") {
        e.preventDefault()
        finish(true)
        select(active)
        move(e.shiftKey ? -1 : 1, 0)
      } else if (e.key === "Tab") {
        e.preventDefault()
        finish(true)
        select(active)
        move(0, e.shiftKey ? -1 : 1)
      } else if (e.key === "Escape") {
        e.preventDefault()
        finish(false)
        select(active)
      }
      return
    }
    if (!cellOf(e) || e.altKey) return
    const keys: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    }
    if (keys[e.key] && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      move(...keys[e.key])
    } else if (e.key === "Enter") {
      e.preventDefault()
      move(e.shiftKey ? -1 : 1, 0)
    } else if (e.key === "F2") {
      e.preventDefault()
      edit(active)
    } else if ((e.key === "Delete" || e.key === "Backspace") && editable(active)) {
      e.preventDefault()
      raw.delete(active)
      recompute()
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && editable(active)) {
      e.preventDefault()
      edit(active, e.key)
    }
  })
  on(editor, "blur", () => finish(true))

  // Copy, cut and paste one cell at a time.
  on(world, "copy", (e) => {
    if (editing || !cellOf(e)) return
    e.preventDefault()
    e.clipboardData?.setData("text/plain", raw.get(active) ?? "")
  })
  on(world, "cut", (e) => {
    if (editing || !cellOf(e) || !editable(active)) return
    e.preventDefault()
    e.clipboardData?.setData("text/plain", raw.get(active) ?? "")
    raw.delete(active)
    recompute()
  })
  on(world, "paste", (e) => {
    if (editing || !cellOf(e) || !editable(active)) return
    e.preventDefault()
    const text = (e.clipboardData?.getData("text/plain") ?? "").split(/\r?\n/)[0].split("\t")[0].slice(0, 200)
    if (text.trim() === "") raw.delete(active)
    else raw.set(active, text)
    recompute()
  })

  let frame = 0
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(layout)
  })
  ro.observe(world)
  window.addCleanup(() => {
    ac.abort()
    ro.disconnect()
    cancelAnimationFrame(frame)
  })
  select("A1", false)
  layout()
}

document.addEventListener("nav", () => {
  const world = document.querySelector<HTMLElement>(".jb-world.db")
  if (world) setupSheet(world)
})
