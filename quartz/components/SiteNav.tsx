import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, pathToRoot, resolveRelative } from "../util/path"

// Site-wide navigation bar. Order and labels live here.
const links: [label: string, slug: string][] = [
  ["Projects", "index"],
  ["About", "about"],
  ["Contact", "contact"],
]

export default (() => {
  const SiteNav: QuartzComponent = ({ fileData, cfg }: QuartzComponentProps) => {
    const current = fileData.slug!
    // The 404 page is served at any address, so it needs absolute links.
    const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
    const base = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`
    const is404 = current === "404"
    const home = is404 ? base : pathToRoot(current)
    const href = (slug: string) =>
      slug === "index"
        ? home
        : is404
          ? `${base}${slug}`
          : resolveRelative(current, slug as FullSlug)
    const isCurrent = (slug: string) =>
      current === slug || (slug === "index" && current.startsWith("projects/"))
    return (
      <nav class="site-nav" aria-label="Main">
        <a class="site-name" href={home}>
          Jacobus Brouwer
        </a>
        <ul>
          {links.map(([label, slug]) => (
            <li>
              <a
                href={href(slug)}
                aria-current={isCurrent(slug) ? "page" : undefined}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    )
  }
  return SiteNav
}) satisfies QuartzComponentConstructor
