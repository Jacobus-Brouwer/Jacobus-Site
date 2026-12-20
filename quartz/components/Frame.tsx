import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { pathToRoot } from "../util/path"
// @ts-ignore
import script from "./scripts/frame.inline"

// The frame on every page, after Martin Foucaut's site: a row along the top
// (name, then Projects, Boats and Other) and a rail down the left (local time
// and links). On a phone the rail becomes a row of links along the bottom.
export const links = {
  mail: "mailto:hello@jacobusbrouwer.com",
  linkedin: "https://www.linkedin.com/in/jacobus-brouwer-65a503207/",
  github: "https://github.com/Jacobus-Brouwer",
}

const groups: [label: string, id: string][] = [
  ["Projects", "projects"],
  ["Boats", "boats"],
  ["Other", "other"],
]

export default (() => {
  const Frame: QuartzComponent = ({ fileData, cfg }: QuartzComponentProps) => {
    const slug = fileData.slug!
    // The 404 page is served at any address, so it needs an absolute link home.
    const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
    const base = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`
    const home = slug === "404" ? base : pathToRoot(slug)
    const year = new Date().getFullYear()
    return (
      <div class="jb-frame">
        <div class="jb-top">
          <span class="jb-cell jb-corner" aria-hidden="true"></span>
          <a class="jb-cell jb-name" href={home}>
            Jacobus Brouwer
          </a>
          {groups.map(([label, id]) => (
            <a class="jb-cell jb-group" href={`${home}#${id}`} data-group={id}>
              {label}
            </a>
          ))}
          <span class="jb-cell jb-time-top" data-clock="Local"></span>
        </div>
        <div class="jb-rail">
          <span class="jb-cell" data-clock="Local time"></span>
          <a class="jb-cell" href={links.mail}>
            Mail
          </a>
          <a class="jb-cell" href={links.linkedin}>
            LinkedIn
          </a>
          <a class="jb-cell" href={links.github}>
            GitHub
          </a>
          <span class="jb-cell">
            © {year}
            <span class="jb-rights">&nbsp;all rights reserved</span>
          </span>
        </div>
      </div>
    )
  }
  Frame.afterDOMLoaded = script
  return Frame
}) satisfies QuartzComponentConstructor
