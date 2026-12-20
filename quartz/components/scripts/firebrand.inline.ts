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
//   SW1-SW3  Through-hole keys from GP2, GP3, GP4 to ground (internal
//       pull-ups), routed on the bottom layer.
//   U2  RS485 transceiver (SP3485 pinout) on UART0: TX GP16 to DI,
//       RX GP17 from RO, GP18 to DE and /RE (on the bottom layer).
//       A and B go to J5, a 3-way terminal, with R3 (120R) across them.
//   J2-J4  JST XH sensor connectors on I2C1: SDA GP14, SCL GP15, with
//       R4 and R5 (4k7) pulling up to 3V3. A wind sensor is plugged into J4
//       and a log (boat speed) into J3; true wind is worked out from the two.
// Hover a trace or pad to light its net. The board can be turned over.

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
  DE: "DE: RS485 driver enable, GP18, on the bottom layer",
  A: "A: RS485 bus",
  B: "B: RS485 bus",
  K1: "K1: About key, GP2, on the bottom layer",
  K2: "K2: Wind key, GP3, on the bottom layer",
  K3: "K3: Light key, GP4, on the bottom layer",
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
  GP2: "K1",
  GP3: "K2",
  GP4: "K3",
  GND: "GND",
  AGND: "GND",
  "3V3": "3V3",
}

const f = (v: number) => v.toFixed(1)
type FbPt = [number, number]
type FbHole = { net: string; x: number; y: number; r: number; square?: boolean; via?: boolean }

function draw(world: HTMLElement) {
  const svg = world.querySelector<SVGSVGElement>(".fb-board")
  const back = world.querySelector<SVGSVGElement>(".fb-board-back")
  const lcd = world.querySelector<HTMLElement>(".fb-lcd")
  const proj = world.querySelector<HTMLElement>(".fb-projects")
  const keys = [...world.querySelectorAll<HTMLElement>(".fb-key")]
  const turn = world.querySelector<HTMLElement>(".fb-turn")
  if (!svg || !back || !lcd || !proj || !turn) return
  const W = world.clientWidth
  const H = world.clientHeight
  if (window.matchMedia("(max-width: 760px)").matches || W < 200 || H < 200) {
    svg.innerHTML = ""
    back.innerHTML = ""
    for (const el of [lcd, proj, turn, ...keys]) el.removeAttribute("style")
    return
  }

  const s = Math.min((0.62 * H) / 51, W / 125) // px per mm
  const Wm = W / s
  const Hm = H / s
  const out: string[] = []
  const add = (x: string) => out.push(x)
  const holes: FbHole[] = []

  // Drawing helpers, all in millimetres.
  const pts = (p: FbPt[]) => p.map(([x, y]) => `${f(x * s)},${f(y * s)}`).join(" ")
  const trace = (net: string, p: FbPt[], w = 0.3) =>
    add(`<polyline class="fb-trace" data-net="${net}" points="${pts(p)}" stroke-width="${f(w * s)}"/>`)
  const via = (net: string, x: number, y: number) => {
    holes.push({ net, x, y, r: 0.55, via: true })
    add(
      `<g class="fb-pad" data-net="${net}"><circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(0.55 * s)}" fill="${PAD}"/><circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(0.25 * s)}" fill="${DRILL}"/></g>`,
    )
  }
  const tht = (net: string, x: number, y: number, r = 0.85, square = false) => {
    holes.push({ net, x, y, r, square })
    add(
      `<g class="fb-pad" data-net="${net}">${
        square
          ? `<rect x="${f((x - r) * s)}" y="${f((y - r) * s)}" width="${f(2 * r * s)}" height="${f(2 * r * s)}" fill="${PAD}"/>`
          : `<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(r * s)}" fill="${PAD}"/>`
      }<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(r * 0.5 * s)}" fill="${DRILL}"/></g>`,
    )
  }
  const smd = (net: string, x: number, y: number, w: number, h: number) =>
    add(
      `<rect class="fb-pad" data-net="${net}" x="${f((x - w / 2) * s)}" y="${f((y - h / 2) * s)}" width="${f(w * s)}" height="${f(h * s)}" rx="${f(0.08 * s)}" fill="${PAD}"/>`,
    )
  const silk = (x: number, y: number, text: string, size = 1.2, anchor = "start", cls = "fb-silk") =>
    add(
      `<text class="${cls}" x="${f(x * s)}" y="${f(y * s)}" font-size="${f(size * s)}" text-anchor="${anchor}">${text}</text>`,
    )
  const rect = (x: number, y: number, w: number, h: number, attrs: string) =>
    add(`<rect x="${f(x * s)}" y="${f(y * s)}" width="${f(w * s)}" height="${f(h * s)}" ${attrs}/>`)

  // Bus routing: traces leave their pads horizontally, bend 45 degrees in
  // parallel, then run horizontally into their targets. Ordered top to
  // bottom, a lower trace's diagonal sits on a line x + y = C a little further
  // out, which keeps the bus from crossing itself.
  const busUp = (runs: { net: string; x0: number; y0: number; y1: number; x1: number }[], lastBend: number) => {
    const n = runs.length
    const cLast = lastBend + runs[n - 1].y0
    runs.forEach((r, k) => {
      const c = cLast - (n - 1 - k) * 1.7
      trace(r.net, [
        [r.x0, r.y0],
        [c - r.y0, r.y0],
        [c - r.y1, r.y1],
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

  const swY = 6
  const swX = [lcdL - 33.5, lcdL - 23.5, lcdL - 13.5]

  const Ty = 40.3 // RS485 terminal, middle pin
  const Uy = Ty - 0.635 // transceiver
  const Ux = Wm - 21
  const termX = Wm - 11.6
  const tl = Wm - 10.2 // terminal body
  const projL = lcdL - 2
  const projT = Ty + 5.6 + 2.2
  const jy = Hm - 7 // sensor connectors
  const jx = [0.22, 0.36, 0.5].map((k) => k * Wm)
  const ySDA = Hm - 2.6
  const ySCL = jy - 2.9 - 1.4

  const bandT = 59
  const bandB = ySCL - 1.6
  const big = Math.max(4, Math.min((bandB - bandT) / 1.3, (projL - 17 - 27) / 4.6)) // leaves room for the wind sensor
  const small = big * 0.42
  const titleR = 15 + 4.5 * big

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
  trace(
    "VDD",
    [
      [lcdL - 3, hy(0)],
      [hx, hy(0)],
    ],
    0.5,
  )
  trace(
    "GND",
    [
      [lcdL - 3, hy(0) - 1.6],
      [lcdL - 3, hy(0) - 3.2],
    ],
    0.4,
  )

  // RS485: UART0 to the transceiver, then A and B to the terminal.
  const uL = Ux - 2.7
  const uR = Ux + 2.7
  const cRX = projL - 2.5 + (Uy - 1.905)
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
  trace(
    "3V3",
    [
      [uR, Uy - 1.905],
      [uR, Uy - 4.0],
      [uR - 1.8, Uy - 4.0],
    ],
    0.4,
  )
  trace(
    "GND",
    [
      [uR, Uy - 5.6],
      [uR, Uy - 7.0],
    ],
    0.4,
  )

  // Sensor bus: SDA under the connectors, SCL over them.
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
  LEFT.forEach((p, i) => tht(NET_OF_PIN[p] ?? "", xl, pinY(i), 0.85, i === 0))
  RIGHT.forEach((p, i) => tht(NET_OF_PIN[p] ?? "", xr, pinY(i)))

  // R1, Q1 and C1 beside the LCD header.
  smd("BL", r1 - 0.8, yBL, 0.9, 0.95)
  smd("GATE", r1 + 0.8, yBL, 0.9, 0.95)
  rect(r1 - 0.4, yBL - 0.4, 0.8, 0.8, `fill="#151515"`)
  silk(r1, yBL - 1.3, "R1", 1.1, "middle")
  rect(qx - 0.65, qy - 1.45, 1.3, 2.9, `rx="${f(0.1 * s)}" fill="#151515" stroke="#2a2a2a" stroke-width="${f(0.08 * s)}"`)
  smd("GATE", qx - 1.1, qy - 0.95, 0.9, 0.7)
  smd("GND", qx - 1.1, qy + 0.95, 0.9, 0.7)
  smd("LED", qx + 1.1, qy, 0.9, 0.7)
  via("GND", qx - 3.4, qy + 0.95)
  silk(qx, qy - 2.1, "Q1", 1.1, "middle")
  smd("VDD", lcdL - 3, hy(0), 0.95, 0.9)
  smd("GND", lcdL - 3, hy(0) - 1.6, 0.95, 0.9)
  via("GND", lcdL - 3, hy(0) - 3.2)
  silk(lcdL - 4.3, hy(0) - 0.4, "C1", 1.1, "end")

  // The keys: through-hole tact switches, one pair of legs to a GPIO, the
  // other to ground.
  const keyNames = ["ABOUT", "WIND", "LIGHT"]
  swX.forEach((x, i) => {
    ;[-2.25, 2.25].forEach((dy) => {
      tht(`K${i + 1}`, x - 3.25, swY + dy, 0.75)
      tht("GND", x + 3.25, swY + dy, 0.75)
    })
    rect(x - 3, swY - 3, 6, 6, `rx="${f(0.4 * s)}" fill="#1b1b1b" stroke="#333" stroke-width="${f(0.1 * s)}"`)
    rect(x - 2.4, swY - 2.4, 4.8, 4.8, `rx="${f(0.3 * s)}" fill="#a9adb3"`)
    add(
      `<circle class="fb-cap" data-key="${i}" cx="${f(x * s)}" cy="${f(swY * s)}" r="${f(1.75 * s)}" fill="#262626" stroke="#121212" stroke-width="${f(0.15 * s)}"/>`,
    )
    silk(x, swY + 4.05, keyNames[i], 1.05, "middle")
  })

  // U2, C2 and R3 by the terminal.
  rect(Ux - 1.95, Uy - 2.45, 3.9, 4.9, `rx="${f(0.15 * s)}" fill="#151515" stroke="#2a2a2a" stroke-width="${f(0.08 * s)}"`)
  add(`<circle cx="${f((Ux - 1.3) * s)}" cy="${f((Uy - 1.8) * s)}" r="${f(0.25 * s)}" fill="#2c2c2c"/>`)
  ;["RX", "DE", "DE", "TX"].forEach((n, i) => smd(n, uL, Uy - 1.905 + 1.27 * i, 1.55, 0.6))
  ;["3V3", "B", "A", "GND"].forEach((n, i) => smd(n, uR, Uy - 1.905 + 1.27 * i, 1.55, 0.6))
  via("DE", uL - 2.2, Uy)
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
  rect(lcdL, lcdT, lcdR - lcdL, lcdB - lcdT, `rx="${f(0.6 * s)}" fill="#123c6e"`)
  ;[
    [lcdL + 1.8, lcdT + 1.8],
    [lcdR - 1.8, lcdT + 1.8],
    [lcdL + 1.8, lcdB - 1.8],
    [lcdR - 1.8, lcdB - 1.8],
  ].forEach(([x, y]) =>
    add(
      `<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(1.2 * s)}" fill="#cfd3d8"/><circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(0.7 * s)}" fill="${DRILL}"/>`,
    ),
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
  rect(gl - 1.1, gt - 1.1, gr - gl + 2.2, gb - gt + 2.2, `rx="${f(0.4 * s)}" fill="#2b2e33" stroke="#9aa0a7" stroke-width="${f(0.2 * s)}"`)
  rect(gl, gt, gr - gl, gb - gt, `class="fb-glass"`)
  silk(lcdL - 1, lcdT + 1.3, "J1", 1.2, "end")
  const lw = (gr - gl) * s
  const lh = (gb - gt) * s
  lcd.style.cssText = `left:${f(gl * s)}px;top:${f(gt * s)}px;width:${f(lw)}px;height:${f(lh)}px;--fb-lcd-size:${f(Math.max(11, Math.min(18, lh / 13, (lw - 28) / 19)))}px`

  // ---------------------------------------------------------------- RS485 terminal
  ;[
    ["B", Ty - 3.5],
    ["A", Ty],
    ["GND", Ty + 3.5],
  ].forEach(([n, y]) => {
    tht(n as string, termX, y as number, 1.05)
    silk(termX, (y as number) - 1.55, n === "GND" ? "G" : (n as string), 1.05, "middle")
  })
  // Its cable: a twisted pair and a ground, off the edge of the board.
  ;[
    ["#e9edf2", Ty - 3.5],
    ["#2f6fd6", Ty],
    ["#111111", Ty + 3.5],
  ].forEach(([c, y]) =>
    add(
      `<line class="fb-wire" x1="${f((tl + 6) * s)}" y1="${f((y as number) * s)}" x2="${f((Wm + 1) * s)}" y2="${f((y as number) * s)}" stroke="${c}" stroke-width="${f(1 * s)}"/>`,
    ),
  )
  rect(tl, Ty - 5.6, 8.2, 11.2, `rx="${f(0.4 * s)}" fill="#2f63c4" stroke="#24509f" stroke-width="${f(0.15 * s)}"`)
  ;[Ty - 3.5, Ty, Ty + 3.5].forEach((y) => {
    add(
      `<circle cx="${f((tl + 3.2) * s)}" cy="${f(y * s)}" r="${f(1.25 * s)}" fill="#c3c7cd" stroke="#8d9198" stroke-width="${f(0.12 * s)}"/>`,
    )
    add(
      `<line x1="${f((tl + 2.3) * s)}" y1="${f((y + 0.6) * s)}" x2="${f((tl + 4.1) * s)}" y2="${f((y - 0.6) * s)}" stroke="#55595f" stroke-width="${f(0.35 * s)}" stroke-linecap="round"/>`,
    )
    rect(tl + 6.2, y - 1, 1.6, 2, `rx="${f(0.2 * s)}" fill="#152f63"`)
  })
  silk(tl + 4.1, Ty - 6.4, "J5 RS485", 1.2, "middle")

  // ---------------------------------------------------------------- sensor connectors
  const wireColours = ["#141414", "#c7372f", "#2f6fd6", "#e0b12a"] // GND 3V3 SDA SCL
  jx.forEach((x, i) => {
    ;["GND", "3V3", "SDA", "SCL"].forEach((n, k) => tht(n, x + k * 2.5, jy, 0.75, k === 0))
    const cx = x + 3.75
    rect(cx - 6.2, jy - 2.9, 12.4, 5.75, `rx="${f(0.3 * s)}" fill="#e8e1cf" stroke="#bcb39c" stroke-width="${f(0.12 * s)}"`)
    rect(cx - 5.4, jy - 2.1, 10.8, 3.6, `rx="${f(0.2 * s)}" fill="#d3c9b0"`)
    for (let k = 0; k < 4; k++) rect(x + k * 2.5 - 0.32, jy - 0.32, 0.64, 0.64, `fill="${PAD}"`)
    ;[-3, 3].forEach((d) => rect(cx + d - 0.9, jy + 2.1, 1.8, 0.7, `fill="#bfb59b"`))
    silk(cx - 6.8, jy + 0.4, `J${i + 2}`, 1.2, "end")
  })

  // ---------------------------------------------------------------- mounting holes
  ;[
    [4, 4],
    [4, Hm - 4],
  ].forEach(([x, y]) => {
    holes.push({ net: "GND", x, y, r: 2.6 })
    add(`<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(2.6 * s)}" fill="${PAD}"/>`)
    add(`<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(1.6 * s)}" fill="${DRILL}"/>`)
  })

  // ---------------------------------------------------------------- silkscreen
  add(
    `<text class="fb-jab" x="${f(4 * s)}" y="${f(18 * s)}" font-size="${f(4.6 * s)}" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 ${f(4 * s)} ${f(18 * s)})" stroke-width="${f(0.16 * s)}">JAB</text>`,
  )
  const b1 = bandT + 0.66 * big
  silk(15, b1, "Firebrand", big, "start", "fb-silk fb-title")
  silk(15 + big * 1.25, b1 + 0.36 * big + 0.66 * small, "Instruments", small, "start", "fb-silk fb-title")
  silk(px, py + 51 + 1.9, "hover a trace", 1.3, "start", "fb-silk fb-readout")
  silk(projL, projT - 0.7, "PROJECTS", 1.2)

  // ---------------------------------------------------------------- cables and the wind sensor
  // Plugs in J3 (the log) and J4 (the wind sensor). The wires leave each
  // plug, gather into a cable and run off: the log's off the bottom of the
  // board, the wind sensor's up to the sensor itself.
  const plug = (cx: number, toward: number) => {
    rect(cx - 5.3, jy - 1.9, 10.6, 3.4, `rx="${f(0.25 * s)}" fill="#f4f0e4" stroke="#c9c1aa" stroke-width="${f(0.1 * s)}"`)
    const end: FbPt = [cx, jy + toward * 3.6]
    wireColours.forEach((c, k) => {
      const wx = cx - 3.75 + k * 2.5
      add(
        `<path class="fb-wire" d="M${f(wx * s)} ${f(jy * s)} Q${f(wx * s)} ${f((jy + toward * 2.4) * s)} ${f(end[0] * s)} ${f(end[1] * s)}" stroke="${c}" stroke-width="${f(0.7 * s)}" fill="none"/>`,
      )
    })
    return end
  }
  const cable = (d: string) => {
    add(`<path class="fb-cable-shadow" d="${d}" stroke-width="${f(3.2 * s)}"/>`)
    add(`<path class="fb-cable" d="${d}" stroke-width="${f(2.6 * s)}"/>`)
    add(`<path class="fb-cable-shine" d="${d}" stroke-width="${f(0.6 * s)}"/>`)
  }
  const tag = (x: number, y: number, text: string, rot: number) =>
    add(
      `<g class="fb-tag" transform="translate(${f(x * s)},${f(y * s)}) rotate(${rot})"><rect x="${f(-3.2 * s)}" y="${f(-1.25 * s)}" width="${f(6.4 * s)}" height="${f(2.5 * s)}" rx="${f(0.3 * s)}"/><text y="${f(0.45 * s)}" font-size="${f(1.3 * s)}" text-anchor="middle">${text}</text></g>`,
    )

  const logEnd = plug(jx[1] + 3.75, 1)
  cable(`M${f(logEnd[0] * s)} ${f(logEnd[1] * s)} C${f(logEnd[0] * s)} ${f((Hm - 1) * s)} ${f((logEnd[0] + 3) * s)} ${f(Hm * s)} ${f((logEnd[0] + 3) * s)} ${f((Hm + 3) * s)}`)
  tag(logEnd[0] + 7.5, Hm - 2.4, "LOG", -6)

  // The wind sensor, seen from above, lies in the space right of the title.
  const pkL = Math.max(titleR + 2.5, 50)
  const pkR = projL - 1.5
  const pkT = 56.5
  const pkB = jy - 4.6
  const Ls = Math.max(12, Math.min(pkR - pkL - 2, 30, (pkB - pkT) / 0.62))
  const sx = pkL + 3
  const sy = (pkT + pkB) / 2
  const windEnd = plug(jx[2] + 3.75, -1)
  cable(
    `M${f(windEnd[0] * s)} ${f(windEnd[1] * s)} C${f(windEnd[0] * s)} ${f((windEnd[1] - 4) * s)} ${f((sx - 6) * s)} ${f((sy + 6) * s)} ${f((sx - 2.6) * s)} ${f(sy * s)}`,
  )
  tag((windEnd[0] + sx) / 2 - 1, (windEnd[1] + sy) / 2 + 1.2, "WIND", 8)
  const arm = 0.6 * Ls
  const rotorX = 2.6 + 0.42 * arm
  const vaneX = 2.6 + arm
  const cupR = 0.07 * Ls
  const spoke = 0.17 * Ls
  const cups = [0, 120, 240]
    .map(
      (a) =>
        `<g transform="rotate(${a})"><line x1="0" y1="0" x2="${f(spoke * s)}" y2="0" stroke="#9aa0a6" stroke-width="${f(0.45 * s)}"/><path d="M${f(spoke * s)} ${f(-cupR * s)} A${f(cupR * s)} ${f(cupR * s)} 0 0 1 ${f(spoke * s)} ${f(cupR * s)} Z" fill="#f2f3f4" stroke="#8d9399" stroke-width="${f(0.12 * s)}"/><path d="M${f(spoke * s)} ${f(-cupR * s)} A${f(cupR * 0.55 * s)} ${f(cupR * s)} 0 0 1 ${f(spoke * s)} ${f(cupR * s)} Z" fill="#5d6268"/></g>`,
    )
    .join("")
  add(
    `<g class="fb-sensor" transform="translate(${f(sx * s)},${f(sy * s)})">` +
      `<rect x="${f(2.2 * s)}" y="${f(-0.9 * s)}" width="${f(arm * s)}" height="${f(1.8 * s)}" rx="${f(0.9 * s)}" fill="#eceef0" stroke="#a3a8ae" stroke-width="${f(0.12 * s)}"/>` +
      `<g class="fb-vane" transform="translate(${f(vaneX * s)},0)"><g data-turn="vane"><path d="M${f(0.14 * Ls * s)} 0 L0 ${f(-0.35 * s)} L${f(-0.2 * Ls * s)} ${f(-0.05 * Ls * s)} L${f(-0.29 * Ls * s)} ${f(-0.075 * Ls * s)} L${f(-0.29 * Ls * s)} ${f(0.075 * Ls * s)} L${f(-0.2 * Ls * s)} ${f(0.05 * Ls * s)} L0 ${f(0.35 * s)} Z" fill="#f4f5f6" stroke="#8d9399" stroke-width="${f(0.12 * s)}"/><circle cx="${f(0.12 * Ls * s)}" r="${f(0.55 * s)}" fill="#3a3e44"/></g><circle r="${f(0.6 * s)}" fill="#2b2b2b"/></g>` +
      `<g transform="translate(${f(rotorX * s)},0)"><g data-turn="rotor">${cups}</g><circle r="${f(0.9 * s)}" fill="#2b2b2b"/></g>` +
      `<rect x="${f(-3 * s)}" y="${f(-2.3 * s)}" width="${f(6 * s)}" height="${f(4.6 * s)}" rx="${f(0.6 * s)}" fill="#d9dce0" stroke="#9aa0a6" stroke-width="${f(0.12 * s)}"/>` +
      `<circle r="${f(0.8 * s)}" fill="#2b2b2b"/>` +
      `</g>`,
  )

  svg.setAttribute("viewBox", `0 0 ${W} ${H}`)
  svg.innerHTML = out.join("")

  // ---------------------------------------------------------------- the bottom layer
  // Seen from below, so everything is mirrored left to right. The bottom
  // layer is a ground pour with the three key lines and DE cut through it.
  const bx = (x: number) => W - x * s
  const by = (y: number) => y * s
  const bpts = (p: FbPt[]) => p.map(([x, y]) => `${f(bx(x))},${f(by(y))}`).join(" ")
  const b: string[] = []
  const bottom: { net: string; p: FbPt[] }[] = []
  const keyRoutes: [number, number, number][] = [
    [3, 10.8, 2.3],
    [4, 10.0, 1.6],
    [5, 9.2, 0.9],
  ]
  keyRoutes.forEach(([pin, x, y], i) =>
    bottom.push({
      net: `K${i + 1}`,
      p: [
        [xl, pinY(pin)],
        [x, pinY(pin)],
        [x, y],
        [swX[i] - 3.25, y],
        [swX[i] - 3.25, swY - 2.25],
      ],
    }),
  )
  const deY = pinY(16)
  bottom.push({
    net: "DE",
    p: [
      [xr, deY],
      [xr + 4, deY],
      [xr + 4 + (deY - Uy), Uy],
      [uL - 2.2, Uy],
    ],
  })
  b.push(`<rect class="fb-pour" x="${f(0.6 * s)}" y="${f(0.6 * s)}" width="${f(W - 1.2 * s)}" height="${f(H - 1.2 * s)}" rx="${f(0.8 * s)}"/>`)
  for (const t of bottom) b.push(`<polyline class="fb-cut" points="${bpts(t.p)}" stroke-width="${f(1.1 * s)}"/>`)
  for (const h of holes) {
    if (h.net === "GND" && !h.via) {
      // Thermal relief: a ring of clearance crossed by four spokes.
      b.push(`<circle class="fb-cut-ring" cx="${f(bx(h.x))}" cy="${f(by(h.y))}" r="${f((h.r + 0.3) * s)}" stroke-width="${f(0.5 * s)}"/>`)
      ;[0, 90].forEach((a) =>
        b.push(
          `<rect class="fb-spoke" x="${f(bx(h.x) - (h.r + 0.7) * s)}" y="${f(by(h.y) - 0.25 * s)}" width="${f(2 * (h.r + 0.7) * s)}" height="${f(0.5 * s)}" transform="rotate(${a} ${f(bx(h.x))} ${f(by(h.y))})"/>`,
        ),
      )
    } else if (h.net !== "GND") {
      b.push(`<circle class="fb-cut-hole" cx="${f(bx(h.x))}" cy="${f(by(h.y))}" r="${f((h.r + 0.5) * s)}"/>`)
    }
  }
  for (const t of bottom)
    b.push(`<polyline class="fb-trace" data-net="${t.net}" points="${bpts(t.p)}" stroke-width="${f(0.3 * s)}"/>`)
  for (const h of holes) {
    b.push(
      `<g class="fb-pad" data-net="${h.net}">${
        h.square
          ? `<rect x="${f(bx(h.x) - h.r * s)}" y="${f(by(h.y) - h.r * s)}" width="${f(2 * h.r * s)}" height="${f(2 * h.r * s)}" fill="${PAD}"/>`
          : `<circle cx="${f(bx(h.x))}" cy="${f(by(h.y))}" r="${f(h.r * s)}" fill="${PAD}"/>`
      }<circle cx="${f(bx(h.x))}" cy="${f(by(h.y))}" r="${f((h.via ? 0.25 : h.r * (h.r > 2 ? 0.62 : 0.5)) * s)}" fill="${DRILL}"/></g>`,
    )
  }
  // Notes on the bottom silkscreen, written the right way round for this side.
  const note = (x: number, y: number, text: string, size: number, anchor = "start", cls = "fb-silk") =>
    b.push(
      `<text class="${cls}" x="${f(x * s)}" y="${f(y * s)}" font-size="${f(size * s)}" text-anchor="${anchor}">${text}</text>`,
    )
  const nx = 4
  note(nx, 8, "Firebrand Instruments", 3.2, "start", "fb-silk fb-title")
  note(nx, 11.4, "sensor node, rev A", 1.8)
  note(nx, 14, "J. A. Brouwer, Southampton, 2026", 1.5)
  note(nx, 18.4, "4 layers: signals, GND plane, 3V3 plane, GND pour", 1.25)
  note(nx, 20.4, "through-hole pads join the planes directly", 1.25)
  const mid = (xr + 4 + (deY - Uy) + uL - 2.2) / 2
  note(Wm - mid, Uy - 1.2, "DE, GP18 to U2, under the parts", 1.2, "middle")
  note(Wm - swX[1], swY + 5.4, "keys K1 to K3, on this side", 1.2, "middle")
  const stX = Wm - (px + 10.5)
  b.push(
    `<g transform="translate(${f(stX * s)},${f(30 * s)}) rotate(-3)"><rect x="${f(-7 * s)}" y="${f(-3 * s)}" width="${f(14 * s)}" height="${f(6 * s)}" rx="${f(0.4 * s)}" class="fb-sticker"/><text y="${f(-0.6 * s)}" font-size="${f(1.5 * s)}" text-anchor="middle" class="fb-sticker-text">SN FI-0001</text><text y="${f(1.6 * s)}" font-size="${f(1.2 * s)}" text-anchor="middle" class="fb-sticker-text">rev A, tested</text></g>`,
  )
  back.setAttribute("viewBox", `0 0 ${W} ${H}`)
  back.innerHTML = b.join("")

  // ---------------------------------------------------------------- HTML laid over the board
  keys.forEach((k, i) => {
    k.style.cssText = `left:${f((swX[i] - 3) * s)}px;top:${f((swY - 3) * s)}px;width:${f(6 * s)}px;height:${f(6 * s)}px`
  })
  proj.style.cssText = `left:${f(projL * s)}px;top:${f(projT * s)}px;width:${f((Wm - 2.5 - projL) * s)}px;height:${f(H - 2.5 * s - projT * s)}px`
  turn.style.cssText = `right:${f(2.5 * s)}px;top:${f((projT - 2.3) * s)}px;font-size:${f(1.2 * s)}px`
}

// ---------------------------------------------------------------- wind
// Simulated true wind and boat speed. The sensor reads apparent wind, the
// log reads boat speed, and true wind is worked back from the two; here it
// runs the other way, from a wandering true wind to what the sensor would see.
type FbWind = { tws: number; twa: number; bsp: number; aws: number; awa: number }
function stepWind(w: FbWind) {
  const g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 0.9
  w.tws = Math.min(22, Math.max(8, w.tws + (14 - w.tws) * 0.08 + g() * 0.7))
  w.twa = Math.min(60, Math.max(30, w.twa + (42 - w.twa) * 0.06 + g() * 2.2))
  w.bsp += (5.2 + 0.07 * w.tws - w.bsp) * 0.3 + g() * 0.05
  const a = (w.twa * Math.PI) / 180
  const x = w.tws * Math.cos(a) + w.bsp
  const y = w.tws * Math.sin(a)
  w.aws = Math.hypot(x, y)
  w.awa = (Math.atan2(y, x) * 180) / Math.PI
}

function setupBoard(world: HTMLElement) {
  const svg = world.querySelector<SVGSVGElement>(".fb-board")
  const back = world.querySelector<SVGSVGElement>(".fb-board-back")
  const lcd = world.querySelector<HTMLElement>(".fb-lcd")
  const turn = world.querySelector<HTMLButtonElement>(".fb-turn")
  if (!svg || !back || !lcd || !turn) return
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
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
    world.querySelectorAll(".is-lit").forEach((e) => e.classList.remove("is-lit"))
    const read = svg.querySelector(".fb-readout")
    if (net) world.querySelectorAll(`[data-net="${CSS.escape(net)}"]`).forEach((e) => e.classList.add("is-lit"))
    if (read) read.textContent = net ? (NETS[net] ?? net) : "hover a trace"
  }
  const over = (e: Event) => {
    const el = (e.target as Element).closest?.("[data-net]") as SVGElement | null
    light(el?.dataset.net ?? "")
  }
  // A short flash along the nets that carry a change: SPI when the LCD
  // redraws, I2C when a sensor is read, the backlight's path when it switches.
  const flash = (nets: string[], ms = 320) => {
    const els = nets.flatMap((n) => [...world.querySelectorAll(`[data-net="${n}"]`)])
    els.forEach((e) => e.classList.add("is-flash"))
    window.setTimeout(() => els.forEach((e) => e.classList.remove("is-flash")), ms)
  }

  // The keys.
  const pages = [...lcd.querySelectorAll<HTMLElement>(".fb-page")]
  const show = (name: string) => {
    pages.forEach((p) => (p.hidden = p.dataset.page !== name))
    flash(["CS", "SCK", "SI", "A0"])
  }
  const press = (i: number) => {
    const cap = svg.querySelector(`.fb-cap[data-key="${i}"]`)
    cap?.classList.add("is-down")
    window.setTimeout(() => cap?.classList.remove("is-down"), 160)
    flash([`K${i + 1}`], 260)
  }
  const onKey = (e: Event) => {
    const k = (e.target as Element).closest<HTMLElement>(".fb-key")
    if (!k) return
    const which = k.dataset.key
    press(which === "about" ? 0 : which === "wind" ? 1 : 2)
    if (which === "light") {
      const on = k.getAttribute("aria-pressed") !== "true"
      k.setAttribute("aria-pressed", String(on))
      world.classList.toggle("is-unlit", !on)
      flash(["BL", "GATE", "LED"])
    } else if (which) show(which)
  }

  // The board turns over.
  const onTurn = () => {
    const toBack = !world.classList.contains("is-back")
    world.classList.toggle("is-back", toBack)
    turn.setAttribute("aria-pressed", String(toBack))
    turn.textContent = toBack ? "Turn it back over" : "Turn the board over"
    light("")
  }

  // Wind: a new reading each second; the cups spin with the apparent wind
  // and the vane swings to its angle.
  const wind: FbWind = { tws: 14, twa: 42, bsp: 6.2, aws: 0, awa: 0 }
  stepWind(wind)
  const put = (k: string, v: string) => lcd.querySelectorAll(`[data-w="${k}"]`).forEach((e) => (e.textContent = v))
  const ticks = lcd.querySelector(".fb-w-ticks")
  if (ticks && !ticks.childElementCount)
    ticks.innerHTML = Array.from({ length: 12 }, (_, i) => `<line y1="-44" y2="-39" transform="rotate(${i * 30})"/>`).join("")
  const readout = () => {
    put("tws", wind.tws.toFixed(1))
    put("twa", Math.abs(Math.round(wind.twa)).toString())
    put("side", wind.twa >= 0 ? "stbd" : "port")
    put("aws", wind.aws.toFixed(1))
    put("awa", Math.round(wind.awa).toString())
    put("bsp", wind.bsp.toFixed(1))
    lcd.querySelector(`[data-w="arrow"]`)?.setAttribute("transform", `rotate(${wind.twa.toFixed(1)})`)
  }
  readout()
  const tick = window.setInterval(() => {
    if (document.hidden) return
    stepWind(wind)
    readout()
    const onWind = !lcd.querySelector<HTMLElement>('[data-page="wind"]')?.hidden
    if (onWind && !world.classList.contains("is-back")) flash(["SDA", "SCL"], 140)
  }, 1000)

  let rotor = 0
  let vane = wind.awa
  let last = performance.now()
  let spin = 0
  const animate = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    rotor = (rotor + dt * wind.aws * 26) % 360
    vane += (wind.awa - vane) * Math.min(1, dt * 2.5)
    svg.querySelector(`[data-turn="rotor"]`)?.setAttribute("transform", `rotate(${rotor.toFixed(1)})`)
    svg.querySelector(`[data-turn="vane"]`)?.setAttribute("transform", `rotate(${vane.toFixed(1)})`)
    spin = requestAnimationFrame(animate)
  }
  if (still) {
    svg.querySelector(`[data-turn="vane"]`)?.setAttribute("transform", `rotate(${wind.awa.toFixed(1)})`)
  } else spin = requestAnimationFrame(animate)

  svg.addEventListener("pointerover", over)
  svg.addEventListener("pointerleave", () => light(""))
  back.addEventListener("pointerover", over)
  back.addEventListener("pointerleave", () => light(""))
  world.addEventListener("click", onKey)
  turn.addEventListener("click", onTurn)
  window.addCleanup(() => {
    ro.disconnect()
    cancelAnimationFrame(frame)
    cancelAnimationFrame(spin)
    window.clearInterval(tick)
    svg.removeEventListener("pointerover", over)
    back.removeEventListener("pointerover", over)
    world.removeEventListener("click", onKey)
    turn.removeEventListener("click", onTurn)
  })
}

document.addEventListener("nav", () => {
  const world = document.querySelector<HTMLElement>(".jb-world.fb")
  if (world) setupBoard(world)
})
