import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/chart.inline"

// The tidal turbine page (front matter `world: chart`): an Admiralty-style
// chart sheet of the Faroe Islands, printed badly on purpose. The chart is
// a low-quality image (quartz/static); over it, schematic tidal streams at
// lettered tidal diamonds, set by a slider through the tide; beside it the
// title cartouche with the page's text as the chart's notes, an inset plan
// of the rotor that turns with the stream, and the projects stack as the
// index (scripts/chart.inline.ts).
//
// Front matter:
//   chart:
//     image, alt            the chart, in quartz/static
//     size                  its width and height in pixels; the streams are
//                           drawn at the same resolution
//     kicker, name, subname, title, subtitle
//                           the cartouche's lines
//     streams               [{ x, y, bearing }], positions as fractions of
//                           the image and the flood stream's true bearing
//     rotor, rotorAlt, rotorCaption
//                           the inset plan, a path from the site's root
//     sources, caution      the last notes
type Chart = {
  image: string
  alt?: string
  size?: number
  kicker?: string
  name?: string
  subname?: string
  title?: string
  subtitle?: string
  streams?: { x: number; y: number; bearing: number }[]
  rotor?: string
  rotorAlt?: string
  rotorCaption?: string
  sources?: string
  caution?: string
}

export default (() => {
  const ChartWorld: QuartzComponent = ({ fileData, allFiles, tree }: QuartzComponentProps) => {
    const fm = fileData.frontmatter as any
    if (fm?.world !== "chart" || !fm.chart?.image) return null
    const ch = fm.chart as Chart
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const notes = htmlToJsx(fileData.filePath!, tree) as ComponentChildren
    const size = ch.size ?? 620

    return (
      <div class="jb-world tc">
        <div class="tc-sheet">
          <section class="tc-chart" aria-label="Chart">
            <div class="tc-map">
              <img class="tc-img" src={joinSegments(root, "static", ch.image)} alt={ch.alt ?? ""} />
              <canvas
                class="tc-streams"
                width={size}
                height={size}
                data-streams={JSON.stringify(ch.streams ?? [])}
                aria-hidden="true"
              ></canvas>
              <div class="tc-tide">
                <p class="tc-th">Tidal streams</p>
                <p class="tc-tsub">Schematic. Not for navigation.</p>
                <input
                  class="tc-range"
                  type="range"
                  min="-6"
                  max="6"
                  step="0.25"
                  value="3"
                  aria-label="Hours before or after high water"
                />
                <div class="tc-ticks" aria-hidden="true">
                  <span>−6</span>
                  <span>−3</span>
                  <span>HW</span>
                  <span>+3</span>
                  <span>+6</span>
                </div>
                <div class="tc-read">
                  <button type="button" class="tc-play" aria-pressed="false">
                    Play
                  </button>
                  <span class="tc-hw" aria-live="polite">
                    HW +3, flood
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section class="tc-cart" aria-label="Title">
            <div class="tc-frame">
              {ch.kicker && <p class="tc-kick">{ch.kicker}</p>}
              <h1 class="tc-name">{ch.name ?? String(fm.title ?? "")}</h1>
              {ch.subname && <p class="tc-subname">{ch.subname}</p>}
              <hr />
              {ch.title && <p class="tc-title">{ch.title}</p>}
              {ch.subtitle && <p class="tc-sub">{ch.subtitle}</p>}
              <div class="tc-notes">
                <h2>Notes</h2>
                {notes}
                {ch.sources && (
                  <>
                    <h2>Sources</h2>
                    <p>{ch.sources}</p>
                  </>
                )}
                {ch.caution && (
                  <p class="tc-caution">
                    <strong>Caution.</strong> {ch.caution}
                  </p>
                )}
              </div>
            </div>
          </section>

          {ch.rotor && (
            <section class="tc-plan" aria-label="Rotor concept">
              <p class="tc-ph">
                <span class="tc-letter">B</span>
                Rotor concept
              </p>
              <div class="tc-rotorbox">
                <img class="tc-rotor" src={joinSegments(root, ch.rotor)} alt={ch.rotorAlt ?? ""} />
              </div>
              {ch.rotorCaption && <p class="tc-cap">{ch.rotorCaption}</p>}
            </section>
          )}

          <section class="tc-index" aria-label="Projects">
            <p class="tc-ph">
              <span class="tc-letter">C</span>
              Index
            </p>
            <div class="jb-box tc-proj">
              <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
            </div>
          </section>
        </div>
      </div>
    )
  }
  ChartWorld.afterDOMLoaded = script
  return ChartWorld
}) satisfies QuartzComponentConstructor
