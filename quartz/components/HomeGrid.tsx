import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot, resolveRelative } from "../util/path"
import { CombArt, PcbArt } from "./homeArt"
import { links } from "./Frame"
// @ts-ignore
import script from "./scripts/home.inline"

// The home page, inside the frame: bio, the arrow field, and five card stacks
// (contact, projects, boats, sailing, education). Project and boat cards come
// from the `card` block in each page's front matter under content/projects/;
// the rest come from the front matter of content/index.md.

type Row = { k: string; v: string; href?: string }
type Card = {
  stack?: string
  position?: number
  label: string
  meta?: string
  face?: "comb" | "pcb" | "drawing" | "photo" | "tint" | "writing" | "big" | "text"
  image?: string
  pad?: number
  frame?: string
  tint?: string
  note?: string
  kicker?: string
  title?: string
  big?: string
  lines?: string[]
  rows?: Row[]
  link?: string
  open?: boolean
  href?: string
}

function Face({ card, root }: { card: Card; root: string }) {
  const kind = card.face ?? "text"
  const src = card.image ? joinSegments(root, card.image) : undefined
  const note = card.note ? <span class="jb-note">{card.note}</span> : null
  switch (kind) {
    case "comb":
      return (
        <>
          <span class="jb-art-wrap">
            <CombArt />
          </span>
          {note}
        </>
      )
    case "pcb":
      return (
        <span class="jb-art-wrap">
          <PcbArt />
        </span>
      )
    case "drawing":
    case "photo":
    case "tint":
      return (
        <>
          <span class="jb-img" style={card.frame ? `border: 6px solid ${card.frame}` : undefined}>
            <img src={src} alt={card.title ?? card.label} style={card.pad ? `padding: ${card.pad}px` : undefined} />
          </span>
          {note}
        </>
      )
    case "writing":
      return (
        <span class="jb-writing">
          <span class="jb-kicker">{card.kicker}</span>
          <span class="jb-wtitle">{card.title ?? card.label}</span>
          {(card.lines ?? []).map((l) => (
            <span class="jb-p">{l}</span>
          ))}
        </span>
      )
    case "big":
      return (
        <span class="jb-bigwrap">
          <span class="jb-big">{card.big}</span>
          {(card.lines ?? []).map((l) => (
            <span class="jb-p">{l}</span>
          ))}
        </span>
      )
    default:
      return (
        <span class="jb-rows">
          {(card.rows ?? []).map((r) => (
            <span class="jb-row">
              <span class="k">{r.k}</span>
              {r.href && !card.href ? (
                <a class="v" href={r.href}>
                  {r.v}
                </a>
              ) : (
                <span class="v">{r.v}</span>
              )}
            </span>
          ))}
        </span>
      )
  }
}

function Stack({ id, cards, root, name }: { id: string; cards: Card[]; root: string; name: string }) {
  const found = cards.findIndex((c) => c.open)
  const open = found < 0 ? 0 : found
  return (
    <div class="jb-stack" data-stack={id} data-open={open}>
      <div class="jb-tabs" role="group" aria-label={name}>
        {cards.map((c, i) => (
          <button
            type="button"
            class={i === open ? "jb-tab is-active" : "jb-tab"}
            data-i={i}
            aria-pressed={i === open ? "true" : "false"}
          >
            <span class="jb-label">{c.label}</span>
            <span class="jb-meta">{c.meta ?? ""}</span>
          </button>
        ))}
      </div>
      <div class="jb-faces">
        {cards.map((c, i) => {
          const cls = `jb-face jb-face-${c.face ?? "text"}${i === open ? " is-active" : ""}`
          const style = c.tint ? `background: ${c.tint}` : c.frame ? `background: ${c.frame}` : undefined
          return c.href ? (
            <a class={cls} href={c.href} data-i={i} style={style} aria-label={`${c.label}: open the page`}>
              <Face card={c} root={root} />
            </a>
          ) : (
            <div class={cls} data-i={i} style={style}>
              <Face card={c} root={root} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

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

    const fromPages = (stack: string): Card[] =>
      allFiles
        .filter((f) => f.slug?.startsWith("projects/") && (f.frontmatter as any)?.card?.stack === stack)
        .map((f) => {
          const card = (f.frontmatter as any).card as Card
          return {
            ...card,
            label: card.label ?? (f.frontmatter?.title as string),
            href: resolveRelative(current, f.slug as FullSlug),
          }
        })
        .sort((a, b) => Number(a.position ?? 99) - Number(b.position ?? 99))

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
  HomeGrid.afterDOMLoaded = script
  return HomeGrid
}) satisfies QuartzComponentConstructor
