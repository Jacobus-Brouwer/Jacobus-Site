import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/sumoth.inline"

// The SuMoth page (front matter `world: sumoth`): a woven-roving carbon
// laminate, whose two directions of tow catch the light as the pointer moves
// across it (scripts/sumoth.inline.ts). On it, the photo of the boat and the
// page's text in polished metal frames, the team's name running up between
// them, and the projects stack in the corner.
export default (() => {
  const SumothWorld: QuartzComponent = ({ fileData, allFiles, tree }: QuartzComponentProps) => {
    const fm = fileData.frontmatter as any
    if (fm?.world !== "sumoth") return null
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const about = htmlToJsx(fileData.filePath!, tree) as ComponentChildren
    return (
      <div class="jb-world sm">
        <div class="sm-weave" aria-hidden="true"></div>
        <div class="sm-sheen sm-sheen-h" aria-hidden="true"></div>
        <div class="sm-sheen sm-sheen-v" aria-hidden="true"></div>
        <div class="sm-gloss" aria-hidden="true"></div>
        {fm.photo && (
          <figure class="sm-figure">
            <div class="sm-photo sm-metal">
              <img src={joinSegments(root, fm.photo)} alt={fm.photoAlt ?? ""} />
            </div>
            {fm.caption && <figcaption>{fm.caption}</figcaption>}
          </figure>
        )}
        <p class="sm-team" aria-label={fm.team ?? ""}>
          {String(fm.team ?? "")
            .split("|")
            .map((line) => (
              <span>{line.trim()}</span>
            ))}
        </p>
        <div class="sm-about sm-metal">
          <h1>{String(fm.title ?? "")}</h1>
          {fm.subtitle && <p class="sm-sub">{fm.subtitle}</p>}
          {about}
        </div>
        <div class="jb-box sm-proj">
          <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
        </div>
      </div>
    )
  }
  SumothWorld.afterDOMLoaded = script
  return SumothWorld
}) satisfies QuartzComponentConstructor
