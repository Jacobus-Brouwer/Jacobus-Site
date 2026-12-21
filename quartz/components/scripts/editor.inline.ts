// The LaTeX editor on the inclining experiment page: tabs for the source
// files, a files panel and an outline of the report from the icon rail, the
// report's pages with a page counter and zoom, a Recompile button, the
// compile log of the report's shortcomings, and the figure viewer.

function setupEditor(world: HTMLElement) {
  const $ = <T extends Element>(sel: string) => world.querySelector<T>(sel)
  const $$ = <T extends Element>(sel: string) => Array.from(world.querySelectorAll<T>(sel))
  const pagesBox = $<HTMLElement>(".ed-pages")
  const pageNo = $<HTMLElement>(".ed-pageno")
  const log = $<HTMLElement>(".ed-log")
  const logBtn = $<HTMLButtonElement>(".ed-logbtn")
  const pages = $$<HTMLImageElement>(".ed-pg")
  const total = pages.length
  const offs: (() => void)[] = []
  const on = (el: Pick<HTMLElement, "addEventListener" | "removeEventListener"> | null, type: string, fn: (e: any) => void) => {
    if (!el) return
    el.addEventListener(type, fn)
    offs.push(() => el.removeEventListener(type, fn))
  }

  // ---- source files
  const openFile = (name: string) => {
    for (const t of $$<HTMLElement>(".ed-tab")) t.setAttribute("aria-selected", String(t.dataset.file === name))
    for (const f of $$<HTMLElement>(".ed-file")) f.classList.toggle("is-on", f.dataset.file === name)
  }

  // ---- side panels from the rail
  const panels = $$<HTMLElement>(".ed-panel")
  const rail = $$<HTMLButtonElement>(".ed-ico[data-panel]")
  const showPanel = (name: string | null) => {
    for (const p of panels) p.hidden = p.dataset.panel !== name
    for (const b of rail) b.setAttribute("aria-pressed", String(b.dataset.panel === name))
  }

  // ---- the report
  const current = () => {
    if (!pagesBox) return 1
    const mid = pagesBox.scrollTop + pagesBox.clientHeight * 0.35
    let n = 1
    for (const p of pages) if (p.offsetTop <= mid) n = Number(p.dataset.page)
    return n
  }
  const showPage = () => {
    if (pageNo) pageNo.textContent = `${current()} / ${total}`
  }
  const goPage = (n: number) => {
    const p = pages[n - 1]
    if (!pagesBox || !p) return
    pagesBox.scrollTo({ top: p.offsetTop - 10, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  }
  let zoom = 1
  const setZoom = (z: number) => {
    const n = current()
    zoom = Math.min(2.5, Math.max(1, z))
    world.style.setProperty("--ed-zoom", String(zoom))
    requestAnimationFrame(() => goPage(n))
  }

  // ---- the log
  const showLog = (open: boolean) => {
    if (!log) return
    log.hidden = !open
    logBtn?.setAttribute("aria-expanded", String(open))
  }

  // ---- compiling
  const compileBtn = $<HTMLButtonElement>(".ed-compile")
  let compiling = 0
  const compile = () => {
    if (compiling) return
    const label = compileBtn?.querySelector("span")
    world.classList.add("is-compiling")
    if (label) label.textContent = "Compiling…"
    compiling = window.setTimeout(() => {
      world.classList.remove("is-compiling")
      if (label) label.textContent = "Recompile"
      logBtn?.classList.remove("is-flash")
      void logBtn?.offsetWidth
      logBtn?.classList.add("is-flash")
      compiling = 0
    }, 1100)
  }

  // ---- figures
  const figs = $$<HTMLElement>(".ed-fig")
  const figName = $<HTMLElement>(".ed-figname")
  const figN = $<HTMLElement>(".ed-fign")
  let fig = 0
  const showFig = (i: number) => {
    if (!figs.length) return
    fig = (i + figs.length) % figs.length
    figs.forEach((f, j) => f.classList.toggle("is-on", j === fig))
    if (figName) figName.textContent = `figures/${figs[fig].dataset.name ?? ""}`
    if (figN) figN.textContent = `${fig + 1} / ${figs.length}`
  }

  // ---- one click handler for the whole window
  const menus = $$<HTMLDetailsElement>(".ed-m")
  on(world, "click", (e: MouseEvent) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>("button, a")
    for (const m of menus) if (!m.contains(e.target as Node)) m.open = false
    if (!t || !world.contains(t)) return
    if (t.closest(".ed-dd")) for (const m of menus) m.open = false
    if (t.classList.contains("ed-tab")) return openFile(t.dataset.file!)
    if (t.dataset.panel) {
      const open = t.getAttribute("aria-pressed") === "true"
      return showPanel(open ? null : t.dataset.panel)
    }
    if (t.closest(".ed-panel")) {
      if (t.dataset.file) openFile(t.dataset.file)
      if (t.dataset.fig) showFig(Number(t.dataset.fig))
      if (t.dataset.page) goPage(Number(t.dataset.page))
      showPanel(null)
      return
    }
    if (t.dataset.open === "log") return showLog(log?.hidden ?? false)
    if (t.classList.contains("ed-logclose")) return showLog(false)
    if (t.closest(".ed-log") && t.dataset.page) {
      showLog(false)
      return goPage(Number(t.dataset.page))
    }
    if (t.classList.contains("ed-compile")) return compile()
    if (t.dataset.step) return showFig(fig + Number(t.dataset.step))
    if (t.dataset.zoom) return setZoom(t.dataset.zoom === "fit" ? 1 : zoom * (t.dataset.zoom === "in" ? 1.25 : 0.8))
    if (t.classList.contains("ed-copy")) {
      navigator.clipboard?.writeText(t.dataset.copy ?? "").then(
        () => {
          t.textContent = "Copied"
          setTimeout(() => (t.textContent = "Copy the citation (BibTeX)"), 1400)
        },
        () => {},
      )
    }
  })
  const away = (e: MouseEvent) => {
    if (!world.contains(e.target as Node)) for (const m of menus) m.open = false
  }
  const keys = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return
    for (const m of menus) m.open = false
    showPanel(null)
    showLog(false)
  }
  on(document, "click", away)
  on(document, "keydown", keys)
  on(pagesBox, "scroll", showPage)
  on($(".ed-figs"), "keydown", (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") showFig(fig - 1)
    if (e.key === "ArrowRight") showFig(fig + 1)
  })
  window.addCleanup(() => {
    offs.forEach((f) => f())
    clearTimeout(compiling)
  })
}

document.addEventListener("nav", () => {
  const world = document.querySelector<HTMLElement>(".jb-world.ed")
  if (world) setupEditor(world)
})
