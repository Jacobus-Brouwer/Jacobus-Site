import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/chart.inline"

// The tidal turbine page (front matter `world: chart`): a sheet of chart
// plans, like an Admiralty "Plans in" chart. Each plan is a rasterised
// image drawn with hard pixels; the title block under plan A carries the
// page's text as the sheet's notes; the turbine render turns slowly over
// plan B; the projects stack takes the last corner. A switch on plan A
// flips every plan between day and night palettes, as on an ECDIS
// (scripts/chart.inline.ts).
//
// Front matter:
//   chart:
//     palette               day or night, the one shown first
//     kicker, name, subname, title, subtitle
//                           the title block's lines
//     plans                 [{ area: a | b | d, letter, name, day, night,
//                           alt, position, label }]: the images in
//                           quartz/static, the part of each to show (CSS
//                           object-position), and whether to label it,
//                           where its own title block is cropped off
//     render, renderAlt     the turbine, a path from the site's root
//     caution               the last note
type Plan = {
  area: string
  letter?: string
  name?: string
  day: string
  night: string
  alt?: string
  position?: string
  label?: boolean
}
type Chart = {
  palette?: string
  kicker?: string
  name?: string
  subname?: string
  title?: string
  subtitle?: string
  plans?: Plan[]
  render?: string
  renderAlt?: string
  caution?: string
}

export default (() => {
  const ChartWorld: QuartzComponent = ({ fileData, allFiles, tree }: QuartzComponentProps) => {
    const fm = fileData.frontmatter as any
    if (fm?.world !== "chart" || !fm.chart?.plans) return null
    const ch = fm.chart as Chart
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const notes = htmlToJsx(fileData.filePath!, tree) as ComponentChildren
    const start = ch.palette === "day" ? "day" : "night"
    const plan = (p: Plan, extra?: ComponentChildren) => (
      <section class={`tc-p tc-${p.area}`} aria-label={p.name ? `Plan ${p.letter ?? ""}, ${p.name}` : undefined}>
        {(["day", "night"] as const).map((m) => (
          <img
            class={`tc-img tc-${m}`}
            src={joinSegments(root, "static", p[m])}
            alt={m === "day" ? (p.alt ?? "") : ""}
            aria-hidden={m === "day" ? undefined : "true"}
            loading={m === start ? "eager" : "lazy"}
            style={p.position ? `object-position: ${p.position}` : undefined}
          />
        ))}
        {p.label && (
          <p class="tc-plabel">
            {p.letter && <span class="tc-letter">{p.letter}</span>}
            {p.name}
          </p>
        )}
        {extra}
      </section>
    )
    const plans = ch.plans ?? []
    const byArea = (a: string) => plans.find((p) => p.area === a)
    const a = byArea("a")
    const b = byArea("b")
    const d = byArea("d")

    const palette = (
      <div class="tc-switch" role="group" aria-label="Chart palette">
        <button type="button" data-palette="day" aria-pressed={start === "day" ? "true" : "false"}>
          Day
        </button>
        <button type="button" data-palette="night" aria-pressed={start === "night" ? "true" : "false"}>
          Night
        </button>
      </div>
    )

    return (
      <div class={`jb-world tc is-${start}`} data-palette={start}>
        {a && plan(a, palette)}
        <section class="tc-cart" aria-label="Title">
          <div class="tc-frame">
            {ch.kicker && <p class="tc-kick">{ch.kicker}</p>}
            <h1 class="tc-name">{ch.name ?? String(fm.title ?? "")}</h1>
            {ch.subname && <p class="tc-subname">{ch.subname}</p>}
            <hr />
            {ch.title && <p class="tc-title">{ch.title}</p>}
            {ch.subtitle && <p class="tc-sub">{ch.subtitle}</p>}
            <div class="tc-notes">
              {notes}
              {ch.caution && (
                <p class="tc-caution">
                  <strong>Caution.</strong> {ch.caution}
                </p>
              )}
            </div>
          </div>
        </section>
        {b &&
          plan(
            b,
            ch.render && (
              <div class="tc-renderwrap">
                <img class="tc-render" src={joinSegments(root, ch.render)} alt={ch.renderAlt ?? ""} />
              </div>
            ),
          )}
        {d && plan(d)}
        <div class="jb-box tc-index">
          <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
        </div>
      </div>
    )
  }
  ChartWorld.afterDOMLoaded = script
  return ChartWorld
}) satisfies QuartzComponentConstructor
