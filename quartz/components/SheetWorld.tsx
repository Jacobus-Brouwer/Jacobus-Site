import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot, resolveRelative } from "../util/path"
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
// With `layout: carbon` the sheet is laid on the SuMoth page's carbon
// laminate instead: the sheet, with its title block, in a polished metal
// frame at the top left, a graph under it that opens full size when clicked,
// the page's text at the top right and the projects stack in the corner.
//
// Front matter:
//   sheet:
//     drawing, alt          the drawing, in quartz/static
//     logo, logoAlt         the title block's logo, in quartz/static
//     code                  lines of text for the title block's logo cell,
//                           where there is no logo
//     issued, drawn, number, scale, title
//     cad: fp, st0, st10, mmpx, base, cl, split, plan, bp, bpcl
//         in the drawing's own pixels: x of the forward perpendicular, of
//         station 0 and of station 10, mm per pixel, y of the baseline, y of
//         the centreline in plan, y between profile and plan, y of the
//         plan's lower edge; and, where there is a body plan to the right,
//         x where it starts and x of its centreline
//     layout: carbon        the carbon layout, with
//     carbon                the laminate photo, in quartz/static
//     figure: image, alt, caption
//                           the graph, in quartz/static
//   subtitle                a line under the title, in the carbon layout
type Sheet = {
  drawing: string
  alt?: string
  logo?: string
  logoAlt?: string
  code?: string[]
  issued?: string
  drawn?: string
  number?: string | number
  scale?: string
  title?: string
  cad?: Record<string, number>
  layout?: string
  carbon?: string
  figure?: { image: string; alt?: string; caption?: string }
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
    const asset = (name: string) => joinSegments(root, "static", name)
    // Every boat, in the boats stack's order, for the switcher at the top
    // right of the drawing.
    const boats = allFiles
      .filter((f) => f.slug?.startsWith("projects/") && (f.frontmatter as any)?.card?.stack === "boats")
      .map((f) => {
        const card = (f.frontmatter as any).card
        return {
          slug: f.slug as FullSlug,
          label: String(card.label ?? f.frontmatter?.title ?? ""),
          meta: String(card.meta ?? ""),
          position: Number(card.position ?? 99),
        }
      })
      .sort((a, b) => a.position - b.position)
    const here = boats.find((b) => b.slug === current)
    const field = (label: string, value: ComponentChildren, cls = "") => (
      <div class={"sh-f " + cls}>
        <span class="sh-k">{label}</span>
        <span class="sh-v">{value}</span>
      </div>
    )

    const switcher = boats.length > 1 && (
      <details class="sh-boats">
        <summary>
          <span>{here?.label ?? "Boats"}</span>
          <span class="sh-boats-hint">boats</span>
        </summary>
        <ul>
          {boats.map((b) =>
            b.slug === current ? (
              <li aria-current="page" class="is-here">
                <span>{b.label}</span>
                <span class="sh-boats-meta">{b.meta}</span>
              </li>
            ) : (
              <li>
                <a href={resolveRelative(current, b.slug)}>
                  <span>{b.label}</span>
                  <span class="sh-boats-meta">{b.meta}</span>
                </a>
              </li>
            ),
          )}
        </ul>
      </details>
    )
    const paper = (
      <div class="sh-paper">
        <img
          class="sh-img"
          src={asset(sheet.drawing)}
          alt={sheet.alt ?? ""}
          data-fp={cad.fp}
          data-mmpx={cad.mmpx}
          data-st0={cad.st0}
          data-st10={cad.st10}
          data-base={cad.base}
          data-cl={cad.cl}
          data-split={cad.split}
          data-plan={cad.plan}
          data-bp={cad.bp}
          data-bpcl={cad.bpcl}
        />
        <div class="sh-cross sh-cross-x" aria-hidden="true"></div>
        <div class="sh-cross sh-cross-y" aria-hidden="true"></div>
      </div>
    )
    const status = (
      <div class="sh-status" aria-live="off">
        move over the drawing
      </div>
    )
    const titleBlock = (
      <div class="sh-tb">
        <div class="sh-logo">
          {sheet.logo ? (
            <img src={asset(sheet.logo)} alt={sheet.logoAlt ?? ""} />
          ) : (
            sheet.code && (
              <p class="sh-code">
                {sheet.code.map((l) => (
                  <span>{l}</span>
                ))}
              </p>
            )
          )}
        </div>
        {field("Issue date", sheet.issued ?? "")}
        {field("Scale", sheet.scale ?? "")}
        {field("Drawn by", sheet.drawn ?? "")}
        {field("Drawing no.", sheet.number ?? "")}
        {field("Title", sheet.title ?? fm.title ?? "", "sh-title")}
      </div>
    )
    const projects = (
      <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
    )

    if (sheet.layout === "carbon") {
      const fig = sheet.figure
      return (
        <div
          class="jb-world sh shc"
          style={sheet.carbon ? `--sm-carbon: url("${asset(sheet.carbon)}")` : ""}
        >
          <div class="sm-carbon" aria-hidden="true"></div>
          <div class="sm-gloss" aria-hidden="true"></div>
          <div class="shc-sheet sm-metal">
            <div class="sh-draw">
              {switcher}
              {paper}
              {status}
            </div>
            {titleBlock}
          </div>
          {fig?.image && (
            <figure class="shc-fig">
              <button class="shc-fig-open sm-metal" type="button" aria-haspopup="dialog">
                <img src={asset(fig.image)} alt={fig.alt ?? ""} />
              </button>
              <figcaption class="sm-metal">
                {fig.caption}
                <span class="shc-hint">Click the graph to see it full size.</span>
              </figcaption>
              <dialog class="shc-dialog sm-metal" aria-label={fig.alt ?? "Graph"}>
                <img src={asset(fig.image)} alt={fig.alt ?? ""} />
                <button class="shc-close" type="button">
                  Close
                </button>
              </dialog>
            </figure>
          )}
          <div class="sm-about sm-metal shc-about">
            <h1>{String(fm.title ?? "")}</h1>
            {fm.subtitle && <p class="sm-sub">{fm.subtitle}</p>}
            {about}
          </div>
          <div class="jb-box sm-proj">{projects}</div>
        </div>
      )
    }

    return (
      <div class="jb-world sh">
        <h1 class="sh-sr">{String(fm.title ?? sheet.title ?? "")}</h1>
        <div class="jb-cell sh-draw">
          {switcher}
          {paper}
          {status}
        </div>
        <div class="jb-cell sh-about">{about}</div>
        <div class="jb-cell jb-box sh-proj">{projects}</div>
        {titleBlock}
      </div>
    )
  }
  SheetWorld.afterDOMLoaded = script
  return SheetWorld
}) satisfies QuartzComponentConstructor
