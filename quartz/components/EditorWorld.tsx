import { ComponentChildren } from "preact"
import { Element, Root, RootContent } from "hast"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot, resolveRelative } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/editor.inline"

// The inclining experiment page (front matter `world: editor`): a LaTeX
// editor. The page's text is written as LaTeX source, in fenced code blocks
// titled with their file names (```latex title="main.tex"), each one a tab
// in the editor. Beside it, the report itself in a PDF pane, whose Recompile
// button and log list the report's own shortcomings; to the right, the
// report's figures and the projects stack (scripts/editor.inline.ts).
//
// Every page with `world: editor` is one document in the same editor: the
// File menu opens any of them, and the projects stack leaves them out while
// one is open, since they share a single card.
//
// Front matter:
//   editor:
//     name, position        the document's name and place in File > Open
//     window                the window's title
//     pdf                   the report, a file in content/
//     pages: dir, count, width, height
//                           the report's pages as images, in quartz/static/dir
//                           as p-01.jpg, p-02.jpg, ...
//     mark                  the mark, for the end of the compile log
//     outline               [{ title, page }], the report's sections
//     figures               [{ image, name, alt, caption }], in quartz/static
//     log                   [{ level: error | warning | info, title, page,
//                           where, detail }], what the compile log reports
type Editor = {
  name?: string
  position?: number
  window?: string
  pdf?: string
  pages: { dir: string; count: number; width?: number; height?: number }
  mark?: string
  outline?: { title: string; page: number }[]
  figures?: { image: string; name?: string; alt?: string; caption?: string }[]
  log?: { level: string; title: string; page?: number; where?: string; detail?: string }[]
}

const textOf = (n: RootContent | Root): string =>
  n.type === "text" ? n.value : "children" in n ? n.children.map((c) => textOf(c as RootContent)).join("") : ""

const icon = {
  files: (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M2.5 5.5h5l1.5 2h8.5v8.5h-15z" />
    </svg>
  ),
  outline: (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3 5h14M6 10h11M6 15h11" />
    </svg>
  ),
  log: (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 3l8 14H2z M10 8v4 M10 14.2v.6" />
    </svg>
  ),
  download: (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 3v10M5.5 8.5L10 13l4.5-4.5M3 17h14" />
    </svg>
  ),
}

export default (() => {
  const EditorWorld: QuartzComponent = ({ fileData, allFiles, tree }: QuartzComponentProps) => {
    const fm = fileData.frontmatter as any
    if (fm?.world !== "editor" || !fm.editor?.pages) return null
    const ed = fm.editor as Editor
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const asset = (name: string) => joinSegments(root, "static", name)

    // One file per titled code block in the page's body.
    const files = (tree as Root).children
      .filter(
        (n): n is Element =>
          n.type === "element" && n.tagName === "figure" && "dataRehypePrettyCodeFigure" in (n.properties ?? {}),
      )
      .map((fig) => {
        const cap = fig.children.find((c) => c.type === "element" && c.tagName === "figcaption")
        const pre = fig.children.find((c) => c.type === "element" && c.tagName === "pre") as Element
        return {
          name: cap ? textOf(cap).trim() : "untitled",
          body: htmlToJsx(fileData.filePath!, { type: "root", children: [pre] } as Root) as ComponentChildren,
          text: pre ? textOf(pre) : "",
        }
      })
    const bib = files.find((f) => f.name.endsWith(".bib"))
    const bibHref = bib ? "data:text/plain;charset=utf-8," + encodeURIComponent(bib.text) : undefined
    const pdfHref = ed.pdf ? joinSegments(root, ed.pdf) : undefined
    const pdfName = ed.pdf ? ed.pdf.split("/").pop() : "report.pdf"
    const pages = Array.from({ length: ed.pages.count }, (_, i) => i + 1)
    const docs = allFiles
      .filter((f) => (f.frontmatter as any)?.world === "editor" && f.slug)
      .map((f) => {
        const e = (f.frontmatter as any).editor ?? {}
        return {
          slug: f.slug as FullSlug,
          name: String(e.name ?? f.frontmatter?.title ?? f.slug),
          position: Number(e.position ?? 99),
        }
      })
      .sort((a, b) => a.position - b.position)
    const docHrefs = new Set<string>(docs.map((d) => resolveRelative(current, d.slug)))
    const projectCards = cardsFromPages(allFiles, current, "projects").filter((c) => !docHrefs.has(String(c.href ?? "")))
    const figures = ed.figures ?? []
    const log = ed.log ?? []
    const count = (level: string) => log.filter((l) => l.level === level).length
    const errors = count("error")
    const warnings = count("warning")

    return (
      <div class="jb-world ed">
        <h1 class="sh-sr">{String(fm.title ?? "")}</h1>
        <div class="ed-win">
          <div class="ed-title">
            <span class="ed-dots" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
            </span>
            <span class="ed-wname">{ed.window ?? fm.title}</span>
          </div>
          <nav class="ed-menu" aria-label="Editor menu">
            <details class="ed-m">
              <summary>File</summary>
              <div class="ed-dd">
                {docs.length > 1 && (
                  <>
                    <p class="ed-ddh">Open</p>
                    {docs.map((d) =>
                      d.slug === current ? (
                        <span class="ed-ddcur" aria-current="page">
                          {d.name}
                        </span>
                      ) : (
                        <a href={resolveRelative(current, d.slug)}>{d.name}</a>
                      ),
                    )}
                    <hr />
                  </>
                )}
                {pdfHref && (
                  <a href={pdfHref} download={pdfName}>
                    Download the PDF
                  </a>
                )}
                {bibHref && (
                  <a href={bibHref} download="references.bib">
                    Download references.bib
                  </a>
                )}
              </div>
            </details>
            <details class="ed-m">
              <summary>Edit</summary>
              <div class="ed-dd">
                <button type="button" disabled>
                  Undo
                </button>
                <button type="button" disabled>
                  Redo
                </button>
                {bib && (
                  <button type="button" class="ed-copy" data-copy={bib.text}>
                    Copy the citation (BibTeX)
                  </button>
                )}
              </div>
            </details>
            <details class="ed-m">
              <summary>View</summary>
              <div class="ed-dd">
                <button type="button" data-zoom="in">
                  Zoom in
                </button>
                <button type="button" data-zoom="out">
                  Zoom out
                </button>
                <button type="button" data-zoom="fit">
                  Fit width
                </button>
                <button type="button" data-open="log">
                  Show the log
                </button>
              </div>
            </details>
          </nav>
          <div class="ed-body">
            <div class="ed-rail">
              <button type="button" class="ed-ico" data-panel="files" aria-pressed="false" title="Files">
                {icon.files}
                <span class="sh-sr">Files</span>
              </button>
              <button type="button" class="ed-ico" data-panel="outline" aria-pressed="false" title="Outline">
                {icon.outline}
                <span class="sh-sr">Outline</span>
              </button>
              <button type="button" class="ed-ico" data-open="log" title="Logs and output files">
                {icon.log}
                <span class="sh-sr">Logs</span>
              </button>
              {pdfHref && (
                <a class="ed-ico" href={pdfHref} download={pdfName} title="Download PDF">
                  {icon.download}
                  <span class="sh-sr">Download PDF</span>
                </a>
              )}
            </div>

            <section class="ed-src" aria-label="Source">
              <div class="ed-tabs" role="tablist">
                {files.map((f, i) => (
                  <button
                    type="button"
                    role="tab"
                    class="ed-tab"
                    data-file={f.name}
                    aria-selected={i === 0 ? "true" : "false"}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
              <div class="ed-code">
                {files.map((f, i) => (
                  <div class={"ed-file" + (i === 0 ? " is-on" : "")} data-file={f.name} role="tabpanel">
                    {f.body}
                  </div>
                ))}
              </div>
              <div class="ed-panel" data-panel="files" hidden>
                <p class="ed-ph">Files</p>
                <ul>
                  {files.map((f) => (
                    <li>
                      <button type="button" data-file={f.name}>
                        {f.name}
                      </button>
                    </li>
                  ))}
                  {figures.length > 0 && (
                    <li>
                      <span class="ed-dir">figures/</span>
                      <ul>
                        {figures.map((g, i) => (
                          <li>
                            <button type="button" data-fig={i}>
                              {g.name ?? g.image.split("/").pop()}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </li>
                  )}
                  <li>
                    <button type="button" data-page="1">
                      {pdfName}
                    </button>
                  </li>
                </ul>
              </div>
              <div class="ed-panel" data-panel="outline" hidden>
                <p class="ed-ph">Outline of the report</p>
                <ul>
                  {(ed.outline ?? []).map((o) => (
                    <li>
                      <button type="button" data-page={o.page}>
                        <span>{o.title}</span>
                        <span class="ed-pn">p. {o.page}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section class="ed-pdf" aria-label="The report">
              <div class="ed-bar">
                <button type="button" class="ed-compile">
                  <span>Recompile</span>
                </button>
                {log.length > 0 && (
                  <button
                    type="button"
                    class={"ed-logbtn" + (errors ? " has-err" : "")}
                    data-open="log"
                    aria-expanded="false"
                    title={`${errors} errors, ${warnings} warnings`}
                  >
                    <span aria-hidden="true">{errors || warnings}</span>
                    <span class="sh-sr">
                      Log: {errors} errors, {warnings} warnings
                    </span>
                  </button>
                )}
                <span class="ed-pageno" aria-live="off">
                  1 / {ed.pages.count}
                </span>
              </div>
              <div class="ed-progress" aria-hidden="true"></div>
              <div class="ed-pages" tabindex={0}>
                {pages.map((p) => (
                  <img
                    class="ed-pg"
                    data-page={p}
                    src={asset(`${ed.pages.dir}/p-${String(p).padStart(2, "0")}.jpg`)}
                    width={ed.pages.width}
                    height={ed.pages.height}
                    loading={p > 2 ? "lazy" : "eager"}
                    alt={`Page ${p} of the report`}
                  />
                ))}
              </div>
              <div class="ed-log" hidden>
                <div class="ed-loghead">
                  <span>
                    Logs: {errors} errors, {warnings} warnings
                  </span>
                  <button type="button" class="ed-logclose">
                    Close
                  </button>
                </div>
                <ul>
                  {log.map((l) => (
                    <li class={"ed-le is-" + l.level}>
                      <button type="button" data-page={l.page}>
                        <span class="ed-lt">
                          <span class="ed-lv">{l.level}</span>
                          {l.title}
                        </span>
                        {l.where && <span class="ed-lw">{l.where}</span>}
                        {l.detail && <span class="ed-ld">{l.detail}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
                <pre class="ed-raw">
                  {`Output written on ${pdfName} (${ed.pages.count} pages).` + (ed.mark ? `\nMark: ${ed.mark}` : "")}
                </pre>
              </div>
            </section>

            <section class="ed-side" aria-label="Figures and projects">
              {figures.length > 0 && (
                <div class="ed-figs">
                  <div class="ed-fighead">
                    <span class="ed-figname">figures/{figures[0].name}</span>
                    <span class="ed-fignav">
                      <button type="button" data-step="-1" aria-label="Previous figure">
                        ‹
                      </button>
                      <span class="ed-fign">1 / {figures.length}</span>
                      <button type="button" data-step="1" aria-label="Next figure">
                        ›
                      </button>
                    </span>
                  </div>
                  {figures.map((g, i) => (
                    <figure class={"ed-fig" + (i === 0 ? " is-on" : "")} data-name={g.name}>
                      <div class="ed-figimg">
                        <img src={asset(g.image)} alt={g.alt ?? ""} loading="lazy" />
                      </div>
                      <figcaption>
                        <span class="ed-fn">Figure {i + 1}.</span> {g.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
              <div class="jb-box ed-proj">
                <Stack id="projects" name="Projects" cards={projectCards} root={root} />
              </div>
            </section>
          </div>
        </div>
      </div>
    )
  }
  EditorWorld.afterDOMLoaded = script
  return EditorWorld
}) satisfies QuartzComponentConstructor
