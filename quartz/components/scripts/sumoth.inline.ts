// The carbon on the SuMoth page catches the light. A plain weave has tows
// running both ways; as the light moves up and down the horizontal tows
// brighten, as it moves across the vertical ones do, and a soft gloss and the
// metal frames follow the pointer.

function setupCarbon(world: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  let frame = 0
  let nx = 0.3
  let ny = 0.2
  const apply = () => {
    frame = 0
    world.style.setProperty("--sh-h", (0.15 + 0.75 * ny).toFixed(3))
    world.style.setProperty("--sh-v", (0.15 + 0.75 * nx).toFixed(3))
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
  const world = document.querySelector<HTMLElement>(".jb-world.sm")
  if (world) setupCarbon(world)
})
