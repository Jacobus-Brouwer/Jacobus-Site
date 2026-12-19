import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"

// GitHub Pages serves this page at whatever address was mistyped, so links
// must be absolute: "/Jacobus-Site/" + page, with the slash in between.
const NotFound: QuartzComponent = ({ cfg }: QuartzComponentProps) => {
  const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
  const base = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`

  return (
    <article class="popover-hint">
      <h1>Lost at sea?</h1>
      <p>
        The page you're looking for doesn't exist. It may have been moved, renamed or swept away
        by the tide.
      </p>
      <p>
        Try the <a href={base}>home page</a> or the <a href={`${base}portfolio`}>portfolio</a>.
      </p>
    </article>
  )
}

export default (() => NotFound) satisfies QuartzComponentConstructor
