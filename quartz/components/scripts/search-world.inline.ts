// The keel optimisation page as a search engine. While the box is empty and
// not in use it types its question over and over; the suggestions under it are
// the questions the pipeline is built to answer. Searching shows the results
// that answer the question, best first, and #q= in the address keeps it.

type SeSuggestion = { q: string; results: string[] }

function setupSearchWorld(world: HTMLElement) {
  const $ = <T extends Element>(sel: string) => world.querySelector<T>(sel)
  const $$ = <T extends Element>(sel: string) => Array.from(world.querySelectorAll<T>(sel))
  const form = $<HTMLFormElement>(".se-form")
  const input = $<HTMLInputElement>(".se-input")
  const typed = $<HTMLElement>(".se-typed")
  const clear = $<HTMLButtonElement>(".se-clear")
  const suggest = $<HTMLElement>(".se-suggest")
  const sugBtns = $$<HTMLButtonElement>(".se-suggest button")
  const results = $<HTMLElement>(".se-results")
  const list = $<HTMLElement>(".se-list")
  const items = $$<HTMLElement>(".se-r")
  const count = $<HTMLElement>(".se-count")
  const none = $<HTMLElement>(".se-none")
  const noneQ = $<HTMLElement>(".se-nq")
  const dialog = $<HTMLDialogElement>(".se-dialog")
  if (!form || !input || !suggest || !results || !list) return

  let data: SeSuggestion[] = []
  try {
    data = JSON.parse($<HTMLElement>(".se-data")?.textContent ?? "[]")
  } catch {
    data = []
  }
  const heartbeat = world.dataset.heartbeat || data[0]?.q || ""
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim()

  const offs: (() => void)[] = []
  const on = (el: Pick<HTMLElement, "addEventListener" | "removeEventListener"> | null, type: string, fn: (e: any) => void) => {
    if (!el) return
    el.addEventListener(type, fn)
    offs.push(() => el.removeEventListener(type, fn))
  }

  // ---- the heartbeat: types the question, holds it, rubs it out, again
  let timer = 0
  let beating = false
  const showGhost = (text: string) => {
    if (typed) typed.textContent = text
    mark(text)
  }
  const beat = (i: number, dir: 1 | -1) => {
    if (!beating) return
    showGhost(heartbeat.slice(0, i))
    let next = i + dir
    let wait = dir > 0 ? 95 + Math.random() * 70 : 40
    let d = dir
    if (dir > 0 && i >= heartbeat.length) {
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
  const startBeat = () => {
    if (beating || !heartbeat) return
    if (!world.classList.contains("is-home") || input.value || document.activeElement === input) return
    beating = true
    world.classList.add("is-beat")
    if (still) showGhost(heartbeat)
    else beat(0, 1)
  }
  const stopBeat = () => {
    beating = false
    window.clearTimeout(timer)
    world.classList.remove("is-beat")
    showGhost("")
  }

  // ---- suggestions: the one being typed lights up; typing filters them
  let active = -1
  function mark(text: string) {
    const t = norm(text)
    for (const b of sugBtns) b.classList.toggle("is-hit", t.length > 0 && norm(b.dataset.q ?? "").startsWith(t))
  }
  const visible = () => sugBtns.filter((b) => !b.closest("li")!.hidden)
  const setActive = (i: number) => {
    const vis = visible()
    active = vis.length ? (i + vis.length) % vis.length : -1
    vis.forEach((b, k) => b.setAttribute("aria-selected", String(k === active)))
  }
  const filter = () => {
    const t = norm(input.value)
    let shown = 0
    for (const b of sugBtns) {
      const li = b.closest("li")!
      const hit = !t || norm(b.dataset.q ?? "").includes(t) || norm(b.textContent ?? "").includes(t)
      li.hidden = !hit
      if (hit) shown++
      b.setAttribute("aria-selected", "false")
    }
    active = -1
    suggest.classList.toggle("is-empty", shown === 0)
    if (clear) clear.hidden = !input.value
    mark(input.value)
  }

  // ---- results
  const ranked = (q: string): HTMLElement[] => {
    const t = norm(q)
    const exact = data.find((s) => norm(s.q) === t)
    const byId = new Map(items.map((el) => [el.dataset.id ?? "", el]))
    if (exact) return exact.results.map((id) => byId.get(id)).filter((el): el is HTMLElement => !!el)
    const words = t.split(/[^a-z0-9.\-]+/).filter((w) => w.length > 1 && !["a", "an", "the", "of", "for", "vs", "does", "want", "how", "much"].includes(w))
    const scored = items
      .map((el) => {
        const kw = ` ${el.dataset.keywords ?? ""} `
        let s = 0
        for (const w of words) {
          if (kw.includes(` ${w} `)) s += 3
          else if (kw.includes(w)) s += 1
        }
        return { el, s }
      })
      .filter((x) => x.s > 0)
    scored.sort((a, b) => b.s - a.s)
    return scored.map((x) => x.el)
  }
  const run = (raw: string, keepUrl = false) => {
    const q = raw.trim() || heartbeat
    stopBeat()
    input.value = q
    world.classList.remove("is-home")
    world.classList.add("is-results")
    results.hidden = false
    const found = ranked(q)
    for (const el of items) el.hidden = true
    for (const el of found) {
      el.hidden = false
      list.appendChild(el)
    }
    if (count) count.textContent = found.length ? `${found.length} result${found.length === 1 ? "" : "s"}` : "0 results"
    if (none) none.hidden = found.length > 0
    if (noneQ) noneQ.textContent = q
    results.scrollTop = 0
    filter()
    if (document.activeElement === input) input.blur()
    if (!keepUrl) history.replaceState(null, "", `#q=${encodeURIComponent(q)}`)
  }
  const home = () => {
    world.classList.remove("is-results")
    world.classList.add("is-home")
    results.hidden = true
    input.value = ""
    filter()
    history.replaceState(null, "", location.pathname + location.search)
    startBeat()
  }

  // ---- events
  on(form, "submit", (e: Event) => {
    e.preventDefault()
    const vis = visible()
    if (active >= 0 && vis[active]) run(vis[active].dataset.q ?? "")
    else run(input.value)
  })
  on(input, "focus", () => {
    stopBeat()
    world.classList.add("is-focus")
  })
  on(input, "blur", () => {
    world.classList.remove("is-focus")
    window.setTimeout(startBeat, 400)
  })
  on(input, "input", filter)
  on(input, "keydown", (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive(active + 1)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive(active - 1)
    } else if (e.key === "Escape") {
      if (input.value) {
        input.value = ""
        filter()
      } else input.blur()
    }
  })
  for (const b of $$<HTMLButtonElement>("button[data-q]")) {
    // keep the box in focus while a suggestion is pressed
    on(b, "mousedown", (e: MouseEvent) => e.preventDefault())
    on(b, "click", () => run(b.dataset.q ?? ""))
  }
  on(clear, "mousedown", (e: MouseEvent) => e.preventDefault())
  on(clear, "click", () => {
    input.value = ""
    filter()
    input.focus()
  })
  on($(".se-home"), "click", home)

  // ---- figures open full size
  for (const t of $$<HTMLButtonElement>(".se-thumb")) {
    on(t, "click", () => {
      if (!dialog) return
      let full = dialog.querySelector("img")
      if (!full) {
        full = document.createElement("img")
        dialog.prepend(full)
      }
      full.src = t.dataset.full ?? ""
      full.alt = t.querySelector("img")?.alt ?? ""
      dialog.showModal()
    })
  }
  on(dialog?.querySelector(".se-close") ?? null, "click", () => dialog?.close())
  on(dialog, "click", (e: MouseEvent) => {
    if (e.target === dialog) dialog?.close()
  })

  // ---- start: a question in the address, or the home page
  const m = location.hash.match(/^#q=(.*)$/)
  filter()
  if (m) run(decodeURIComponent(m[1]), true)
  else startBeat()

  window.addCleanup(() => {
    stopBeat()
    for (const off of offs) off()
  })
}

document.addEventListener("nav", () => {
  const world = document.querySelector<HTMLElement>(".jb-world.se")
  if (world) setupSearchWorld(world)
})
