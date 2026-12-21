import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

// @ts-ignore
import Frame from "./quartz/components/Frame"
// @ts-ignore
import HomeGrid from "./quartz/components/HomeGrid"
// @ts-ignore
import Empty from "./quartz/components/Empty"
// @ts-ignore
import CurvHulWorld from "./quartz/components/CurvHulWorld"
import BoatDbWorld from "./quartz/components/BoatDbWorld"
import FirebrandWorld from "./quartz/components/FirebrandWorld"
import SheetWorld from "./quartz/components/SheetWorld"
import SumothWorld from "./quartz/components/SumothWorld"
import EditorWorld from "./quartz/components/EditorWorld"
import ChartWorld from "./quartz/components/ChartWorld"
import SearchWorld from "./quartz/components/SearchWorld"

// Every page sits inside the frame (top row and left rail). The home page is
// drawn by HomeGrid. A project page with a `world` in its front matter is drawn
// by that world's component; other pages show their content inside the frame.
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [Frame()],
  afterBody: [HomeGrid(), CurvHulWorld(), BoatDbWorld(), FirebrandWorld(), SheetWorld(), SumothWorld(), EditorWorld(), ChartWorld(), SearchWorld()],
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
