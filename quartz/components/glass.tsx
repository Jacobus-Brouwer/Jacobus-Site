import { joinSegments } from "../util/path"
import type { Card } from "./cards"
import { DATA, TITLE } from "./boatdbData"

// Card faces that are windows onto their pages: each is a small, live piece
// of the page the card opens, built from that page's own front matter and
// assets, so it stays true when the page changes. The moving parts (the comb,
// the search box typing, the spreadsheet's selection) are run by
// scripts/glass.inline.ts, only while the face is showing.

type Fm = Record<string, any>
const sr = (root: string, ...p: string[]) => joinSegments(root, ...p)

const Magnifier = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="8.5" cy="8.5" r="5.5" />
    <path d="M12.6 12.6L17 17" />
  </svg>
)

// Keel optimisation: the SearXFOIL home page, typing its question.
function SearchGlass({ fm }: { fm: Fm }) {
  const se = fm.search ?? {}
  const logo = ((se.logo ?? []) as string[]).join("\n")
  const rows = ((se.suggestions ?? []) as { q: string }[]).slice(0, 4)
  return (
    <span class="gl gl-se" data-gl="search" data-heartbeat={se.heartbeat ?? ""}>
      <span class="gl-se-col">
        {logo && <span class="gl-se-logo">{logo}</span>}
        <span class="gl-se-box">
          <span class="gl-se-text">
            <span class="gl-se-typed">{se.heartbeat ?? ""}</span>
            <span class="gl-se-caret"></span>
          </span>
          <Magnifier />
        </span>
        <span class="gl-se-sug">
          {rows.map((r) => (
            <span class="gl-se-row" data-q={r.q}>
              <Magnifier />
              <span>{r.q}</span>
            </span>
          ))}
        </span>
      </span>
    </span>
  )
}

// Floating tidal turbine: the labelled chart plan, with the rotor turning on it.
function ChartGlass({ fm, root }: { fm: Fm; root: string }) {
  const ch = fm.chart ?? {}
  const plans = (ch.plans ?? []) as Fm[]
  const plan = plans.find((p) => p.label) ?? plans[0]
  return (
    <span class="gl gl-tc">
      {plan?.image && (
        <img
          class="gl-tc-plan"
          src={sr(root, "static", plan.image)}
          style={plan.position ? `object-position: ${plan.position}` : undefined}
          alt=""
        />
      )}
      {ch.render && <img class="gl-tc-rotor" src={sr(root, ch.render)} alt="" />}
      {plan && (
        <span class="gl-tc-label">
          {plan.letter && <span class="gl-tc-letter">{plan.letter}</span>}
          {plan.name}
        </span>
      )}
      {ch.disclaimer && <span class="gl-tc-disc">{ch.disclaimer}</span>}
    </span>
  )
}

// Technical writing: the LaTeX editor, main.tex beside the first page.
function texLine(line: string) {
  if (/^\s*%/.test(line)) return <span class="gl-tx-c">{line}</span>
  const out: any[] = []
  let depth = 0
  for (const tok of line.split(/(\\[A-Za-z@]+\*?|\\.|[{}])/)) {
    if (!tok) continue
    if (tok === "{") {
      depth++
      out.push(tok)
    } else if (tok === "}") {
      depth = Math.max(0, depth - 1)
      out.push(tok)
    } else if (tok.startsWith("\\") && tok.length > 2) out.push(<span class="gl-tx-k">{tok}</span>)
    else if (depth > 0) out.push(<span class="gl-tx-a">{tok}</span>)
    else out.push(tok)
  }
  return out
}

function EditorGlass({ card, fm, root }: { card: Card; fm: Fm; root: string }) {
  const ed = fm.editor ?? {}
  const code = card.code ?? []
  const start = card.codeStart ?? 1
  const page = ed.pages?.dir ? sr(root, "static", ed.pages.dir, "p-01.jpg") : undefined
  return (
    <span class="gl gl-ed">
      <span class="gl-ed-win">
        <span class="gl-ed-title">
          <span class="gl-ed-dots">
            <i></i>
            <i></i>
            <i></i>
          </span>
          {ed.window ?? fm.title}
        </span>
        <span class="gl-ed-bar">
          <span class="gl-ed-tab is-on">main.tex</span>
          <span class="gl-ed-tab">references.bib</span>
          <span class="gl-ed-btn">Recompile</span>
        </span>
        <span class="gl-ed-body">
          <span class="gl-ed-code">
            {code.map((l, i) => (
              <span class="gl-ed-line">
                <span class="gl-ed-n">{start + i}</span>
                <span class="gl-ed-t">
                  {texLine(l)}
                  {i === code.length - 1 && <span class="gl-ed-caret"></span>}
                </span>
              </span>
            ))}
          </span>
          {page && (
            <span class="gl-ed-pdf">
              <img src={page} alt="" />
            </span>
          )}
        </span>
      </span>
    </span>
  )
}

// SuMoth: the photo in its metal frame on the carbon, with the team's name.
function CarbonGlass({ fm, root }: { fm: Fm; root: string }) {
  const vars = [
    fm.carbon ? `--gl-carbon: url("${sr(root, "static", fm.carbon)}")` : "",
    fm.logo ? `--gl-logo: url("${sr(root, "static", fm.logo)}")` : "",
  ]
    .filter(Boolean)
    .join("; ")
  return (
    <span class="gl gl-cb" style={vars}>
      <span class="gl-cb-gloss"></span>
      <span class="gl-sm-row">
        {fm.photo && (
          <span class="gl-sm-photo gl-metal">
            <img src={sr(root, fm.photo)} alt="" />
          </span>
        )}
        <span class="gl-sm-team">
          {String(fm.team ?? "")
            .split("|")
            .map((t) => (
              <span>{t.trim()}</span>
            ))}
        </span>
        {fm.logo && <span class="gl-sm-logo"></span>}
      </span>
    </span>
  )
}

// The 9.15 m: the container's lines plan on its sheet, on the carbon.
function ContainerGlass({ fm, root }: { fm: Fm; root: string }) {
  const sh = fm.sheet ?? {}
  return (
    <span class="gl gl-cb gl-cn" style={sh.carbon ? `--gl-carbon: url("${sr(root, "static", sh.carbon)}")` : undefined}>
      <span class="gl-cb-gloss"></span>
      <span class="gl-cn-sheet gl-metal">
        {sh.drawing && <img class="gl-cn-draw" src={sr(root, "static", sh.drawing)} alt="" />}
        <span class="gl-cn-tb">
          <span class="gl-cn-code">
            {((sh.code ?? []) as string[]).map((c) => (
              <span>{c}</span>
            ))}
          </span>
          {sh.title && (
            <span class="gl-cn-title">
              <span>Title</span>
              {sh.title}
            </span>
          )}
        </span>
      </span>
    </span>
  )
}

// BoatDB: the top left corner of the spreadsheet, the selection moving down
// the figures.
const DB_COLS = "ABCDEFGHIJKLMN"
const DB_W = [30, 52, 100, 72, 72, 52, ...Array(9).fill(81)] // row headers, then A to N
const DB_ROWS = 11 // rows with the figures in; the grid runs on past them
const DB_DRAW = 26
const DB_HEAD = 22
const DB_ROW = 27
function SheetGlass() {
  const xs: number[] = [0]
  for (const w of DB_W) xs.push(xs[xs.length - 1] + w + 1)
  const W = xs[7] - 1 // to the end of F
  const y = (r: number) => DB_HEAD + 1 + (r - 1) * (DB_ROW + 1)
  const H = y(DB_ROWS + 1) - 1
  const WD = xs[xs.length - 1] - 1
  const HD = y(DB_DRAW + 1) - 1
  const colOf = (key: string) => DB_COLS.indexOf(key[0]) + 1
  const rowOf = (key: string) => Number(key.slice(1))
  const titled = (r: number, c: number) => TITLE.some((t) => t.c === c && r >= t.r && r < t.r + t.rows)
  const cells: any[] = []
  for (let r = 1; r <= DB_DRAW; r++) {
    for (let c = 1; c <= DB_COLS.length; c++) {
      if (titled(r, c)) continue
      cells.push(<rect x={xs[c]} y={y(r)} width={DB_W[c]} height={DB_ROW} />)
    }
  }
  for (const t of TITLE) {
    cells.push(<rect x={xs[t.c]} y={y(t.r)} width={DB_W[t.c]} height={t.rows * (DB_ROW + 1) - 1} />)
  }
  const texts: any[] = []
  for (const t of TITLE) {
    const bottom = y(t.r + t.rows) - 1
    if (t.kind === "db-letter")
      texts.push(
        <text class="gl-db-letter" x={xs[t.c] + DB_W[t.c] / 2} y={bottom - 9} text-anchor="middle">
          {t.text}
        </text>,
      )
    else
      texts.push(
        <text class="gl-db-boat" x={xs[t.c] + DB_W[t.c] - 6} y={bottom - 7} text-anchor="end">
          {t.text}
        </text>,
      )
  }
  const stops: string[] = ["A1"]
  for (const [key, d] of Object.entries(DATA)) {
    const r = rowOf(key)
    const c = colOf(key)
    if (r > DB_ROWS || c < 1) continue
    const base = y(r) + DB_ROW - 7
    const show = d.show ?? d.value
    if (d.kind === "num") {
      texts.push(
        <text class="gl-db-v" x={xs[c] + DB_W[c] - 6} y={base} text-anchor="end">
          {show}
        </text>,
      )
      stops.push(key)
    } else texts.push(<text class={d.kind === "head" ? "gl-db-v gl-db-head" : "gl-db-v"} x={xs[c] + 6} y={base}>{show}</text>)
  }
  const stopAttr = stops
    .map((k) => [xs[colOf(k)], y(rowOf(k)), DB_W[colOf(k)], DB_ROW].join(","))
    .join(";")
  return (
    <span class="gl gl-db" data-gl="sheet">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMinYMid slice"
        data-frame={`${(xs[5] - 1) / 2} ${y(3) + 1.5 * (DB_ROW + 1)} ${xs[5] - 1} ${H} 0.75`}
        data-bounds={`0 0 ${WD} ${HD}`}
        aria-hidden="true"
      >
        <rect width={WD} height={HD} fill="#2b2b2b" />
        <rect width={WD} height={DB_HEAD} fill="#121212" />
        <rect width={DB_W[0]} height={HD} fill="#121212" />
        {DB_COLS.split("").map((l, i) => (
          <text class="gl-db-h" x={xs[i + 1] + DB_W[i + 1] / 2} y={15} text-anchor="middle">
            {l}
          </text>
        ))}
        {Array.from({ length: DB_DRAW }, (_, i) => (
          <text class="gl-db-h" x={DB_W[0] / 2} y={y(i + 1) + DB_ROW / 2 + 4} text-anchor="middle">
            {i + 1}
          </text>
        ))}
        <g fill="#000000">{cells}</g>
        {texts}
        <g class="gl-db-sel" data-stops={stopAttr} style={`transform: translate(${xs[1]}px, ${y(1)}px)`}>
          <rect width={DB_W[1]} height={DB_ROW} />
          <rect class="gl-db-handle" x={DB_W[1] - 3} y={DB_ROW - 3} width="6" height="6" />
        </g>
      </svg>
    </span>
  )
}

// Firebrand Instruments: the LCD module on the black board, wired to the Pico.
function wrap(text: string, width: number) {
  const out: string[] = []
  let line = ""
  for (const word of text.split(/\s+/)) {
    if (line && (line + " " + word).length > width) {
      out.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) out.push(line)
  return out
}

const PAD = "#d6b048"
const TRACE = "#c9a032"
function BoardGlass({ card }: { card: Card }) {
  const paras = card.lines ?? []
  const lines: string[] = []
  paras.forEach((p, i) => {
    if (i) lines.push("")
    lines.push(...wrap(p, 31))
  })
  const pins = ["VDD", "CS", "SI", "SCK", "A0", "VSS", "RST", "LED"]
  const picoY = (k: number) => 76 + k * 7.3
  const pinY = (i: number) => 64 + i * 16.5
  const traces = pins.map((_, i) => {
    const yt = pinY(i)
    const k = Math.max(0, Math.min(19, Math.round((yt - 76) / 7.3)))
    const yp = picoY(k)
    const x1 = 92 + i * 3
    return `M80 ${yp.toFixed(1)}H${x1}L${x1 + 8} ${(yp - 8).toFixed(1)}H132L148 ${yt.toFixed(1)}H159`
  })
  return (
    <span class="gl gl-fb">
      <svg
        viewBox="0 0 400 270"
        preserveAspectRatio="xMaxYMid slice"
        data-frame="268 140 272 244 0.9"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="gl-lcd" cx="50%" cy="45%" r="70%">
            <stop offset="0" stop-color="#a9c046" />
            <stop offset="0.55" stop-color="#9db53a" />
            <stop offset="1" stop-color="#8ea532" />
          </radialGradient>
        </defs>
        <rect x="-400" y="-300" width="1200" height="900" fill="#0b0b0b" />
        <g fill="none" stroke={TRACE} stroke-width="1.5" opacity="0.85">
          {traces.map((d) => (
            <path d={d} />
          ))}
          <path d="M200 224H180L170 234H52V222" />
          <path d="M240 224V240H60V222" />
          {[3, 4, 5, 9, 10, 11].map((k, i) => (
            <path d={`M25.5 ${picoY(k).toFixed(1)}H${4 - i * 3}L${-6 - i * 3} ${(picoY(k) + 10).toFixed(1)}H-400`} />
          ))}
          {[96, 110, 124, 152, 166].map((yy, i) => (
            <path d={`M392 ${yy}H${410 + i * 4}L${420 + i * 4} ${yy + 10}H800`} />
          ))}
          <path d="M-400 28H120L134 14H800" />
          <path d="M-400 256H800" />
        </g>
        <g class="gl-fb-pulse" fill="none" stroke="#ffe7a0" stroke-width="1.8" stroke-linecap="round">
          {traces.slice(1, 5).map((d, i) => (
            <path d={d} pathLength="100" style={`animation-delay: ${-i * 0.55}s`} />
          ))}
        </g>
        <rect x="22" y="66" width="58" height="150" rx="3" fill="#1e5c37" />
        <rect x="40" y="58" width="22" height="13" rx="2" fill="#b9bdc3" />
        <rect x="44" y="60" width="14" height="4" rx="1" fill="#62666c" />
        <rect x="38" y="126" width="22" height="22" rx="1" fill="#141414" />
        <rect x="44" y="96" width="10" height="10" rx="1" fill="#e9e9e4" />
        <g fill={PAD}>
          {Array.from({ length: 20 }, (_, k) => (
            <>
              <circle cx="25.5" cy={picoY(k)} r="2.4" />
              <circle cx="76.5" cy={picoY(k)} r="2.4" />
            </>
          ))}
        </g>
        <g fill="#0a0a0a">
          {Array.from({ length: 20 }, (_, k) => (
            <>
              <circle cx="25.5" cy={picoY(k)} r="1" />
              <circle cx="76.5" cy={picoY(k)} r="1" />
            </>
          ))}
        </g>
        <text class="gl-fb-silk" x="51" y="176" text-anchor="middle">
          PICO
        </text>
        <text class="gl-fb-silk" x="22" y="56">
          U1
        </text>
        <rect x="148" y="34" width="244" height="180" rx="7" fill="#123c6e" />
        {[
          [160, 46],
          [380, 46],
          [160, 202],
          [380, 202],
        ].map(([x, y]) => (
          <>
            <circle cx={x} cy={y} r="6" fill="#cfd3d8" />
            <circle cx={x} cy={y} r="3.4" fill="#0a0a0a" />
          </>
        ))}
        {pins.map((p, i) => (
          <>
            <circle cx="163" cy={pinY(i)} r="4" fill={PAD} />
            <circle cx="163" cy={pinY(i)} r="1.7" fill="#0a0a0a" />
            <text class="gl-fb-silk" x="171" y={pinY(i) + 2.4}>
              {p}
            </text>
          </>
        ))}
        <text class="gl-fb-silk" x="150" y="28">
          J1
        </text>
        <rect x="196" y="52" width="182" height="144" rx="3" fill="#2b2e33" stroke="#9aa0a7" stroke-width="1" />
        <rect x="204" y="60" width="166" height="128" fill="url(#gl-lcd)" />
        <g class="gl-fb-lcd">
          {lines.map((l, i) => (
            <text x="212" y={76 + i * 11.5}>
              {l}
            </text>
          ))}
        </g>
        <rect
          class="gl-fb-cursor"
          x={212 + (lines[lines.length - 1] ?? "").length * 4.3 + 1.5}
          y={76 + (lines.length - 1) * 11.5 - 7.5}
          width="4.6"
          height="9"
          fill="#1b260a"
        />
        {[200, 240, 280].map((x, i) => (
          <>
            <rect x={x - 9} y="224" width="18" height="18" rx="2" fill="#1b1b1b" stroke="#333333" />
            <circle cx={x} cy="233" r="5.5" fill="#262626" stroke="#121212" />
            <text class="gl-fb-silk" x={x} y="254" text-anchor="middle">
              {["ABOUT", "WIND", "LIGHT"][i]}
            </text>
          </>
        ))}
      </svg>
    </span>
  )
}

// CurvHul: the page's Section panel, the comb redrawn as the bilge's
// curvature moves (drawn by the script, to the face's size).
function CombGlass() {
  return (
    <span class="gl gl-ch" data-gl="comb">
      <span class="gl-ch-label">Section</span>
      <span class="gl-ch-readout"></span>
      <svg class="gl-ch-svg" aria-hidden="true"></svg>
    </span>
  )
}

export const GLASS = ["comb", "pcb", "search", "chart", "editor", "carbon", "sheet", "container"] as const

export function Glass({ card, root }: { card: Card; root: string }) {
  const fm = (card.page ?? {}) as Fm
  switch (card.face) {
    case "comb":
      return <CombGlass />
    case "pcb":
      return <BoardGlass card={card} />
    case "search":
      return <SearchGlass fm={fm} />
    case "chart":
      return <ChartGlass fm={fm} root={root} />
    case "editor":
      return <EditorGlass card={card} fm={fm} root={root} />
    case "carbon":
      return <CarbonGlass fm={fm} root={root} />
    case "sheet":
      return <SheetGlass />
    case "container":
      return <ContainerGlass fm={fm} root={root} />
    default:
      return null
  }
}
