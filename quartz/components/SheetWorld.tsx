import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/sheet.inline"

// A boat page as a drawing sheet (front matter `world: sheet`). The lines
// plan fills the left of the sheet, the page's text and the projects stack
// sit on the right, and a title block takes the bottom right corner, over
// the end of the drawing as on a real sheet. Moving over the drawing gives
// a draughting cursor that reads off the station and the position in
// millimetres (scripts/sheet.inline.ts).
//
// Front matter:
//   sheet:
//     drawing, alt          the drawing, in quartz/static
//     logo, logoAlt         the title block's logo, in quartz/static
//     issued, drawn, number, scale, title
//     cad: fp, st0, st10, mmpx, base, cl, split, plan
//         in the drawing's own pixels: x of the forward perpendicular, of
//         station 0 and of station 10, mm per pixel, y of the baseline, y of
//         the centreline in plan, y between profile and plan, y of the
//         plan's lower edge
type Sheet = {
  drawing: string
  alt?: string
  logo?: string
  logoAlt?: string
  issued?: string
  drawn?: string
  number?: string | number
  scale?: string
  title?: string
  cad?: Record<string, number>
}

export default (() => {
  const SheetWorld: QuartzComponent = ({ fileData, allFiles, tree }: QuartzComponentProps) => {
    const fm = fileData.frontmatter as any
    if (fm?.world !== "sheet" || !fm.sheet?.drawing) return null
    const sheet = fm.sheet as Sheet
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const about = htmlToJsx(fileData.filePath!, tree) as ComponentChildren
    const cad = sheet.cad ?? {}
    const field = (label: string, value: ComponentChildren, cls = "") => (
      <div class={"sh-f " + cls}>
        <span class="sh-k">{label}</span>
        <span class="sh-v">{value}</span>
      </div>
    )
    return (
      <div class="jb-world sh">
        <h1 class="sh-sr">{String(fm.title ?? sheet.title ?? "")}</h1>
        <div class="jb-cell sh-draw">
          <div class="sh-paper">
            <img
              class="sh-img"
              src={joinSegments(root, "static", sheet.drawing)}
              alt={sheet.alt ?? ""}
              data-fp={cad.fp}
              data-mmpx={cad.mmpx}
              data-st0={cad.st0}
              data-st10={cad.st10}
              data-base={cad.base}
              data-cl={cad.cl}
              data-split={cad.split}
              data-plan={cad.plan}
            />
            <div class="sh-cross sh-cross-x" aria-hidden="true"></div>
            <div class="sh-cross sh-cross-y" aria-hidden="true"></div>
          </div>
          <div class="sh-status" aria-live="off">
            move over the drawing
          </div>
        </div>
        <div class="jb-cell sh-about">{about}</div>
        <div class="jb-cell jb-box sh-proj">
          <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
        </div>
        <div class="sh-tb">
          <div class="sh-logo">
            {sheet.logo && <img src={joinSegments(root, "static", sheet.logo)} alt={sheet.logoAlt ?? ""} />}
          </div>
          {field("Issue date", sheet.issued ?? "")}
          {field("Scale", sheet.scale ?? "")}
          {field("Drawn by", sheet.drawn ?? "")}
          {field("Drawing no.", sheet.number ?? "")}
          {field("Title", sheet.title ?? fm.title ?? "", "sh-title")}
        </div>
      </div>
    )
  }
  SheetWorld.afterDOMLoaded = script
  return SheetWorld
}) satisfies QuartzComponentConstructor
