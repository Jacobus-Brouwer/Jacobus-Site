// The Firebrand Instruments page: the whole frame is a black four-layer
// circuit board, drawn to fit the window. Sizes are in millimetres, scaled so
// the Pico (21 x 51 mm) stands about 62 % of the window's height.
//
// What is on it, and how it is wired:
//   U1  Pico, through-hole on headers. GND and 3V3 pins reach their planes
//       directly, as through-hole pads do.
//   J1  8-pin SPI LCD module (VDD CS SI SCK A0 VSS RST LED), on SPI1:
//       SCK GP26, SI GP27 (SPI1 TX), CS GP28, A0 GP22, RST GP21.
//       Backlight: GP20 through R1 (100R) to the gate of Q1 (N-MOSFET),
//       which switches the LED pin to ground. C1 decouples VDD.
//   U2  RS485 transceiver (SP3485 pinout) on UART0: TX GP16 to DI,
//       RX GP17 from RO, GP18 to DE and /RE (that one on the bottom layer).
//       A and B go to J5, a 3-way terminal, with R3 (120R) across them.
//   J2-J4  JST XH sensor connectors on I2C1: SDA GP14, SCL GP15, with
//       R4 and R5 (4k7) pulling up to 3V3.
// Hover a trace or pad to light its net.

const GOLD = "#c9a032"
const PAD = "#d6b048"
const SILK = "#e8e8e8"
const DRILL = "#0a0a0a"

const NETS: Record<string, string> = {
  CS: "CS: LCD chip select, GP28",
  SI: "SI: LCD data, SPI1 TX on GP27",
  SCK: "SCK: LCD clock, SPI1 SCK on GP26",
  A0: "A0: LCD command or data, GP22",
  RST: "RST: LCD reset, GP21",
  BL: "BL: backlight PWM, GP20 to R1",
  GATE: "Q1 gate, from R1",
  LED: "LED: backlight, switched by Q1",
  VDD: "VDD: 3.3 V to the LCD",
  RX: "RX: RS485 receive, UART0 RX on GP17",
  TX: "TX: RS485 transmit, UART0 TX on GP16",
  DE: "DE: RS485 driver enable, GP18, under the board",
  A: "A: RS485 bus",
  B: "B: RS485 bus",
  GND: "GND",
  "3V3": "3V3",
  SDA: "SDA: sensor bus data, I2C1 SDA on GP14",
  SCL: "SCL: sensor bus clock, I2C1 SCL on GP15",
}

// Pico pins, top to bottom.
const LEFT = ["GP0", "GP1", "GND", "GP2", "GP3", "GP4", "GP5", "GND", "GP6", "GP7", "GP8", "GP9", "GND", "GP10", "GP11", "GP12", "GP13", "GND", "GP14", "GP15"]
const RIGHT = ["VBUS", "VSYS", "GND", "3V3_EN", "3V3", "ADC_VREF", "GP28", "AGND", "GP27", "GP26", "RUN", "GP22", "GND", "GP21", "GP20", "GP19", "GP18", "GND", "GP17", "GP16"]
const NET_OF_PIN: Record<string, string> = {
  GP28: "CS",
  GP27: "SI",
  GP26: "SCK",
  GP22: "A0",
  GP21: "RST",
  GP20: "BL",
  GP18: "DE",
  GP17: "RX",
  GP16: "TX",
  GP14: "SDA",
  GP15: "SCL",
  GND: "GND",
  AGND: "GND",
  "3V3": "3V3",
}

const f = (v: number) => v.toFixed(1)

function draw(world: HTMLElement) {
  const svg = world.querySelector<SVGSVGElement>(".fb-board")
  const lcd = world.querySelector<HTMLElement>(".fb-lcd")
  const proj = world.querySelector<HTMLElement>(".fb-projects")
  if (!svg || !lcd || !proj) return
  const W = world.clientWidth
  const H = world.clientHeight
  if (window.matchMedia("(max-width: 760px)").matches || W < 200 || H < 200) {
    svg.innerHTML = ""
    lcd.removeAttribute("style")
    proj.removeAttribute("style")
    return
  }

  const s = Math.min((0.62 * H) / 51, W / 125) // px per mm
  const Wm = W / s
  const Hm = H / s
  const out: string[] = []
  const add = (x: string) => out.push(x)

  // Drawing helpers, all in millimetres.
  const trace = (net: string, pts: [number, number][], w = 0.3) =>
    add(
      `<polyline class="fb-trace" data-net="${net}" points="${pts.map(([x, y]) => `${f(x * s)},${f(y * s)}`).join(" ")}" stroke-width="${f(w * s)}"/>`,
    )
  const via = (net: string, x: number, y: number) =>
    add(
      `<g class="fb-pad" data-net="${net}"><circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(0.55 * s)}" fill="${PAD}"/><circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(0.25 * s)}" fill="${DRILL}"/></g>`,
    )
  const tht = (net: string, x: number, y: number, r = 0.85, square = false) =>
    add(
      `<g class="fb-pad" data-net="${net}">${
        square
          ? `<rect x="${f((x - r) * s)}" y="${f((y - r) * s)}" width="${f(2 * r * s)}" height="${f(2 * r * s)}" fill="${PAD}"/>`
          : `<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(r * s)}" fill="${PAD}"/>`
      }<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(r * 0.5 * s)}" fill="${DRILL}"/></g>`,
    )
  const smd = (net: string, x: number, y: number, w: number, h: number) =>
    add(
      `<rect class="fb-pad" data-net="${net}" x="${f((x - w / 2) * s)}" y="${f((y - h / 2) * s)}" width="${f(w * s)}" height="${f(h * s)}" rx="${f(0.08 * s)}" fill="${PAD}"/>`,
    )
  const silk = (x: number, y: number, text: string, size = 1.2, anchor = "start", cls = "fb-silk") =>
    add(
      `<text class="${cls}" x="${f(x * s)}" y="${f(y * s)}" font-size="${f(size * s)}" text-anchor="${anchor}">${text}</text>`,
    )
  // Bus routing: traces leave their pads horizontally, bend 45 degrees in
  // parallel, then run horizontally into their targets. Ordered top to
  // bottom, a lower trace's diagonal sits on a line x + y = C a little further
  // out, which keeps the bus from crossing itself.
  const busUp = (runs: { net: string; x0: number; y0: number; y1: number; x1: number }[], lastBend: number) => {
    const gap = 1.7
    const n = runs.length
    const cLast = lastBend + runs[n - 1].y0
    runs.forEach((r, k) => {
      const c = cLast - (n - 1 - k) * gap
      const xb = c - r.y0
      const xe = c - r.y1
      trace(r.net, [
        [r.x0, r.y0],
        [xb, r.y0],
        [xe, r.y1],
        [r.x1, r.y1],
      ])
    })
  }

  // ---------------------------------------------------------------- layout
  const px = 12 // Pico, left edge
  const py = 4.5 // Pico, top edge
  const pinY = (i: number) => py + 1.37 + 2.54 * i
  const xl = px + 1.61
  const xr = px + 19.39

  const lcdL = Math.max(0.6 * Wm, 78)
  const lcdR = Wm - 2.5
  const lcdT = 2.5
  const lcdB = 31.5
  const hx = lcdL + 2.2 // LCD header pads
  const hy = (i: number) => 17 - 3.5 * 2.54 + 2.54 * i

  const Ty = 40.3 // RS485 terminal, middle pin
  const Uy = Ty - 0.635 // transceiver
  const Ux = Wm - 21
  const termX = Wm - 11.6
  const projL = lcdL - 2
  const projT = Ty + 5.6 + 2.2
  const jy = Hm - 7 // sensor connectors

  // ---------------------------------------------------------------- copper
  // LCD signals and the backlight, from the Pico's right-hand pins.
  const yBL = 28.5
  busUp(
    [
      { net: "CS", x0: xr, y0: pinY(6), y1: hy(1), x1: hx },
      { net: "SI", x0: xr, y0: pinY(8), y1: hy(2), x1: hx },
      { net: "SCK", x0: xr, y0: pinY(9), y1: hy(3), x1: hx },
      { net: "A0", x0: xr, y0: pinY(11), y1: hy(4), x1: hx },
      { net: "RST", x0: xr, y0: pinY(13), y1: hy(6), x1: hx },
      { net: "BL", x0: xr, y0: pinY(14), y1: yBL, x1: lcdL - 15.8 },
    ],
    xr + 3.5,
  )
  const r1 = lcdL - 15
  const qx = lcdL - 7
  const qy = yBL + 0.95
  trace("GATE", [
    [r1 + 0.8, yBL],
    [qx - 1.1, yBL],
  ])
  trace("GND", [
    [qx - 1.1, qy + 0.95],
    [qx - 3.4, qy + 0.95],
  ])
  trace("LED", [
    [qx + 1.1, qy],
    [qx + 2.6, qy],
    [qx + 2.6, hy(7) + 1.5],
    [qx + 4.1, hy(7)],
    [hx, hy(7)],
  ])
  trace("VDD", [
    [lcdL - 3, hy(0)],
    [hx, hy(0)],
  ], 0.5)
  trace("GND", [
    [lcdL - 3, hy(0) - 1.6],
    [lcdL - 3, hy(0) - 3.2],
  ], 0.4)

  // RS485: UART0 to the transceiver, then A and B to the terminal.
  const uL = Ux - 2.7
  const uR = Ux + 2.7
  const eRX = projL - 2.5
  const cRX = eRX + (Uy - 1.905)
  ;[
    { net: "RX", y0: pinY(18), y1: Uy - 1.905, c: cRX },
    { net: "TX", y0: pinY(19), y1: Uy + 1.905, c: cRX + 1.7 },
  ].forEach((r) =>
    trace(r.net, [
      [xr, r.y0],
      [r.c - r.y0, r.y0],
      [r.c - r.y1, r.y1],
      [uL, r.y1],
    ]),
  )
  trace("DE", [
    [xr, pinY(16)],
    [xr + 3.6, pinY(16)],
  ])
  trace("DE", [
    [uL, Uy - 0.635],
    [uL - 1, Uy - 0.635],
    [uL - 1, Uy + 0.635],
    [uL, Uy + 0.635],
  ])
  trace("DE", [
    [uL - 1, Uy],
    [uL - 2.2, Uy],
  ])
  trace("B", [
    [uR, Uy - 0.635],
    [uR + 1.5, Uy - 0.635],
    [uR + 1.5 + (Uy - 0.635 - (Ty - 3.5)), Ty - 3.5],
    [termX, Ty - 3.5],
  ])
  trace("A", [
    [uR, Ty],
    [termX, Ty],
  ])
  trace("GND", [
    [uR, Uy + 1.905],
    [uR + 1.5, Uy + 1.905],
    [uR + 1.5 + (Ty + 3.5 - (Uy + 1.905)), Ty + 3.5],
    [termX, Ty + 3.5],
  ])
  trace("B", [
    [termX - 2.1, Ty - 3.5],
    [termX - 2.1, Ty - 2.6],
  ])
  trace("A", [
    [termX - 2.1, Ty - 0.9],
    [termX - 2.1, Ty],
  ])
  trace("3V3", [
    [uR, Uy - 1.905],
    [uR, Uy - 4.0],
    [uR - 1.8, Uy - 4.0],
  ], 0.4)
  trace("GND", [
    [uR, Uy - 5.6],
    [uR, Uy - 7.0],
  ], 0.4)

  // Sensor bus: SDA under the connectors, SCL over them.
  const jx = [0.22, 0.36, 0.5].map((k) => k * Wm)
  const ySDA = Hm - 2.6
  const ySCL = jy - 2.9 - 1.4
  trace("SDA", [
    [xl, pinY(18)],
    [8.4, pinY(18)],
    [8.4, ySDA],
    [jx[2] + 1.25, ySDA],
  ])
  trace("SCL", [
    [xl, pinY(19)],
    [9.6, pinY(19)],
    [9.6, ySCL],
    [jx[2] + 3.75, ySCL],
  ])
  jx.forEach((x) => {
    trace("SDA", [
      [x + 1.25, ySDA],
      [x + 1.25, jy],
    ])
    trace("SCL", [
      [x + 3.75, ySCL],
      [x + 3.75, jy],
    ])
  })
  const pullY = pinY(19) + 6
  trace("SDA", [
    [8.4, pullY],
    [6.6, pullY],
  ])
  trace("SCL", [
    [9.6, pullY + 2],
    [11.4, pullY + 2],
  ])

  // ---------------------------------------------------------------- pads and parts
  // Pico header pads.
  LEFT.forEach((p, i) => tht(NET_OF_PIN[p] ?? "", xl, pinY(i), 0.85, i === 0))
  RIGHT.forEach((p, i) => tht(NET_OF_PIN[p] ?? "", xr, pinY(i)))

  // R1, Q1 and C1 beside the LCD header.
  smd("BL", r1 - 0.8, yBL, 0.9, 0.95)
  smd("GATE", r1 + 0.8, yBL, 0.9, 0.95)
  add(`<rect x="${f((r1 - 0.4) * s)}" y="${f((yBL - 0.4) * s)}" width="${f(0.8 * s)}" height="${f(0.8 * s)}" fill="#151515"/>`)
  silk(r1, yBL - 1.3, "R1", 1.1, "middle")
  add(`<rect x="${f((qx - 0.65) * s)}" y="${f((qy - 1.45) * s)}" width="${f(1.3 * s)}" height="${f(2.9 * s)}" rx="${f(0.1 * s)}" fill="#151515" stroke="#2a2a2a" stroke-width="${f(0.08 * s)}"/>`)
  smd("GATE", qx - 1.1, qy - 0.95, 0.9, 0.7)
  smd("GND", qx - 1.1, qy + 0.95, 0.9, 0.7)
  smd("LED", qx + 1.1, qy, 0.9, 0.7)
  via("GND", qx - 3.4, qy + 0.95)
  silk(qx, qy - 2.1, "Q1", 1.1, "middle")
  smd("VDD", lcdL - 3, hy(0), 0.95, 0.9)
  smd("GND", lcdL - 3, hy(0) - 1.6, 0.95, 0.9)
  via("GND", lcdL - 3, hy(0) - 3.2)
  silk(lcdL - 4.3, hy(0) - 0.4, "C1", 1.1, "end")

  // U2, C2 and R3 by the terminal.
  add(`<rect x="${f((Ux - 1.95) * s)}" y="${f((Uy - 2.45) * s)}" width="${f(3.9 * s)}" height="${f(4.9 * s)}" rx="${f(0.15 * s)}" fill="#151515" stroke="#2a2a2a" stroke-width="${f(0.08 * s)}"/>`)
  add(`<circle cx="${f((Ux - 1.3) * s)}" cy="${f((Uy - 1.8) * s)}" r="${f(0.25 * s)}" fill="#2c2c2c"/>`)
  ;["RX", "DE", "DE", "TX"].forEach((n, i) => smd(n, uL, Uy - 1.905 + 1.27 * i, 1.55, 0.6))
  ;["3V3", "B", "A", "GND"].forEach((n, i) => smd(n, uR, Uy - 1.905 + 1.27 * i, 1.55, 0.6))
  via("DE", uL - 2.2, Uy)
  via("DE", xr + 3.6, pinY(16))
  silk(Ux, Uy + 4.1, "U2", 1.1, "middle")
  smd("3V3", uR, Uy - 4.0, 0.95, 0.9)
  smd("GND", uR, Uy - 5.6, 0.95, 0.9)
  via("3V3", uR - 1.8, Uy - 4.0)
  via("GND", uR, Uy - 7.0)
  silk(uR + 1.2, Uy - 4.5, "C2", 1.1)
  smd("B", termX - 2.1, Ty - 2.6, 0.95, 0.9)
  smd("A", termX - 2.1, Ty - 0.9, 0.95, 0.9)
  silk(termX - 3.0, Ty - 1.4, "R3", 1.1, "end")

  // R4 and R5, the I2C pull-ups.
  smd("SDA", 6.6, pullY, 0.9, 0.95)
  smd("3V3", 6.6, pullY + 1.6, 0.9, 0.95)
  via("3V3", 6.6, pullY + 3.1)
  smd("SCL", 11.4, pullY + 2, 0.9, 0.95)
  smd("3V3", 11.4, pullY + 3.6, 0.9, 0.95)
  via("3V3", 11.4, pullY + 5.1)
  silk(5.2, pullY + 1.2, "R4", 1.1, "end")
  silk(12.8, pullY + 3.2, "R5", 1.1)

  // ---------------------------------------------------------------- the Pico
  const pico: string[] = []
  const P = (x: string) => pico.push(x)
  P(`<rect x="0" y="0" width="21" height="51" rx="0.8" fill="#1e5c37"/>`)
  for (let i = 0; i < 20; i++) {
    const y = 1.37 + 2.54 * i
    P(`<rect x="-0.05" y="${y - 0.75}" width="2.6" height="1.5" rx="0.3" fill="${PAD}"/>`)
    P(`<rect x="18.45" y="${y - 0.75}" width="2.6" height="1.5" rx="0.3" fill="${PAD}"/>`)
    P(`<circle cx="1.61" cy="${y}" r="0.5" fill="${DRILL}"/><circle cx="19.39" cy="${y}" r="0.5" fill="${DRILL}"/>`)
    P(`<text x="2.95" y="${y + 0.37}" font-size="1.05" fill="${SILK}">${LEFT[i]}</text>`)
    P(`<text x="18.05" y="${y + 0.37}" font-size="1.05" fill="${SILK}" text-anchor="end">${RIGHT[i]}</text>`)
  }
  P(`<rect x="6.6" y="-1.3" width="7.8" height="5.6" rx="0.6" fill="#b9bdc3" stroke="#8c9096" stroke-width="0.15"/>`)
  P(`<rect x="8" y="-1.05" width="5" height="1.9" rx="0.3" fill="#62666c"/>`)
  // Parts kept to the middle of the board, clear of the pin labels.
  P(`<rect x="6.8" y="5.8" width="3.4" height="3.4" rx="0.4" fill="#e9e9e4"/><circle cx="8.5" cy="7.5" r="1.1" fill="#f6f6f1" stroke="#c8c8c2" stroke-width="0.12"/>`)
  P(`<rect class="fb-led" x="11.4" y="6.4" width="1.2" height="0.75" rx="0.1"/>`)
  P(`<rect x="6.9" y="10.6" width="3" height="3" rx="0.3" fill="#2d2d2d"/>`)
  P(`<rect x="11" y="10.6" width="2.4" height="2.4" rx="0.2" fill="#161616"/>`)
  P(`<rect x="9.8" y="14.6" width="3.2" height="2.5" rx="0.3" fill="#c4c8cd"/>`)
  P(`<rect x="7" y="18.6" width="7" height="7" rx="0.3" fill="#141414" stroke="#2a2a2a" stroke-width="0.12"/><circle cx="7.7" cy="19.3" r="0.22" fill="#3a3a3a"/>`)
  P(`<rect x="8.5" y="28.2" width="4" height="2.6" rx="0.2" fill="#141414"/>`)
  ;[
    [7.2, 15.2],
    [7.2, 16.4],
    [13, 11.2],
    [11.3, 26.6],
    [9.1, 26.6],
    [7.4, 32.4],
    [9.4, 32.4],
    [11.4, 32.4],
    [10, 36.2],
    [10, 40.4],
  ].forEach(([x, y]) => P(`<rect x="${x}" y="${y}" width="1" height="0.55" fill="#c3a57a"/>`))
  ;[8, 10.5, 13].forEach((x) => P(`<circle cx="${x}" cy="49.6" r="0.55" fill="${PAD}"/>`))
  P(`<text x="7.2" y="48" font-size="0.9" fill="${SILK}" text-anchor="middle">SWCLK</text>`)
  P(`<text x="13.8" y="48" font-size="0.9" fill="${SILK}" text-anchor="middle">SWDIO</text>`)
  add(`<g class="fb-pico" transform="translate(${f(px * s)},${f(py * s)}) scale(${s.toFixed(4)})">${pico.join("")}</g>`)
  silk(px + 3, py - 1.8, "U1", 1.2)

  // ---------------------------------------------------------------- LCD module
  add(`<rect x="${f(lcdL * s)}" y="${f(lcdT * s)}" width="${f((lcdR - lcdL) * s)}" height="${f((lcdB - lcdT) * s)}" rx="${f(0.6 * s)}" fill="#123c6e"/>`)
  ;[
    [lcdL + 1.8, lcdT + 1.8],
    [lcdR - 1.8, lcdT + 1.8],
    [lcdL + 1.8, lcdB - 1.8],
    [lcdR - 1.8, lcdB - 1.8],
  ].forEach(([x, y]) =>
    add(`<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(1.2 * s)}" fill="#cfd3d8"/><circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(0.7 * s)}" fill="${DRILL}"/>`),
  )
  const lcdPins = ["VDD", "CS", "SI", "SCK", "A0", "VSS", "RST", "LED"]
  const lcdNets = ["VDD", "CS", "SI", "SCK", "A0", "GND", "RST", "LED"]
  lcdPins.forEach((p, i) => {
    tht(lcdNets[i], hx, hy(i), 0.8, i === 0)
    silk(hx + 1.3, hy(i) + 0.4, p, 1.05)
  })
  const gl = lcdL + 8.2
  const gt = lcdT + 3.6
  const gr = lcdR - 4.4
  const gb = lcdB - 3.6
  add(`<rect x="${f((gl - 1.1) * s)}" y="${f((gt - 1.1) * s)}" width="${f((gr - gl + 2.2) * s)}" height="${f((gb - gt + 2.2) * s)}" rx="${f(0.4 * s)}" fill="#2b2e33" stroke="#9aa0a7" stroke-width="${f(0.2 * s)}"/>`)
  add(`<rect class="fb-glass" x="${f(gl * s)}" y="${f(gt * s)}" width="${f((gr - gl) * s)}" height="${f((gb - gt) * s)}"/>`)
  silk(lcdL - 1, lcdT + 1.3, "J1", 1.2, "end")
  lcd.style.cssText = `left:${f(gl * s)}px;top:${f(gt * s)}px;width:${f((gr - gl) * s)}px;height:${f((gb - gt) * s)}px;--fb-lcd-size:${f(Math.max(12, Math.min(18, ((gb - gt) * s) / 13)))}px`

  // ---------------------------------------------------------------- RS485 terminal
  ;[
    ["B", Ty - 3.5],
    ["A", Ty],
    ["GND", Ty + 3.5],
  ].forEach(([n, y]) => {
    tht(n as string, termX, y as number, 1.05)
    silk(termX, (y as number) - 1.55, n === "GND" ? "G" : (n as string), 1.05, "middle")
  })
  const tl = Wm - 10.2
  add(`<rect x="${f(tl * s)}" y="${f((Ty - 5.6) * s)}" width="${f(8.2 * s)}" height="${f(11.2 * s)}" rx="${f(0.4 * s)}" fill="#2f63c4" stroke="#24509f" stroke-width="${f(0.15 * s)}"/>`)
  ;[Ty - 3.5, Ty, Ty + 3.5].forEach((y) => {
    add(`<circle cx="${f((tl + 3.2) * s)}" cy="${f(y * s)}" r="${f(1.25 * s)}" fill="#c3c7cd" stroke="#8d9198" stroke-width="${f(0.12 * s)}"/>`)
    add(`<line x1="${f((tl + 2.3) * s)}" y1="${f((y + 0.6) * s)}" x2="${f((tl + 4.1) * s)}" y2="${f((y - 0.6) * s)}" stroke="#55595f" stroke-width="${f(0.35 * s)}" stroke-linecap="round"/>`)
    add(`<rect x="${f((tl + 6.2) * s)}" y="${f((y - 1) * s)}" width="${f(1.6 * s)}" height="${f(2 * s)}" rx="${f(0.2 * s)}" fill="#152f63"/>`)
  })
  silk(tl + 4.1, Ty - 6.4, "J5 RS485", 1.2, "middle")

  // ---------------------------------------------------------------- sensor connectors
  jx.forEach((x, i) => {
    const nets = ["GND", "3V3", "SDA", "SCL"]
    nets.forEach((n, k) => tht(n, x + k * 2.5, jy, 0.75, k === 0))
    const cx = x + 3.75
    add(`<rect x="${f((cx - 6.2) * s)}" y="${f((jy - 2.9) * s)}" width="${f(12.4 * s)}" height="${f(5.75 * s)}" rx="${f(0.3 * s)}" fill="#e8e1cf" stroke="#bcb39c" stroke-width="${f(0.12 * s)}"/>`)
    add(`<rect x="${f((cx - 5.4) * s)}" y="${f((jy - 2.1) * s)}" width="${f(10.8 * s)}" height="${f(3.6 * s)}" rx="${f(0.2 * s)}" fill="#d3c9b0"/>`)
    nets.forEach((_, k) =>
      add(`<rect x="${f((x + k * 2.5 - 0.32) * s)}" y="${f((jy - 0.32) * s)}" width="${f(0.64 * s)}" height="${f(0.64 * s)}" fill="${PAD}"/>`),
    )
    ;[-3, 3].forEach((d) =>
      add(`<rect x="${f((cx + d - 0.9) * s)}" y="${f((jy + 2.1) * s)}" width="${f(1.8 * s)}" height="${f(0.7 * s)}" fill="#bfb59b"/>`),
    )
    silk(cx - 6.8, jy + 0.4, `J${i + 2}`, 1.2, "end")
  })

  // ---------------------------------------------------------------- mounting holes
  ;[
    [4, 4],
    [4, Hm - 4],
  ].forEach(([x, y]) => {
    add(`<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(3.2 * s)}" fill="${PAD}"/>`)
    add(`<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(2.75 * s)}" fill="url(#fb-screw)" stroke="#6d7279" stroke-width="${f(0.12 * s)}"/>`)
    add(`<g transform="rotate(18 ${f(x * s)} ${f(y * s)})" stroke="#3a3e44" stroke-width="${f(0.55 * s)}" stroke-linecap="round"><line x1="${f((x - 1.25) * s)}" y1="${f(y * s)}" x2="${f((x + 1.25) * s)}" y2="${f(y * s)}"/><line x1="${f(x * s)}" y1="${f((y - 1.25) * s)}" x2="${f(x * s)}" y2="${f((y + 1.25) * s)}"/></g>`)
  })

  // ---------------------------------------------------------------- silkscreen
  add(`<text class="fb-jab" x="${f(4 * s)}" y="${f(18 * s)}" font-size="${f(4.6 * s)}" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 ${f(4 * s)} ${f(18 * s)})" stroke-width="${f(0.16 * s)}">JAB</text>`)
  const bandT = 59
  const bandB = ySCL - 1.6
  const big = Math.max(4, Math.min((bandB - bandT) / 1.3, (projL - 17) / 4.6))
  const small = big * 0.42
  const b1 = bandT + 0.66 * big
  silk(15, b1, "Firebrand", big, "start", "fb-silk fb-title")
  silk(15 + big * 1.25, b1 + 0.36 * big + 0.66 * small, "Instruments", small, "start", "fb-silk fb-title")
  silk(px, py + 51 + 1.9, "hover a trace", 1.3, "start", "fb-silk fb-readout")
  silk(projL, projT - 0.7, "PROJECTS", 1.2)

  svg.setAttribute("viewBox", `0 0 ${W} ${H}`)
  svg.innerHTML =
    `<defs><radialGradient id="fb-screw" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e6e9ed"/><stop offset="1" stop-color="#8b9097"/></radialGradient></defs>` +
    out.join("")

  // The projects stack sits in a silkscreened outline at the bottom right.
  proj.style.cssText = `left:${f(projL * s)}px;top:${f(projT * s)}px;width:${f((Wm - 2.5 - projL) * s)}px;height:${f(H - 2.5 * s - projT * s)}px`
}

function setupBoard(world: HTMLElement) {
  const svg = world.querySelector<SVGSVGElement>(".fb-board")
  if (!svg) return
  let frame = 0
  const redraw = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => draw(world))
  }
  const ro = new ResizeObserver(redraw)
  ro.observe(world)
  draw(world)
  document.fonts?.ready.then(redraw)

  // Light a net, and name it, while the pointer is over one of its traces or pads.
  let lit = ""
  const light = (net: string) => {
    if (net === lit) return
    lit = net
    svg.querySelectorAll(".is-lit").forEach((e) => e.classList.remove("is-lit"))
    const read = svg.querySelector(".fb-readout")
    if (net) svg.querySelectorAll(`[data-net="${CSS.escape(net)}"]`).forEach((e) => e.classList.add("is-lit"))
    if (read) read.textContent = net ? (NETS[net] ?? net) : "hover a trace"
  }
  const over = (e: Event) => {
    const el = (e.target as Element).closest?.("[data-net]") as SVGElement | null
    light(el?.dataset.net ?? "")
  }
  svg.addEventListener("pointerover", over)
  svg.addEventListener("pointerleave", () => light(""))
  window.addCleanup(() => {
    ro.disconnect()
    cancelAnimationFrame(frame)
    svg.removeEventListener("pointerover", over)
  })
}

document.addEventListener("nav", () => {
  const world = document.querySelector<HTMLElement>(".jb-world.fb")
  if (world) setupBoard(world)
})
