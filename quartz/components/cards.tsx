import { QuartzPluginData } from "../plugins/vfile"
import { FullSlug, joinSegments, resolveRelative } from "../util/path"
import { GLASS, Glass } from "./glass"

// Card stacks, shared by the home page and the project pages. A stack is a
// set of tabs over a pile of card faces; scripts/home.inline.ts turns them.

export type Row = { k: string; v: string; href?: string }
export type Card = {
  stack?: string
  position?: number
  label: string
  meta?: string
  face?:
    | "comb"
    | "pcb"
    | "search"
    | "chart"
    | "editor"
    | "carbon"
    | "sheet"
    | "container"
    | "drawing"
    | "photo"
    | "tint"
    | "writing"
    | "big"
    | "text"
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
  code?: string[]
  codeStart?: number
  page?: Record<string, any> // the front matter of the page the card opens
}

function Face({ card, root }: { card: Card; root: string }) {
  const kind = card.face ?? "text"
  const src = card.image ? joinSegments(root, card.image) : undefined
  const note = card.note ? <span class="jb-note">{card.note}</span> : null
  if ((GLASS as readonly string[]).includes(kind))
    return (
      <>
        <Glass card={card} root={root} />
        {note}
      </>
    )
  switch (kind) {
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

export function Stack({ id, cards, root, name }: { id: string; cards: Card[]; root: string; name: string }) {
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


// The cards for one stack ("projects" or "boats"), from the `card` block in
// each page's front matter under content/projects/, in `position` order.
// The page being viewed is left out: you are already there.
export function cardsFromPages(allFiles: QuartzPluginData[], current: FullSlug, stack: string): Card[] {
  return allFiles
    .filter(
      (f) =>
        f.slug !== current &&
        f.slug?.startsWith("projects/") &&
        (f.frontmatter as any)?.card?.stack === stack,
    )
    .map((f) => {
      const card = (f.frontmatter as any).card as Card
      return {
        ...card,
        open: current.startsWith("projects/") ? false : card.open,
        label: card.label ?? (f.frontmatter?.title as string),
        href: resolveRelative(current, f.slug as FullSlug),
        page: f.frontmatter as Record<string, any>,
      }
    })
    .sort((x, y) => Number(x.position ?? 99) - Number(y.position ?? 99))
}
