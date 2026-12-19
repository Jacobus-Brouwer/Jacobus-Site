import { QuartzComponent, QuartzComponentConstructor } from "./types"

interface Options {
  links: Record<string, string>
}

export default ((opts?: Options) => {
  const SiteFooter: QuartzComponent = () => {
    const year = new Date().getFullYear()
    return (
      <footer class="site-footer">
        <p>© {year} Jacobus Brouwer</p>
        <ul>
          {Object.entries(opts?.links ?? {}).map(([text, link]) => (
            <li>
              <a href={link}>{text}</a>
            </li>
          ))}
        </ul>
      </footer>
    )
  }
  return SiteFooter
}) satisfies QuartzComponentConstructor
