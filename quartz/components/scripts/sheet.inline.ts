// The draughting cursor on a drawing sheet: two hairlines across the drawing
// and a status line that reads off the nearest station and the position in
// millimetres. In profile it gives the height above the baseline, in plan
// the half-breadth off the centreline; below the plan only the station and
// the distance from the forward perpendicular mean anything. Where the
// drawing has a body plan to the right, it gives the half-breadth and the
// height there instead.
//
// On a sheet with a graph, clicking the graph opens it full size.

function setupDrawingSheet(world: HTMLElement) {
  const paper = world.querySelector<HTMLElement>(".sh-paper")
  const img = world.querySelector<HTMLImageElement>(".sh-img")
  const cx = world.querySelector<HTMLElement>(".sh-cross-x")
  const cy = world.querySelector<HTMLElement>(".sh-cross-y")
  const status = world.querySelector<HTMLElement>(".sh-status")
  if (!paper || !img || !cx || !cy || !status) return
  const n = (k: string) => Number(img.dataset[k])
  const idle = status.textContent ?? ""

  // Where the image's own pixels sit inside the paper: it is scaled to fit
  // and centred, like object-fit: contain.
  const box = () => {
    const p = paper.getBoundingClientRect()
    const nw = img.naturalWidth || 1
    const nh = img.naturalHeight || 1
    const k = Math.min(p.width / nw, p.height / nh)
    const w = nw * k
    const h = nh * k
    return { p, k, x: (p.width - w) / 2, y: (p.height - h) / 2, w, h }
  }

  const hide = () => {
    cx.style.display = "none"
    cy.style.display = "none"
    status.textContent = idle
  }

  const move = (e: PointerEvent) => {
    const b = box()
    const lx = e.clientX - b.p.left
    const ly = e.clientY - b.p.top
    if (lx < b.x || lx > b.x + b.w || ly < b.y || ly > b.y + b.h) return hide()
    cx.style.cssText = `display:block;left:${b.x}px;width:${b.w}px;top:${ly}px`
    cy.style.cssText = `display:block;top:${b.y}px;height:${b.h}px;left:${lx}px`
    if (!Number.isFinite(n("fp"))) return
    const px = (lx - b.x) / b.k
    const py = (ly - b.y) / b.k
    const mm = n("mmpx")
    const z = `z ${((n("base") - py) * mm).toFixed(0)} mm above base`
    if (Number.isFinite(n("bp")) && px > n("bp")) {
      status.textContent =
        py < n("split")
          ? `Body plan   y ${(Math.abs(px - n("bpcl")) * mm).toFixed(0)} mm off CL   ${z}`
          : idle
      return
    }
    const x = (n("fp") - px) * mm
    const st = ((px - n("st0")) / (n("st10") - n("st0"))) * 10
    let text = `ST ${st.toFixed(1)}   x ${Math.abs(x).toFixed(0)} mm ${x < 0 ? "fwd" : "aft"} of FP`
    if (py < n("split")) text += `   ${z}`
    else if (py < n("plan")) text += `   y ${(Math.abs(n("cl") - py) * mm).toFixed(0)} mm off CL`
    status.textContent = text
  }

  // The boat switcher closes when you click elsewhere or press Escape.
  const boats = world.querySelector<HTMLDetailsElement>(".sh-boats")
  const away = (e: Event) => {
    if (boats?.open && !boats.contains(e.target as Node)) boats.open = false
  }
  const esc = (e: KeyboardEvent) => {
    if (e.key === "Escape" && boats?.open) {
      boats.open = false
      boats.querySelector("summary")?.focus()
    }
  }

  // The graph opens full size in a dialog; Escape, the close button or a
  // click outside it closes it again.
  const open = world.querySelector<HTMLButtonElement>(".shc-fig-open")
  const dialog = world.querySelector<HTMLDialogElement>(".shc-dialog")
  const close = world.querySelector<HTMLButtonElement>(".shc-close")
  const show = () => dialog?.showModal()
  const shut = () => dialog?.close()
  const outside = (e: MouseEvent) => {
    if (e.target === dialog) shut()
  }
  open?.addEventListener("click", show)
  close?.addEventListener("click", shut)
  dialog?.addEventListener("click", outside)

  paper.addEventListener("pointermove", move)
  paper.addEventListener("pointerleave", hide)
  document.addEventListener("click", away)
  document.addEventListener("keydown", esc)
  window.addCleanup(() => {
    paper.removeEventListener("pointermove", move)
    paper.removeEventListener("pointerleave", hide)
    document.removeEventListener("click", away)
    document.removeEventListener("keydown", esc)
    open?.removeEventListener("click", show)
    close?.removeEventListener("click", shut)
    dialog?.removeEventListener("click", outside)
    if (dialog?.open) dialog.close()
  })
}

document.addEventListener("nav", () => {
  const world = document.querySelector<HTMLElement>(".jb-world.sh")
  if (world) setupDrawingSheet(world)
})
