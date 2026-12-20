import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, pathToRoot } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/boatdb.inline"

// The BoatDB page (front matter `world: boatdb`) is a spreadsheet. Columns A
// to K; as many rows as keep Excel's cell proportions (a row a little under a
// third of a column's width), at least 19. The title is three merged cells,
// "Boat", "D" and "B". Under it, the figures from BoatDB as read-only cells.
// The page's text and the stack of the other projects fill two blocks of
// merged cells on the right, sized by scripts/boatdb.inline.ts. Every empty
// cell can be typed in, formulas included.

const COLS = "ABCDEFGHIJK"
const MAX_ROWS = 36
const ROWS = 19 // rows shown before the script runs, and the fewest it shows

type Title = { r: number; c: number; rows: number; text: string; kind: string }
const TITLE: Title[] = [
  { r: 4, c: 2, rows: 2, text: "Boat", kind: "db-boat" },
  { r: 3, c: 3, rows: 3, text: "D", kind: "db-letter" },
  { r: 3, c: 4, rows: 3, text: "B", kind: "db-letter" },
]

// Read-only cells: value is what a formula sees, show what the cell displays.
type Data = { value: string; show?: string; kind: "head" | "num" | "label" }
const DATA: Record<string, Data> = {
  B7: { value: "Scale", kind: "head" },
  B8: { value: "13460", show: "13,460", kind: "num" },
  C8: { value: "active ORC certificates, 8,816 hulls", kind: "label" },
  B9: { value: "9400", show: "~9,400", kind: "num" },
  C9: { value: "older ones, via the Wayback Machine", kind: "label" },
  B10: { value: "695000", show: "~695,000", kind: "num" },
  C10: { value: "race results, 2005–2026", kind: "label" },
  B11: { value: "1967–2026", kind: "num" },
  C11: { value: "build years covered", kind: "label" },
  B13: { value: "Findings", kind: "head" },
  B14: { value: "0.0116", show: "1.16 %", kind: "num" },
  C14: { value: "APHD predicted from the certificate", kind: "label" },
  B15: { value: "0.0076", show: "0.76 %", kind: "num" },
  C15: { value: "between identical sister ships", kind: "label" },
  B16: { value: "-0.44", show: "−0.44", kind: "num" },
  C16: { value: "power of length in APHD (Froude: −0.5)", kind: "label" },
  B17: { value: "0.71", kind: "num" },
  C17: { value: "R² from length alone", kind: "label" },
  B18: { value: "0.005", show: "+0.5 %", kind: "num" },
  C18: { value: "more time per decade of design age", kind: "label" },
  B19: { value: "4", show: "4×", kind: "num" },
  C19: { value: "ballast's credit over crew's, under 8 m", kind: "label" },
}

const inTitle = (r: number, c: number) => TITLE.some((t) => t.c === c && r >= t.r && r < t.r + t.rows)

// Grid line numbers: the first row and column of the grid hold the headers.
const place = (r: number, c: number, rows = 1) => `--gr:${r + 1};--gc:${c + 1};--rs:${rows}`

export default (() => {
  const BoatDbWorld: QuartzComponent = ({ fileData, allFiles, tree }: QuartzComponentProps) => {
    if ((fileData.frontmatter as any)?.world !== "boatdb") return null
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const about = htmlToJsx(fileData.filePath!, tree) as ComponentChildren
    const title = String(fileData.frontmatter?.title ?? "BoatDB")

    const rows = []
    for (let r = 1; r <= MAX_ROWS; r++) {
      const cells = []
      for (let c = 1; c <= COLS.length; c++) {
        const ref = `${COLS[c - 1]}${r}`
        const t = TITLE.find((t) => t.r === r && t.c === c)
        const d = DATA[ref]
        if (t) {
          cells.push(
            <div
              class={`db-cell db-fixed db-merged ${t.kind}`}
              role="gridcell"
              aria-readonly="true"
              id={`db-${ref}`}
              data-ref={ref}
              data-rows={t.rows}
              data-v={t.text}
              tabindex={-1}
              style={place(r, c, t.rows)}
            >
              <span class="db-v">{t.text}</span>
            </div>,
          )
        } else if (d) {
          cells.push(
            <div
              class={`db-cell db-fixed db-data is-${d.kind}`}
              role="gridcell"
              aria-readonly="true"
              id={`db-${ref}`}
              data-ref={ref}
              data-v={d.value}
              tabindex={-1}
              style={place(r, c)}
            >
              <span class="db-v">{d.show ?? d.value}</span>
            </div>,
          )
        } else if (!inTitle(r, c)) {
          // Cells on the right under the text and projects blocks start hidden.
          cells.push(
            <div
              class={"db-cell" + (c > 5 ? " db-far" : "")}
              role="gridcell"
              id={`db-${ref}`}
              data-ref={ref}
              tabindex={ref === "A1" ? 0 : -1}
              hidden={c > 5 && r > 2}
              style={place(r, c)}
            >
              <span class="db-v"></span>
            </div>,
          )
        }
      }
      rows.push(
        <div class="db-row" role="row" hidden={r > ROWS}>
          <div class="db-head db-rowh" role="rowheader" data-row={r} style={place(r, 0)}>
            {r}
          </div>
          {cells}
        </div>,
      )
    }

    return (
      <div class="jb-world db" data-rows={ROWS}>
        <h1 class="db-sr">{title}</h1>
        <div
          class="db-grid"
          role="grid"
          aria-label="A spreadsheet. Type in any empty cell; a formula starts with ="
        >
          <div class="db-row" role="row">
            <div class="db-head db-corner" style={place(0, 0)} aria-hidden="true"></div>
            {[...COLS].map((l, i) => (
              <div
                class={"db-head db-col" + (i + 1 > 5 ? " db-far" : "")}
                role="columnheader"
                data-col={i + 1}
                style={place(0, i + 1)}
              >
                {l}
              </div>
            ))}
          </div>
          {rows}
        </div>
        <input
          class="db-editor"
          type="text"
          hidden
          autocomplete="off"
          autocapitalize="off"
          spellcheck={false}
          maxLength={200}
          aria-label="Cell contents"
        />
        <div class="db-block db-about">{about}</div>
        <div class="db-block jb-box db-projects">
          <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
        </div>
      </div>
    )
  }
  BoatDbWorld.afterDOMLoaded = script
  return BoatDbWorld
}) satisfies QuartzComponentConstructor
