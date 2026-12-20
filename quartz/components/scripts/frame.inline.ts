// Keeps the local time in the frame up to date (UK time, where Jacobus is).
const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hour: "2-digit",
  minute: "2-digit",
})

function tick() {
  const now = format.format(new Date())
  for (const el of document.querySelectorAll<HTMLElement>("[data-clock]")) {
    el.textContent = `${el.dataset.clock} ${now}`
  }
}

document.addEventListener("nav", () => {
  tick()
  const timer = window.setInterval(tick, 20000)
  window.addCleanup(() => window.clearInterval(timer))
})
