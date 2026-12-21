import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot, resolveRelative } from "../util/path"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/search-world.inline"

// The keel optimisation page (front matter `world: search`): a search engine
// in the style of SearXNG, for the keel pipeline. The box types its question
// over and over; the suggestions under it are the questions the pipeline is
// built to answer, each with a line about it; searching gives a page of
// results, each one a real part of the pipeline, with its stats line on top
// (scripts/search-world.inline.ts).
//
// Front matter:
//   search:
//     logo                  the ASCII banner, one string per line
//     repo                  the code, for the top bar
//     heartbeat             the question the box types while idle
//     stats                 the line above the results
//     suggestions           [{ q, about, results: [id] }], in order
//     results               [{ id, title, url, snippet, image, href,
//                           keywords }]; image is a file in content/, href
//                           a full address or a page's slug
type Result = {
  id: string
  title: string
  url?: string
  snippet?: string
  image?: string
  imageAlt?: string
  href?: string
  keywords?: string
}
type Search = {
  logo?: string[]
  repo?: string
  heartbeat?: string
  stats?: string
  suggestions?: { q: string; about?: string; results?: string[] }[]
  results?: Result[]
}

export default (() => {
  const SearchWorld: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
    const fm = fileData.frontmatter as any
    if (fm?.world !== "search" || !fm.search) return null
    const se = fm.search as Search
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const suggestions = se.suggestions ?? []
    const results = se.results ?? []
    const href = (h?: string) =>
      !h ? undefined : /^https?:/.test(h) ? h : resolveRelative(current, h as FullSlug)
    const logo = (se.logo ?? []).join("\n")

    return (
      <div class="jb-world se is-home" data-heartbeat={se.heartbeat ?? ""}>
        <h1 class="sh-sr">{String(fm.title ?? "")}</h1>
        {se.repo && (
          <nav class="se-top" aria-label="The code">
            <a class="se-link" href={se.repo}>
              Code on GitHub
            </a>
          </nav>
        )}

        <div class="se-main">
          <button type="button" class="se-home" aria-label="Back to the search page">
            <pre class="se-logo" aria-hidden="true">
              {logo}
            </pre>
          </button>
          <form class="se-form" role="search">
            <input
              class="se-input"
              type="text"
              autocomplete="off"
              spellcheck={false}
              aria-label="Search the keel pipeline"
              placeholder="Search for..."
            />
            <span class="se-ghost" aria-hidden="true">
              <span class="se-typed"></span>
              <span class="se-caret"></span>
            </span>
            <button type="button" class="se-clear" aria-label="Clear">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
            <button type="submit" class="se-go" aria-label="Search">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.5" />
                <path d="M12.6 12.6L17 17" />
              </svg>
            </button>
          </form>

          <ul class="se-suggest" role="listbox" aria-label="Suggestions">
            {suggestions.map((s) => (
              <li role="option">
                <button type="button" data-q={s.q}>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="8.5" cy="8.5" r="5.5" />
                    <path d="M12.6 12.6L17 17" />
                  </svg>
                  <span class="se-sq">{s.q}</span>
                  {s.about && <span class="se-sa">{s.about}</span>}
                </button>
              </li>
            ))}
          </ul>

          <section class="se-results" aria-label="Results" hidden>
            <p class="se-stats">
              <span class="se-count"></span>
              {se.stats && <span class="se-facts">{se.stats}</span>}
            </p>
            <div class="se-none" hidden>
              <p>
                Nothing in the pipeline answers “<span class="se-nq"></span>” yet. Try one of these:
              </p>
              <ul>
                {suggestions.map((s) => (
                  <li>
                    <button type="button" data-q={s.q}>
                      {s.q}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <ol class="se-list">
              {results.map((r) => (
                <li class="se-r" data-id={r.id} data-keywords={`${r.keywords ?? ""} ${r.title}`.toLowerCase()}>
                  <p class="se-url">{r.url}</p>
                  <h3 class="se-title">
                    {r.href ? <a href={href(r.href)}>{r.title}</a> : <span>{r.title}</span>}
                  </h3>
                  {r.snippet && <p class="se-snip">{r.snippet}</p>}
                  {r.image && (
                    <button type="button" class="se-thumb" data-full={joinSegments(root, r.image)}>
                      <img src={joinSegments(root, r.image)} alt={r.imageAlt ?? r.title} loading="lazy" />
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <script
          type="application/json"
          class="se-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(suggestions.map((s) => ({ q: s.q, results: s.results ?? [] }))).replace(
              /</g,
              "\\u003c",
            ),
          }}
        ></script>
        <dialog class="se-dialog" aria-label="Image">
          <button type="button" class="se-close">
            Close
          </button>
        </dialog>

        <div class="jb-box se-proj">
          <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
        </div>
      </div>
    )
  }
  SearchWorld.afterDOMLoaded = script
  return SearchWorld
}) satisfies QuartzComponentConstructor
