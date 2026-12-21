// The tidal turbine page's palette switch: every plan between its day and
// night images, as on an ECDIS. The choice is remembered in this browser.

const TC_KEY = "jb-chart-palette"

function setupChartPalette(world: HTMLElement) {
  const buttons = Array.from(world.querySelectorAll<HTMLButtonElement>(".tc-switch button"))
  const set = (p: string) => {
    world.classList.toggle("is-day", p === "day")
    world.classList.toggle("is-night", p !== "day")
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.palette === p))
  }
  let saved: string | null = null
  try {
    saved = localStorage.getItem(TC_KEY)
  } catch {}
  if (saved === "day" || saved === "night") set(saved)
  const click = (e: Event) => {
    const p = (e.currentTarget as HTMLButtonElement).dataset.palette ?? "night"
    set(p)
    try {
      localStorage.setItem(TC_KEY, p)
    } catch {}
  }
  for (const b of buttons) b.addEventListener("click", click)
  window.addCleanup(() => {
    for (const b of buttons) b.removeEventListener("click", click)
  })
}

document.addEventListener("nav", () => {
  const world = document.querySelector<HTMLElement>(".jb-world.tc")
  if (world) setupChartPalette(world)
})
