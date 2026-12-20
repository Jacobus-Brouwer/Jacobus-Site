import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/curvhul.inline"

// The CurvHul page (front matter `world: curvhul`). Down the left, a small
// working piece of CurvHul: one hull section drawn from a chain of curvature,
// with its angle (phi), curvature (kappa, draggable) and kappa' underneath.
// Across the top, the line field from tools/curvhul_lines.py. Below it, the
// title, the page's own text, and the projects stack.
export default (() => {
  const CurvHulWorld: QuartzComponent = ({ fileData, allFiles, tree }: QuartzComponentProps) => {
    if ((fileData.frontmatter as any)?.world !== "curvhul") return null
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const about = htmlToJsx(fileData.filePath!, tree) as ComponentChildren
    return (
      <div class="jb-world ch">
        <div class="jb-cell ch-section">
          <span class="ch-label">Section</span>
          <span class="ch-readout" data-ch-readout></span>
          <svg class="ch-svg" data-ch="section" role="img" aria-label="A hull section drawn from the curvature below, with its curvature comb"></svg>
        </div>
        <div class="jb-cell ch-hero">
          <img
            src={joinSegments(root, "static/curvhul-lines.svg")}
            alt="Sixty-two vertical lines. Each copies the one before it and adds small new bends, so they grow wavier from left to right."
          />
          <span class="ch-caption">
            One line, copied sixty-two times. Each copy keeps the last one's bends and adds its own.
          </span>
        </div>
        <div class="ch-plots">
          <div class="jb-cell ch-plot">
            <span class="ch-label">φ °</span>
            <svg class="ch-svg" data-ch="phi" role="img" aria-label="Angle of the section along its girth"></svg>
          </div>
          <div class="jb-cell ch-plot">
            <span class="ch-label">κ 1/m, drag the points</span>
            <button type="button" class="ch-reset" data-ch-reset>
              Reset
            </button>
            <svg class="ch-svg" data-ch="kappa" aria-label="Curvature along the girth. Each point can be dragged, or moved with the arrow keys."></svg>
          </div>
          <div class="jb-cell ch-plot">
            <span class="ch-label">κ′ 1/m²</span>
            <svg class="ch-svg" data-ch="kdash" role="img" aria-label="Rate of change of curvature along the girth"></svg>
          </div>
        </div>
        <h1 class="jb-cell ch-title">{fileData.frontmatter?.title}</h1>
        <div class="jb-cell ch-about">{about}</div>
        <div class="jb-cell jb-box ch-projects">
          <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
        </div>
      </div>
    )
  }
  CurvHulWorld.afterDOMLoaded = script
  return CurvHulWorld
}) satisfies QuartzComponentConstructor
