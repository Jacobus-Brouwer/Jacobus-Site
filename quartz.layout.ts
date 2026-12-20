import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

// @ts-ignore
import Frame from "./quartz/components/Frame"
// @ts-ignore
import HomeGrid from "./quartz/components/HomeGrid"
// @ts-ignore
import Empty from "./quartz/components/Empty"

// Every page sits inside the frame (top row and left rail). The home page is
// drawn by HomeGrid; other pages show their content inside the frame.
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [Frame()],
  afterBody: [HomeGrid()],
  footer: Empty(),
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
