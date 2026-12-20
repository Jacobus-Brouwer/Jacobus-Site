import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, pathToRoot } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/boatdb.inline"

// The BoatDB page (front matter `world: boatdb`) is a spreadsheet. Columns A
// to K, rows 1 to 17. The title is three merged cells, "Boat", "D" and "B".
// The page's text and the stack of the other projects fill two blocks of
// merged cells on the right. Every other cell can be typed in, formulas
// included (scripts/boatdb.inline.ts).

const COLS = "ABCDEFGHIJK"
const ROWS = 17

type Block = { r: number; c: number; rows: number; cols: number }
type Title = Block & { text: string; kind: string }

const TITLE: Title[] = [
  { r: 4, c: 2, rows: 2, cols: 1, text: "Boat", kind: "db-boat" },
  { r: 3, c: 3, rows: 3, cols: 1, text: "D", kind: "db-letter" },
  { r: 3, c: 4, rows: 3, cols: 1, text: "B", kind: "db-letter" },
]
const ABOUT: Block = { r: 3, c: 6, rows: 7, cols: 6 }
const PROJECTS: Block = { r: 10, c: 6, rows: 8, cols: 6 }
const BLOCKS: Block[] = [...TITLE, ABOUT, PROJECTS]

const covered = (r: number, c: number) =>
  BLOCKS.some((b) => r >= b.r && r < b.r + b.rows && c >= b.c && c < b.c + b.cols)

// Grid line numbers: the first row and column of the grid hold the headers.
const place = (r: number, c: number, rows = 1, cols = 1) =>
  `--gr:${r + 1};--gc:${c + 1};--rs:${rows};--cs:${cols}`

const far = (c: number) => (c > 5 ? " db-far" : "")

export default (() => {
  const BoatDbWorld: QuartzComponent = ({ fileData, allFiles, tree }: QuartzComponentProps) => {
    if ((fileData.frontmatter as any)?.world !== "boatdb") return null
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const about = htmlToJsx(fileData.filePath!, tree) as ComponentChildren
    const title = String(fileData.frontmatter?.title ?? "BoatDB")

    const rows = []
    for (let r = 1; r <= ROWS; r++) {
      const cells = []
      for (let c = 1; c <= COLS.length; c++) {
        const ref = `${COLS[c - 1]}${r}`
        const merged = TITLE.find((t) => t.r === r && t.c === c)
        if (merged) {
          cells.push(
            <div
              class={`db-cell db-merged ${merged.kind}`}
              role="gridcell"
              aria-readonly="true"
              id={`db-${ref}`}
              data-ref={ref}
              data-rows={merged.rows}
              data-cols={merged.cols}
              tabindex={-1}
              style={place(r, c, merged.rows, merged.cols)}
            >
              <span class="db-v">{merged.text}</span>
            </div>,
          )
        } else if (!covered(r, c)) {
          cells.push(
            <div
              class={"db-cell" + far(c)}
              role="gridcell"
              id={`db-${ref}`}
              data-ref={ref}
              tabindex={ref === "A1" ? 0 : -1}
              style={place(r, c)}
            >
              <span class="db-v"></span>
            </div>,
          )
        }
      }
      rows.push(
        <div class="db-row" role="row">
          <div class="db-head db-rowh" role="rowheader" data-row={r} style={place(r, 0)}>
            {r}
          </div>
          {cells}
        </div>,
      )
    }

    return (
      <div class="jb-world db">
        <h1 class="db-sr">{title}</h1>
        <div
          class="db-grid"
          role="grid"
          aria-label="A spreadsheet. Type in any empty cell; a formula starts with ="
        >
          <div class="db-row" role="row">
            <div class="db-head db-corner" style={place(0, 0)} aria-hidden="true"></div>
            {[...COLS].map((l, i) => (
              <div class={"db-head db-col" + far(i + 1)} role="columnheader" data-col={i + 1} style={place(0, i + 1)}>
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
        <div
          class="db-block db-about"
          data-r={ABOUT.r}
          data-c={ABOUT.c}
          data-rows={ABOUT.rows}
          data-cols={ABOUT.cols}
          style={place(ABOUT.r, ABOUT.c, ABOUT.rows, ABOUT.cols)}
        >
          {about}
        </div>
        <div
          class="db-block jb-box db-projects"
          data-r={PROJECTS.r}
          data-c={PROJECTS.c}
          data-rows={PROJECTS.rows}
          data-cols={PROJECTS.cols}
          style={place(PROJECTS.r, PROJECTS.c, PROJECTS.rows, PROJECTS.cols)}
        >
          <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
        </div>
      </div>
    )
  }
  BoatDbWorld.afterDOMLoaded = script
  return BoatDbWorld
}) satisfies QuartzComponentConstructor
