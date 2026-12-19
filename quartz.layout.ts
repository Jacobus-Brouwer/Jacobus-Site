import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

// @ts-ignore
import SiteNav from "./quartz/components/SiteNav"
// @ts-ignore
import SiteFooter from "./quartz/components/SiteFooter"
// @ts-ignore
import ProjectGrid from "./quartz/components/ProjectGrid"

// The animated wave background (DoodleWaves) and the graph view were removed
// for a cleaner portfolio. To bring the waves back, import
// "./quartz/components/DoodleWaves" and add DoodleWaves() to afterBody.

export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [SiteNav()],
  afterBody: [ProjectGrid()],
  footer: SiteFooter({
    links: {
      LinkedIn: "https://www.linkedin.com/in/jacobus-brouwer-65a503207/",
      GitHub: "https://github.com/Jacobus-Brouwer",
      Email: "mailto:henrybrouwer0@gmail.com",
    },
  }),
}

export const defaultContentPageLayout: PageLayout = {
  beforeBody: [],
  left: [],
  right: [],
}

export const defaultListPageLayout: PageLayout = {
  beforeBody: [],
  left: [],
  right: [],
}
