// The carbon on the SuMoth page, and under the 9.15 m boat's drawing sheet,
// catches the light: a soft gloss on the laminate and the shine on the metal
// frames follow the pointer.

function setupCarbon(world: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  let frame = 0
  let nx = 0.3
  let ny = 0.2
  const apply = () => {
    frame = 0
    world.style.setProperty("--gx", `${(nx * 100).toFixed(1)}%`)
    world.style.setProperty("--gy", `${(ny * 100).toFixed(1)}%`)
    world.style.setProperty("--mx", nx.toFixed(3))
  }
  const move = (e: PointerEvent) => {
    const r = world.getBoundingClientRect()
    nx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    ny = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    if (!frame) frame = requestAnimationFrame(apply)
  }
  world.addEventListener("pointermove", move)
  window.addCleanup(() => {
    world.removeEventListener("pointermove", move)
    cancelAnimationFrame(frame)
  })
}

document.addEventListener("nav", () => {
  const world = document.querySelector<HTMLElement>(".jb-world.sm, .jb-world.shc")
  if (world) setupCarbon(world)
})
