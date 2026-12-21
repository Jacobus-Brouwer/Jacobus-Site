import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, pathToRoot, resolveRelative } from "../util/path"
import { Card, Stack, cardsFromPages } from "./cards"
import { links } from "./Frame"
// @ts-ignore
import script from "./scripts/home.inline"
// @ts-ignore
import glassScript from "./scripts/glass.inline"

// The home page, inside the frame: bio, the arrow field, and five card stacks
// (contact, projects, boats, sailing, education). Project and boat cards come
// from the `card` block in each page's front matter under content/projects/;
// the rest come from the front matter of content/index.md.

export default (() => {
  const HomeGrid: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
    const current = fileData.slug!
    if (current !== "index") return null
    const root = pathToRoot(current)
    const fm = (fileData.frontmatter ?? {}) as Record<string, any>
    const withLinks = (cards: Card[] | undefined): Card[] =>
      (cards ?? []).map((c) => ({
        ...c,
        href: c.link ? resolveRelative(current, c.link as FullSlug) : undefined,
      }))

    const fromPages = (stack: string) => cardsFromPages(allFiles, current, stack)

    return (
      <div class="jb-home">
        <div class="jb-col">
          <p class="jb-cell jb-bio">{fm.bio}</p>
          <p class="jb-cell jb-emailline">
            {fm.emailLine}{" "}
            <a class="jb-email" href={links.mail}>
              email
            </a>
          </p>
          <div class="jb-cell jb-field" aria-hidden="true">
            <canvas class="jb-field-canvas"></canvas>
          </div>
        </div>
        <div class="jb-col">
          <h2 class="jb-cell jb-head" data-in="other">
            Contact
          </h2>
          <div class="jb-cell jb-box jb-contact" data-in="other">
            <Stack id="contact" name="Contact" cards={withLinks(fm.contactCards)} root={root} />
          </div>
          <h2 class="jb-cell jb-head" data-in="projects">
            Projects
          </h2>
          <div class="jb-cell jb-box jb-projects" data-in="projects">
            <Stack id="projects" name="Projects" cards={fromPages("projects")} root={root} />
          </div>
        </div>
        <div class="jb-col jb-wide">
          <h2 class="jb-cell jb-head jb-boats-head" data-in="boats">
            Boats
          </h2>
          <div class="jb-cell jb-box jb-boats" data-in="boats">
            <Stack id="boats" name="Boats" cards={fromPages("boats")} root={root} />
          </div>
          <div class="jb-pair" data-in="other">
            <h2 class="jb-cell jb-head">Sailing</h2>
            <h2 class="jb-cell jb-head">Education</h2>
            <div class="jb-cell jb-box">
              <Stack id="sailing" name="Sailing" cards={withLinks(fm.sailingCards)} root={root} />
            </div>
            <div class="jb-cell jb-box">
              <Stack id="education" name="Education" cards={withLinks(fm.educationCards)} root={root} />
            </div>
          </div>
        </div>
      </div>
    )
  }
  HomeGrid.afterDOMLoaded = [script, glassScript]
  return HomeGrid
}) satisfies QuartzComponentConstructor
