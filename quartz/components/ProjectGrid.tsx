import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot, resolveRelative } from "../util/path"

// The home page grid: every page in content/projects/ with an `order` in its
// front matter, newest (highest order) first. A tile shows `tile` (an image in
// content/projects/tiles/) or, failing that, `tileText`; then year, title and
// an optional `note`.
export default (() => {
  const ProjectGrid: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
    const current = fileData.slug!
    if (current !== "index") return null
    const root = pathToRoot(current)
    const projects = allFiles
      .filter((f) => f.slug?.startsWith("projects/") && f.frontmatter?.order !== undefined)
      .sort((a, b) => Number(b.frontmatter!.order) - Number(a.frontmatter!.order))

    return (
      <ul class="project-grid">
        {projects.map((f) => {
          const fm = f.frontmatter as Record<string, any>
          return (
            <li>
              <a class="project-tile" href={resolveRelative(current, f.slug as FullSlug)}>
                <span class="tile-media">
                  {fm.tile ? (
                    <img src={joinSegments(root, "projects/tiles", fm.tile)} alt="" loading="lazy" />
                  ) : (
                    <span class="tile-text">{fm.tileText}</span>
                  )}
                </span>
                <span class="tile-year">{fm.year}</span>
                <span class="tile-name">{fm.title}</span>
                {fm.note ? <span class="tile-note">{fm.note}</span> : null}
              </a>
            </li>
          )
        })}
      </ul>
    )
  }
  return ProjectGrid
}) satisfies QuartzComponentConstructor
