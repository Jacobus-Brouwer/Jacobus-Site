import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/curvhul.inline"

// The CurvHul page (front matter `world: curvhul`). Down the left, a small
// working piece of CurvHul: half a hull section drawn from a chain of curvature,
// with its angle (phi), curvature (kappa, draggable) and kappa' underneath.
// Across the top, a field of lines grown from one slightly flawed line (drawn
// by scripts/curvhul.inline.ts). Below it, the title in Jacobus's handwriting,
// the page's own text, and the stack of the other projects.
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
          <svg class="ch-svg" data-ch="section" role="img" aria-label="Half a hull section, drawn from the curvature below, with its curvature comb"></svg>
        </div>
        <div class="jb-cell ch-hero">
          <canvas
            data-ch-lines
            role="img"
            aria-label="Rows of vertical lines. The first has a few small defects; each line after follows the last as closely as it can without crossing it, so the defects grow and run into each other."
          ></canvas>
          <span class="ch-caption">
            <span data-ch-lines-caption>
              One line with a few small defects. Every line after follows the last as closely as it
              can without crossing it, and the defects grow.
            </span>
            <button type="button" class="ch-again" data-ch-again>
              Draw again
            </button>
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
        <h1 class="jb-cell ch-title">
          <img src={joinSegments(root, "static/curvhul-title.svg")} alt={String(fileData.frontmatter?.title ?? "CurvHul")} />
        </h1>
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
