import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, pathToRoot } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/firebrand.inline"

// The Firebrand Instruments page (front matter `world: firebrand`) is a
// circuit board. A Pico drives an SPI LCD, which shows the page's text, talks
// RS485 through a transceiver and reads three I2C sensor connectors. Every
// trace goes where it would on a real board. The board is drawn by
// scripts/firebrand.inline.ts to fit the window; the LCD's text and the
// projects stack are ordinary HTML laid over it.
export default (() => {
  const FirebrandWorld: QuartzComponent = ({ fileData, allFiles, tree }: QuartzComponentProps) => {
    if ((fileData.frontmatter as any)?.world !== "firebrand") return null
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const about = htmlToJsx(fileData.filePath!, tree) as ComponentChildren
    const title = String(fileData.frontmatter?.title ?? "Firebrand Instruments")
    return (
      <div class="jb-world fb">
        <h1 class="fb-sr">{title}</h1>
        <svg class="fb-board" aria-hidden="true"></svg>
        <div class="fb-lcd">
          <div class="fb-lcd-text">{about}</div>
        </div>
        <div class="fb-projects jb-box">
          <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
        </div>
      </div>
    )
  }
  FirebrandWorld.afterDOMLoaded = script
  return FirebrandWorld
}) satisfies QuartzComponentConstructor
